/* ════════════════════════════════════════════════════════════════════════
 * jcm_saas.js — Capa MULTI-CLÍNICA (Firebase Auth + Firestore)
 *
 * Convierte el panel mono-clínica en un SaaS vendible a varias clínicas:
 *   · Cada clínica tiene su login (Auth email+contraseña).
 *   · Cada clínica tiene sus datos AISLADOS (Firestore + reglas de seguridad).
 *   · Auto-registro con PRUEBA gratis (14 días) → luego se activa el plan.
 *
 * No requiere servidor propio ni manejar secretos: usa UN proyecto Firebase
 * (config pública en jcm_saas_config.js) y Reglas de Firestore para el
 * aislamiento. Toda la app sigue usando window.DB.get/set; aquí solo cambia
 * DÓNDE persiste: cada clínica obtiene su propio espacio (namespace) en
 * localStorage + Firestore.
 *
 * Modos:
 *   · STAFF  (panel): requiere login; clinicId sale de users/{uid}.clinicId.
 *   · (Fase 3) PUBLIC (app/reserva): ?c=clinicId → solo lectura de datos públicos.
 *
 * API pública: window.JCSAAS = {
 *   enabled, ready (Promise), mode,
 *   register({clinicName,email,password}), login(email,password), logout(),
 *   resetPassword(email), onAuth(cb), currentClinic(), access(), migrateLocal()
 * }
 * Eventos: window dispatches 'jcsaas:auth' (detail: {user, clinic}) y 'jcsaas:data'.
 * ════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var cfg = window.JCSAAS_CONFIG || {};
  var CONFIGURED = !!(cfg && cfg.apiKey && cfg.projectId);
  var TRIAL_DAYS = 14;
  // Clínica para modo PÚBLICO (app de pacientes / reserva): por ?c=clinicId en la URL,
  // o por dominio (window.JCSAAS_HOSTS mapea hostname → clinicId, p. ej. jcmedical.cl → su clínica).
  var urlC = (function () {
    try {
      var p = new URLSearchParams(location.search).get('c');
      if (p) return p;
      var hosts = window.JCSAAS_HOSTS || {};
      return hosts[location.hostname] || null;
    } catch (e) { return null; }
  })();
  // Claves cuyo cambio re-publica el perfil público de la clínica.
  var PUBLIC_TRIGGER = { config: 1, horarios_v1: 1, horarios_dates: 1, services_over: 1, services_custom: 1, collab_form: 1, appointments: 1 };
  var pubTimer = null;

  // Claves de window.DB que NO se sincronizan (sesión/seguridad local).
  // busySlots lo escribe la app pública desde el perfil de Firestore; no debe subirse al KV.
  var NO_SYNC = { session: 1, admin_pass: 1, cloud_pulled: 1, saas_ns: 1, busySlots: 1 };

  // ── Estado interno ────────────────────────────────────────────────────
  var fb = null, auth = null, db = null, storage = null;
  var state = {
    enabled: CONFIGURED,
    mode: 'staff',
    user: null,       // Firebase user
    clinicId: null,
    clinic: null,     // doc de la clínica
    bound: false,     // window.DB ya re-namespaceado a esta clínica
    kvEmpty: false,   // true si la clínica no tenía datos en Firestore al entrar
    publicProfile: null // perfil público cargado (modo pacientes/reserva)
  };
  var authCbs = [];
  var settled = false, lastPayload = null; // para "replay" a quien se suscriba tarde
  var pushTimers = {};
  var applyingRemote = false;
  var unsubKv = null;
  // Una subida (transacción o set) en curso por clave. Sin esto, dos ediciones de "appointments"
  // separadas por más de 600ms pero cerca en el tiempo podían disparar DOS transacciones de fusión
  // en paralelo: si la primera queda pendiente de red y Firestore la reintenta por conflicto
  // (contention) cuando la segunda ya subió, el reintento fusiona su valor VIEJO (v, capturado al
  // llamar pushKey) contra un __base_<key> que la segunda ya adelantó — y una cita agregada por la
  // segunda, al no estar en ese "v" viejo pero sí en la base ya adelantada, se interpreta como
  // "la borré yo" y desaparece de la nube. Esto es lo que causaba "agendo una cita nueva y una
  // anterior desaparece". Con esta guarda solo hay una transacción de una clave viajando a la vez.
  var inFlight = {};

  // ── window.DB: namespace por clínica + sincronización ─────────────────
  // Guardamos la implementación original de _k para poder anteponer el clinicId.
  var origK = null;
  function nsKey(k) { return 'jcm_' + (state.clinicId ? state.clinicId + '_' : '') + k; }

  // ── Restos de la migración de consentimientos ────────────────────────────────
  // Los consentimientos pasaron de "un array por paciente" (pcons_<pid>) a "un documento por
  // consentimiento" (pcons_<pid>_<ts>) indexado en pconsm_<pid>. patConsents() deja de mirar la
  // clave vieja en cuanto existe el manifest, pero nadie la borraba nunca: seguía bajando de la
  // nube y ocupando localStorage en CADA dispositivo. En una clínica con dos años de uso llegó a
  // llenar los 10 MB del navegador, y a partir de ahí no se podía guardar ni una cita.
  // Se filtra al aplicar y se suelta la copia local, pero NO se borra de la nube: allá queda el
  // respaldo por si alguna vez hay que recuperarlo.
  function esConsentViejo(k) {
    return typeof k === 'string' && k.indexOf('pcons_') === 0 && !/_\d{13}$/.test(k);
  }
  // Obsoleta = formato viejo Y con manifest no vacío. SIN manifest la clave vieja sigue siendo la
  // única copia de esos consentimientos: tocarla sería perderlos. Ante cualquier duda, se conserva.
  function esConsentObsoleto(k) {
    if (!esConsentViejo(k)) return false;
    try {
      var man = JSON.parse(getLocalSeguro(nsKey('pconsm_' + k.slice(6))) || 'null');
      return Array.isArray(man) && man.length > 0;
    } catch (e) { return false; }
  }

  // Escritura de lo que BAJA de la nube. No puede ir por DB.set —eso volvería a subirlo y haría
  // un bucle—, así que escribe directo… y por eso se quedaba fuera del manejo de cuota: en un
  // equipo con el almacenamiento lleno las citas llegaban de Firestore y no se podían guardar,
  // fallando en silencio. El síntoma era el peor posible: agendar en el computador funcionaba y
  // en el teléfono no aparecía nada, sin un solo aviso. Aquí se libera y se reintenta igual que
  // en DB.set; si aun así no cabe, se avisa una vez en vez de perderlo callando.
  function setLocalSeguro(fullKey, texto, prioridad) {
    // jcmStoreSet (jcm_shared) es quien sabe liberar espacio, reintentar y, si el navegador no
    // deja escribir nada, quedarse con el dato en memoria para que la sesión siga funcionando.
    try {
      if (typeof window.jcmStoreSet === 'function') {
        var r = window.jcmStoreSet(fullKey, texto, prioridad);
        if (r === 'memoria') { try { window.jcmAvisoMemoria && window.jcmAvisoMemoria(); } catch (_) {} }
        return r === 'disco' || r === 'memoria';
      }
      localStorage.setItem(fullKey, texto);
      return true;
    } catch (e) {
      try { console.error('[JCM] No se pudo guardar lo que baja de la nube:', fullKey, e); } catch (_) {}
      return false;
    }
  }
  // Lectura con el mismo respaldo: si una clave acabó en memoria porque el disco estaba bloqueado,
  // leerla directo de localStorage devolvería null y la sincronización creería que no existe.
  // Lo que BAJA de la nube y es un consentimiento firmado (pcons_<pid>_<ts>) se queda solo en
  // memoria: ya está respaldado y vuelve a bajar al abrir. Lo que firma el usuario sigue yendo a
  // disco (DB.set → setLocalSeguro) hasta que sube; recién en la próxima apertura pasa a memoria.
  function esConsentDoc(id) { return typeof id === 'string' && /^pcons_.+_\d{10,}$/.test(id); }
  function guardarRemoto(docId, texto) {
    if (esConsentDoc(docId) && typeof window.jcmStoreMem === 'function') return window.jcmStoreMem(nsKey(docId), texto);
    return setLocalSeguro(nsKey(docId), texto);
  }
  function getLocalSeguro(fullKey) {
    try {
      if (typeof window.jcmStoreGet === 'function') return window.jcmStoreGet(fullKey);
      return localStorage.getItem(fullKey);
    } catch (e) { return null; }
  }

  // ── Registro de claves SIN SINCRONIZAR (persistente en localStorage) ──────────
  // Si un push a la nube falla (sin conexión, App Check, doc grande), la clave queda
  // marcada como "dirty". Mientras esté dirty, la sincronización remota (pullAll /
  // liveKv) NO la sobrescribe — ni siquiera tras recargar la página — para no perder
  // datos guardados localmente (p. ej. un consentimiento recién firmado).
  function dirtyAll() { try { return JSON.parse(getLocalSeguro(nsKey('__dirty__')) || '{}') || {}; } catch (e) { return {}; } }
  // Prioridad en disco: si el registro de pendientes quedara solo en memoria y iOS cerrara Safari,
  // al reabrir nadie sabría que había algo sin subir y pullAll lo pisaría con la versión de la nube.
  function dirtySave(m) { try { setLocalSeguro(nsKey("__dirty__"), JSON.stringify(m), true); } catch (e) {} }
  function setDirty(k, on) { var m = dirtyAll(); if (on) { if (!m[k]) { m[k] = Date.now(); dirtySave(m); } } else if (m[k]) { delete m[k]; dirtySave(m); } }
  function isDirty(k) { return dirtyAll()[k] != null; }
  // Reintenta subir todas las claves pendientes (al iniciar sesión, al reconectar, etc.).
  // NUNCA convierte un pendiente en un borrado: si el valor local no está o no se puede leer
  // (Safari puede evictar el localStorage por sí solo, o la cuota puede corromperlo), antes se
  // subía `null`, y `null` significa ref.delete() → borraba la sección ENTERA en la nube por una
  // anomalía puramente local. Los borrados de verdad siguen su camino normal, DB.del → pushKey.
  function flushDirty() {
    var m = dirtyAll();
    Object.keys(m).forEach(function (k) {
      var raw = null; try { raw = getLocalSeguro(nsKey(k)); } catch (e) {}
      if (raw == null) return;                       // no hay copia local: no hay nada que subir
      var v; try { v = JSON.parse(raw); } catch (e) { return; } // ilegible: se deja pendiente
      if (v == null) return;                          // nunca sintetizar un borrado remoto
      pushKey(k, v);
    });
  }

  // ¿Puede jcm_shared soltar del DISCO esta clave sin perder nada? Sí, solo si es una sección de
  // esta clínica que se sincroniza, sin cambios pendientes de subir: su copia buena está en la nube
  // y vuelve a bajar al abrir. Nunca los registros internos (__dirty__, __base_), ni lo local-only.
  function evictable(fullKey) {
    if (!state.clinicId || typeof fullKey !== 'string') return false;
    var pre = 'jcm_' + state.clinicId + '_';
    if (fullKey.indexOf(pre) !== 0) return false;
    var k = fullKey.slice(pre.length);
    if (!k || k.indexOf('__') === 0 || NO_SYNC[k]) return false;
    if (pendingPush[k] != null || inFlight[k] || isDirty(k)) return false;
    return true;
  }
  if (typeof window !== 'undefined') window.jcmEvictable = evictable;

  // La referencia de fusión (__base_<k>) solo vale si describe la MISMA versión que hay en disco.
  // Con el teléfono lleno no era así: la referencia (chica) sí cabía y se actualizaba, pero la agenda
  // (grande) no, y en disco quedaba la vieja. Al reabrir, una cita agregada sobre esa agenda vieja se
  // fusionaba contra una referencia nueva, y las citas que faltaban en la vieja se leían como "las
  // borré yo" → se borraban de la nube. Al entrar se comprueba la huella; si no calza (o es del
  // formato antiguo, sin huella), se descarta y la fusión queda en "unir sin borrar", que es segura.
  function validarBases() {
    Object.keys(MERGE_BY_ID).forEach(function (k) {
      try {
        var raw = getLocalSeguro(nsKey(baseKey(k)));
        if (raw == null) return;
        if (isDirty(k)) return; // cambios sin subir: lo local se adelantó a propósito, la base vale
        var b = null; try { b = JSON.parse(raw); } catch (e) {}
        var local = getLocalSeguro(nsKey(k));
        if (!b || Array.isArray(b) || local == null || b.fp !== huella(local)) {
          if (window.jcmStoreRemove) window.jcmStoreRemove(nsKey(baseKey(k)));
          else localStorage.removeItem(nsKey(baseKey(k)));
        }
      } catch (e) { noop(e); }
    });
  }

  function bindDB() {
    if (!window.DB || state.bound || !state.clinicId) return;
    validarBases();
    origK = window.DB._k.bind(window.DB);
    window.DB._k = nsKey;                 // todas las lecturas/escrituras quedan namespaced
    var origSet = window.DB.set.bind(window.DB);
    window.DB.set = function (k, v) {
      var r = origSet(k, v);
      if (!applyingRemote && !NO_SYNC[k]) pushKey(k, v);
      if (!applyingRemote && PUBLIC_TRIGGER[k]) { clearTimeout(pubTimer); pubTimer = setTimeout(publishProfile, 900); }
      return r;
    };
    var origDel = window.DB.del.bind(window.DB);
    window.DB.del = function (k) { origDel(k); if (!NO_SYNC[k]) pushKey(k, null); };
    state.bound = true;
  }

  // Claves con escritura local pendiente o fallida: NO deben ser sobrescritas por
  // la sincronización remota (evita perder datos como consentimientos si el push falla).
  var pendingPush = {}; // k -> JSON del valor local más reciente aún no confirmado en la nube
  var syncErrors = {};  // k -> { code, at } del último error de subida (para el diagnóstico)
  var lastSyncOk = 0;   // timestamp del último push confirmado

  // BLINDAJE (guard 1 MiB): Firestore RECHAZA cualquier documento > ~1 MiB. Como cada sección se
  // guarda como un blob único, la agenda/pacientes/caja crecen hasta toparlo y ahí el guardado en la
  // nube empieza a fallar. Antes eso quedaba oculto tras un toast tranquilizador (pérdida silenciosa).
  // Con esto avisamos ANTES, nombrando la sección, para archivar/pedir soporte a tiempo.
  var BIG_KEY_NAMES = {
    appointments: 'la agenda', patients: 'los pacientes', cash: 'la caja', cash_moves: 'la caja',
    inventory: 'el inventario', inv_items: 'el inventario', wa_conversations: 'las conversaciones',
    crm_leads: 'los contactos de marketing', lab_orders: 'las órdenes de laboratorio', users: 'los usuarios de la app'
  };
  var _bigWarned = {};
  function warnBigKey(k, bytes, critical) {
    var now = Date.now();
    if (now - (_bigWarned[k] || 0) < 3600000) return; // 1 aviso por sección por hora (sin spam)
    _bigWarned[k] = now;
    var name = BIG_KEY_NAMES[k] || ('"' + k + '"');
    var mb = (bytes / 1048576).toFixed(2);
    var msg = critical
      ? ('⚠ ' + name + ' llegó al límite de tamaño de la nube (' + mb + ' MB). Los cambios nuevos podrían NO guardarse en la nube. Contacta a soporte para archivar datos antiguos.')
      : ('Aviso: ' + name + ' está creciendo (' + mb + ' MB). Conviene archivar datos antiguos antes de llegar al límite. Avísale a soporte.');
    try { if (window.jcmToast) window.jcmToast(msg, critical ? 'error' : 'info'); else if (critical && window.alert) window.alert(msg); } catch (e) {}
    try { console.warn('[JCM] tamaño kv/' + k + ' = ' + mb + ' MB (' + bytes + ' bytes)'); } catch (e) {}
  }

  // ── FUSIÓN POR ELEMENTO ────────────────────────────────────────────────────────────────────
  // Cada sección se guarda como UN documento con la lista entera dentro. Subirla con set() es
  // "el último que escribe manda": si dos equipos tenían la agenda abierta y cada uno agrega una
  // cita, el segundo en subir borra la cita del primero, sin aviso. Estas claves se suben ahora
  // dentro de una transacción que fusiona la lista remota con la local, elemento por elemento.
  var MERGE_BY_ID = { appointments: 1, patients: 1, cash_moves: 1, cash: 1, inv_items: 1, inventory: 1, crm_leads: 1, lab_orders: 1, users: 1 };
  // Listas que nunca pueden perder más de la mitad de sus registros en una sola subida.
  var BULK_GUARD = { patients: 1, appointments: 1 };
  function idOf(o) { return (o && o.id != null) ? String(o.id) : null; }
  // Ids que tenía la lista la última vez que equipo y nube estaban de acuerdo. Sirve para
  // distinguir "esto lo agregó el otro equipo" de "esto lo borré yo" — sin esa referencia, una
  // unión ciega resucitaría lo borrado. Se guardan solo los ids (no los objetos): pesa poco.
  function baseKey(k) { return '__base_' + k; }
  // Huella barata (FNV-1a + largo) de la versión de la lista a la que corresponde la referencia.
  function huella(str) {
    str = String(str); var h = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return (h >>> 0).toString(36) + '.' + str.length;
  }
  function baseIds(k) {
    try {
      var r = getLocalSeguro(nsKey(baseKey(k)));
      if (!r) return null;
      var b = JSON.parse(r);
      if (Array.isArray(b)) return b;                       // formato antiguo (ya validado al entrar)
      return b && Array.isArray(b.ids) ? b.ids : null;
    } catch (e) { return null; }
  }
  function baseSave(k, arr) {
    if (!MERGE_BY_ID[k] || !Array.isArray(arr)) return;
    try {
      setLocalSeguro(nsKey(baseKey(k)), JSON.stringify({
        ids: arr.map(idOf).filter(function (x) { return x != null; }),
        fp: huella(JSON.stringify(arr))
      }));
    } catch (e) {}
  }
  function mergeById(local, remote, base) {
    if (!Array.isArray(local) || !Array.isArray(remote)) return Array.isArray(local) ? local : remote;
    var enBase = null;
    if (Array.isArray(base)) { enBase = Object.create(null); base.forEach(function (id) { enBase[String(id)] = 1; }); }
    var enRemoto = Object.create(null);
    remote.forEach(function (o) { var id = idOf(o); if (id) enRemoto[id] = 1; });
    var salida = [], puestos = Object.create(null);
    local.forEach(function (o) {
      var id = idOf(o);
      if (!id) { salida.push(o); return; }          // sin id no se puede casar: se conserva
      if (puestos[id]) return;
      puestos[id] = 1;
      // En ambos lados → se queda el local: es el cambio que el usuario acaba de hacer. (Si los dos
      // equipos tocaron EL MISMO registro a la vez, gana el último que sube; lo que ya no se pierde
      // es el trabajo sobre registros DISTINTOS, que era el caso que hacía desaparecer citas.)
      if (enRemoto[id]) { salida.push(o); return; }
      if (enBase && enBase[id]) return;             // estaba y el otro equipo lo borró
      salida.push(o);                               // nuevo aquí
    });
    remote.forEach(function (o) {
      var id = idOf(o);
      if (!id || puestos[id]) return;
      puestos[id] = 1;
      if (enBase && enBase[id]) return;             // estaba y lo borré yo
      salida.push(o);                               // lo agregó el otro equipo
    });
    return salida;
  }

  function pushKey(k, v, attempt) {
    if (!db || !state.clinicId) return;
    attempt = attempt || 0;
    pendingPush[k] = JSON.stringify(v == null ? null : v); // marca: hay cambio local sin confirmar
    setDirty(k, true); // persiste el "sin sincronizar" para que sobreviva a recargas
    clearTimeout(pushTimers[k]);
    pushPend[k] = { v: v, attempt: attempt };
    pushTimers[k] = setTimeout(function () { delete pushPend[k]; intentarPush(k, v, attempt); }, 600);
  }
  // Subidas esperando su pausa de 600 ms. Si el usuario minimiza Safari justo después de agendar,
  // iOS congela la página y el temporizador no corre; si además la cierra, la cita no llega a la
  // nube. Al pasar a segundo plano se suben YA.
  var pushPend = {};
  function subirYa() {
    Object.keys(pushPend).forEach(function (k) {
      var p = pushPend[k]; delete pushPend[k];
      clearTimeout(pushTimers[k]);
      try { intentarPush(k, p.v, p.attempt); } catch (e) { noop(e); }
    });
  }
  if (typeof window !== 'undefined') {
    document.addEventListener('visibilitychange', function () { if (document.hidden) subirYa(); });
    window.addEventListener('pagehide', subirYa);
  }

  // Ejecuta la subida real de una clave. Si ya hay una subida de ESTA MISMA clave en curso
  // (transacción/set esperando respuesta de red), no lanza una segunda en paralelo: se reintenta
  // más tarde. Ver el comentario junto a `inFlight` arriba para el porqué (evita el reintento por
  // conflicto de Firestore fusionando un valor viejo contra una base ya adelantada).
  function intentarPush(k, v, attempt) {
    if (inFlight[k]) { pushTimers[k] = setTimeout(function () { intentarPush(k, v, attempt); }, 300); return; }
    inFlight[k] = true;
    try {
      var snapshot = pendingPush[k]; // valor que estamos intentando subir
      var ref = db.collection('tenants').doc(state.clinicId).collection('kv').doc(k);
      var payloadStr = v == null ? null : JSON.stringify(v);
      // Guard 1 MiB: medimos el tamaño real y avisamos antes del límite de la nube.
      if (payloadStr != null) {
        try {
          var bytes = (typeof TextEncoder !== 'undefined') ? new TextEncoder().encode(payloadStr).length : payloadStr.length;
          if (bytes > 950000) warnBigKey(k, bytes, true);        // ~1 MiB: el guardado en nube va a fallar
          else if (bytes > 780000) warnBigKey(k, bytes, false);  // ~75%: avisar con tiempo
        } catch (e) {}
      }
      var op;
      if (payloadStr == null) {
        op = ref.delete();
      } else if (MERGE_BY_ID[k] && Array.isArray(v)) {
        // Transacción: lee lo que hay en la nube AHORA y sube la fusión, no un pisotón.
        op = db.runTransaction(function (tx) {
          return tx.get(ref).then(function (doc) {
            var remoto = null;
            try { var d = doc.exists ? doc.data() : null; remoto = (d && d.v != null) ? JSON.parse(d.v) : null; } catch (e2) { remoto = null; }
            var fusion = Array.isArray(remoto) ? mergeById(v, remoto, baseIds(k)) : v;
            // FRENO DE SEGURIDAD (13-dic-2026): un equipo cuya copia local quedó vacía (navegador
            // lleno: la "base" se guardó pero la lista no) subía [] y la fusión lo leía como "yo
            // borré todo" → vació los pacientes de la nube. Nunca se acepta una subida que deje
            // la lista en la nube con menos de la mitad de sus registros (pacientes/citas): se
            // aborta, no se toca la nube y este equipo vuelve a bajar lo real.
            if (BULK_GUARD[k] && Array.isArray(remoto) && remoto.length >= 5 && fusion.length < remoto.length * 0.5) {
              var errBulk = new Error('bulk-delete-blocked'); errBulk.code = 'bulk-delete-blocked';
              try { console.warn('[JCSAAS] Subida bloqueada de "' + k + '": dejaría ' + fusion.length + ' de ' + remoto.length + ' registros.'); } catch (e4) {}
              throw errBulk;
            }
            tx.set(ref, { v: JSON.stringify(fusion), _ts: Date.now() });
            return fusion;
          });
        }).then(function (fusion) {
          // Si la fusión trajo registros del otro equipo, este equipo se queda con el resultado
          // (si no, la próxima subida volvería a partir de una lista incompleta). Solo si el
          // usuario no escribió otra cosa entretanto — si escribió, manda lo suyo.
          try {
            if (pendingPush[k] === snapshot && fusion && fusion.length !== v.length) {
              applyingRemote = true;
              // Sin espacio aquí el daño es peor que no ver un cambio: este equipo se quedaría
              // con la lista incompleta y la próxima subida la propagaría, borrando de la nube
              // las citas del otro equipo. Si no cabe, se corta y se deja el aviso.
              var okFusion = setLocalSeguro(nsKey(k), JSON.stringify(fusion));
              applyingRemote = false;
              if (!okFusion) return;
              emit('jcsaas:data', {});
              if (k === 'appointments') emit('jcm:appts', {});
            }
            baseSave(k, fusion);
          } catch (e3) { applyingRemote = false; noop(e3); }
        });
      } else {
        op = ref.set({ v: payloadStr, _ts: Date.now() });
      }
      // Vigía: una operación que nunca responde (Firestore caído) dejaba inFlight[k] pegado para
      // siempre y TODAS las subidas siguientes de esa clave esperando detrás. A los 30 s se suelta
      // y se cuenta como error (queda pendiente y protegida, igual que cualquier fallo).
      var resuelta = false;
      var vigia = setTimeout(function () {
        if (resuelta) return;
        resuelta = true; inFlight[k] = false;
        syncErrors[k] = { code: 'timeout', at: Date.now() };
        if (attempt < 5) setTimeout(function () { if (pendingPush[k] === snapshot) intentarPush(k, v, attempt + 1); }, 2000);
      }, 30000);
      op.then(function () {
        clearTimeout(vigia);
        // Llegó tarde (el vigía ya la dio por fallida y hay un reintento en camino): solo se anota
        // el éxito; inFlight lo maneja el reintento, que vuelve a subir lo mismo sin daño.
        if (resuelta) { lastSyncOk = Date.now(); delete syncErrors[k]; return; }
        resuelta = true;
        inFlight[k] = false;
        // Confirmado en la nube: si no hubo otro cambio local entretanto, deja de protegerla.
        if (pendingPush[k] === snapshot) { delete pendingPush[k]; setDirty(k, false); }
        else {
          // Llegó una edición nueva mientras esta subida viajaba: subirla ahora, con el valor
          // MÁS RECIENTE de disco (no el `v` de esta llamada, que ya quedó atrás).
          try {
            var fresco = getLocalSeguro(nsKey(k));
            intentarPush(k, fresco == null ? null : JSON.parse(fresco), 0);
          } catch (e4) { noop(e4); }
        }
        lastSyncOk = Date.now(); delete syncErrors[k];
      }).catch(function (e) {
        clearTimeout(vigia);
        if (resuelta) return; // el vigía ya lo dio por fallido y programó el reintento
        resuelta = true;
        inFlight[k] = false;
        noop(e);
        var code = (e && e.code) || 'unknown';
        syncErrors[k] = { code: code, at: Date.now() };
        // Subida masiva bloqueada: la copia de ESTE equipo es la equivocada (vacía/incompleta).
        // No se reintenta ni se protege: se suelta y se baja lo que hay en la nube.
        if (code === 'bulk-delete-blocked') {
          if (pendingPush[k] === snapshot) { delete pendingPush[k]; setDirty(k, false); }
          try {
            ref.get().then(function (doc) {
              var d = doc.exists ? doc.data() : null; if (!d || d.v == null) return;
              var val = JSON.parse(d.v);
              applyingRemote = true;
              var okR = setLocalSeguro(nsKey(k), JSON.stringify(val));
              applyingRemote = false;
              if (okR) { baseSave(k, val); emit('jcsaas:data', {}); if (k === 'appointments') emit('jcm:appts', {}); }
            }).catch(noop);
          } catch (e5) { applyingRemote = false; noop(e5); }
          return;
        }
        // La data sigue a salvo en localStorage y protegida de sobrescritura. Reintentamos.
        if (attempt < 5) {
          setTimeout(function () { if (pendingPush[k] === snapshot) intentarPush(k, v, attempt + 1); }, Math.min(2000 * (attempt + 1), 15000));
        }
        // Aviso suave y tranquilizador (sin spam: 1 por tipo de error). NO se pierde nada.
        if (!pushKey._warnedCodes) pushKey._warnedCodes = {};
        if (!pushKey._warnedCodes[code]) {
          pushKey._warnedCodes[code] = true;
          var msg = 'Los datos están guardados en tu dispositivo local.';
          if (window.jcmToast) window.jcmToast(msg, 'info');
          else if (window.jcmError) window.jcmError(msg);
          setTimeout(function () { if (pushKey._warnedCodes) delete pushKey._warnedCodes[code]; }, 30000);
        }
      });
    } catch (e) { inFlight[k] = false; noop(e); }
  }

  // Trae todos los kv de la clínica → localStorage namespaced (para que DB.get síncrono funcione).
  function pullAll() {
    if (!db || !state.clinicId) return Promise.resolve();
    return db.collection('tenants').doc(state.clinicId).collection('kv').get().then(function (snap) {
      state.kvEmpty = snap.empty;
      applyingRemote = true;
      function aplicar(doc) {
        try {
          var data = doc.data();
          var val = data && data.v != null ? JSON.parse(data.v) : null;
          if (!guardarRemoto(doc.id, JSON.stringify(val))) return; // sin espacio: no marcar como sincronizado
          baseSave(doc.id, val); // referencia para fusionar: esto es lo que equipo y nube comparten
        } catch (e) { noop(e); }
      }
      // Tres pasadas, y el orden importa: si el navegador ya está lleno, escribir primero lo
      // normal haría fallar la agenda y los pacientes recién traídos (aplicar() se traga el error
      // y el usuario se queda mirando datos viejos). Así que primero se hace sitio y luego se
      // escribe. Los manifests van antes de todo porque son los que deciden qué sobra, y pesan nada.
      var viejos = [], resto = [];
      snap.forEach(function (doc) {
        if (pendingPush[doc.id] != null || isDirty(doc.id)) return; // conserva cambios locales sin sincronizar (también tras recargar)
        if (esConsentViejo(doc.id)) { viejos.push(doc); return; }
        if (doc.id.indexOf('pconsm_') === 0) { aplicar(doc); return; }
        resto.push(doc);
      });
      viejos.forEach(function (doc) {
        // Con todos los manifests ya en localStorage, aquí la respuesta es fiable.
        if (esConsentObsoleto(doc.id)) { try { localStorage.removeItem(nsKey(doc.id)); } catch (e) {} return; }
        aplicar(doc);
      });
      resto.forEach(aplicar);
      applyingRemote = false;
      // Poda horarios_dates (fechas pasadas se acumulaban para siempre, ver jcm_shared.js). Aquí
      // es el momento seguro: la clínica ya terminó de sincronizar, así que el mapa que se lee es
      // el real, no uno a medio bajar.
      try { if (window.jcmPodarHorariosDates) window.jcmPodarHorariosDates(); } catch (e2) {}
      // Poda del texto legal duplicado en consentimientos toxina/estándar (ver jcm_shared.js): igual
      // que arriba, corre acá porque ya bajó todo — cada write pasa por window.DB.set y por lo tanto
      // por pushKey, con la misma protección de fusión/reintento que el resto de la sincronización.
      try { if (window.jcmPodarTextoConsentimientos) window.jcmPodarTextoConsentimientos(); } catch (e3) {}
      emit('jcsaas:data', {});
    }).catch(function (e) { applyingRemote = false; noop(e); });
  }

  // Escucha cambios en vivo desde otros dispositivos de la misma clínica.
  function liveKv() {
    if (!db || !state.clinicId) return;
    if (unsubKv) { try { unsubKv(); } catch (e) {} }
    unsubKv = db.collection('tenants').doc(state.clinicId).collection('kv')
      .onSnapshot(function (snap) {
        var changed = false;
        var apptChanged = false; // rastrea si appointments cambió (para refrescar la agenda en tiempo real)
        applyingRemote = true;
        snap.docChanges().forEach(function (ch) {
          // No sobrescribir una clave con cambios locales pendientes o sin sincronizar (p. ej. un
          // consentimiento recién firmado): evita perder datos por el rollback de Firestore o tras recargar.
          if (pendingPush[ch.doc.id] != null || isDirty(ch.doc.id)) return;
          // Eco de una escritura propia todavía sin confirmar (ahora que la caché en disco está
          // activa, Firestore emite el cambio local al instante): ya lo tenemos, no hay que
          // reaplicarlo. Igual que hacía la capa antigua de jcm_cloud.js.
          try { if (ch.doc.metadata && ch.doc.metadata.hasPendingWrites) return; } catch (e) {}
          if (ch.type === 'removed') { if (window.jcmStoreRemove) window.jcmStoreRemove(nsKey(ch.doc.id)); else localStorage.removeItem(nsKey(ch.doc.id)); changed = true; return; }
          // Resto de la migración de consentimientos: no volver a bajarlo. Aquí el manifest ya está
          // en localStorage (lo dejó pullAll), así que la comprobación es fiable en una sola pasada.
          if (esConsentObsoleto(ch.doc.id)) { try { localStorage.removeItem(nsKey(ch.doc.id)); } catch (e) {} return; }
          try {
            var data = ch.doc.data();
            var val = data && data.v != null ? JSON.parse(data.v) : null;
            var cur = getLocalSeguro(nsKey(ch.doc.id));
            var next = JSON.stringify(val);
            baseSave(ch.doc.id, val); // referencia para fusionar (aunque el valor no haya cambiado)
            if (cur !== next) {
              // Este es el camino de tiempo real: por aquí entra la cita agendada en otro equipo.
              // Si no cabe, no se anuncia el cambio: la vista seguiría mostrando lo viejo y decir
              // que cambió solo provocaría un refresco que no refleja nada.
              if (!guardarRemoto(ch.doc.id, next)) return;
              changed = true;
              if (ch.doc.id === 'appointments') apptChanged = true;
            }
          } catch (e) { noop(e); }
        });
        applyingRemote = false;
        if (changed) emit('jcsaas:data', {});
        // Notifica al panel de escritorio y al móvil que hay citas nuevas (ej: agendadas desde otro dispositivo)
        if (apptChanged) {
          try { window.dispatchEvent(new Event('jcm:appts')); } catch (e) {}
          // Re-publica el perfil público para que la app y el link de reserva vean los slots ocupados actualizados
          clearTimeout(pubTimer); pubTimer = setTimeout(publishProfile, 900);
        }
      }, noop);
  }

  // Publica un perfil PÚBLICO y curado de la clínica (lo lee la app de pacientes
  // y la página de reserva). Solo datos públicos: nombre, marca, dirección,
  // horarios y precios; nunca pacientes/caja ni llaves/API.
  function publishProfile() {
    if (!db || !state.clinicId) return;
    var c = state.clinic || {};
    var cf = (window.DB && window.DB.cfg) ? window.DB.cfg() : {};
    var prof = {
      clinicId: state.clinicId,
      name: c.name || cf.clinic_name || 'Clínica',
      branding: c.branding || { name: c.name || 'Clínica' },
      addr: cf.clinic_addr || '',
      hours: cf.clinic_hours || '',
      wa: cf.wa_number || '',
      // Datos de transferencia que la clínica configura en el panel (se muestran en la reserva).
      pago: { banco: cf.pay_banco || '', titular: cf.pay_titular || '', rut: cf.pay_rut || '', tipo: cf.pay_tipo || '', numero: cf.pay_numero || '', email: cf.pay_email || '' },
      horarios: (window.DB && window.DB.get('horarios_v1')) || null,
      horariosDates: (window.DB && window.DB.get('horarios_dates')) || null,
      servicesOver: (window.DB && window.DB.get('services_over')) || null,
      // Servicios PROPIOS de la clínica (catálogo base si es la clínica base, o sus servicios creados).
      // La reserva directa (agendar.html) muestra SOLO estos, no el catálogo de otra clínica.
      services: (typeof window.clinicServiceList === 'function') ? window.clinicServiceList() : [],
      collabForm: (window.DB && window.DB.get('collab_form')) || null,
      // Equipo, para que la reserva directa deje elegir profesional. Se publican SOLO los campos
      // que esa página necesita — nombre, color y horario de atención. Nunca correo, teléfono, PIN
      // ni permisos: este documento es de lectura pública.
      team: (function () {
        var t = (window.DB && window.DB.get('team')) || [];
        if (!Array.isArray(t)) return [];
        return t.filter(function (m) { return m && m.name && m.active !== false; })
                .map(function (m) { return { id: m.id || m.name, name: m.name, color: m.color || '', horario: m.horario || null }; });
      })(),
      // Slots ocupados (expandidos por duración): un appointment de 60 min a las 13:00 bloquea
      // 13:00 y 13:30. La app pública los lee sin necesitar acceso al KV privado.
      busySlots: (function () {
        var today = new Date().toISOString().slice(0, 10);
        var appts = (window.DB && window.DB.get('appointments')) || [];
        var slots = [];
        appts.forEach(function (a) {
          if (!a.fecha || !a.time) return;
          if (a.fecha < today) return;
          if (a.status === 'anulada' || a.status === 'no_asistio' || a.status === 'cancelada') return;
          if (a.attended) return;
          var sp = a.time.split(':');
          var startMin = parseInt(sp[0]) * 60 + parseInt(sp[1]);
          var durMin = a.durMin || parseInt(a.dur) || 30;
          for (var t = startMin; t < startMin + durMin; t += 30) {
            var hh = Math.floor(t / 60), mm = t % 60;
            // `prof` viaja con cada hora ocupada: sin esto, la cita de UN profesional bloqueaba
            // esa hora para TODOS en la reserva directa. Vacío = cita sin profesional asignado.
            slots.push({ fecha: a.fecha, time: (hh < 10 ? '0' : '') + hh + ':' + (mm < 10 ? '0' : '') + mm, prof: (a.prof || '') });
          }
        });
        return slots;
      })(),
      updatedAt: Date.now()
    };
    try {
      db.collection('tenants').doc(state.clinicId).collection('public').doc('profile').set(prof).catch(noop);
    } catch (e) { noop(e); }
  }

  // Aplica un perfil público al estado local (JCDATA + window.DB).
  function applyPublicProfile(p, clinicId, firstLoad) {
    state.publicProfile = p;
    if (clinicId) state.clinicId = clinicId;
    if (p) {
      if (p.horarios && window.DB) { try { window.DB.set('horarios_v1', p.horarios); } catch (e) {} }
      if (p.horariosDates && window.DB) { try { window.DB.set('horarios_dates', p.horariosDates); } catch (e) {} }
      if (p.busySlots && window.DB) { try { window.DB.set('busySlots', p.busySlots); } catch (e) {} }
      if (window.JCDATA && window.JCDATA.rebuildSchedule) { try { window.JCDATA.rebuildSchedule(); } catch (e) {} }
    }
    if (firstLoad) emit('jcsaas:public', { clinicId: state.clinicId, profile: p });
    else emit('jcsaas:data', {});
  }

  var unsubPublic = null;
  // Modo PÚBLICO: carga el perfil de una clínica por su id (sin login) y suscribe en tiempo real.
  function loadPublic(clinicId) {
    if (unsubPublic) { try { unsubPublic(); } catch (e) {} unsubPublic = null; }
    var ref = db.collection('tenants').doc(clinicId).collection('public').doc('profile');
    var firstSnap = true;
    return new Promise(function (resolve) {
      unsubPublic = ref.onSnapshot(function (snap) {
        var p = snap.exists ? snap.data() : null;
        applyPublicProfile(p, clinicId, firstSnap);
        if (firstSnap) { firstSnap = false; resolve(p); }
      }, function (e) { noop(e); if (firstSnap) { firstSnap = false; resolve(null); } });
    });
  }

  // ── Carga del SDK de Firebase (compat, vía CDN — sin build) ───────────
  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej;
      document.head.appendChild(s);
    });
  }
  var V = '10.12.2';
  function initFirebase() {
    var scripts = [
      loadScript('https://www.gstatic.com/firebasejs/' + V + '/firebase-app-compat.js'),
      loadScript('https://www.gstatic.com/firebasejs/' + V + '/firebase-auth-compat.js'),
      loadScript('https://www.gstatic.com/firebasejs/' + V + '/firebase-firestore-compat.js'),
      loadScript('https://www.gstatic.com/firebasejs/' + V + '/firebase-storage-compat.js')
    ];
    // App Check (anti-abuso): solo se carga/activa si hay site key de reCAPTCHA v3 en la config.
    // El site key es público (va en el cliente). Mientras no exista, todo sigue igual.
    if (cfg && cfg.appCheckKey) scripts.push(loadScript('https://www.gstatic.com/firebasejs/' + V + '/firebase-app-check-compat.js'));
    return Promise.all(scripts).then(function () {
      fb = window.firebase;
      fb.initializeApp(cfg);
      if (cfg && cfg.appCheckKey) {
        try { fb.appCheck().activate(cfg.appCheckKey, true); } catch (e) { noop(e); }
      }
      auth = fb.auth();
      db = fb.firestore();
      // OFFLINE · Caché en disco (IndexedDB). Sin esto, abrir la app SIN SEÑAL se quedaba colgada:
      // resolver la clínica (users/{uid} + clinics/{id}) son lecturas a Firestore y, sin caché
      // persistente, en frío no hay de dónde leerlas. Con la caché en disco esas lecturas se
      // resuelven al instante desde el dispositivo y además Firestore encola por su cuenta las
      // escrituras hechas sin señal y las sube cuando vuelve. `synchronizeTabs` permite tener el
      // panel abierto en varias pestañas; si el navegador no lo soporta, se sigue sin caché (la
      // app funciona igual, solo pierde el arranque offline) — nunca debe romper el arranque.
      try {
        // SIN synchronizeTabs (10-dic-2026): ese modo coordina las pestañas escribiendo en
        // localStorage, y con localStorage lleno (iPhone, y Chrome a 10/10 MB) esas escrituras
        // fallan y Firestore muere con "INTERNAL ASSERTION FAILED: Unexpected state": deja de subir
        // y de recibir en silencio — las citas del celular no llegaban a la nube. En modo una sola
        // pestaña la coordinación es en memoria; una 2ª pestaña cae a caché en memoria (funciona).
        db.enablePersistence().catch(function (e) { noop(e); });
      } catch (e) { noop(e); }
      try { storage = fb.storage(); } catch (e) { noop(e); }
      try { auth.setPersistence(fb.auth.Auth.Persistence.LOCAL); } catch (e) {}
    });
  }

  // ── Resolver clínica activa tras login ────────────────────────────────
  function loadUserClinic(user) {
    return db.collection('users').doc(user.uid).get().then(function (uDoc) {
      if (!uDoc.exists) return null;
      var u = uDoc.data();
      return db.collection('clinics').doc(u.clinicId).get().then(function (cDoc) {
        return { clinicId: u.clinicId, role: u.role || 'staff', perms: u.perms || null, name: u.name || '', clinic: cDoc.exists ? cDoc.data() : null };
      });
    });
  }

  function loadUserClinicRetry(user, tries) {
    return loadUserClinic(user).then(function (info) {
      if (!info && tries > 0) {
        return new Promise(function (res) { setTimeout(res, 700); }).then(function () {
          return loadUserClinicRetry(user, tries - 1);
        });
      }
      return info;
    });
  }

  // OFFLINE · Sesión recordada en el dispositivo (clínica, rol y permisos del último login que sí
  // llegó al servidor), por uid. Es lo que permite ABRIR LA APP SIN SEÑAL: resolver la clínica son
  // dos lecturas a Firestore y sin red se quedaban esperando para siempre, dejando la pantalla de
  // carga colgada. Con esto se entra al instante con lo último conocido y, cuando vuelve la señal,
  // se confirma contra el servidor. Se borra al cerrar sesión, junto con los datos clínicos.
  function sessKey(uid) { return 'jcm_sess_' + uid; }
  // Prioridad en disco: sin la sesión recordada, cada entrada esperaba a bajar TODA la clínica
  // (~10 MB) antes de mostrar el panel. Con el navegador lleno no se guardaba nunca → login lento.
  function sessSave(uid, info) { try { setLocalSeguro(sessKey(uid), JSON.stringify(info), true); } catch (e) {} }
  function sessLoad(uid) { try { var r = getLocalSeguro(sessKey(uid)); return r ? JSON.parse(r) : null; } catch (e) { return null; } }

  function onAuthChange(user) {
    if (!user) {
      var prev = state.user && state.user.uid;
      teardown();
      if (prev) { try { localStorage.removeItem(sessKey(prev)); } catch (e) {} }
      state.user = null; state.clinicId = null; state.clinic = null; state.role = null; state.perms = null;
      fire(null);
      return;
    }
    state.user = user;

    var aplicada = null; // clinicId ya activo (venga de la caché o del servidor)
    function aplicar(info, deCache, sinAvisar) {
      if (!info || !info.clinicId) return;
      if (aplicada && aplicada !== info.clinicId) state.bound = false; // cambió de clínica → re-bindear
      var yaEstaba = aplicada === info.clinicId;
      aplicada = info.clinicId;
      state.clinicId = info.clinicId; state.clinic = info.clinic;
      state.role = info.role; state.perms = info.perms; state.userName = info.name;
      bindDB();
      idleStart(); // SEG · temporizador de inactividad (4 h) con la sesión ya resuelta
      // Si el servidor confirma exactamente lo mismo que ya estábamos usando, no se vuelve a
      // avisar: re-emitir haría re-montar el panel entero por nada.
      if (!yaEstaba && !sinAvisar) fire({ user: user, clinicId: info.clinicId, clinic: info.clinic, role: info.role, fromCache: !!deCache });
    }

    // 1) Entrada inmediata con la sesión recordada — funciona con señal o sin ella.
    var cache = sessLoad(user.uid);
    if (cache && cache.clinicId) { aplicar(cache, true); liveKv(); flushDirty(); }

    // 2) En paralelo, confirmar contra el servidor. Reintenta: al registrarse, Auth avisa del
    //    usuario ANTES de que se escriban los docs clinics/{}/users/{}.
    loadUserClinicRetry(user, 5).then(function (info) {
      if (!info) { // usuario auth sin clínica (registro realmente incompleto)
        if (aplicada) return; // ya estamos trabajando con la caché: no cortar la sesión
        fire({ user: user, clinic: null, incomplete: true });
        return;
      }
      sessSave(user.uid, info);
      var cambio = aplicada !== info.clinicId;
      if (cache) {
        // Ya se entró con la sesión recordada: el servidor solo confirma y refresca por detrás.
        aplicar(info, false);
        pullAll().then(function () {
          if (cambio) liveKv();
          flushDirty(); // sube lo que quedó pendiente de sesiones anteriores
          setTimeout(publishProfile, 1500); // publica/actualiza el perfil público de la clínica
        });
      } else {
        // Sin sesión recordada. Si este equipo YA tiene datos de esta clínica (la sesión no se
        // pudo guardar, p. ej. por navegador lleno), se entra al tiro como con la caché: esperar a
        // bajar toda la clínica superaba los 8 s y la pantalla decía "tardando más de lo normal".
        aplicar(info, false, true);
        var hayLocal = false;
        try { hayLocal = getLocalSeguro(nsKey('appointments')) != null || getLocalSeguro(nsKey('patients')) != null; } catch (e) {}
        if (hayLocal) {
          fire({ user: user, clinicId: info.clinicId, clinic: info.clinic, role: info.role, fromCache: true });
          pullAll().then(function () { liveKv(); flushDirty(); setTimeout(publishProfile, 1500); });
          return;
        }
        // PRIMER arranque en este equipo: no hay nada guardado que mostrar, así que se entra
        // cuando los datos ya bajaron — igual que antes, sin parpadeo de panel vacío.
        pullAll().then(function () {
          liveKv();
          flushDirty();
          setTimeout(publishProfile, 1500);
          fire({ user: user, clinicId: info.clinicId, clinic: info.clinic, role: info.role });
        });
      }
    }).catch(function (e) {
      noop(e);
      if (aplicada) return; // sin señal pero con sesión recordada: se sigue trabajando local
      // No dejar la pantalla de login colgada para siempre si algo falló (red, permisos, etc.).
      fire({ user: user, clinic: null, incomplete: true, error: true });
    });
  }

  function teardown() {
    if (unsubKv) { try { unsubKv(); } catch (e) {} unsubKv = null; }
    if (unsubPublic) { try { unsubPublic(); } catch (e) {} unsubPublic = null; } // fuga leve: listener que quedaba vivo tras el logout
    idleStop();
    state.bound = false; // se re-bindea al próximo login (el namespace cambia)
    // Nota: no restauramos DB._k porque al cerrar sesión se vuelve a la pantalla de login.
    wipeLocalClinicData();
  }

  // SEG · Al cerrar sesión hay que BORRAR los datos clínicos del dispositivo. Antes teardown() solo
  // desuscribía el listener, así que en el disco quedaban en claro y para siempre: patients,
  // appointments, phist_<id> (historial), pcons_<id> (consentimientos con firmas base64), cash e
  // inventory. Cualquiera con acceso físico al equipo de recepción —o un profesional al que ya le
  // revocaron el acceso— los leía con un localStorage.getItem.
  // Importante: NO se borra si quedan bloques sin subir a la nube (__dirty__), porque en ese caso
  // el dispositivo es la única copia y borrar sería perder datos clínicos. En ese caso se avisa.
  function wipeLocalClinicData() {
    try {
      var pre = 'jcm_' + (state.clinicId ? state.clinicId + '_' : '');
      if (!state.clinicId) return; // sin clínica resuelta no tocamos nada
      var pend = 0;
      try { pend = Object.keys(dirtyAll() || {}).length; } catch (e) { pend = 0; }
      if (pend > 0) {
        try {
          if (window.jcmError) window.jcmError('Quedaron ' + pend + ' bloque(s) sin subir a la nube. Se conservan en este dispositivo: vuelve a entrar con internet para completar la sincronización antes de usar otro equipo.');
          else alert('Quedaron ' + pend + ' bloque(s) sin subir a la nube; se conservan en este dispositivo.');
        } catch (e) {}
        return;
      }
      // Regla: NUNCA borrar algo que no tenga copia en la nube. Las claves NO_SYNC (admin_pass,
      // saas_ns, etc.) viven solo en este dispositivo, así que borrarlas sería una pérdida
      // irrecuperable — y además no son datos clínicos, que es lo que este borrado protege.
      var kill = [];
      Object.keys(localStorage).forEach(function (full) {
        if (full.indexOf(pre) !== 0) return;
        var k = full.slice(pre.length);
        if (NO_SYNC[k]) return;
        kill.push(full);
      });
      kill.forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} });
    } catch (e) { /* nunca bloquear el logout por esto */ }
  }

  // ── API: registro / login ─────────────────────────────────────────────
  function slug(s) {
    return (s || 'clinica').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 28) || 'clinica';
  }

  function register(opts) {
    opts = opts || {};
    var name = (opts.clinicName || '').trim();
    var email = (opts.email || '').trim().toLowerCase();
    var pass = opts.password || '';
    if (name.length < 2) return Promise.reject({ msg: 'Ingresa el nombre de la clínica.' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return Promise.reject({ msg: 'Correo no válido.' });
    if (pass.length < 6) return Promise.reject({ msg: 'La contraseña debe tener al menos 6 caracteres.' });

    return ready.then(function () {
      return auth.createUserWithEmailAndPassword(email, pass);
    }).then(function (cred) {
      var uid = cred.user.uid;
      var clinicId = slug(name) + '-' + uid.slice(0, 6);
      var now = Date.now();
      var clinic = {
        id: clinicId, name: name, ownerUid: uid, ownerEmail: email,
        // La cuenta nace PENDIENTE: no puede usar el panel hasta que el super-admin la apruebe
        // desde /admin. La prueba (trial) recién arranca al aprobar. Evita registros ilimitados.
        plan: 'pending', trialEnds: 0,
        createdAt: now, branding: { name: name }
      };
      return db.collection('clinics').doc(clinicId).set(clinic).then(function () {
        return db.collection('users').doc(uid).set({ clinicId: clinicId, role: 'owner', email: email, createdAt: now });
      }).then(function () {
        return { clinicId: clinicId, clinic: clinic };
      });
    });
  }

  function login(email, password) {
    return ready.then(function () {
      return auth.signInWithEmailAndPassword((email || '').trim().toLowerCase(), password || '');
    });
  }
  function logout() { return ready.then(function () { return auth.signOut(); }); }

  // SEG · Idle-timeout REAL. El panel decía "Sesión protegida · expira en 4 horas de inactividad"
  // pero no existía ningún temporizador: la persistencia es LOCAL, así que la sesión quedaba
  // abierta indefinidamente. En un PC compartido de recepción eso deja las fichas médicas a la
  // vista de cualquiera. Ahora la frase es cierta: 4 h sin actividad → cierre de sesión.
  var IDLE_MS = 4 * 60 * 60 * 1000;
  var _idleAt = Date.now(), _idleTimer = null;
  function idleTouch() { _idleAt = Date.now(); }
  function idleCheck() {
    if (!state.clinicId) return;                 // sin sesión activa no hay nada que cerrar
    if (Date.now() - _idleAt < IDLE_MS) return;
    try { if (window.jcmToast) window.jcmToast('Sesión cerrada por inactividad.', 'info'); } catch (e) {}
    idleStop();
    logout().then(function () { try { location.reload(); } catch (e) {} });
  }
  function idleStart() {
    if (_idleTimer) return;
    idleTouch();
    ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll', 'visibilitychange'].forEach(function (ev) {
      try { window.addEventListener(ev, idleTouch, { passive: true }); } catch (e) {}
    });
    _idleTimer = setInterval(idleCheck, 60000); // se comprueba cada minuto
  }
  function idleStop() {
    if (_idleTimer) { clearInterval(_idleTimer); _idleTimer = null; }
    ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll', 'visibilitychange'].forEach(function (ev) {
      try { window.removeEventListener(ev, idleTouch); } catch (e) {}
    });
  }
  function resetPassword(email) {
    var e = (email || '').trim().toLowerCase();
    // Primero el correo propio (Resend, mejor entregabilidad). Si el endpoint no responde OK,
    // cae al correo nativo de Firebase para no dejar al usuario sin recuperación.
    function fbReset() { return ready.then(function () { return auth.sendPasswordResetEmail(e); }); }
    try {
      return fetch('/api/reset-password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: e }) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, d: d }; }); })
        .then(function (res) { if (res.ok && res.d && res.d.ok) return true; return fbReset(); })
        .catch(function () { return fbReset(); });
    } catch (x) { return fbReset(); }
  }
  function fire(payload) {
    settled = true; lastPayload = payload;
    authCbs.forEach(function (cb) { try { cb(payload); } catch (e) {} });
    emit('jcsaas:auth', payload || { user: null, clinic: null });
  }
  function onAuth(cb) {
    if (typeof cb !== 'function') return;
    authCbs.push(cb);
    if (settled) setTimeout(function () { try { cb(lastPayload); } catch (e) {} }, 0);
  }

  // Estado de acceso (prueba / activo / vencido) — para gatear el panel.
  function access() {
    var c = state.clinic;
    if (!c) return { ok: false, status: 'none' };
    if (c.plan === 'pending') return { ok: false, status: 'pending' }; // esperando aprobación del super-admin
    if (c.plan === 'rejected') return { ok: false, status: 'rejected' };
    if (c.plan === 'active' || c.plan === 'comp') return { ok: true, status: 'active', plan: c.plan };
    if (c.plan === 'trial') {
      var left = Math.ceil(((c.trialEnds || 0) - Date.now()) / 86400000);
      if (left > 0) return { ok: true, status: 'trial', daysLeft: left };
      return { ok: false, status: 'trial_expired' };
    }
    if (c.plan === 'suspended') return { ok: false, status: 'suspended' };
    return { ok: false, status: c.plan || 'unknown' };
  }

  // Migra los datos locales actuales (clínica mono-tenant "jcm_*" sin namespace)
  // al espacio de la clínica recién creada, y los sube a Firestore. Úsalo una vez
  // tras el primer registro del dueño original (JC Medical).
  function migrateLocal() {
    if (!state.clinicId) return Promise.reject({ msg: 'Inicia sesión primero.' });
    var moved = 0;
    try {
      Object.keys(localStorage).forEach(function (full) {
        if (full.indexOf('jcm_') !== 0) return;
        var k = full.slice(4);
        // Saltar las que ya tienen prefijo de clínica o claves locales/sesión.
        if (k.indexOf(state.clinicId + '_') === 0) return;
        if (NO_SYNC[k]) return;
        var raw = localStorage.getItem(full);
        setLocalSeguro(nsKey(k), raw);
        try { pushKey(k, JSON.parse(raw)); } catch (e) {}
        moved++;
      });
    } catch (e) { return Promise.reject(e); }
    emit('jcsaas:data', {});
    return Promise.resolve({ moved: moved });
  }

  // ¿Hay datos de una clínica guardados en este equipo SIN namespace (de la
  // época mono-clínica)? Sirve para ofrecer migrarlos al entrar por primera vez.
  function hasLegacyData() {
    var keys = ['appointments', 'patients', 'config', 'bookings', 'inventory', 'cash_moves', 'consents', 'services_over', 'team', 'horarios_v1'];
    for (var i = 0; i < keys.length; i++) {
      var v = localStorage.getItem('jcm_' + keys[i]);
      if (v && v !== 'null' && v !== '{}' && v !== '[]' && v !== '""') return true;
    }
    return false;
  }

  // ── Utilidades ────────────────────────────────────────────────────────
  function emit(name, detail) { try { window.dispatchEvent(new CustomEvent(name, { detail: detail })); } catch (e) {} }
  function noop(e) { if (e) { try { console.warn('[JCSAAS]', e.code || e.message || e); } catch (_) {} } }

  // ── Arranque ──────────────────────────────────────────────────────────
  // El panel móvil del equipo (/movil) trae ?c= para saber la clínica, pero NECESITA login:
  // no es modo público. Sin esta excepción se quedaba pegado en "Entrando…".
  var isTeamPanel = (function () { try { return /^\/movil(\/|$)/.test(location.pathname || ''); } catch (e) { return false; } })();
  var ready;
  if (!CONFIGURED) {
    ready = Promise.resolve(false); // modo local (mono-clínica) como hoy
  } else if (urlC && !isTeamPanel) {
    // App de pacientes / reserva de una clínica concreta (solo lectura, sin login).
    state.mode = 'public';
    ready = initFirebase().then(function () { return loadPublic(urlC); }).then(function () { return true; })
      .catch(function (e) { noop(e); state.enabled = false; return false; });
  } else {
    ready = initFirebase().then(function () {
      auth.onAuthStateChanged(onAuthChange);
      return true;
    }).catch(function (e) { noop(e); state.enabled = false; return false; });
  }
  // OFFLINE · Reintento de subida. El evento 'online' por sí solo NO alcanza en el celular: iOS no
  // siempre lo dispara al salir del modo avión o al recuperar cobertura, y navigator.onLine dice
  // "true" con wifi conectado aunque no haya internet de verdad. Por eso se reintenta también:
  //   · al volver a primer plano (el caso real: guardas en el gimnasio y abres la app al salir),
  //   · cada 60 s mientras quede algo sin subir — barato, porque solo corre si hay pendientes.
  // Si Firestore muere igual (error interno del SDK), ya no sube ni baja nada hasta recargar. Antes
  // eso pasaba en silencio; ahora se avisa una vez para que se recargue la página.
  if (typeof window !== 'undefined') {
    var _rotoAvisado = false;
    var _alRomperse = function (msg) {
      if (_rotoAvisado || String(msg || '').indexOf('INTERNAL ASSERTION FAILED') < 0) return;
      _rotoAvisado = true; state.firestoreRoto = true;
      try { console.error('[JCM] Firestore se detuvo: ' + msg); } catch (e) {}
      try {
        var t = 'Se perdió la conexión con la nube. Recarga la página para seguir sincronizando (lo que guardaste sigue en este equipo).';
        if (window.jcmToast) window.jcmToast(t, 'error'); else if (window.alert) window.alert(t);
      } catch (e) {}
    };
    window.addEventListener('error', function (ev) { _alRomperse((ev && (ev.message || (ev.error && ev.error.message))) || ''); });
    window.addEventListener('unhandledrejection', function (ev) { _alRomperse((ev && ev.reason && (ev.reason.message || ev.reason)) || ''); });
  }
  if (typeof window !== 'undefined') {
    var reintentar = function () { try { if (state.clinicId && Object.keys(dirtyAll()).length) flushDirty(); } catch (e) {} };
    window.addEventListener('online', reintentar);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) reintentar(); });
    setInterval(reintentar, 60000);
  }

  window.JCSAAS = {
    get enabled() { return state.enabled; },
    get mode() { return state.mode; },
    ready: ready,
    register: register,
    login: login,
    logout: logout,
    resetPassword: resetPassword,
    onAuth: onAuth,
    currentClinic: function () { return state.clinic; },
    currentClinicId: function () { return state.clinicId; },
    // Rol y permisos del usuario con sesión (multiusuario por clínica). Dueño = 'owner'/'staff'; profesional = 'professional'.
    currentRole: function () { return state.role || 'owner'; },
    currentPerms: function () { return state.perms || null; },
    currentUserName: function () { return state.userName || ''; },
    // Correo del usuario con sesión activa (para gating por cuenta). Vacío si no hay sesión.
    userEmail: function () { try { return (auth && auth.currentUser && auth.currentUser.email) ? ('' + auth.currentUser.email).trim().toLowerCase() : ''; } catch (e) { return ''; } },
    // ID token de Firebase del usuario logueado (para autenticar llamadas a /api/*). Corto (1h), no es secreto.
    idToken: function () { try { return (auth && auth.currentUser) ? auth.currentUser.getIdToken() : Promise.resolve(null); } catch (e) { return Promise.resolve(null); } },
    // Verifica la contraseña de la cuenta (re-autenticación) para confirmar acciones sensibles
    // (p. ej. borrar un movimiento de Caja). No cambia la sesión; solo valida. Devuelve Promise<bool>.
    verifyPassword: function (pass) {
      try {
        if (!auth || !auth.currentUser || !auth.currentUser.email || !pass) return Promise.resolve(false);
        var cred = fb.auth.EmailAuthProvider.credential(auth.currentUser.email, pass);
        return auth.currentUser.reauthenticateWithCredential(cred).then(function () { return true; }).catch(function () { return false; });
      } catch (e) { return Promise.resolve(false); }
    },
    // Cambia el correo de LA CUENTA (login) re-autenticando con la contraseña actual. Devuelve
    // Promise<{ok, verify?, error?}>. Si Firebase exige verificar el nuevo correo, envía un enlace
    // de verificación (verify:true) y el cambio se aplica al confirmarlo. Solo el dueño debería usarlo.
    changeEmail: function (newEmail, pass) {
      try {
        if (!auth || !auth.currentUser || !auth.currentUser.email) return Promise.resolve({ ok: false, error: 'No hay sesión activa.' });
        newEmail = ('' + (newEmail || '')).trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) return Promise.resolve({ ok: false, error: 'El correo nuevo no es válido.' });
        if (newEmail === ('' + auth.currentUser.email).trim().toLowerCase()) return Promise.resolve({ ok: false, error: 'Es el mismo correo actual.' });
        var mapErr = function (e) { var c = (e && e.code) || ''; return /wrong-password|invalid-credential/i.test(c) ? 'Contraseña incorrecta.' : /email-already-in-use/i.test(c) ? 'Ese correo ya está en uso por otra cuenta.' : /invalid-email/i.test(c) ? 'El correo nuevo no es válido.' : /requires-recent-login/i.test(c) ? 'Vuelve a iniciar sesión e inténtalo de nuevo.' : 'No se pudo cambiar el correo.'; };
        var cred = fb.auth.EmailAuthProvider.credential(auth.currentUser.email, pass);
        return auth.currentUser.reauthenticateWithCredential(cred).then(function () {
          return auth.currentUser.updateEmail(newEmail).then(function () {
            try { if (db && auth.currentUser.uid) db.collection('users').doc(auth.currentUser.uid).set({ email: newEmail }, { merge: true }); } catch (e) {}
            return { ok: true };
          }).catch(function (e) {
            // Firebase con "email enumeration protection" exige verificar el nuevo correo primero.
            if (auth.currentUser.verifyBeforeUpdateEmail) {
              return auth.currentUser.verifyBeforeUpdateEmail(newEmail).then(function () { return { ok: true, verify: true, email: newEmail }; }).catch(function (e2) { return { ok: false, error: mapErr(e2) }; });
            }
            return { ok: false, error: mapErr(e) };
          });
        }).catch(function (e) { return { ok: false, error: mapErr(e) }; });
      } catch (e) { return Promise.resolve({ ok: false, error: 'No se pudo cambiar el correo.' }); }
    },
    access: access,
    migrateLocal: migrateLocal,
    hasLegacyData: hasLegacyData,
    // ── Diagnóstico de sincronización ──────────────────────────────────────────
    // Tamaño de cada bloque de datos, cuáles están pendientes de subir y por qué.
    syncStatus: function () {
      var pre = 'jcm_' + (state.clinicId ? state.clinicId + '_' : '');
      var sizes = {}, errors = {};
      try {
        Object.keys(localStorage).forEach(function (full) {
          if (full.indexOf(pre) !== 0) return;
          var k = full.slice(pre.length);
          if (NO_SYNC[k] || k.indexOf('__dirty__') === 0) return;
          sizes[k] = (localStorage.getItem(full) || '').length; // bytes aprox (1 char ≈ 1 byte)
        });
      } catch (e) {}
      Object.keys(syncErrors).forEach(function (k) { errors[k] = syncErrors[k]; });
      return { clinicId: state.clinicId, dirty: Object.keys(dirtyAll()), errors: errors, sizes: sizes, lastOk: lastSyncOk, online: (typeof navigator !== 'undefined' ? navigator.onLine : true), limit: 1048576 };
    },
    // Reintenta subir TODO lo que quedó pendiente (seguro: solo empuja, no borra).
    retrySync: function () { try { flushDirty(); return true; } catch (e) { return false; } },
    // Secciones guardadas en el equipo que aún no están confirmadas en la nube. Versión barata de
    // syncStatus() (que además mide tamaños), pensada para que la UI la consulte cada pocos segundos.
    pendingKeys: function () { try { return Object.keys(dirtyAll()); } catch (e) { return []; } },
    isFreshClinic: function () { return state.kvEmpty; },
    getPublic: function () { return state.publicProfile || null; },
    publishProfile: publishProfile,
    bookingLink: function (cid) { return (window.jcmPubBase ? window.jcmPubBase() : location.origin) + '/reservar?c=' + (cid || state.clinicId || ''); },
    // Panel móvil del EQUIPO: usa el MISMO dominio del admin (location.origin, p. ej.
    // portal.medique.cl), no el público — así el login/App Check ya está habilitado y
    // la sesión iniciada se comparte (entra directo sin volver a iniciar sesión).
    mobileLink: function (cid) { return location.origin + '/movil?c=' + (cid || state.clinicId || ''); },
    // ── FIREBASE STORAGE: subida de imágenes clínicas ──
    // dataUrl: string "data:image/jpeg;base64,…" (ya comprimida/resized).
    // path:    ruta relativa dentro de la clínica, p. ej. "pId/imTimestamp.jpg".
    // Devuelve Promise<string> con la URL pública permanente de descarga.
    uploadImage: function (dataUrl, path) {
      if (!storage || !state.clinicId) return Promise.reject(new Error('Storage no disponible'));
      try {
        var parts = dataUrl.split(',');
        var mime = (parts[0].match(/:(.*?);/) || [])[1] || 'image/jpeg';
        var raw = atob(parts[1]), len = raw.length, arr = new Uint8Array(len);
        while (len--) arr[len] = raw.charCodeAt(len);
        var blob = new Blob([arr], { type: mime });
        var ref = storage.ref(state.clinicId + '/patients/' + path);
        // Reintenta ante fallos TRANSITORIOS (red); no reintenta si es de permiso (reglas de Storage).
        function attempt(n) {
          return ref.put(blob).then(function () { return ref.getDownloadURL(); })
            .catch(function (e) {
              var code = (e && e.code) || '';
              var permanent = code.indexOf('unauthorized') >= 0 || code.indexOf('unauthenticated') >= 0 || code.indexOf('invalid-argument') >= 0;
              if (n > 0 && !permanent) {
                return new Promise(function (res) { setTimeout(res, 1200); }).then(function () { return attempt(n - 1); });
              }
              throw e;
            });
        }
        return attempt(2);
      } catch (e) { return Promise.reject(e); }
    },
    deleteImage: function (path) {
      if (!storage || !state.clinicId) return Promise.resolve();
      try { return storage.ref(state.clinicId + '/patients/' + path).delete().catch(noop); } catch (e) { return Promise.resolve(); }
    },
    // La página de reserva (sin login) deja la reserva en la clínica activa (modo público).
    submitBooking: function (data) {
      if (!db || !state.clinicId) return Promise.reject({ msg: 'Clínica no disponible.' });
      var doc = { name: '', phone: '', email: '', proc: '', prof: '', fecha: '', time: '', dur: '', procs: [], note: '', source: 'web', createdAt: Date.now() };
      Object.keys(data || {}).forEach(function (k) { if (k in doc) doc[k] = data[k]; });
      return db.collection('tenants').doc(state.clinicId).collection('bookings').add(doc);
    },
    // La clínica (logueada) lee las reservas web PENDIENTES (no las ya importadas).
    fetchBookings: function () {
      if (!db || !state.clinicId) return Promise.resolve([]);
      return db.collection('tenants').doc(state.clinicId).collection('bookings').orderBy('createdAt', 'desc').limit(100).get()
        .then(function (s) { var a = []; s.forEach(function (d) { var b = d.data(); if (b.imported) return; a.push(Object.assign({ _id: d.id }, b)); }); return a; })
        .catch(function (e) { noop(e); return []; });
    },
    // Importa las reservas web a la agenda de la clínica (como citas pendiente_pago).
    // En vez de BORRARLAS (riesgo de pérdida si falla a mitad), las MARCA como importadas
    // y se filtran en lecturas futuras. Así nunca se pierde una reserva.
    importWebBookings: function () {
      if (!db || !state.clinicId || !window.DB) return Promise.resolve(0);
      var col = db.collection('tenants').doc(state.clinicId).collection('bookings');
      return col.orderBy('createdAt', 'asc').get().then(function (s) {
        if (s.empty) return 0;
        var appts = window.DB.get('appointments') || [];
        var seen = {}; appts.forEach(function (a) { if (a._bk) seen[a._bk] = 1; });
        var added = 0, toMark = [];
        s.forEach(function (d) {
          var b = d.data();
          if (b.imported) return;        // ya importada en una corrida anterior → ignorar
          toMark.push(d.id);             // marcar como importada (no borrar)
          if (seen[d.id]) return;        // ya está en la agenda (dedup por _bk) → marcar sin re-agregar
          var dayOff = 0;
          try { dayOff = Math.round((new Date(b.fecha + 'T00:00:00') - new Date().setHours(0, 0, 0, 0)) / 86400000); } catch (e) {}
          appts.push({
            // `prof`: el profesional que el paciente eligió en la reserva directa. Sin esto la cita
            // entraba sin dueño y caía siempre en la agenda del primero del equipo.
            id: 'web' + d.id, _bk: d.id, name: b.name || '', phone: b.phone || '', email: b.email || '', prof: b.prof || undefined,
            proc: b.proc || '', dur: b.dur || (window.JCDATA && window.JCDATA.procMin ? window.JCDATA.procMin(b.proc) + ' minutos' : '30 minutos'), durMin: parseInt(b.dur) || (window.JCDATA && window.JCDATA.procMin ? window.JCDATA.procMin(b.proc) : 30), fecha: b.fecha || '', time: b.time || '',
            day: dayOff, status: 'pendiente_pago', origen: 'Reserva web', ts: new Date(b.createdAt || Date.now()).toISOString()
          });
          added++;
        });
        if (added) window.DB.set('appointments', appts);
        toMark.forEach(function (id) { col.doc(id).update({ imported: true, importedAt: Date.now() }).catch(noop); });
        return added;
      }).catch(function (e) { noop(e); return 0; });
    },
    // ── COLABORACIONES (formulario público por clínica) ──
    collabLink: function (cid) { return (window.jcmPubBase ? window.jcmPubBase() : location.origin) + '/colaborar.html?c=' + (cid || state.clinicId || ''); },
    submitCollab: function (data) {
      if (!db || !state.clinicId) return Promise.reject({ msg: 'Clínica no disponible.' });
      var doc = { name: '', email: '', phone: '', kind: '', ig: '', tiktok: '', ciudad: '', redPrincipal: '', reach: '', views: '', audiencia: '', ofrece: '', proc: '', message: '', createdAt: Date.now() };
      Object.keys(data || {}).forEach(function (k) { if (k in doc) doc[k] = data[k]; });
      return db.collection('tenants').doc(state.clinicId).collection('collabs').add(doc);
    },
    // Importa colaboraciones web al panel (DB 'collabs'), dedup por id, sin borrarlas del servidor.
    importWebCollabs: function () {
      if (!db || !state.clinicId || !window.DB) return Promise.resolve(0);
      var col = db.collection('tenants').doc(state.clinicId).collection('collabs');
      return col.orderBy('createdAt', 'desc').limit(200).get().then(function (s) {
        if (s.empty) return 0;
        var list = window.DB.get('collabs') || [];
        var seen = {}; list.forEach(function (r) { if (r._wid) seen[r._wid] = 1; });
        var added = 0;
        s.forEach(function (d) {
          if (seen[d.id]) return;
          var b = d.data();
          list.unshift({ id: 'wc' + d.id, _wid: d.id, name: b.name || '', email: b.email || '', phone: b.phone || '', kind: b.kind || b.redPrincipal || 'Colaboración', ig: b.ig || '', tiktok: b.tiktok || '', ciudad: b.ciudad || '', redPrincipal: b.redPrincipal || '', reach: b.reach || '', views: b.views || '', audiencia: b.audiencia || '', ofrece: b.ofrece || '', proc: b.proc || '', message: b.message || '', status: 'nueva', ts: new Date(b.createdAt || Date.now()).toISOString() });
          added++;
        });
        if (added) window.DB.set('collabs', list);
        return added;
      }).catch(function (e) { noop(e); return 0; });
    },
    // ── APP USERS (pacientes registrados en la app de la clínica) ──
    // Mismo patrón que las reservas web: la app pública (sin login) CREA un doc en la colección
    // pública tenants/{cid}/appusers y el panel (logueado) lo importa a DB 'users'.
    // · Solo viajan datos de contacto: NUNCA la contraseña ni su hash/salt.
    // · Sin `points`: el bono de bienvenida lo pone el panel al importar (un alta anónima no
    //   puede fijar puntos). Antes se mandaba points: 500 y la regla exigía 0 → Firestore
    //   rechazaba el alta y el .catch(noop) lo escondía: "Usuarios registrados" vacío.
    // · add() con id aleatorio (no el teléfono): el alta es siempre un `create` y no sirve para
    //   averiguar desde fuera qué teléfonos ya están registrados. El dedup lo hace el import.
    // · El error NO se traga: se rechaza con { code, msg } para que la app lo muestre.
    submitAppUser: function (data) {
      if (!db || !state.clinicId) return Promise.reject({ code: 'not-ready', msg: 'La conexión con la clínica aún no está lista.' });
      data = data || {};
      function s(v, max) { return String(v == null ? '' : v).trim().slice(0, max); }
      var doc = {
        name: s(data.name, 119), phone: s(data.phone, 29), email: s(data.email, 159).toLowerCase(),
        created: s(data.created, 39) || new Date().toISOString(), createdAt: Date.now()
      };
      // SIN `source`: la regla PUBLICADA en Firebase (12-jul) solo acepta name/phone/email/points/
      // created/createdAt (hasOnly) y rechazaba el alta entera por ese campo extra ("permiso
      // denegado"). La regla nueva de firestore.rules también lo permite ausente.
      return db.collection('tenants').doc(state.clinicId).collection('appusers').add(doc)
        .then(function (ref) { return ref.id; })
        .catch(function (e) {
          var code = (e && e.code) || 'error';
          try { console.warn('[JCSAAS] submitAppUser falló:', code, e && e.message); } catch (x) {}
          var msg = code.indexOf('permission') >= 0 ? 'La clínica no aceptó el registro (permiso denegado).'
            : code.indexOf('app-check') >= 0 || code.indexOf('appCheck') >= 0 ? 'Falló la verificación anti-abuso (App Check).'
            : code.indexOf('unavailable') >= 0 ? 'Sin conexión con el servidor.'
            : 'No se pudo enviar el registro a la clínica.';
          throw { code: code, msg: msg };
        });
    },
    // La clínica (logueada) importa a DB 'users' las altas de la app que aún no importó.
    // Como importWebBookings: dedup (id de doc, teléfono y correo), MARCA imported:true y no borra.
    importWebAppUsers: function () {
      if (!db || !state.clinicId || !window.DB) return Promise.resolve(0);
      var col = db.collection('tenants').doc(state.clinicId).collection('appusers');
      return col.orderBy('createdAt', 'asc').limit(500).get().then(function (s) {
        if (s.empty) return 0;
        var users = window.DB.get('users') || [];
        var digits = function (p) { return String(p || '').replace(/\D/g, ''); };
        var byWid = {}, byPhone = {}, byEmail = {};
        users.forEach(function (u) {
          if (u._wid) byWid[u._wid] = 1;
          if (u.id) byWid[u.id] = 1; // importaciones antiguas usaban el id del doc tal cual
          var ph = digits(u.phone); if (ph.length >= 8) byPhone[ph] = 1;
          var em = String(u.email || '').trim().toLowerCase(); if (em) byEmail[em] = 1;
        });
        var pts = 500;
        try { var c = window.DB.cfg ? window.DB.cfg() : (window.DB.get('config') || {}); if (c && c.pts_start != null && !isNaN(+c.pts_start)) pts = +c.pts_start; } catch (e) {}
        var added = 0, toMark = [];
        s.forEach(function (d) {
          var b = d.data() || {};
          if (b.imported) return;          // ya importado en una corrida anterior
          toMark.push(d.id);               // se marca aunque sea duplicado (no se re-evalúa)
          var ph = digits(b.phone), em = String(b.email || '').trim().toLowerCase();
          if (byWid[d.id] || (ph.length >= 8 && byPhone[ph]) || (em && byEmail[em])) return;
          users.push({
            id: 'wa' + d.id, _wid: d.id, name: b.name || '', phone: b.phone || '', email: em,
            points: pts, bonus_given: true, created: b.created || new Date(b.createdAt || Date.now()).toISOString(),
            createdAt: b.createdAt || Date.now(), _source: 'web'
          });
          byWid[d.id] = 1; if (ph.length >= 8) byPhone[ph] = 1; if (em) byEmail[em] = 1;
          added++;
        });
        if (added) window.DB.set('users', users);
        toMark.forEach(function (id) { col.doc(id).update({ imported: true, importedAt: Date.now() }).catch(noop); });
        return added;
      }).catch(function (e) {
        try { console.warn('[JCSAAS] importWebAppUsers falló:', (e && e.code) || e); } catch (x) {}
        return 0;
      });
    },
    // ── RESEÑAS (formulario público por clínica) ──
    reviewLink: function (cid) { return (window.jcmPubBase ? window.jcmPubBase() : location.origin) + '/review.html?c=' + (cid || state.clinicId || ''); },
    submitReview: function (data) {
      if (!db || !state.clinicId) return Promise.reject({ msg: 'Clínica no disponible.' });
      var doc = { name: '', phone: '', stars: 0, comment: '', createdAt: Date.now() };
      Object.keys(data || {}).forEach(function (k) { if (k in doc) doc[k] = data[k]; });
      doc.stars = parseInt(doc.stars, 10) || 0;
      return db.collection('tenants').doc(state.clinicId).collection('reviews').add(doc);
    },
    importWebReviews: function () {
      if (!db || !state.clinicId || !window.DB) return Promise.resolve(0);
      var col = db.collection('tenants').doc(state.clinicId).collection('reviews');
      return col.orderBy('createdAt', 'desc').limit(200).get().then(function (s) {
        if (s.empty) return 0;
        var list = window.DB.get('reviews') || [];
        var seen = {}; list.forEach(function (r) { if (r._wid) seen[r._wid] = 1; });
        var added = 0;
        s.forEach(function (d) {
          if (seen[d.id]) return;
          var b = d.data();
          list.unshift({ id: 'wr' + d.id, _wid: d.id, name: b.name || '', phone: b.phone || '', stars: b.stars || 0, comment: b.comment || '', ts: new Date(b.createdAt || Date.now()).toISOString() });
          added++;
        });
        if (added) window.DB.set('reviews', list);
        return added;
      }).catch(function (e) { noop(e); return 0; });
    }
  };
})();
