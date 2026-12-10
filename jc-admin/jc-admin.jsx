/* ═══════════════ JC MEDICAL · PANEL CLÍNICO (shell) ═══════════════ */

function fmtTime(d) { return d.getHours().toString().padStart(2, "0") + ":" + d.getMinutes().toString().padStart(2, "0"); }
function mins(t) { const [h, m] = t.split(":").map(Number); return h * 60 + m; }

// Conteo animado de una cifra (0 → valor) para KPIs del rediseño lux. Acepta número o texto:
// si no es número finito lo muestra tal cual. `format` da el string final (p. ej. moneda).
// Respeta prefers-reduced-motion (salta directo al valor). ~700ms ease-out.
function CountUp({ value, format }) {
  var fmt = format || (n => Math.round(n).toLocaleString("es-CL"));
  var target = (typeof value === "number" && isFinite(value)) ? value : null;
  var [n, setN] = useState(target == null ? null : 0);
  useEffect(() => {
    if (target == null) return;
    var reduce = false; try { reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
    if (reduce || target === 0) { setN(target); return; }
    var t0 = 0, raf = 0, dur = 700;
    var step = ts => { if (!t0) t0 = ts; var p = Math.min(1, (ts - t0) / dur); var e = 1 - Math.pow(1 - p, 3); setN(target * e); if (p < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  if (target == null) return value;               // texto no numérico → tal cual
  return fmt(n == null ? target : n);
}

function nIcon(name, c) {
  const p = {
    resumen: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
    agenda: <><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M3 9h18M8 2v4M16 2v4" /></>,
    pacientes: <><circle cx="9" cy="8" r="3.2" /><path d="M3 20a6 6 0 0 1 12 0M16 11h5M18.5 8.5v5" /></>,
    pendientes: <><path d="M9 11l3 3 8-8" /><path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9" /></>,
    servicios: <><path d="M4 7h16M4 12h16M4 17h10" /></>,
    equipo: <><circle cx="9" cy="8" r="3" /><path d="M2 20a6 6 0 0 1 11 0M16 6a3 3 0 0 1 0 6M22 20a6 6 0 0 0-5-5.9" /></>,
    fidelidad: <><path d="M12 3l2.5 5 5.5.8-4 3.9 1 5.5-5-2.6-5 2.6 1-5.5-4-3.9 5.5-.8z" /></>,
    marketing: <><path d="M3 11v3a1 1 0 0 0 1 1h3l4 4V7L7 11H4a1 1 0 0 0-1 0z" /><path d="M16 9a3 3 0 0 1 0 6" /></>,
    integraciones: <><rect x="3" y="3" width="8" height="8" rx="2" /><rect x="13" y="3" width="8" height="8" rx="2" /><rect x="3" y="13" width="8" height="8" rx="2" /><path d="M17 13v8M21 17h-8" /></>,
    reportes: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>,
    colaboracion: <><path d="M16 4h2a2 2 0 0 1 2 2v14l-4-3H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /><path d="M9 4h6v4H9z" /></>,
    administracion: <><path d="M3 21h18M5 21V7l8-4 8 4v14M9 9h2M9 13h2M9 17h2M15 9h2M15 13h2M15 17h2" /></>,
    inventario: <><path d="M3 7l9-4 9 4-9 4-9-4zM3 7v10l9 4 9-4V7M12 11v10" /></>,
    caja: <><rect x="2.5" y="6" width="19" height="13" rx="2" /><path d="M2.5 10h19M6 15h4" /></>,
    config: <><circle cx="12" cy="12" r="3" /><path d="M19 12a7 7 0 0 0-.1-1l2-1.5-2-3.4-2.3 1a7 7 0 0 0-1.7-1l-.3-2.5h-4l-.3 2.5a7 7 0 0 0-1.7 1l-2.3-1-2 3.4 2 1.5a7 7 0 0 0 0 2l-2 1.5 2 3.4 2.3-1a7 7 0 0 0 1.7 1l.3 2.5h4l.3-2.5a7 7 0 0 0 1.7-1l2.3 1 2-3.4-2-1.5a7 7 0 0 0 .1-1z" /></>,
    appjcm: <><rect x="6" y="2" width="12" height="20" rx="3" /><path d="M10.5 18h3" /></>,
    dashboard: <><rect x="3" y="3" width="8" height="5" rx="1.5" /><rect x="3" y="11" width="8" height="10" rx="1.5" /><rect x="13" y="3" width="8" height="10" rx="1.5" /><rect x="13" y="16" width="8" height="5" rx="1.5" /></>,
    salaespera: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    automatizaciones: <><path d="M12 3a4 4 0 0 0-4 4v1H6a3 3 0 0 0 0 6h.5M12 3a4 4 0 0 1 4 4v1h2a3 3 0 0 1 0 6h-.5M9 21l3-3 3 3M12 11v7" /></>,
    agenteia: <><rect x="4" y="8" width="16" height="11" rx="3" /><path d="M12 8V5M9 13h.01M15 13h.01M2 13h2M20 13h2" /></>,
    sucursales: <><path d="M3 21h18M5 21V8l7-5 7 5v13M9 21v-5h6v5M9 11h.01M15 11h.01" /></>,
    crm: <><path d="M3 4h18M6 4v6l4 4v6l4-2v-4l4-4V4" /></>,
    tutoriales: <><circle cx="12" cy="12" r="9" /><path d="M10 8.5l5 3.5-5 3.5z" /></>,
    consentimientos: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M9 14l2 2 4-4" /></>,
    difusiones: <><path d="M3 11l16-6v14L3 13zM3 11v4M9 13v4a2 2 0 0 0 3 1.7" /></>,
    copilot: <><path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6zM18 14l.8 2.2L21 17l-2.2.8L18 20l-.8-2.2L15 17l2.2-.8z" /></>,
    fichaeditor: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 8h8M8 12h8M8 16h5" /></>,
    // ── Secciones nuevas (suite N1–N10) ──
    notasia: <><path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></>,
    resumenia: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h5M9 3h4v3H9z" /></>,
    contraloria: <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="M9 12l2 2 4-4" /></>,
    desempeno: <><path d="M4 20V4M4 20h16M8 20v-6M12 20V9M16 20v-9M20 20v-4" /></>,
    encuestas: <><path d="M12 3l2.5 5 5.5.8-4 3.9 1 5.5-5-2.6-5 2.6 1-5.5-4-3.9 5.5-.8z" /></>,
    chatinterno: <><path d="M8 10h8M8 14h5" /><path d="M21 11.5a8.5 8.5 0 0 1-12.5 7.5L3 20l1-5A8.5 8.5 0 1 1 21 11.5z" /></>,
    pagosgastos: <><path d="M12 3a9 9 0 1 0 9 9" /><path d="M12 3v9h9" /><path d="M12 12l6-6" /></>,
    remuneraciones: <><rect x="4" y="2" width="16" height="20" rx="2" /><path d="M8 6h8M8 10h2M12 10h4M8 14h2M12 14h4M8 18h4" /></>,
    laboratorios: <><path d="M9 2v6l-5 9a2 2 0 0 0 1.8 3h12.4A2 2 0 0 0 20 17l-5-9V2M8 2h8M7 14h10" /></>,
    convenios: <><path d="M8 12l2 2 4-4" /><path d="M2 12l4-4 3 2 3-3 3 3 3-2 4 4-4 4-3-2-3 3-3-3-3 2z" /></>,
    boletas: <><path d="M6 2h12v20l-3-2-3 2-3-2-3 2zM9 7h6M9 11h6M9 15h4" /></>,
    pagosonline: <><rect x="2.5" y="5" width="19" height="14" rx="2" /><path d="M2.5 9h19M6 15h4" /></>
  }[name];
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{p}</svg>;
}

// Normaliza texto para búsqueda: minúsculas + SIN tildes/diacríticos, para que
// "María" y "maria" (y cualquier mezcla de acentos en la base) se encuentren igual.
function jcmNorm(s) {
  return ("" + (s == null ? "" : s)).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}
// Coincidencia de paciente por PALABRAS SUELTAS (todas deben aparecer, en cualquier orden)
// e insensible a tildes: "juan p" encuentra "Juan Claudio Parra Perez". Busca en nombre,
// RUT, email y teléfono; los tokens numéricos también matchean contra RUT/teléfono sin formato.
function jcmPatientMatch(p, query) {
  var q = jcmNorm(query).trim();
  if (!q) return true;
  p = p || {};
  var hay = jcmNorm((p.name || "") + " " + (p.rut || "") + " " + (p.email || "") + " " + (p.phone || ""));
  var digits = ((p.rut || "") + (p.phone || "")).replace(/[^0-9kK]/g, "").toLowerCase();
  return q.split(/\s+/).every(function (tok) {
    if (hay.indexOf(tok) >= 0) return true;
    if (/^[0-9k.\-]+$/.test(tok)) { var d = tok.replace(/[^0-9k]/g, ""); return d && digits.indexOf(d) >= 0; }
    return false;
  });
}
if (typeof window !== "undefined") { window.jcmNorm = jcmNorm; window.jcmPatientMatch = jcmPatientMatch; }

/* Buscador directo de pacientes (barra superior, estilo Medique) */
function PatientSearch({ T, patients, onOpen, compact }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const res = q.trim() ? (patients || []).filter(p => jcmPatientMatch(p, q)).slice(0, 7) : [];
  // compact (lux): más chico + translúcido para integrarse a la página (sin barra oscura).
  const inpStyle = compact
    ? { width: "100%", fontFamily: T.sans, fontSize: 12, padding: "7px 12px 7px 30px", borderRadius: 999, border: "1px solid " + (T.dark ? "rgba(255,255,255,.13)" : "rgba(255,255,255,.6)"), background: T.dark ? "rgba(255,255,255,.07)" : "rgba(255,255,255,.5)", color: T.text, outline: "none", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)" }
    : { width: "100%", fontFamily: T.sans, fontSize: 12.5, padding: "8px 12px 8px 32px", borderRadius: 999, border: "1px solid " + T.chipBorder, background: T.chipBg, color: T.text, outline: "none" };
  return (
    <div style={{ position: "relative", flex: compact ? "0 1 240px" : 1, maxWidth: compact ? 240 : 320, minWidth: 140 }}>
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={T.textMute} strokeWidth="1.7" style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></svg>
      <input value={q} onChange={e => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)}
        type="search" name="jcm-buscar-paciente" autoComplete="off" data-nocap="" data-1p-ignore="true" data-lpignore="true"
        placeholder="Buscar pacientes…" style={inpStyle} />
      {open && res.length > 0 && (
        <div style={{ position: "absolute", top: "calc(100% + 6px)", left: 0, right: 0, background: T.surface, border: "1px solid " + T.line, borderRadius: 10, boxShadow: T.shadow, zIndex: 40, overflow: "hidden" }}>
          {/* onMouseDown (no onClick) porque el desplegable se cierra al perder el foco el input,
              antes de que llegara el click. El href deja que ⌘/Ctrl/central lo abran aparte. */}
          {res.map(p => (
            <a key={p.id} href={jcmPanelHref("pacientes", p.id)}
              onMouseDown={e => { if (!jcmPlainClick(e)) return; e.preventDefault(); onOpen(p.id); setQ(""); setOpen(false); }}
              onClick={e => { if (jcmPlainClick(e)) e.preventDefault(); }}
              style={{ width: "100%", boxSizing: "border-box", textAlign: "left", display: "block", padding: "9px 13px", border: "none", borderBottom: "1px solid " + T.line, background: "transparent", cursor: "pointer", textDecoration: "none", color: "inherit" }}>
              <div style={{ fontFamily: T.sans, fontSize: 12.5, fontWeight: 500, color: T.text }}>{p.name}</div>
              <div style={{ fontFamily: T.sans, fontSize: 10.5, color: T.textMute }}>{p.rut || p.phone || "Paciente"}</div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

const ADMIN_NAV = [
  { k: "dashboard", l: "Dashboard" },
  { k: "agenda", l: "Agenda" }, { k: "pacientes", l: "Pacientes" }, { k: "salaespera", l: "Sala de espera" }, { k: "pendientes", l: "Pendientes" }, { k: "caja", l: "Registro de Ventas" },
  { k: "inventario", l: "Inventario" }, { k: "servicios", l: "Tratamientos" }, { k: "equipo", l: "Equipo" }, { k: "sucursales", l: "Sucursales" }, { k: "marketing", l: "Marketing" },
  { k: "crm", l: "CRM · Embudo" }, { k: "difusiones", l: "Difusiones" }, { k: "fidelidad", l: "Fidelidad" }, { k: "colaboracion", l: "Colaboraciones" }, { k: "agenteia", l: "Agente IA" }, { k: "copilot", l: "Asistente IA" }, { k: "automatizaciones", l: "Automatizaciones" },
  { k: "resumen", l: "Resumen" },
  { k: "integraciones", l: "Integraciones" }, { k: "reportes", l: "Reportes" }, { k: "administracion", l: "Administración" }, { k: "consentimientos", l: "Consentimientos" }, { k: "fichaeditor", l: "Editor de Fichas" }, { k: "tutoriales", l: "Tutoriales" }, { k: "config", l: "Configuración" },
  // ── Suite nueva (N1–N10) ──
  // Notas Clínicas y Resumen Clínico se quitaron del menú: el dictado por voz vive ahora en la
  // ficha (Evaluación y plan) y el resumen IA vive en la pestaña "IA" de la ficha del paciente.
  // Contact Center se fusionó con Agente IA (mismo propósito, Agente IA era el completo) y
  // Reportes IA se fusionó dentro de Análisis → Reportes: ya no son secciones de nav aparte.
  // Contralor IA se fusionó DENTRO de Pendientes: sus alertas de calidad viven como pendientes
  // inteligentes en esa misma sección (PendientesView embebe ContraloriaView). Ya no es nav aparte.
  { k: "desempeno", l: "Panel de desempeño" }, { k: "encuestas", l: "Encuestas" }, { k: "chatinterno", l: "Chat interno" },
  // Flujo de caja se eliminó: Registro de Ventas ya muestra ingresos/egresos/neto y el mismo gráfico.
  { k: "pagosgastos", l: "Pagos y Gastos" }, { k: "remuneraciones", l: "Remuneraciones" }, { k: "laboratorios", l: "Laboratorios" }, { k: "convenios", l: "Convenios" }, { k: "boletas", l: "Boletas" }, { k: "pagosonline", l: "Pagos online" },
  // "App JC Medical" al FINAL (dentro de Sistema en el sidebar), a pedido del usuario: ya no es
  // acceso directo. Solo aparece en la clínica JC Medical (gateado por showJcApp).
  { k: "appjcm", l: "App JC Medical" }
];
// Secciones NUEVAS (suite N1–N10): visibles SOLO para Los Medique (preview) hasta el push global.
var NEW_SECT = { contraloria: 1, desempeno: 1, encuestas: 1, chatinterno: 1, pagosgastos: 1, remuneraciones: 1, laboratorios: 1, convenios: 1, boletas: 1, pagosonline: 1 };
// Encabezado de grupo del sidebar: la clave donde COMIENZA un grupo → su etiqueta (Área 1).
const SIDE_GROUP_HEAD = { dashboard: "Inicio", agenda: "Clínica", marketing: "Marketing & Ventas", resumen: "Análisis", administracion: "Sistema" };
// Sidebar: Inicio y Clínica quedan SIEMPRE desplegados (no colapsables). El resto (Marketing,
// Análisis, Sistema) arranca oculto y se despliega/oculta al clickear su encabezado; al salir el
// cursor vuelven a colapsarse para no tener una lista infinita.
const SIDE_LOCKED_OPEN = { "Inicio": true, "Clínica": true };
const SIDE_DEFAULT_COLLAPSED = { "Marketing & Ventas": true, "Análisis": true, "Sistema": true };
// Grupos de la barra superior (F8): juntar apartados similares en menús desplegables. IA en su propio grupo.
const NAV_TOP_GROUPS = [
  // Consentimientos y Editor de Fichas se movieron aquí (antes en "Sistema"), a pedido.
  // Tratamientos (servicios) entra a Clínica. Chat interno también.
  // Fidelidad y Colaboraciones pasaron a Marketing (son captación/retención), a pedido del usuario.
  { l: "Clínica", keys: ["servicios", "equipo", "sucursales", "inventario", "consentimientos", "fichaeditor", "chatinterno"] },
  { l: "Marketing", keys: ["marketing", "crm", "difusiones", "fidelidad", "colaboracion", "encuestas"] },
  // "Análisis" e "IA" se fusionan en un solo menú (a pedido del usuario).
  { l: "Análisis · IA", keys: ["resumen", "reportes", "desempeno", "agenteia", "copilot", "automatizaciones"] },
  // Registro de Ventas (caja) vuelve a ser acceso directo (pinned), no dentro de Gestión (a pedido del usuario).
  { l: "Gestión", keys: ["pagosgastos", "remuneraciones", "laboratorios", "convenios", "boletas", "pagosonline"] },
  // Integraciones baja a Sistema (antes en "Herramientas", eliminado). "App JC Medical" se movió aquí
  // (al final), fuera de los accesos directos, a pedido del usuario — solo aparece en la clínica
  // JC Medical (gateado por showJcApp en adminNavItems).
  { l: "Sistema", keys: ["administracion", "tutoriales", "config", "integraciones", "appjcm"] }
];
// Pestañas FIJAS de acceso rápido en la barra superior (las de uso diario: agenda del día, pacientes,
// recepción, pendientes urgentes y el vigilante IA). El resto vive agrupado en los desplegables.
const NAV_PINNED = ["dashboard", "agenda", "pacientes", "salaespera", "pendientes", "caja"];

// Al anular una cita: avisar al paciente por correo que quedó cancelada (si tiene email y la cita es
// de hoy o futura). Así el recordatorio previo queda "anulado" para el paciente. Best-effort, no bloquea.
function jcmCancelNotice(a) {
  try {
    if (!a || !window.mediqueEmail) return;
    var todayISO = new Date().toISOString().slice(0, 10);
    if (a.fecha && a.fecha < todayISO) return; // no avisar de citas pasadas
    var email = a.email;
    if (!email) { try { var pts = (window.DB && window.DB.get("patients")) || []; var p = pts.find(function (x) { return x.id === a.patId; }); email = p && p.email; } catch (e) {} }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return;
    var clinic = (function () { try { return (window.clinicName && window.clinicName()) || (window.DB && window.DB.cfg && window.DB.cfg().clinic_name) || "tu clínica"; } catch (e) { return "tu clínica"; } })();
    var nombre = (((a.name || "") + "").split(" ")[0]) || "";
    var cuando = (a.fecha || "") + (a.time ? " a las " + a.time : "");
    var text = "Hola " + nombre + ",\n\nTe informamos que tu cita en " + clinic + (cuando ? " (" + cuando + ")" : "") + " fue cancelada. Si deseas reagendar, responde este correo y coordinamos una nueva hora.\n\n— " + clinic;
    window.mediqueEmail({ to: ("" + email).trim(), subject: "Tu cita en " + clinic + " fue cancelada", text: text })
      .then(function (r) { try { if (r && r.ok) window.jcmToast && window.jcmToast("Se avisó al paciente por correo de la cancelación.", "ok"); } catch (e) {} }, function () {});
  } catch (e) {}
}

// La pestaña "App JC Medical" es exclusiva: solo se muestra en modo local (sin SaaS)
// o en clínicas con el flag jcApp activado (lo activa el super-admin). Las demás no la ven.
// ¿La clínica activa es Los Medique? (cuenta de pruebas del backlog Medique vs Clinera)
// Robusto: reconoce por ownerEmail de la clínica O por el correo de la sesión activa.
var LOS_MEDIQUE_EMAIL = "makikarenina06@gmail.com";
function isLosMedique() {
  // PUSH GLOBAL (2026-07-02): el rediseño premium está liberado para TODAS las clínicas.
  // Para volver a gatear solo a Los Medique, eliminar la línea `return true;` de abajo.
  return true;
  try {
    if (!(window.JCSAAS && window.JCSAAS.enabled)) return false;
    var owner = (((window.JCSAAS.currentClinic && window.JCSAAS.currentClinic()) || {}).ownerEmail || "").toString().trim().toLowerCase();
    var sess = (window.JCSAAS.userEmail && window.JCSAAS.userEmail()) || "";
    return owner === LOS_MEDIQUE_EMAIL || sess === LOS_MEDIQUE_EMAIL;
  } catch (e) { return false; }
}
// Suite N1–N10 (presupuesto, esquema facial, vademécum, panel Atenciones, etc.): YA liberada para
// TODAS las clínicas (antes era beta solo para Los Medique). Push global.
function jcmNewFeat() { return true; }
if (typeof window !== "undefined") window.jcmNewFeat = jcmNewFeat;
// ¿La clínica activa es una zona de pruebas privada del usuario? Cambios nuevos se gatean aquí
// primero para revisarlos (con datos/pacientes reales si se prueba en JC Medical) antes de
// liberarlos a todas las clínicas (mismo patrón que se usó con Los Medique). Reconoce DOS cuentas:
// medique.cl@gmail.com (clínica "Revisión Medique", vacía) y jc.skinlab@gmail.com (JC Medical, la
// clínica real del dueño con pacientes agendados — pedido explícito: probar ahí antes del global).
var JC_MEDICAL_EMAIL = "jc.skinlab@gmail.com";
function isMediqueAdminPreview() {
  try {
    if (!(window.JCSAAS && window.JCSAAS.enabled)) return false;
    var owner = (((window.JCSAAS.currentClinic && window.JCSAAS.currentClinic()) || {}).ownerEmail || "").toString().trim().toLowerCase();
    var sess = (window.JCSAAS.userEmail && window.JCSAAS.userEmail()) || "";
    return owner === SUPER_ADMIN_EMAIL || sess === SUPER_ADMIN_EMAIL || owner === JC_MEDICAL_EMAIL || sess === JC_MEDICAL_EMAIL;
  } catch (e) { return false; }
}
if (typeof window !== "undefined") window.isMediqueAdminPreview = isMediqueAdminPreview;
// Asistente IA (Copilot): a pedido, su configuración deja de ser "cada dueño configura el suyo" y
// pasa a ser EXCLUSIVA de la cuenta super-admin de la plataforma, que lo configura por todas las
// clínicas. En modo local (sin SaaS/login) se permite siempre, para poder probar la pantalla.
var SUPER_ADMIN_EMAIL = "medique.cl@gmail.com";
function jcmIsSuperAdmin() {
  try {
    if (!(window.JCSAAS && window.JCSAAS.enabled)) return true;
    return ((window.JCSAAS.userEmail && window.JCSAAS.userEmail()) || "") === SUPER_ADMIN_EMAIL;
  } catch (e) { return false; }
}
if (typeof window !== "undefined") window.jcmIsSuperAdmin = jcmIsSuperAdmin;
// Secciones NUEVAS del backlog: en SaaS solo visibles para Los Medique; en modo local, siempre (para probar).
var ADMIN_BETA_SECTIONS = { sucursales: 1, crm: 1, difusiones: 1, copilot: 1, consentimientos: 1, fichaeditor: 1, tutoriales: 1 };
// Permiso (PERM_SECCIONES de la ficha del profesional) → claves de sección que desbloquea.
var PERM_NAV = {
  // "salaespera" (Sala de espera) queda fuera a propósito: es una vista operativa de recepción,
  // no algo que un profesional individual deba ver — solo el dueño/staff la usa.
  "Agenda": ["agenda", "pendientes"],
  "Pacientes": ["pacientes"],
  // "equipo" y "sucursales" salen de aquí a propósito: dar "Servicios" a un profesional para que
  // mantenga el catálogo de tratamientos le abría también la administración del EQUIPO, donde
  // podía leer la clave personal de sus colegas —la misma que autoriza borrar sus sesiones
  // clínicas— y desactivarlos o eliminarlos. Pasan a "Configuración", que es del dueño.
  "Servicios": ["servicios"],
  "Inventario": ["inventario"],
  "Reportes": ["reportes", "resumen", "caja"],
  // "copilot" (Asistente IA) NO se incluye aquí a propósito: solo lo configura el dueño/admin
  // de la clínica, nunca un profesional aunque tenga el permiso "Marketing" activado.
  "Marketing": ["marketing", "crm", "difusiones", "agenteia", "automatizaciones", "fidelidad", "colaboracion"],
  "Configuración": ["config", "administracion", "consentimientos", "fichaeditor", "tutoriales", "integraciones", "equipo", "sucursales"]
};
function adminNavItems() {
  var showJcApp = !(window.JCSAAS && window.JCSAAS.enabled)
    || (((window.JCSAAS.currentClinic && window.JCSAAS.currentClinic()) || {}).jcApp === true);
  // Las secciones nuevas del backlog YA están liberadas para TODAS las clínicas (antes eran
  // beta solo para Los Medique). El push es global: quien tenga el código nuevo las ve.
  var beta = true;
  // Multiusuario: si el que inició sesión es PROFESIONAL, limita las secciones a sus permisos.
  // Solo se activa con role === 'professional'; el dueño (owner/staff) ve todo, sin cambios.
  var allowed = null;
  try {
    var role = (window.JCSAAS && window.JCSAAS.enabled && window.JCSAAS.currentRole) ? window.JCSAAS.currentRole() : 'owner';
    if (role === 'professional') {
      var perms = (window.JCSAAS.currentPerms && window.JCSAAS.currentPerms()) || {};
      // Un profesional NO ve Dashboard ni App JC Medical por defecto: son vistas de dueño
      // (cifras del negocio completo). Solo ve lo que sus permisos desbloquean vía PERM_NAV.
      allowed = {};
      Object.keys(PERM_NAV).forEach(function (p) { if (perms[p]) PERM_NAV[p].forEach(function (k) { allowed[k] = 1; }); });
    }
  } catch (e) { allowed = null; }
  // Suite nueva (Notas IA, Reportes IA, Contraloría, Desempeño, Encuestas, Chat interno, Pagos y
  // Gastos, Remuneraciones, Laboratorios, Convenios, Flujo de caja, Boletas, Pagos online): YA
  // liberada para TODAS las clínicas (antes era beta solo para Los Medique). Push global.
  var newBeta = true;
  return ADMIN_NAV.filter(function (n) {
    if (n.k === "appjcm" && !showJcApp) return false;
    if (n.k === "copilot" && !jcmIsSuperAdmin()) return false;
    if (ADMIN_BETA_SECTIONS[n.k] && !beta) return false;
    if (NEW_SECT[n.k] && !newBeta) return false;
    if (allowed && !allowed[n.k]) return false;
    return true;
  });
}
// SEG · ¿Puede la sesión actual RENDERIZAR esta sección? Se usa para gatear el árbol de vistas,
// no solo el menú. El redirect por useEffect no basta: corre DESPUÉS de pintar (la vista prohibida
// se monta un frame y sus datos quedan en el DOM) y además tenía un escape por `openPatient`, así
// que a un profesional sin el permiso Pacientes le bastaba abrir una cita desde la Agenda para ver
// la ficha clínica completa. Ojo: esto sigue siendo defensa de CLIENTE — el enforcement real es
// C-04 (permisos en el servidor); mientras eso no exista, los datos igual bajan al navegador.
function sectionAllowedFor(section) {
  try {
    var role = (window.JCSAAS && window.JCSAAS.enabled && window.JCSAAS.currentRole) ? window.JCSAAS.currentRole() : 'owner';
    if (role !== 'professional') return true;
    var perms = (window.JCSAAS.currentPerms && window.JCSAAS.currentPerms()) || {};
    var allowed = {};
    Object.keys(PERM_NAV).forEach(function (p) { if (perms[p]) PERM_NAV[p].forEach(function (k) { allowed[k] = 1; }); });
    return !!allowed[section];
  } catch (e) { return false; } // ante la duda, se niega
}
// Vista que reemplaza a cualquier sección sin permiso. No revela qué contiene la sección.
function SinPermisoView({ T }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "64px 24px", textAlign: "center" }}>
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke={T.textMute} strokeWidth="1.5">
        <rect x="3" y="11" width="18" height="10" rx="2" /><path d="M7 11V8a5 5 0 0 1 10 0v3" />
      </svg>
      <div style={{ fontFamily: T.serif, fontSize: 19, color: T.text, margin: "14px 0 6px" }}>Sin acceso a esta sección</div>
      <div style={{ fontFamily: T.sans, fontSize: 13, color: T.textMute, maxWidth: 380, lineHeight: 1.55 }}>
        Tu cuenta no tiene permiso para ver este contenido. Si lo necesitas, pídeselo al administrador de la clínica.
      </div>
    </div>
  );
}

// Aísla los datos por clínica. En SaaS, las clínicas parten VACÍAS (operacional);
// solo la clínica BASE (JC Medical) conserva sus servicios/equipo/inventario reales.
// Se ejecuta antes de montar el panel, así los seeds en memoria quedan neutralizados.
function scopeClinicData() {
  if (!(window.JCSAAS && window.JCSAAS.enabled)) return; // modo local → sin cambios
  var clinic = (window.JCSAAS.currentClinic && window.JCSAAS.currentClinic()) || {};
  var isBase = clinic.isBase === true || ((clinic.ownerEmail || "").toLowerCase() === "jc.skinlab@gmail.com");
  window.JCM_BASE = isBase;
  var D = window.JCDATA || {}, A = window.JCADMIN || {}, C = window.CADMIN || {};
  // Datos de la clínica (nombre/dirección/WhatsApp/horario): cada clínica tiene los suyos.
  // La base (JC Medical) recibe sus datos reales si aún no los tiene; las nuevas, solo su nombre.
  try {
    if (window.DB) {
      var cfg = window.DB.get("config") || {};
      if (isBase) {
        if (!cfg.clinic_addr) cfg.clinic_addr = "1 Poniente 1258, Edificio Plaza Poniente, Talca";
        if (!cfg.clinic_hours) cfg.clinic_hours = "Lun, Mié y Vie 10:00–19:00 · Sáb 10:30–14:30";
        if (!cfg.wa_number) cfg.wa_number = "56997880877";
      }
      if (!cfg.clinic_name) cfg.clinic_name = clinic.name || "";
      window.DB.set("config", cfg);
    }
  } catch (e) {}
  // Operacional → vacío para TODAS las clínicas (incl. JC Medical): pacientes, citas demo, campañas, integraciones, etc.
  A.patients = []; D.appointments = [];
  C.campaigns = []; C.integrations = []; C.waMessages = []; C.bizComments = []; C.fidelity = [];
  // Equipo por clínica: desde la BD si ya lo guardaron; si no, la base usa su equipo real y las nuevas parten vacías.
  var savedTeam = (window.DB && window.DB.get("team"));
  C.team = Array.isArray(savedTeam) ? savedTeam : (isBase ? (C.team || []) : []);
  // Servicios: solo la base conserva su catálogo real; las nuevas parten sin servicios.
  if (!isBase && D.catalog) D.catalog = [];
}
// Nombre que se muestra en el perfil/saludo: el de la clínica activa (no "Juan Claudio" para otras).
function clinicDisplayName() {
  // Prioridad: el nombre que la clínica edita en Configuración › Datos de la clínica (clinic_name).
  // Antes se leía SOLO el nombre del tenant en Firestore (currentClinic().name), que es fijo desde
  // el alta de la cuenta y no se actualiza al editar Configuración — por eso el header quedaba
  // desincronizado del nombre real de la clínica.
  try { var n = window.DB && window.DB.cfg && window.DB.cfg().clinic_name; if (n && ("" + n).trim()) return ("" + n).trim(); } catch (e) {}
  var c = (window.JCSAAS && window.JCSAAS.enabled && window.JCSAAS.currentClinic && window.JCSAAS.currentClinic()) || null;
  return (c && c.name) || "Juan Claudio Parra";
}
// Foto de perfil: solo la base (JC Medical) o el modo local usan la foto por defecto; las nuevas, vacía.
function clinicAvatarSrc(pic) {
  if (pic) return pic;
  if (window.JCM_BASE || !(window.JCSAAS && window.JCSAAS.enabled)) return (window.JCADMIN || {}).pro;
  return null;
}
// ¿Esta clínica conserva los datos de ejemplo (demo)? Solo la base (JC Medical) o el modo local (sin SaaS).
// Las clínicas nuevas del SaaS parten SIEMPRE vacías (sin pacientes/conversaciones/campañas/etc. de ejemplo).
function clinicSeeded() { return window.JCM_BASE === true || !(window.JCSAAS && window.JCSAAS.enabled); }
window.clinicSeeded = clinicSeeded;
// Identidad para impresiones/mensajes: datos propios de la clínica activa (config), con respaldo al catálogo base.
// IMPORTANTE (multi-clínica): el respaldo a los datos sembrados (JCDATA = JC Medical) SOLO aplica a la
// clínica base. Una clínica nueva que no configuró su dato NO debe heredar el nombre/dirección/profesional
// de JC Medical en consentimientos e impresiones — usa su propia config, o queda en blanco/genérico.
function clinicName() { try { var n = window.DB && DB.cfg().clinic_name; if (n) return n; } catch (e) {} return clinicSeeded() ? (((window.JCDATA || {}).brand) || "Medique") : "Medique"; }
function clinicAddr() { try { var a = window.DB && DB.cfg().clinic_addr; if (a) return a; } catch (e) {} return clinicSeeded() ? ((((window.JCDATA || {}).contact) || {}).address || "") : ""; }
function clinicPro() { try { var p = window.DB && DB.cfg().professional; if (p) return p; } catch (e) {} return clinicSeeded() ? ((((window.JCDATA || {}).contact) || {}).pro || "") : ""; }
// Link "inteligente" de mapa: si la clínica guardó su propio link (Google Business), se usa;
// si no, se arma desde la dirección con el formato universal de Google Maps, que en iPhone/
// Android abre la app nativa de Maps y en PC abre la web. (P11 · link inteligente)
function clinicMapsLink() {
  try { var m = window.DB && DB.cfg().clinic_maps; if (m && ("" + m).trim()) return ("" + m).trim(); } catch (e) {}
  var a = clinicAddr();
  if (!a) return "";
  // Link inteligente: pasa por www.medique.cl/ir (directo, sin el 308 apex→www), que detecta el
  // dispositivo del paciente y abre la app NATIVA de mapas (iPhone/iPad → Apple Maps · Android/PC → Google Maps). (P11)
  // Link CORTO (pedido): si hay clínica identificada (modo SaaS), ir.html resuelve la dirección
  // desde el perfil público en Firestore por su id — mucho más corto en WhatsApp que la dirección
  // completa codificada. Sin SaaS (modo local) cae al formato anterior con la dirección en la URL.
  var cid = ""; try { cid = (window.JCSAAS && window.JCSAAS.enabled && window.JCSAAS.currentClinicId && window.JCSAAS.currentClinicId()) || ""; } catch (e) {}
  return cid ? ("https://www.medique.cl/ir?c=" + encodeURIComponent(cid)) : ("https://www.medique.cl/ir?to=" + encodeURIComponent(a));
}
// ¿Es un "control" (evaluación post-procedimiento)? Se detecta automáticamente: la cita es una
// evaluación (proc contiene "evaluaci...") Y el paciente ya tiene al menos una sesión de un
// procedimiento real (no otra evaluación) en su historial de ficha. Una evaluación de un paciente
// que nunca se ha tratado antes NO cuenta como control — es una evaluación normal, sin política
// de reagendamiento pagado.
function esControlPostProc(proc, pat) {
  if (!/evaluaci/i.test(proc || "")) return false;
  var hist = (pat && Array.isArray(pat.history)) ? pat.history : [];
  return hist.some(function (h) { return h && h.proc && !/evaluaci/i.test(h.proc); });
}
window.esControlPostProc = esControlPostProc;
// Mensaje único de confirmación de cita por WhatsApp: incluye dirección y "Cómo llegar" con
// el link inteligente de mapa. Devuelve el texto SIN codificar (el llamador hace encodeURIComponent).
// esControl (opcional): si es true, agrega la política de reagendamiento pagado del control post-procedimiento.
// Usa la plantilla propia de la clínica (DB.cfg().msg_tpl_confirm, editable en el panel móvil,
// Reportes → Plantillas de mensajes) si existe; si no, el texto predeterminado (jcm_shared.js).
// Primer nombre (token {primernombre} de las plantillas): más personal que el nombre completo.
function jcmFirstName(name) { return ("" + (name || "")).trim().split(/\s+/)[0] || ""; }
window.jcmFirstName = jcmFirstName;
function jcmCitaConfirmMsg(name, wk, time, proc, prof, esControl) {
  var addr = clinicAddr(), maps = clinicMapsLink();
  var tpl = ""; try { tpl = window.DB && DB.cfg().msg_tpl_confirm; } catch (e) {}
  tpl = (tpl && ("" + tpl).trim()) || window.DEFAULT_TPL_CONFIRM;
  var politica = esControl ? " El primer reagendamiento es gratuito; desde el segundo tiene un costo de $10.000." : "";
  return window.fillMsgTpl(tpl, { nombre: name, primernombre: jcmFirstName(name), clinica: clinicDisplayName(), fecha: wk.wd + " " + wk.dd + " " + wk.mm, hora: time, tratamiento: proc, profesional: prof, direccion: addr, mapa: maps, politica: politica });
}
// Recordatorio manual para pedir al paciente que confirme su asistencia (P4). Texto sin codificar.
function jcmRecordatorioMsg(a) {
  var addr = clinicAddr(), maps = clinicMapsLink();
  var when = (a.fecha ? "" : "") + (a.time ? ("a las " + a.time + " hrs") : "");
  var L = ["Hola " + (a.name || "") + ",", "", "Te recordamos tu cita en " + clinicDisplayName() + (when ? " " + when : "") + (a.proc ? " (" + a.proc + ")" : "") + ".", "", "¿Nos confirmas tu asistencia? Responde *SÍ* para confirmar"];
  if (maps) L.push("", "Cómo llegar: " + maps);
  L.push("", "¡Te esperamos!");
  return L.join("\n");
}
// Botón manual "Confirmar asistencia" (P4): se envía por WhatsApp ~1 día antes a quien NO tiene
// correo, pidiendo que confirme su asistencia (responde SÍ/NO). Incluye fecha, hora y "cómo llegar".
// Usa la plantilla propia de la clínica (DB.cfg().msg_tpl_asist) si existe; si no, el texto
// predeterminado (jcm_shared.js).
function jcmConfirmAsistMsg(a) {
  var maps = clinicMapsLink();
  var fecha = "";
  try { if (a.fecha) fecha = new Date(a.fecha + "T00:00:00").toLocaleDateString("es-CL", { weekday: "long", day: "numeric", month: "long" }); } catch (e) {}
  var tpl = ""; try { tpl = window.DB && DB.cfg().msg_tpl_asist; } catch (e) {}
  tpl = (tpl && ("" + tpl).trim()) || window.DEFAULT_TPL_ASIST;
  return window.fillMsgTpl(tpl, { nombre: a.name || "", primernombre: jcmFirstName(a.name), clinica: clinicDisplayName(), fecha: fecha, hora: a.time || "", tratamiento: a.proc || "", mapa: maps });
}
window.clinicName = clinicName; window.clinicAddr = clinicAddr; window.clinicPro = clinicPro; window.clinicMapsLink = clinicMapsLink; window.jcmCitaConfirmMsg = jcmCitaConfirmMsg; window.jcmRecordatorioMsg = jcmRecordatorioMsg; window.jcmConfirmAsistMsg = jcmConfirmAsistMsg;
// Registro de actividad real del sistema (P25): guarda cada acción importante en DB.audit_log
// (máx. 200, más reciente primero) con quién y cuándo. La vista Administración → Registro lo muestra.
function jcmAudit(action) {
  try {
    if (!window.DB || !action) return;
    var who = "";
    try { who = (window.JCSAAS && window.JCSAAS.currentUserName && window.JCSAAS.currentUserName()) || (window.JCSAAS && window.JCSAAS.userEmail && window.JCSAAS.userEmail()) || ""; } catch (e) {}
    var log = window.DB.get("audit_log"); if (!Array.isArray(log)) log = [];
    log.unshift({ ts: new Date().toISOString(), action: "" + action, user: who });
    if (log.length > 200) log = log.slice(0, 200);
    window.DB.set("audit_log", log);
  } catch (e) {}
}
window.jcmAudit = jcmAudit;
// Correo al que responde el paciente los recordatorios/correos (reply-to). Si NO se setea, las
// respuestas se van a noreply@medique.cl y se pierden. Orden: campo de config "clinic_email" (lo
// setea la clínica en Configuración) → correo dueño de la clínica (con el que inicia sesión) →
// correo de contacto de la base. undefined si no hay ninguno (sale sin reply-to, como antes).
function clinicReplyTo() {
  var ok = function (e) { return e && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((e + "").trim()); };
  try { var e = window.DB && DB.cfg().clinic_email; if (ok(e)) return (e + "").trim().toLowerCase(); } catch (x) {}
  try { var c = window.JCSAAS && window.JCSAAS.enabled && window.JCSAAS.currentClinic && window.JCSAAS.currentClinic(); if (c && ok(c.ownerEmail)) return (c.ownerEmail + "").trim().toLowerCase(); } catch (x) {}
  try { var rc = (((window.JCDATA || {}).contact) || {}).email; if (ok(rc)) return (rc + "").trim().toLowerCase(); } catch (x) {}
  return undefined;
}
window.clinicReplyTo = clinicReplyTo;
// Importa TODAS las bandejas web (reservas + colaboraciones + reseñas + usuarios de la app) al panel de la clínica.
function importAllWeb() {
  if (!(window.JCSAAS && window.JCSAAS.enabled)) return Promise.resolve(0);
  var p = window.JCSAAS.importWebBookings ? window.JCSAAS.importWebBookings() : Promise.resolve(0);
  try { window.JCSAAS.importWebCollabs && window.JCSAAS.importWebCollabs(); } catch (e) {}
  try { window.JCSAAS.importWebReviews && window.JCSAAS.importWebReviews(); } catch (e) {}
  // Cuentas que los pacientes crean en la app (tenants/{cid}/appusers → DB 'users').
  try { window.JCSAAS.importWebAppUsers && window.JCSAAS.importWebAppUsers(); } catch (e) {}
  return p;
}

/* ─────────── ENRUTAMIENTO DEL PANEL (URLs por sección y por paciente) ─────────── */
// Cada apartado tiene su URL: /panel/inventario, /panel/agenda, etc.; y cada paciente /panel/pacientes/<id>.
const PANEL_SECTIONS = { dashboard: 1, agenda: 1, pacientes: 1, salaespera: 1, pendientes: 1, caja: 1, inventario: 1, servicios: 1, equipo: 1, sucursales: 1, marketing: 1, crm: 1, difusiones: 1, agenteia: 1, copilot: 1, automatizaciones: 1, resumen: 1, colaboracion: 1, fidelidad: 1, integraciones: 1, reportes: 1, administracion: 1, consentimientos: 1, fichaeditor: 1, tutoriales: 1, config: 1, appjcm: 1, notasia: 1, resumenia: 1, contraloria: 1, desempeno: 1, encuestas: 1, chatinterno: 1, pagosgastos: 1, remuneraciones: 1, laboratorios: 1, convenios: 1, boletas: 1, pagosonline: 1 };
function panelParseRoute() {
  try {
    var parts = (location.pathname || "").replace(/^\/+|\/+$/g, "").split("/").filter(Boolean);
    if (parts[0] === "panel") parts.shift(); // compat: enlaces/bookmarks antiguos /panel/<seccion>
    var sec = parts[0] || "dashboard";
    if (!PANEL_SECTIONS[sec]) sec = "dashboard";
    var pid = (sec === "pacientes" && parts[1]) ? decodeURIComponent(parts[1]) : null;
    // Sub-pestaña: 2º segmento (o 3º en pacientes, tras el id). Ej: /config/horarios, /pacientes/<id>/consent.
    var sub = (sec === "pacientes") ? (parts[2] ? decodeURIComponent(parts[2]) : null) : (parts[1] ? decodeURIComponent(parts[1]) : null);
    return { section: sec, pid: pid, sub: sub };
  } catch (e) { return { section: "dashboard", pid: null, sub: null }; }
}
/* ═══════════ Enlaces reales (abrir en pestaña nueva) ═══════════
   El panel navega por estado, así que sus elementos eran <button> y el navegador no tenía ningún
   destino que ofrecer: clic derecho → "Abrir en pestaña nueva" no hacía nada, ni ⌘/Ctrl+clic, ni
   el clic central. Como las rutas ya existen (pushState + popstate), basta con que estos elementos
   sean <a href> de verdad. El clic normal se sigue atendiendo dentro de la app (sin recargar).

   jcmPanelHref: destino LIMPIO de una sección o ficha (a diferencia de panelRoutePath, que arrastra
   la sub-pestaña actual — correcto al reescribir la URL, incorrecto en un enlace a otro sitio). */
function jcmPanelHref(sec, pid, sub) {
  try {
    if (sec === "pacientes" && pid) return "/pacientes/" + encodeURIComponent(pid) + (sub ? "/" + encodeURIComponent(sub) : "");
    if (!sec || sec === "dashboard") return "/";
    return "/" + sec + (sub ? "/" + encodeURIComponent(sub) : "");
  } catch (e) { return "/"; }
}
// ¿Es un clic "normal"? Si no lo es (⌘, Ctrl, Shift, Alt, o botón central), NO se intercepta: se
// deja pasar para que el navegador abra la pestaña/ventana nueva con el href.
function jcmPlainClick(e) {
  return !!e && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
}
// Props listas para un <a> que navega dentro del panel. `go` es la navegación interna de siempre.
function jcmLinkProps(href, go) {
  return {
    href: href,
    onClick: function (e) {
      if (!jcmPlainClick(e)) return;   // ⌘/Ctrl/central → lo abre el navegador en otra pestaña
      e.preventDefault();
      if (go) go();
    }
  };
}
// Segmentos actuales de la URL (sin el prefijo /panel), para preservar la sub-ruta.
function _panelParts() {
  var parts = (location.pathname || "").replace(/^\/+|\/+$/g, "").split("/").filter(Boolean);
  if (parts[0] === "panel") parts.shift();
  return parts;
}
// URLs limpias en portal.medique.cl: /inventario, /pacientes/<id>, /config/horarios (sin /panel).
// Preserva la sub-pestaña (2º segmento) cuando seguimos en la MISMA sección → así al recargar
// /config/horarios la URL no se reescribe a /config y se mantiene la pestaña.
function panelRoutePath(sec, pid) {
  try {
    var cur = _panelParts();
    if (sec === "pacientes" && pid) {
      if (cur[0] === "pacientes" && cur[1] === encodeURIComponent(pid) && cur[2]) return "/pacientes/" + encodeURIComponent(pid) + "/" + cur[2];
      return "/pacientes/" + encodeURIComponent(pid);
    }
    if (cur[0] === sec && cur[1]) return "/" + sec + "/" + cur[1];
  } catch (e) {}
  if (sec === "pacientes" && pid) return "/pacientes/" + encodeURIComponent(pid);
  if (!sec || sec === "dashboard") return "/";
  return "/" + sec;
}
// Lee/escribe la sub-pestaña de la sección ACTUAL (no aplica a pacientes, que usa el id + su propia
// pestaña). Las vistas con pestañas leen jcmGetSub() al montar y llaman jcmSetSub(slug) al cambiar.
function jcmGetSub() { try { var p = panelParseRoute(); return p.section === "pacientes" ? null : p.sub; } catch (e) { return null; } }
function jcmSetSub(sub) {
  try {
    var parts = _panelParts(); var sec = parts[0] || "dashboard";
    if (sec === "pacientes") return; // las rutas de paciente las maneja la ficha aparte
    var target = (sec === "dashboard" && !parts[0]) ? (sub ? "/dashboard/" + encodeURIComponent(sub) : "/") : ("/" + sec + (sub ? "/" + encodeURIComponent(sub) : ""));
    if (location.pathname !== target) window.history.replaceState({ s: sec, sub: sub || null }, "", target);
  } catch (e) {}
}
// La ficha del paciente usa /pacientes/<id>/<tab> (3er segmento). Helper propio porque jcmSetSub
// no toca las rutas de pacientes (el 2º segmento ahí es el id, no una pestaña).
function jcmSetPatientTab(pid, tab) {
  try {
    if (!pid) return;
    var target = "/pacientes/" + encodeURIComponent(pid) + (tab ? "/" + encodeURIComponent(tab) : "");
    if (location.pathname !== target) window.history.replaceState({ s: "pacientes", p: pid, sub: tab || null }, "", target);
  } catch (e) {}
}
try { window.jcmGetSub = jcmGetSub; window.jcmSetSub = jcmSetSub; window.jcmSetPatientTab = jcmSetPatientTab; } catch (e) {}

/* ─────────── DASHBOARD (estilo Medique: indicadores + evolución + accesos) ─────────── */
const DASH_IC = {
  pacientes: <><circle cx="9" cy="8" r="3" /><path d="M3 20a6 6 0 0 1 12 0" /><path d="M16 8a3 3 0 0 1 0 6" /><path d="M21 20a6 6 0 0 0-4-5.5" /></>,
  citas: <><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M3 9h18M8 2v4M16 2v4" /></>,
  nuevos: <><circle cx="9" cy="8" r="3" /><path d="M3 20a6 6 0 0 1 11-3.4" /><path d="M19 8v6M16 11h6" /></>,
  ingresos: <><circle cx="12" cy="12" r="9" /><path d="M12 7v10M14.5 9.2A2.4 2.4 0 0 0 12 8.4c-1.4 0-2.4.8-2.4 1.9 0 2.6 4.8 1.4 4.8 4 0 1.1-1 1.9-2.4 1.9a2.4 2.4 0 0 1-2.5-.8" /></>,
  crear: <><circle cx="9" cy="8" r="3" /><path d="M3 20a6 6 0 0 1 11-3.4" /><path d="M19 8v6M16 11h6" /></>,
  cita: <><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M3 9h18M8 2v4M16 2v4M12 13v4M10 15h4" /></>,
  puntos: <><path d="M12 3l2.6 5.6L20.5 9l-4.3 4.1 1 6-5.2-3-5.2 3 1-6L3.5 9l5.9-.4z" /></>,
  stock: <><path d="M3 7l9-4 9 4-9 4-9-4zM3 7v10l9 4 9-4V7M12 11v10" /></>,
  whatsapp: <><path d="M21 11.5a8.5 8.5 0 0 1-12.5 7.5L3 20l1-5A8.5 8.5 0 1 1 21 11.5z" /></>,
  campana: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0" /></>,
  alerta: <><path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" /></>
};
function DashIcon({ name, c, size }) { return <svg width={size || 20} height={size || 20} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{DASH_IC[name]}</svg>; }

/* ── Historial de movimientos de caja (estilo banco): día / semana / mes + saldo antes→después ── */
function MovimientosCajaModal({ T, onClose }) {
  const D = window.JCDATA || {};
  const fmt = D.fmt ? D.fmt : (n => "$" + (n || 0).toLocaleString("es-CL"));
  const green = "#1F8A5B", red = "#C0285A";
  const [period, setPeriod] = useState("mes"); // dia | semana | mes
  const [, force] = useState(0);
  // Refresco en vivo (al registrar/eliminar un movimiento en cualquier parte).
  useEffect(() => {
    const tick = () => force(x => x + 1);
    window.addEventListener("jcm:cash", tick); window.addEventListener("focus", tick);
    return () => { window.removeEventListener("jcm:cash", tick); window.removeEventListener("focus", tick); };
  }, []);
  // Incluye los movimientos de caja Y las atenciones pagadas de las fichas (igual que la vista Caja).
  let all = []; try { all = (typeof window.cashMovimientos === "function") ? (window.cashMovimientos() || []) : ((typeof window.cashAll === "function") ? (window.cashAll() || []) : ((window.DB && DB.get("cash_moves")) || [])); } catch (e) {}
  // Día LOCAL (no UTC): un cobro de las 23:00 cuenta en su día real, no en el siguiente.
  const dayOf = ts => (typeof window._localDay === "function") ? window._localDay(ts) : (ts || "").slice(0, 10);
  // Saldo corrido cronológico (más antiguo → más nuevo): cada movimiento guarda saldo antes y después.
  const asc = all.slice().sort((a, b) => (a.ts || "").localeCompare(b.ts || ""));
  let run = 0;
  const withBal = asc.map(m => { const delta = m.type === "egreso" ? -(m.amount || 0) : (m.amount || 0); const antes = run; run += delta; return { ...m, _antes: antes, _despues: run, _day: dayOf(m.ts) }; });
  const saldoActual = run;
  // Rango del período seleccionado.
  const now = new Date();
  const hoyKey = dayOf(now);
  const mesKey = hoyKey.slice(0, 7);
  const lunes = (() => { const d = new Date(now); const dow = (d.getDay() + 6) % 7; d.setDate(d.getDate() - dow); d.setHours(0, 0, 0, 0); return dayOf(d); })();
  const inPeriod = m => { const day = m._day; if (period === "dia") return day === hoyKey; if (period === "semana") return day >= lunes; return day.slice(0, 7) === mesKey; };
  const moves = withBal.filter(inPeriod).reverse(); // más nuevo primero para mostrar
  const ingP = moves.filter(m => m.type !== "egreso").reduce((s, m) => s + (m.amount || 0), 0);
  const egrP = moves.filter(m => m.type === "egreso").reduce((s, m) => s + (m.amount || 0), 0);
  const byDay = {}; moves.forEach(m => { const d = m._day; (byDay[d] = byDay[d] || []).push(m); });
  const days = Object.keys(byDay).sort((a, b) => b.localeCompare(a));
  const hora = ts => { try { return new Date(ts).toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" }); } catch (e) { return ""; } };
  const diaTxt = d => { try { return new Date(d + "T00:00:00").toLocaleDateString("es-CL", { weekday: "long", day: "numeric", month: "long" }); } catch (e) { return d; } };
  const periodLbl = period === "dia" ? "hoy" : period === "semana" ? "esta semana" : "este mes";
  const del = async (id) => { if (await (window.jcmConfirm || window.confirm)("¿Eliminar este movimiento de caja?", { danger: true }) && window.cashDelete) { window.cashDelete(id); force(x => x + 1); } };
  const segBtn = (k, l) => <button key={k} onClick={() => setPeriod(k)} style={{ flex: 1, fontFamily: T.sans, fontSize: 12, fontWeight: period === k ? 600 : 500, padding: "9px 6px", borderRadius: 8, cursor: "pointer", border: "1px solid " + (period === k ? T.accent : T.line), background: period === k ? T.accent : "transparent", color: period === k ? (T.onAccent || "#fff") : T.textMute }}>{l}</button>;
  return (
    <div onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.5)", backdropFilter: "blur(4px)", zIndex: 70, display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box", paddingTop: "calc(66px + env(safe-area-inset-top,0px))", paddingBottom: "calc(20px + env(safe-area-inset-bottom,0px))", paddingLeft: 16, paddingRight: 16 }}>
      <div onClick={e => e.stopPropagation()} style={{ width: "100%", maxWidth: 520, maxHeight: "100%", background: T.bg, border: "1px solid " + T.line, borderRadius: 16, display: "flex", flexDirection: "column", animation: "jcSlideUp .25s ease", overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px", borderBottom: "1px solid " + T.line, flexShrink: 0 }}>
          <div>
            <div style={{ fontFamily: T.serif, fontSize: 20, fontWeight: 300, color: T.text }}>Movimientos de caja</div>
            <div style={{ fontFamily: T.sans, fontSize: 11.5, color: T.textMute, marginTop: 2 }}>Saldo actual: <b style={{ color: saldoActual >= 0 ? green : red }}>{fmt(saldoActual)}</b></div>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: T.textMute, display: "flex", padding: 4 }}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M18 6 6 18M6 6l12 12" /></svg></button>
        </div>
        <div style={{ padding: "14px 20px 0", flexShrink: 0 }}>
          <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>{segBtn("dia", "Día")}{segBtn("semana", "Semana")}{segBtn("mes", "Mes")}</div>
          <div style={{ display: "flex", gap: 8, marginBottom: 6 }}>
            {[["Ingresos", ingP, green], ["Egresos", egrP, red], ["Neto", ingP - egrP, T.accent]].map(([l, v, c]) => (
              <div key={l} style={{ flex: 1, background: T.surface, border: "1px solid " + T.line, borderRadius: 9, padding: "8px 10px" }}>
                <div style={{ fontFamily: T.sans, fontSize: 8.5, letterSpacing: ".1em", textTransform: "uppercase", color: T.textMute }}>{l}</div>
                <div style={{ fontFamily: T.serif, fontSize: 15, color: c, marginTop: 2 }}>{fmt(v)}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="jc-scroll" style={{ padding: "8px 20px 18px", overflowY: "auto", flex: 1 }}>
          {!moves.length ? (
            <div style={{ fontFamily: T.sans, fontSize: 13, color: T.textMute, padding: "20px 0", textAlign: "center", lineHeight: 1.6 }}>No hay movimientos {periodLbl}.<br /><span style={{ fontSize: 11.5, color: T.textFaint }}>Se registran al cobrar atenciones, agregar procedimientos con cobro en una ficha o crear movimientos en Caja.</span></div>
          ) : days.map(day => (
            <div key={day}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", margin: "12px 0 4px", paddingBottom: 4, borderBottom: "1px solid " + T.line }}>
                <span style={{ fontFamily: T.sans, fontSize: 10, letterSpacing: ".1em", textTransform: "uppercase", color: T.accent }}>{diaTxt(day)}</span>
              </div>
              {byDay[day].map(m => {
                const esEgreso = m.type === "egreso";
                return (
                  <div key={m.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "11px 0", borderBottom: "1px solid " + T.lineSoft }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontFamily: T.sans, fontSize: 13, color: T.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{m.concept || (esEgreso ? "Egreso" : "Ingreso")}</div>
                      <div style={{ fontFamily: T.sans, fontSize: 10.5, color: T.textMute, marginTop: 2 }}>{hora(m.ts)}{m.method ? " · " + m.method : ""}{m.kind === "atencion" ? " · atención" : ""}</div>
                      <div style={{ fontFamily: T.sans, fontSize: 10.5, color: T.textFaint, marginTop: 3 }}>Saldo: {fmt(m._antes)} <span style={{ color: T.textMute }}>→</span> <b style={{ color: T.textMute }}>{fmt(m._despues)}</b></div>
                    </div>
                    <span style={{ fontFamily: T.serif, fontSize: 15, color: esEgreso ? red : green, whiteSpace: "nowrap" }}>{esEgreso ? "− " : "+ "}{fmt(m.amount || 0)}</span>
                    {m._src !== "billing" && <button onClick={() => del(m.id)} title="Eliminar movimiento" style={{ background: "none", border: "none", cursor: "pointer", color: T.textFaint, padding: 4, display: "flex", flexShrink: 0 }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" /></svg>
                    </button>}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function DashboardView({ T, D, A, appts, patients, go }) {
  const [tab, setTab] = useState("general");
  const [kpiPopup, setKpiPopup] = useState(null); // "pacientes" | "citas" | "nuevos" | "ingresos"
  const [movCaja, setMovCaja] = useState(false); // historial de movimientos de caja (día/semana/mes)
  const [openCitaDays, setOpenCitaDays] = useState(() => new Set()); // Próximas Citas: días desplegados
  const fmt = (D && D.fmt) ? D.fmt : (n => "$" + (n || 0).toLocaleString("es-CL"));
  // Dashboard = diseño editorial "lux" (foto 4 del usuario: embudo + anillo de ROAS + tarjetas glass).
  // DEFINITIVO — NO CAMBIAR sin indicación DIRECTA del usuario (pedido explícito 4-jul-2026, tras
  // varios idas y vueltas). Sigue el mismo gate global que el resto del panel (isLosMedique()).
  const lux = typeof isLosMedique === "function" && isLosMedique();
  // Acento neutro (pedido explícito): el celeste vivo del tema "azul" (navyAccent) se sentía muy
  // saturado en la pastilla activa y las barras del embudo. Un slate-azulado apagado (misma
  // familia que el panel navy "Facturaste este mes", no el texto celeste de esa tarjeta).
  const navyAccent = lux ? (T.dark ? "#7891A6" : "#5C7488") : T.accent;
  const hoy = appts.filter(a => apptDayOff(a) === 0 && a.status !== "anulada");
// Ingresos de hoy = suma de los movimientos de caja tipo "ingreso" (los egresos no cuentan como ingreso).
  const ingresosHoy = (typeof window.cashToday === "function") ? (window.cashToday() || []).filter(m => m.type !== "egreso").reduce((s, m) => s + (m.amount || 0), 0) : 0;
  // Pacientes dados de alta ESTE MES. Antes era patients.length: una clínica que importaba 800
  // fichas veía "Nuevos pacientes: 800 · añadidos este mes" y el dato de captación quedaba inútil.
  const nuevosMes = (function () {
    const d = new Date(), y = d.getFullYear(), m = d.getMonth();
    return (patients || []).filter(p => {
      const ts = p && p.fechaTs;
      if (!ts) return false;                       // ficha antigua sin fecha de alta: no se cuenta
      const f = new Date(ts);
      return !isNaN(f) && f.getFullYear() === y && f.getMonth() === m;
    }).length;
  })();
  const green = "#1F8A5B";
  // ── Sistema "glass" (lux · ref. dashboard tipo Sophie): paneles flotantes translúcidos con blur.
  //    Oscuro = blanco translúcido sobre negro · Claro = off-white translúcido (blanco+gris, NO blanco crudo).
  // El panel glass del dashboard ahora reutiliza EXACTAMENTE el mismo helper del design system
  // (mismo blur Nivel 1 = 24px y mismo radio DS.r.panel = 16), en vez de duplicar los valores a mano
  // con un radio 22 fuera de escala. Una sola fuente de verdad para el cristal grande.
  const glassPanel = !lux
    ? { background: T.surface, border: "1px solid " + T.line, borderRadius: 16, boxShadow: T.shadow }
    : window.JCDS._glass(T, window.JCDS.r.panel);
  const glassFill = T.dark ? "rgba(255,255,255,.04)" : "rgba(255,255,255,.38)";       // recuadro interno translúcido (glass sobre glass, sutil)
  const glassFillHover = T.dark ? "rgba(255,255,255,.075)" : "rgba(255,255,255,.6)";
  const nowClr = "#D8674A";  // marcador "ahora" — único acento cálido (como la línea coral de la referencia)
  // Orden arrastrable de los bloques del dashboard (lux), persistido por clínica.
  const DASH_BLOCKS = ["dia", "metrics", "funnel", "evo"];
  const [dashOrder, setDashOrder] = useState(() => { try { var s = window.DB && window.DB.get("dash_order"); if (Array.isArray(s) && s.length) return s; } catch (e) {} return DASH_BLOCKS.slice(); });
  const [dragKey, setDragKey] = useState(null);
  function saveDashOrder(n) { setDashOrder(n); try { window.DB && window.DB.set("dash_order", n); } catch (e) {} }
  // Atmósfera de fondo (lux): glow cálido muy sutil en el contenedor de scroll — da profundidad y hace
  // que el blur del glass "se luzca". Se restaura al salir del dashboard.
  useEffect(() => {
    if (!lux) return;
    var el = document.getElementById("jcm-main-scroll") || (typeof document !== "undefined" && document.querySelector(".jc-scroll"));
    if (!el) return;
    var prev = el.style.background;
    // La atmósfera ahora es la foto everest en el frame; el contenedor de scroll queda transparente
    // para que la montaña se vea detrás del dashboard glass.
    el.style.background = "transparent";
    return () => { el.style.background = prev; };
  }, [lux, T.dark]);
  // ESC cierra los popups del dashboard (KPI / movimientos de caja) para que nunca queden
  // "pegados" tapando la vista. Se apoya en la pila global de popups. (P19 · robustez)
  useEffect(() => {
    if (!kpiPopup && !movCaja) return;
    const close = () => { setKpiPopup(null); setMovCaja(false); };
    if (window.jcEscStack) { window.jcEscStack.push(close); return () => { const i = window.jcEscStack.lastIndexOf(close); if (i >= 0) window.jcEscStack.splice(i, 1); }; }
    const onKey = e => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [kpiPopup, movCaja]);

  // Evolución de ingresos: ingresos REALES de caja de esta semana (Lun→Dom), no demo. Antes quedaba
  // hardcodeado en ceros para toda clínica en SaaS aunque hubiera ventas del día — bug reportado.
  const dias = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
  const serie = (() => {
    if (!(window.JCSAAS && window.JCSAAS.enabled)) return [380000, 420000, 510000, 470000, 540000, 610000, 740000]; // demo, modo local
    let cash = []; try { cash = (typeof window.cashAll === "function") ? (window.cashAll() || []) : []; } catch (e) {}
    const now = new Date();
    const dow = (now.getDay() + 6) % 7; // lunes = 0
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dow);
    const out = [0, 0, 0, 0, 0, 0, 0];
    cash.forEach(m => {
      if (m.type !== "ingreso" || !m.ts) return;
      const day = window._localDay ? window._localDay(m.ts) : (m.ts || "").slice(0, 10);
      for (let i = 0; i < 7; i++) {
        const dt = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
        const iso = dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0");
        if (iso === day) { out[i] += (m.amount || 0); break; }
      }
    });
    return out;
  })();
  const totalSemana = serie.reduce((a, b) => a + b, 0);
  const growth = serie[0] ? Math.round((serie[serie.length - 1] / serie[0] - 1) * 100) : 0;

  // próximas citas (hoy primero por hora, luego el resto)
  const ord = appts.filter(a => a.status !== "anulada").sort((a, b) => apptDayOff(a) - apptDayOff(b) || (a.time || "").localeCompare(b.time || ""));
  const prox5 = ord.slice(0, 5);

  // notificaciones
  const wa = ((window.CADMIN || {}).waMessages) || [];
  const biz = ((window.CADMIN || {}).bizComments) || [];
  const sinConsent = (window.jcmConsentPending ? window.jcmConsentPending(patients, appts) : patients.filter(p => !p.consent));
  const recitas = (window.recitaDue ? window.recitaDue(patients) : []);

  const TABS = [["general", "Visión General"], ["citas", "Próximas Citas"], ["notif", "Notificaciones"]];

  /* ── Embudo de marketing con ROAS real (vista principal) ── */
  const [metaEdit, setMetaEdit] = useState(false);
  const [, bumpRev] = useState(0);
  const spendRef = useRef(null), leadsRef = useRef(null), msgsRef = useRef(null), soldRef = useRef(null);
  function saveMeta() {
    try {
      const cfg = (window.DB && DB.get("config")) || {};
      cfg.meta_spend_mes = +(spendRef.current && spendRef.current.value) || 0;
      const lv = leadsRef.current && leadsRef.current.value;
      if (lv !== "" && lv != null) cfg.meta_leads_mes = +lv || 0;
      // Mensajes recibidos y vendidos (cargados a mano para completar el embudo).
      const mv = msgsRef.current && msgsRef.current.value;
      cfg.meta_msgs_mes = (mv !== "" && mv != null) ? (+mv || 0) : 0;
      const sv = soldRef.current && soldRef.current.value;
      cfg.meta_sold_mes = (sv !== "" && sv != null) ? (+sv || 0) : 0;
      window.DB && DB.set("config", cfg);
    } catch (e) {}
    setMetaEdit(false); bumpRev(r => r + 1);
  }
  // Gasto/leads REALES de Meta (Opción B): cada clínica usa SU propio token (guardado en
  // 'meta_creds', aislado). La clínica base usa las variables de entorno del servidor.
  // Una clínica nueva sin Meta propio NO consulta /api/meta (evita ver el gasto de JC).
  // Meta en vivo con CACHÉ per-clínica del mes en curso: al re-entrar al dashboard se muestran de
  // inmediato las cifras del mes ACTUAL (no el gasto manual del mes anterior) y el fetch refresca en
  // silencio, sin salto ni re-animación. Solo consulta /api/meta la clínica con Meta propio o la base (JC).
  const _curMonth = new Date().toISOString().slice(0, 7);
  const _metaFetch = (() => {
    try {
      if (!(window.JCSAAS && window.JCSAAS.enabled)) return { will: false, creds: null, hasOwn: false };
      const creds = (window.DB && DB.get("meta_creds")) || null;
      const hasOwn = !!(creds && creds.token && creds.account);
      return { will: hasOwn || window.JCM_BASE === true, creds: creds, hasOwn: hasOwn };
    } catch (e) { return { will: false, creds: null, hasOwn: false }; }
  })();
  const [liveMeta, setLiveMeta] = useState(() => {
    try { const c = window.DB && DB.get("meta_live_cache"); if (c && c.month === _curMonth && c.data) return c.data; } catch (e) {}
    return null;
  });
  useEffect(() => {
    if (!_metaFetch.will) return; // modo local o clínica sin Meta propio → sin fetch
    // Pedimos también el desglose por campaña (con nombre) para mostrarlas en el embudo. (P8)
    const bodyObj = _metaFetch.hasOwn ? { token: _metaFetch.creds.token, account: _metaFetch.creds.account, campaigns: true } : { campaigns: true };
    // /api/meta exige el ID token de Firebase del usuario logueado (verificación RS256 en el server).
    const tokP = (window.JCSAAS && window.JCSAAS.idToken) ? window.JCSAAS.idToken() : Promise.resolve(null);
    tokP.then(tok => {
      const headers = { "Content-Type": "application/json" };
      if (tok) headers["Authorization"] = "Bearer " + tok;
      return fetch("/api/meta", { method: "POST", headers: headers, body: JSON.stringify(bodyObj) });
    }).then(r => r.json()).then(d => { if (d && d.ok) { setLiveMeta(d); try { window.DB && DB.set("meta_live_cache", { month: _curMonth, data: d }); } catch (e) {} } }).catch(() => {});
  }, []);
  // El embudo se anima UNA sola vez al entrar. Sin este flag, al llegar liveMeta (async) las barras
  // re-animaban: barGrow en el montaje + la transición de width al actualizar los valores = "2 veces".
  // Tras la animación inicial se apaga barGrow y la transición, así el refresco actualiza sin re-animar.
  const [funnelAnim, setFunnelAnim] = useState(false);
  useEffect(() => { const t = setTimeout(() => setFunnelAnim(true), 750); return () => clearTimeout(t); }, []);
  const funnel = (function () {
    // Mes LOCAL, no UTC. Con toISOString() un cobro del 31 de julio a las 21:30 en Chile (UTC-4)
    // se convertía en "2026-08-01" y el embudo lo contaba en agosto, mientras Caja —que sí usa día
    // local— lo contaba en julio: la liquidación del mes no cuadraba con el registro de ventas.
    const _mesLocal = d => { const x = new Date(d); return isNaN(x) ? "" : x.getFullYear() + "-" + ("0" + (x.getMonth() + 1)).slice(-2); };
    const mes = _mesLocal(new Date());
    const inMonth = ts => !!ts && _mesLocal(ts) === mes;
    let cash = []; try { cash = (typeof window.cashAll === "function") ? (window.cashAll() || []) : ((window.DB && DB.get("cash_moves")) || []); } catch (e) {}
    // Un procedimiento NO es una evaluación (se filtran del embudo).
    const esProc = s => !/evaluaci/i.test(s || "");
    let ingresos = cash.filter(m => m.type === "ingreso" && inMonth(m.ts)).reduce((s, m) => s + (m.amount || 0), 0);
    // Vendidos: sesiones cobradas ESTE MES en procedimientos (movimiento de caja "atencion" con pago),
    // excluyendo evaluaciones.
    let compras = cash.filter(m => m.kind === "atencion" && inMonth(m.ts) && esProc(m.concept)).length;
    let allAppts = []; try { allAppts = (window.DB && DB.get("appointments")) || appts || []; } catch (e) { allAppts = appts || []; }
    // Reservaron: citas de ESTE MES (por su fecha real), procedimientos (no evaluaciones) y no anuladas.
    const apptMes = allAppts.filter(a => (a.fecha || "").slice(0, 7) === mes && a.status !== "anulada" && a.status !== "cancelada" && esProc(a.proc));
    let reservas = apptMes.length;
    let asistieron = apptMes.filter(a => a.attended || a.status === "atendida" || a.status === "confirmada").length;
    let spend = 0, leads = 0, mensajes = 0, soldManual = null;
    try {
      const cfg = (window.DB && DB.get("config")) || {};
      // Clínica con Meta en vivo: el gasto/leads salen SOLO de liveMeta (el manual suele ser del mes
      // anterior y provocaría el salto). Sin Meta en vivo, se usa la carga manual como antes.
      if (!_metaFetch.will) { spend = +cfg.meta_spend_mes || 0; leads = +cfg.meta_leads_mes || 0; }
      mensajes = +cfg.meta_msgs_mes || 0; // mensajes recibidos (manual)
      if (cfg.meta_sold_mes != null && cfg.meta_sold_mes !== "") soldManual = +cfg.meta_sold_mes || 0; // vendidos (manual)
    } catch (e) {}
    // Si hay datos en vivo de Meta (token de la clínica o env de la base), tienen prioridad sobre la carga manual.
    if (liveMeta && liveMeta.ok) { spend = liveMeta.spend || 0; if (liveMeta.leads) leads = liveMeta.leads; }
    // En SaaS no se muestran datos de ejemplo: cada clínica ve sus cifras reales (0 hasta conectar Meta).
    const demo = !spend && !(window.JCSAAS && window.JCSAAS.enabled);
    if (demo) { spend = 500000; leads = 120; mensajes = 80; reservas = 35; asistieron = 22; compras = 18; ingresos = 6800000; }
    else if (!leads) { leads = reservas; } // sin Meta conectado, los leads = reservas reales (0 si no hay)
    // Vendidos cargados a mano tienen prioridad sobre el conteo automático de atenciones de caja.
    if (soldManual != null) compras = soldManual;
    const roas = spend > 0 ? (ingresos / spend) : 0;
    const campaigns = (liveMeta && Array.isArray(liveMeta.campaigns)) ? liveMeta.campaigns : [];
    return { spend, leads, mensajes, reservas, asistieron, compras, ingresos, roas, demo, live: !!(liveMeta && liveMeta.ok), campaigns };
  })();

  function FunnelBlock() {
    const stages = [
      { k: "Leads", n: funnel.leads, c: navyAccent },
      { k: "Mensajes recibidos", n: funnel.mensajes, c: navyAccent },
      { k: "Reservaron", n: funnel.reservas, c: navyAccent },
      { k: "Asistieron", n: funnel.asistieron, c: navyAccent },
      { k: "Vendidos", n: funnel.compras, c: green }
    ];
    const top = stages[0].n || 1;
    const inp = { width: 120, fontFamily: T.sans, fontSize: 13, padding: "8px 10px", borderRadius: 8, border: "1px solid " + T.line, background: T.surface2, color: T.text, outline: "none" };
    return (
      <div style={lux
        ? { ...glassPanel, padding: "20px 22px 22px", marginBottom: 0 }
        : { background: T.surface, border: "1px solid " + T.line, borderRadius: 14, padding: "16px 18px 18px", marginBottom: 16, boxShadow: "0 14px 40px -30px rgba(0,0,0,.4)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: 8, marginBottom: lux ? 18 : 14 }}>
          <div style={lux
            ? { fontFamily: T.sans, fontSize: 14, fontWeight: 500, letterSpacing: ".01em", color: T.textMute }
            : { fontFamily: T.sans, fontSize: 10.5, letterSpacing: ".16em", textTransform: "uppercase", color: navyAccent, fontWeight: 600 }}>
            {!lux && <span style={{ display: "inline-block", width: 26, height: 1, background: T.gold || navyAccent }} />}
            Embudo de marketing · este mes
          </div>
          <span style={{ fontFamily: T.sans, fontSize: 10, color: funnel.live ? "#1F8A5B" : T.textFaint }}>{funnel.demo ? "Datos de ejemplo — carga tu gasto de Meta para verlo real" : (funnel.live ? "● Conectado a Meta · en vivo" : "Datos reales de tu mes")}</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 18, alignItems: "start" }}>
          {/* Embudo */}
          <div>
            {metaEdit ? (
              <div style={{ marginBottom: 12, paddingBottom: 11, borderBottom: "1px solid " + T.lineSoft }}>
                <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                  <label style={{ display: "flex", flexDirection: "column", gap: 3, fontFamily: T.sans, fontSize: 9, letterSpacing: ".1em", textTransform: "uppercase", color: T.textMute }}>Gasto Meta $
                    <input ref={spendRef} type="number" defaultValue={funnel.demo ? "" : funnel.spend} placeholder="0" style={inp} /></label>
                  <label style={{ display: "flex", flexDirection: "column", gap: 3, fontFamily: T.sans, fontSize: 9, letterSpacing: ".1em", textTransform: "uppercase", color: T.textMute }}>Leads
                    <input ref={leadsRef} type="number" defaultValue={funnel.demo ? "" : funnel.leads} placeholder="0" style={{ ...inp, width: 90 }} /></label>
                  <label style={{ display: "flex", flexDirection: "column", gap: 3, fontFamily: T.sans, fontSize: 9, letterSpacing: ".1em", textTransform: "uppercase", color: T.textMute }}>Mensajes recibidos
                    <input ref={msgsRef} type="number" defaultValue={funnel.demo ? "" : funnel.mensajes} placeholder="0" style={{ ...inp, width: 110 }} /></label>
                  <label style={{ display: "flex", flexDirection: "column", gap: 3, fontFamily: T.sans, fontSize: 9, letterSpacing: ".1em", textTransform: "uppercase", color: T.textMute }}>Vendidos
                    <input ref={soldRef} type="number" defaultValue={funnel.demo ? "" : funnel.compras} placeholder="0" style={{ ...inp, width: 90 }} /></label>
                </div>
                <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                  <button onClick={saveMeta} style={{ fontFamily: T.sans, fontSize: 11, fontWeight: 600, letterSpacing: ".06em", color: T.onAccent || "#fff", background: navyAccent, border: "none", borderRadius: 8, padding: "9px 14px", cursor: "pointer" }}>Guardar</button>
                  <button onClick={() => setMetaEdit(false)} style={{ fontFamily: T.sans, fontSize: 11, color: T.textMute, background: "transparent", border: "1px solid " + T.line, borderRadius: 8, padding: "9px 12px", cursor: "pointer" }}>Cancelar</button>
                </div>
              </div>
            ) : (
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, paddingBottom: 11, borderBottom: "1px solid " + T.lineSoft }}>
                <span style={{ fontFamily: T.sans, fontSize: 12.5, color: T.textMute }}>Gasto en Meta</span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontFamily: T.serif, fontSize: 20, color: T.text }}>{fmt(funnel.spend)}</span>
                  <button onClick={() => setMetaEdit(true)} title="Editar gasto de Meta del mes" style={{ display: "inline-flex", width: 28, height: 28, alignItems: "center", justifyContent: "center", background: T.chipBg, border: "1px solid " + T.chipBorder, borderRadius: 8, color: T.textMute, cursor: "pointer" }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></svg>
                  </button>
                </span>
              </div>
            )}
            {stages.map((st, i) => {
              const pct = Math.max(6, Math.round(st.n / top * 100));
              const conv = i > 0 && stages[i - 1].n ? Math.round(st.n / stages[i - 1].n * 100) : null;
              return (
                <div key={st.k} style={{ marginBottom: 11 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 5 }}>
                    <span style={{ fontFamily: T.sans, fontSize: 12.5, color: T.text }}>{st.k}</span>
                    <span style={{ fontFamily: T.sans, fontSize: 14, fontWeight: 600, color: T.text }}>{st.n}{conv != null && <span style={{ fontSize: 10.5, fontWeight: 400, color: T.textMute, marginLeft: 7 }}>{conv}%</span>}</span>
                  </div>
                  <div style={{ height: lux ? 6 : 8, borderRadius: 999, background: T.lineSoft, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: pct + "%", background: st.c, borderRadius: 999, transition: funnelAnim ? "none" : ("width .6s " + T.ease), ...((lux && !funnelAnim) ? DS.barGrow(i, "x") : {}) }} />
                  </div>
                </div>
              );
            })}
          </div>
          {/* Resultado + ROAS */}
          <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
            <div onClick={() => setMovCaja(true)} title="Ver los movimientos de caja (día, semana, mes) con saldo" style={{ background: T.surface2, border: "1px solid " + T.line, borderRadius: 12, padding: "13px 15px", cursor: "pointer" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                <div style={{ fontFamily: T.sans, fontSize: 9.5, letterSpacing: ".12em", textTransform: "uppercase", color: T.textMute }}>Facturaste este mes</div>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={T.textMute} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6" /></svg>
              </div>
              <div style={{ fontFamily: T.serif, fontSize: 19, color: T.text, lineHeight: 1.1, marginTop: 4 }}>{fmt(funnel.ingresos)}</div>
              <div style={{ fontFamily: T.sans, fontSize: 10, color: navyAccent, marginTop: 3 }}>Ver movimientos del mes →</div>
            </div>
            {lux ? (
              /* Anillo radial de ROAS (referencia #5): la métrica estrella como gauge. */
              <div title={"ROAS = ingresos ÷ inversión en publicidad.\n" + funnel.roas.toFixed(1) + "x = por cada $1 en Meta recuperaste $" + funnel.roas.toFixed(1) + ".\nSobre 3x es muy bueno; bajo 1x pierdes dinero."} style={{ display: "flex", alignItems: "center", gap: 16, background: green + "0e", border: "1px solid " + green + "33", borderRadius: 14, padding: "16px 18px", cursor: "help" }}>
                {(() => { const r = 30, C = 2 * Math.PI * r, p = Math.max(0, Math.min(1, funnel.roas / 5)); return (
                  <svg width="80" height="80" viewBox="0 0 80 80" style={{ flexShrink: 0 }}>
                    <circle cx="40" cy="40" r={r} fill="none" stroke={T.lineSoft} strokeWidth="7" />
                    <circle cx="40" cy="40" r={r} fill="none" stroke={green} strokeWidth="7" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - p)} transform="rotate(-90 40 40)" style={{ transition: "stroke-dashoffset .6s " + T.ease }} />
                    <text x="40" y="38" textAnchor="middle" fontFamily={T.serif} fontSize="18" fill={green}>{funnel.roas.toFixed(1)}x</text>
                    <text x="40" y="52" textAnchor="middle" fontFamily={T.sans} fontSize="7" fill={T.textMute} letterSpacing="1.5">ROAS</text>
                  </svg>
                ); })()}
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontFamily: T.sans, fontSize: 9.5, letterSpacing: ".12em", textTransform: "uppercase", color: green }}>Retorno publicitario</div>
                  <div style={{ fontFamily: T.sans, fontSize: 12, color: T.text, marginTop: 5, lineHeight: 1.5 }}>Por cada $1 en Meta recuperas <b>${funnel.roas.toFixed(1)}</b>.</div>
                  <div style={{ fontFamily: T.sans, fontSize: 11, color: T.textMute, marginTop: 4, lineHeight: 1.5 }}>Invertiste {fmt(funnel.spend)} · facturaste {fmt(funnel.ingresos)}.</div>
                </div>
              </div>
            ) : (
            <div title={"ROAS (Return On Ad Spend) = ingresos ÷ inversión en publicidad.\n" + funnel.roas.toFixed(1) + "x significa que por cada $1 invertido en Meta recuperaste $" + funnel.roas.toFixed(1) + " en facturación.\nSobre 3x se considera muy bueno; bajo 1x estás perdiendo dinero."} style={{ background: green + "12", border: "1px solid " + green + "44", borderRadius: 12, padding: "16px 16px", cursor: "help" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontFamily: T.sans, fontSize: 9.5, letterSpacing: ".12em", textTransform: "uppercase", color: green }}>ROAS real</span>
                <span title="Retorno de la inversión publicitaria: ingresos ÷ gasto en Meta." style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 14, height: 14, borderRadius: "50%", border: "1px solid " + green + "88", color: green, fontFamily: T.sans, fontSize: 9, fontWeight: 700, cursor: "help" }}>?</span>
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                <span style={{ fontFamily: T.serif, fontSize: 40, color: green, lineHeight: 1.05 }}>{funnel.roas.toFixed(1)}x</span>
                <span style={{ fontFamily: T.sans, fontSize: 11.5, color: T.textMute }}>por cada $1 en Meta</span>
              </div>
              <div style={{ fontFamily: T.sans, fontSize: 11, color: T.textMute, marginTop: 6, lineHeight: 1.5 }}>Invertiste {fmt(funnel.spend)} y facturaste {fmt(funnel.ingresos)}.</div>
            </div>
            )}
            {/* Campañas activas por nombre (cuando Meta está conectado). (P8) */}
            {funnel.campaigns.length > 0 && (
              <div style={{ background: T.surface2, border: "1px solid " + T.line, borderRadius: 12, padding: "12px 14px" }}>
                <div style={{ fontFamily: T.sans, fontSize: 9.5, letterSpacing: ".12em", textTransform: "uppercase", color: T.textMute, marginBottom: 8 }}>Campañas activas</div>
                {funnel.campaigns.slice(0, 5).map((c, i) => (
                  <div key={c.id || i} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10, padding: "5px 0", borderBottom: i < Math.min(funnel.campaigns.length, 5) - 1 ? "1px solid " + T.lineSoft : "none" }}>
                    <span style={{ fontFamily: T.sans, fontSize: 12, color: T.text, minWidth: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.name || "Campaña"}</span>
                    <span style={{ fontFamily: T.sans, fontSize: 11, color: T.textMute, whiteSpace: "nowrap", flexShrink: 0 }}>{fmt(c.spend || 0)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ── KPI popup overlay ── */
  const KpiPopup = () => {
    if (!kpiPopup) return null;
    let title = "", rows = [];
    const rowStyle = { display: "flex", alignItems: "center", gap: 10, padding: "10px 0", borderBottom: "1px solid " + T.lineSoft };
    if (kpiPopup === "pacientes") {
      title = "Pacientes totales";
      rows = patients.slice(0, 20).map((p, i) => (
        <div key={i} style={rowStyle}>
          {Avatar({ T, name: p.name, size: 32 })}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: T.sans, fontSize: 13, fontWeight: 500, color: T.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.name}</div>
            <div style={{ fontFamily: T.sans, fontSize: 11, color: T.textMute }}>{p.phone || p.rut || "Sin datos"}</div>
          </div>
          <span style={{ fontFamily: T.sans, fontSize: 10, color: p.consent ? green : "#C0285A", border: "1px solid " + (p.consent ? green : "#C0285A"), borderRadius: 999, padding: "2px 8px" }}>{p.consent ? "Consiente" : "Pendiente"}</span>
        </div>
      ));
    } else if (kpiPopup === "citas") {
      title = "Citas de hoy";
      if (!hoy.length) rows = [<div key="0" style={{ fontFamily: T.sans, fontSize: 13, color: T.textMute, padding: "16px 0" }}>No hay citas agendadas para hoy.</div>];
      else rows = hoy.map((a, i) => (
        <div key={i} style={rowStyle}>
          <div style={{ width: 36, height: 36, borderRadius: 9, background: navyAccent + "18", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontFamily: T.sans, fontSize: 11.5, fontWeight: 600, color: navyAccent }}>{a.time || "—"}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: T.sans, fontSize: 13, fontWeight: 500, color: T.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.name}</div>
            <div style={{ fontFamily: T.sans, fontSize: 11, color: T.textMute, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.proc}</div>
          </div>
          <span style={{ fontFamily: T.sans, fontSize: 10, color: a.status === "confirmada" ? green : T.textMute, border: "1px solid " + (a.status === "confirmada" ? green : T.line), borderRadius: 999, padding: "2px 8px" }}>{a.status || "pendiente"}</span>
        </div>
      ));
    } else if (kpiPopup === "nuevos") {
      title = "Pacientes este mes";
      const mesActual = new Date().toISOString().slice(0, 7);
      const nuevos = patients.filter(p => p.id && p.id.startsWith("p") && p.id.slice(1, 8).length > 0);
      if (!nuevos.length) rows = [<div key="0" style={{ fontFamily: T.sans, fontSize: 13, color: T.textMute, padding: "16px 0" }}>No hay pacientes registrados este mes.</div>];
      else rows = nuevos.slice(0, 15).map((p, i) => (
        <div key={i} style={rowStyle}>
          {Avatar({ T, name: p.name, size: 32 })}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: T.sans, fontSize: 13, fontWeight: 500, color: T.text }}>{p.name}</div>
            <div style={{ fontFamily: T.sans, fontSize: 11, color: T.textMute }}>{p.phone || "—"}</div>
          </div>
        </div>
      ));
    } else if (kpiPopup === "ingresos") {
      title = "Ingresos de hoy";
      // La lista sale de los MOVIMIENTOS DE CAJA del día, la misma fuente que el total de abajo.
      // Antes listaba citas con `paid: true`, un campo que no lo pone nadie (solo se escribe
      // `paid: false` al crear la cita), así que el popup decía "No hay pagos registrados hoy"
      // justo encima de "Total hoy $600.000".
      let movsHoy = [];
      try { movsHoy = ((typeof window.cashToday === "function" ? window.cashToday() : []) || []).filter(m => m.type !== "egreso"); } catch (e) { movsHoy = []; }
      if (!movsHoy.length) rows = [<div key="0" style={{ fontFamily: T.sans, fontSize: 13, color: T.textMute, padding: "16px 0" }}>No hay pagos registrados hoy.</div>];
      else rows = movsHoy.map((m, i) => (
        <div key={m.id || i} style={rowStyle}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: T.sans, fontSize: 13, fontWeight: 500, color: T.text }}>{m.patient || m.concept || "Cobro"}</div>
            <div style={{ fontFamily: T.sans, fontSize: 11, color: T.textMute }}>{[m.concept, m.method].filter(Boolean).join(" · ") || "—"}</div>
          </div>
          <span style={{ fontFamily: T.serif, fontSize: 15, color: green }}>{fmt(m.amount || 0)}</span>
        </div>
      ));
      rows.push(
        <div key="total" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0 4px", marginTop: 4 }}>
          <span style={{ fontFamily: T.sans, fontSize: 11, letterSpacing: ".1em", textTransform: "uppercase", color: T.textMute }}>Total hoy</span>
          <span style={{ fontFamily: T.serif, fontSize: 20, color: T.text }}>{fmt(ingresosHoy)}</span>
        </div>
      );
    } else if (kpiPopup === "mes") {
      // Movimientos de caja del MES en curso, agrupados por día, con su origen y opción de eliminar.
      const MES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
      const now = new Date();
      const mesKey = now.toISOString().slice(0, 7);
      title = "Movimientos · " + MES[now.getMonth()];
      let cash = []; try { cash = (typeof window.cashAll === "function") ? (window.cashAll() || []) : ((window.DB && DB.get("cash_moves")) || []); } catch (e) {}
      const mov = cash.filter(m => (m.ts || "").slice(0, 7) === mesKey);
      const ingM = mov.filter(m => m.type !== "egreso").reduce((s, m) => s + (m.amount || 0), 0);
      const egrM = mov.filter(m => m.type === "egreso").reduce((s, m) => s + (m.amount || 0), 0);
      const hora = ts => { try { return new Date(ts).toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" }); } catch (e) { return ""; } };
      const diaTxt = d => { try { return new Date(d + "T00:00:00").toLocaleDateString("es-CL", { weekday: "long", day: "numeric", month: "long" }); } catch (e) { return d; } };
      // Resumen ingresos / egresos / neto
      rows.push(
        <div key="resumen" style={{ display: "flex", gap: 8, marginBottom: 12 }}>
          {[["Ingresos", ingM, green], ["Egresos", egrM, "#C0285A"], ["Neto", ingM - egrM, navyAccent]].map(([l, v, c]) => (
            <div key={l} style={{ flex: 1, background: T.surface, border: "1px solid " + T.line, borderRadius: 9, padding: "9px 10px" }}>
              <div style={{ fontFamily: T.sans, fontSize: 8.5, letterSpacing: ".1em", textTransform: "uppercase", color: T.textMute }}>{l}</div>
              <div style={{ fontFamily: T.serif, fontSize: 16, color: c, marginTop: 2 }}>{fmt(v)}</div>
            </div>
          ))}
        </div>
      );
      if (!mov.length) {
        rows.push(<div key="vacio" style={{ fontFamily: T.sans, fontSize: 13, color: T.textMute, padding: "12px 0" }}>No hay movimientos de caja este mes. Se registran al cobrar atenciones, agregar procedimientos en una ficha o crear movimientos en Caja.</div>);
      } else {
        const byDay = {};
        mov.forEach(m => { const d = (m.ts || "").slice(0, 10); (byDay[d] = byDay[d] || []).push(m); });
        Object.keys(byDay).sort((a, b) => b.localeCompare(a)).forEach(day => {
          const dayMov = byDay[day].sort((a, b) => (b.ts || "").localeCompare(a.ts || ""));
          const dayNet = dayMov.reduce((s, m) => s + (m.type === "egreso" ? -(m.amount || 0) : (m.amount || 0)), 0);
          rows.push(
            <div key={"h" + day} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", margin: "14px 0 4px", paddingBottom: 4, borderBottom: "1px solid " + T.line }}>
              <span style={{ fontFamily: T.sans, fontSize: 10, letterSpacing: ".1em", textTransform: "uppercase", color: navyAccent }}>{diaTxt(day)}</span>
              <span style={{ fontFamily: T.sans, fontSize: 11, color: T.textMute }}>{fmt(dayNet)}</span>
            </div>
          );
          dayMov.forEach(m => {
            const esEgreso = m.type === "egreso";
            rows.push(
              <div key={m.id} style={rowStyle}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: T.sans, fontSize: 13, color: T.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{m.concept || (esEgreso ? "Egreso" : "Ingreso")}</div>
                  <div style={{ fontFamily: T.sans, fontSize: 10.5, color: T.textMute, marginTop: 2 }}>{hora(m.ts)}{m.method ? " · " + m.method : ""}{m.kind === "atencion" ? " · atención" : ""}</div>
                </div>
                <span style={{ fontFamily: T.serif, fontSize: 15, color: esEgreso ? "#C0285A" : green, whiteSpace: "nowrap" }}>{esEgreso ? "− " : ""}{fmt(m.amount || 0)}</span>
                <button onClick={async () => { if (await (window.jcmConfirm || window.confirm)("¿Eliminar este movimiento de caja?", { danger: true }) && window.cashDelete) { window.cashDelete(m.id); bumpRev(r => r + 1); } }} title="Eliminar movimiento" style={{ background: "none", border: "none", cursor: "pointer", color: T.textFaint, padding: 4, display: "flex", flexShrink: 0 }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" /></svg>
                </button>
              </div>
            );
          });
        });
      }
    }
    return (
      <div onMouseDown={e => { if (e.target === e.currentTarget) setKpiPopup(null); }} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.5)", backdropFilter: "blur(4px)", zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
        <div onClick={e => e.stopPropagation()} style={{ width: "100%", maxWidth: 460, maxHeight: "80vh", background: T.bg, border: "1px solid " + T.line, borderRadius: 16, display: "flex", flexDirection: "column", animation: "jcSlideUp .25s ease" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px", borderBottom: "1px solid " + T.line, flexShrink: 0 }}>
            <span style={{ fontFamily: T.serif, fontSize: 20, fontWeight: 300, color: T.text }}>{title}</span>
            <button onClick={() => setKpiPopup(null)} style={{ background: "none", border: "none", cursor: "pointer", color: T.textMute, display: "flex", padding: 4 }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M18 6 6 18M6 6l12 12" /></svg></button>
          </div>
          <div style={{ padding: "4px 20px 16px", overflowY: "auto" }}>{rows}</div>
        </div>
      </div>
    );
  };

  /* ── KPI card (compacta, icono a la derecha, abre popup) ── */
  const DS = window.JCDS;
  const Kpi = ({ ic, label, value, sub, popup, idx, cfmt }) => (
    // "lux" = rediseño editorial gateado a Los Medique: tarjeta más aireada, numeral serif
    // grande, hover-lift, entrada escalonada (reveal) y conteo animado de la cifra.
    <div onClick={() => popup && setKpiPopup(popup)} title={popup ? "Ver detalle" : undefined}
      onMouseEnter={e => { if (lux && popup) { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.borderColor = navyAccent + "66"; } }}
      onMouseLeave={e => { if (lux) { e.currentTarget.style.transform = "none"; e.currentTarget.style.borderColor = T.line; } }}
      style={lux
        ? { position: "relative", cursor: popup ? "pointer" : "default", background: T.surface, border: "1px solid " + T.line, borderRadius: 16, padding: "20px 22px", boxShadow: T.shadow, transition: "transform .2s " + T.ease + ", border-color .2s", ...(DS ? DS.reveal(idx || 0) : {}) }
        : { position: "relative", cursor: popup ? "pointer" : "default", background: T.surface, border: "1px solid " + T.line, borderRadius: 12, padding: "12px 14px", display: "flex", alignItems: "center", gap: 11 }}>
      {lux ? (<>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <div style={{ fontFamily: T.sans, fontSize: 9, letterSpacing: ".18em", textTransform: "uppercase", color: T.textMute }}>{label}</div>
          <DashIcon name={ic} c={T.textFaint} size={16} />
        </div>
        <div style={{ fontFamily: T.serif, fontSize: 38, fontWeight: 400, color: T.text, lineHeight: 1.05, marginTop: 12 }}><CountUp value={value} format={cfmt} /></div>
        <div style={{ fontFamily: T.sans, fontSize: 10.5, color: T.textFaint, marginTop: 6, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{sub}</div>
      </>) : (<>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: T.sans, fontSize: 9, letterSpacing: ".12em", textTransform: "uppercase", color: T.textMute }}>{label}</div>
        <div style={{ fontFamily: T.serif, fontSize: 26, color: T.text, lineHeight: 1.05, marginTop: 2 }}>{value}</div>
        <div style={{ fontFamily: T.sans, fontSize: 10, color: T.textFaint, marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{sub}</div>
      </div>
      <div style={{ width: 38, height: 38, borderRadius: 10, background: navyAccent + "18", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><DashIcon name={ic} c={navyAccent} size={18} /></div>
      </>)}
    </div>
  );

  /* ── gráfico de evolución ── */
  function Chart() {
    const W = 720, H = 150, padL = 16, padR = 16, padT = 14, padB = 24;
    const innerW = W - padL - padR, innerH = H - padT - padB;
    const maxY = (Math.max.apply(null, serie) || 1) * 1.18; // evita dividir por 0 cuando todo es 0
    const n = serie.length;
    const X = i => padL + i * innerW / (n - 1);
    const Y = v => padT + (1 - (v || 0) / maxY) * innerH;
    const pts = serie.map((v, i) => X(i).toFixed(1) + " " + Y(v).toFixed(1));
    const line = "M " + pts.join(" L ");
    const area = line + " L " + X(n - 1).toFixed(1) + " " + (padT + innerH) + " L " + padL + " " + (padT + innerH) + " Z";
    const grid = [0, 1, 2, 3].map(g => padT + g * innerH / 3);
    return (
      <svg viewBox={"0 0 " + W + " " + H} style={{ width: "100%", height: "auto", display: "block" }} preserveAspectRatio="xMidYMid meet">
        <defs><linearGradient id="dashGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={navyAccent} stopOpacity="0.22" /><stop offset="100%" stopColor={navyAccent} stopOpacity="0" /></linearGradient></defs>
        {grid.map((y, i) => <line key={i} x1={padL} y1={y} x2={padL + innerW} y2={y} stroke={T.line} strokeWidth="1" />)}
        {/* El área + línea + puntos se "dibujan" de izquierda a derecha al montar (lux). */}
        <g style={lux ? DS.drawIn(1100) : undefined}>
          <path d={area} fill="url(#dashGrad)" />
          <path d={line} fill="none" stroke={navyAccent} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />
          {serie.map((v, i) => <circle key={i} cx={X(i)} cy={Y(v)} r="3.4" fill={T.surface} stroke={navyAccent} strokeWidth="2" />)}
        </g>
        {dias.map((d, i) => {
          const anchor = i === 0 ? "start" : (i === n - 1 ? "end" : "middle");
          const tx = i === 0 ? padL : (i === n - 1 ? padL + innerW : X(i));
          return <text key={d} x={tx} y={H - 7} textAnchor={anchor} fontSize="11" fontFamily={T.sans} fill={T.textMute}>{d}</text>;
        })}
      </svg>
    );
  }

  /* ── fila de cita ── */
  const citaRow = a => lux ? (
    // Estilo editorial (Los Medique): hora en serif + separador fino, hover sutil.
    <div key={a.id} onClick={() => go("agenda")} style={{ display: "flex", alignItems: "center", gap: 14, background: T.surface, border: "1px solid " + T.line, borderRadius: 14, padding: "13px 16px", cursor: "pointer", transition: "transform .2s " + T.ease + ", border-color .2s" }}
      onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.borderColor = navyAccent + "66"; }}
      onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.borderColor = T.line; }}>
      <div style={{ flexShrink: 0, textAlign: "center", minWidth: 54 }}>
        <div style={{ fontFamily: T.serif, fontSize: 19, color: T.text, lineHeight: 1 }}>{a.time || "—"}</div>
        <div style={{ fontFamily: T.sans, fontSize: 8, letterSpacing: ".14em", textTransform: "uppercase", color: navyAccent, marginTop: 4 }}>{apptDayOff(a) === 0 ? "Hoy" : (a.when || "Próx.")}</div>
      </div>
      <div style={{ flex: 1, minWidth: 0, borderLeft: "1px solid " + T.line, paddingLeft: 14 }}>
        <div style={{ fontFamily: T.sans, fontSize: 13.5, fontWeight: 500, color: T.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.name}</div>
        <div style={{ fontFamily: T.sans, fontSize: 11, color: T.textMute, marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.proc || "—"} · {(a.dur || 60)} min</div>
      </div>
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={T.textFaint} strokeWidth="1.7" style={{ flexShrink: 0 }}><path d="m9 18 6-6-6-6" /></svg>
    </div>
  ) : (
    <div key={a.id} style={{ display: "flex", alignItems: "center", gap: 12, background: T.surface, border: "1px solid " + T.line, borderRadius: 10, padding: "12px 14px" }}>
      <Avatar T={T} name={a.name} size={38} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: T.sans, fontSize: 13.5, fontWeight: 500, color: T.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.name}</div>
        <div style={{ fontFamily: T.sans, fontSize: 11.5, color: T.textMute, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.proc}</div>
      </div>
      <div style={{ textAlign: "right", flexShrink: 0 }}>
        <div style={{ fontFamily: T.sans, fontSize: 12.5, fontWeight: 600, color: T.text }}>{apptDayOff(a) === 0 ? "Hoy, " + (a.time || "—") : (a.when || a.time || "—")}</div>
        <div style={{ fontFamily: T.sans, fontSize: 10.5, color: T.textFaint }}>{(a.dur || 60) + " min"}</div>
      </div>
      <button onClick={() => go("agenda")} style={{ flexShrink: 0, fontFamily: T.sans, fontSize: 11, fontWeight: 600, color: navyAccent, background: "none", border: "1px solid " + T.line, borderRadius: 8, padding: "6px 12px", cursor: "pointer" }}>Ver</button>
    </div>
  );

  /* ── acceso rápido ── */
  const acceso = (ic, title, sub, to) => (
    <button onClick={() => go(to)}
      onMouseEnter={e => { if (lux) { e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.borderColor = navyAccent + "66"; } }}
      onMouseLeave={e => { if (lux) { e.currentTarget.style.transform = "none"; e.currentTarget.style.borderColor = T.line; } }}
      style={{ display: "flex", alignItems: "center", gap: 13, width: "100%", textAlign: "left", background: T.surface, border: "1px solid " + T.line, borderRadius: lux ? 14 : 12, padding: "14px 15px", cursor: "pointer", ...(lux ? { boxShadow: T.shadow, transition: "transform .2s " + T.ease + ", border-color .2s" } : {}) }}>
      <div style={{ width: 40, height: 40, borderRadius: 10, background: navyAccent + "14", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><DashIcon name={ic} c={navyAccent} /></div>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontFamily: T.sans, fontSize: 13, fontWeight: 600, color: T.text }}>{title}</div>
        <div style={{ fontFamily: T.sans, fontSize: 11, color: T.textMute, marginTop: 1 }}>{sub}</div>
      </div>
    </button>
  );

  /* ── notificación ── */
  // Notificación con el MISMO lenguaje de tarjeta que "Próximas Citas" (citaRow lux): tarjeta
  // completa clicable, ícono en caja de color a la izquierda, separador fino, título + detalle, y
  // chevron a la derecha (sin botón "Ver" suelto que dejaba espacio muerto). Look SaaS enterprise.
  const notif = (ic, color, title, sub, action, fn, key) => lux ? (
    <div key={key} onClick={fn} style={{ display: "flex", alignItems: "center", gap: 14, background: T.surface, border: "1px solid " + T.line, borderRadius: 14, padding: "13px 16px", cursor: "pointer", transition: "transform .2s " + T.ease + ", border-color .2s" }}
      onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.borderColor = color + "66"; }}
      onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.borderColor = T.line; }}>
      <div style={{ width: 40, height: 40, borderRadius: 11, background: color + "16", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><DashIcon name={ic} c={color} size={18} /></div>
      <div style={{ flex: 1, minWidth: 0, borderLeft: "1px solid " + T.line, paddingLeft: 14 }}>
        <div style={{ fontFamily: T.sans, fontSize: 13.5, fontWeight: 500, color: T.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{title}</div>
        <div style={{ fontFamily: T.sans, fontSize: 11, color: T.textMute, marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{sub}</div>
      </div>
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={T.textFaint} strokeWidth="1.7" style={{ flexShrink: 0 }}><path d="m9 18 6-6-6-6" /></svg>
    </div>
  ) : (
    <div key={key} style={{ display: "flex", alignItems: "center", gap: 12, background: T.surface, border: "1px solid " + T.line, borderRadius: 10, padding: "12px 14px" }}>
      <div style={{ width: 36, height: 36, borderRadius: 9, background: color + "18", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><DashIcon name={ic} c={color} size={17} /></div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: T.sans, fontSize: 12.5, color: T.text }}>{title}</div>
        <div style={{ fontFamily: T.sans, fontSize: 11, color: T.textMute, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{sub}</div>
      </div>
      {action && <button onClick={fn} style={{ flexShrink: 0, fontFamily: T.sans, fontSize: 11, fontWeight: 600, color: navyAccent, background: "none", border: "1px solid " + T.line, borderRadius: 8, padding: "6px 11px", cursor: "pointer" }}>{action}</button>}
    </div>
  );

  const _fechaLarga = new Date().toLocaleDateString("es-CL", { weekday: "long", day: "numeric", month: "long" });
  return (
    <div style={lux ? { maxWidth: 1180, margin: "0 auto" } : undefined}>
      {/* Saludo personalizado. Scrim de legibilidad (design audit 7.4): halo suave para que el texto
          sobre la foto everest mantenga contraste en cualquier zona (clara/oscura) de la montaña. */}
      {lux ? (() => { const heroShadow = T.dark ? "0 1px 14px rgba(0,0,0,.55)" : "0 1px 14px rgba(255,255,255,.7)"; return (
        <div style={{ margin: "6px 0 26px" }}>
          {/* Saludo eliminado (pedido): el eyebrow "Buenas noches, <nombre>" se quitó; la fecha queda
              como título del Dashboard, sin kicker. */}
          <h1 style={{ fontFamily: T.serif, fontWeight: 400, fontSize: "clamp(26px, 3vw, 34px)", letterSpacing: "-.01em", color: T.text, marginTop: 0, lineHeight: 1.05, textTransform: "capitalize", textShadow: heroShadow }}>{_fechaLarga}</h1>
          <div style={{ fontFamily: T.sans, fontSize: 12.5, color: T.textMute, marginTop: 8, textShadow: heroShadow }}>{hoy.length === 0 ? "No tienes citas para hoy." : "Tienes " + hoy.length + " cita" + (hoy.length === 1 ? "" : "s") + " hoy."} {ingresosHoy > 0 && "· " + fmt(ingresosHoy) + " en caja hoy."}</div>
        </div>
      ); })()
      : (
      <div style={{ marginBottom: 18 }}>
        {/* Saludo eliminado (pedido): antes el título era "Buenas noches, <nombre>." — ahora la fecha,
            consistente con el tema lux. */}
        <h1 style={{ fontFamily: T.serif, fontWeight: 300, fontSize: 28, letterSpacing: "-.02em", color: T.text, lineHeight: 1.1, textTransform: "capitalize" }}>{_fechaLarga}</h1>
        <div style={{ fontFamily: T.sans, fontSize: 12.5, color: T.textMute, marginTop: 5 }}>{hoy.length === 0 ? "No tienes citas para hoy." : "Tienes " + hoy.length + " cita" + (hoy.length === 1 ? "" : "s") + " hoy."} {ingresosHoy > 0 && "· " + fmt(ingresosHoy) + " en caja hoy."}</div>
      </div>
      )}
      {/* pestañas tipo Medique — en lux se alinean a la izquierda y bajan de volumen */}
      <div style={{ display: "flex", justifyContent: lux ? "flex-start" : "center", marginBottom: lux ? 18 : 22 }}>
        {/* Segmented-control rectangular (mismo patrón que Ficha/Agenda): contenedor DS.r.seg + botón
            activo como chip elevado DS.r.ctl. En lux se abandona la pastilla 999 por el look moderno. */}
        <div style={{ display: "inline-flex", gap: lux ? 2 : 4, background: lux ? (T.surface2 || T.surface) : T.surface, border: "1px solid " + T.line, borderRadius: lux ? DS.r.seg : 999, padding: 3 }}>
          {TABS.map(([k, l]) => (
            <button key={k} onClick={() => setTab(k)} style={lux
              ? { fontFamily: T.sans, fontSize: 11.5, fontWeight: tab === k ? 600 : 500, padding: "7px 15px", borderRadius: DS.r.ctl, cursor: "pointer", border: "none", background: tab === k ? T.surface : "transparent", boxShadow: tab === k ? "0 1px 2px rgba(0,0,0,.06)" : "none", color: tab === k ? T.text : T.textMute, transition: "all .18s " + T.ease }
              : { fontFamily: T.sans, fontSize: 12.5, fontWeight: tab === k ? 600 : 500, padding: "8px 18px", borderRadius: 999, cursor: "pointer", border: "none", background: tab === k ? navyAccent : "transparent", color: tab === k ? (T.onAccent || "#fff") : T.textMute, transition: "all .18s " + T.ease }}>{l}</button>
          ))}
        </div>
      </div>

      {tab === "general" && lux && (() => {
        /* ── Dashboard editorial v3 (Los Medique) — referencias: "tu día" con timeline
           (riel de horas + marcador ahora) a la izq + pendientes a la der; franja de
           métricas con líneas finas (sin cajas parejas); rendimiento con anillo de ROAS. */
        const panel = glassPanel;
        // Etiqueta de sección calmada (ref. #3: "Meetings"/"Tasks" en gris medio, sin eyebrow diminuto).
        const eyebrow = { fontFamily: T.sans, fontSize: 14, fontWeight: 500, letterSpacing: ".01em", color: T.textMute };
        const rule = null;
        const cols = "minmax(0, 1.5fr) minmax(0, 1fr)";
        const nowM = new Date().getHours() * 60 + new Date().getMinutes();
        const todayList = hoy.slice().sort((a, b) => mins(a.time || "0:00") - mins(b.time || "0:00"));
        let nowIdx = todayList.findIndex(a => mins(a.time || "0:00") >= nowM);
        if (nowIdx < 0) nowIdx = todayList.length;
        const nowMarker = (
          <div key="now" style={{ display: "flex", alignItems: "center", gap: 12, padding: "3px 4px" }}>
            <div style={{ flexShrink: 0, width: 50, textAlign: "right", fontFamily: T.sans, fontSize: 10, fontWeight: 700, letterSpacing: ".04em", color: nowClr }}>{String(Math.floor(nowM / 60)).padStart(2, "0")}:{String(nowM % 60).padStart(2, "0")}</div>
            <div style={{ flex: 1, height: 0, borderTop: "1.5px solid " + nowClr, position: "relative" }}>
              <span style={{ position: "absolute", left: -2, top: -4, width: 8, height: 8, borderRadius: "50%", background: nowClr }} />
            </div>
          </div>
        );
        const dayRow = a => {
          const est = (window.jcmApptState ? window.jcmApptState(a, T) : { color: navyAccent, label: "" });
          return (
            <div key={a.id} onClick={() => go("agenda")} style={{ display: "flex", alignItems: "stretch", gap: 12, cursor: "pointer", borderRadius: 12, padding: 4, transition: "background .18s " + T.ease }}
              onMouseEnter={e => e.currentTarget.style.background = glassFillHover} onMouseLeave={e => e.currentTarget.style.background = "none"}>
              <div style={{ flexShrink: 0, width: 50, textAlign: "right", fontFamily: T.serif, fontSize: 15, color: T.text, paddingTop: 11 }}>{a.time || "—"}</div>
              <div style={{ flex: 1, minWidth: 0, display: "flex", gap: 11, alignItems: "flex-start", background: glassFill, borderRadius: 12, padding: "11px 13px" }}>
                <span style={{ flexShrink: 0, width: 4, alignSelf: "stretch", borderRadius: 999, background: est.color }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: T.sans, fontSize: 13.5, fontWeight: 500, color: T.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.name}</div>
                  <div style={{ fontFamily: T.sans, fontSize: 11, color: T.textMute, marginTop: 2 }}>{a.proc || "Atención"} · {(parseInt(a.dur, 10) || 60)} min{est.label ? " · " + est.label : ""}</div>
                </div>
              </div>
            </div>
          );
        };
        // Pendientes de hoy (estilo tareas): re-citas por contactar + consentimientos por firmar.
        const tareas = [];
        (recitas || []).slice(0, 4).forEach(x => { const p = x.p || x; tareas.push({ c: green, t: "Contactar a " + ((p && p.name) || "paciente"), m: "Re-cita lista para agendar", to: "pendientes" }); });
        (sinConsent || []).slice(0, 5 - tareas.length).forEach(p => tareas.push({ c: "#C9A227", t: (p.name || "Paciente"), m: "Consentimiento por firmar", to: "pendientes" }));
        // Métrica en franja de líneas finas (sin caja): numeral serif + label + sub.
        const stat = (label, value, sub, popup, cfmt, first) => (
          <button onClick={() => popup && setKpiPopup(popup)} style={{ flex: "1 1 0", minWidth: 128, textAlign: "left", background: "none", border: "none", borderLeft: first ? "none" : "1px solid " + T.line, padding: first ? "2px 0" : "2px 0 2px 22px", cursor: popup ? "pointer" : "default" }}>
            <div style={{ fontFamily: T.sans, fontSize: 9, letterSpacing: ".18em", textTransform: "uppercase", color: T.textMute }}>{label}</div>
            <div style={{ fontFamily: T.serif, fontSize: 34, fontWeight: 400, color: T.text, lineHeight: 1.05, margin: "9px 0 4px" }}><CountUp value={value} format={cfmt} /></div>
            <div style={{ fontFamily: T.sans, fontSize: 10.5, color: T.textFaint }}>{sub}</div>
          </button>
        );
        // Orden persistido de los bloques (arrastrables). Sanea claves faltantes/obsoletas.
        const orderKeys = dashOrder.filter(k => DASH_BLOCKS.indexOf(k) >= 0);
        DASH_BLOCKS.forEach(k => { if (orderKeys.indexOf(k) < 0) orderKeys.push(k); });
        const onDropKey = target => {
          if (!dragKey || dragKey === target) { setDragKey(null); return; }
          const arr = orderKeys.slice();
          arr.splice(arr.indexOf(dragKey), 1);
          arr.splice(arr.indexOf(target), 0, dragKey);
          saveDashOrder(arr); setDragKey(null);
        };
        // Recuadro de tarea (ref. columna "Tasks"): tarjeta translúcida con círculo + título + estado.
        const tareaCard = (k, i) => (
          <button key={i} onClick={() => go(k.to)} style={{ display: "flex", alignItems: "center", gap: 13, width: "100%", textAlign: "left", background: glassFill, border: "1px solid " + T.line, borderRadius: 13, padding: "13px 15px", cursor: "pointer", transition: "background .18s " + T.ease + ", border-color .18s" }}
            onMouseEnter={e => { e.currentTarget.style.background = glassFillHover; e.currentTarget.style.borderColor = navyAccent + "44"; }}
            onMouseLeave={e => { e.currentTarget.style.background = glassFill; e.currentTarget.style.borderColor = T.line; }}>
            <span style={{ flexShrink: 0, width: 18, height: 18, borderRadius: "50%", border: "2px solid " + k.c, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: k.c }} />
            </span>
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ display: "block", fontFamily: T.sans, fontSize: 13.5, fontWeight: 500, color: T.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{k.t}</span>
              <span style={{ display: "block", fontFamily: T.sans, fontSize: 11, color: T.textMute, marginTop: 3 }}>Hoy · {k.m}</span>
            </span>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={T.textFaint} strokeWidth="1.7" style={{ flexShrink: 0 }}><path d="m9 18 6-6-6-6" /></svg>
          </button>
        );
        const blocks = {
          dia: (
            <div className="jc-dash-grid" style={{ display: "grid", gridTemplateColumns: cols, gap: 18, alignItems: "start" }}>
              <div style={{ ...panel, padding: "22px 24px" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
                  <div style={eyebrow}>{rule} Tu día · agenda de hoy</div>
                  <button onClick={() => go("agenda")} style={{ ...linkBtn(T), fontSize: 10 }}>Ver agenda →</button>
                </div>
                {todayList.length === 0 ? (
                  <div style={{ padding: "30px 0 22px", textAlign: "center" }}>
                    <div style={{ fontFamily: T.serif, fontSize: 20, color: T.text }}>Sin citas para hoy</div>
                    <div style={{ fontFamily: T.sans, fontSize: 12.5, color: T.textMute, marginTop: 6 }}>Disfruta la calma o agenda una nueva atención.</div>
                    <div style={{ marginTop: 16 }}><AdBtn T={T} small primary onClick={() => go("agenda")}>+ Nueva cita</AdBtn></div>
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                    {todayList.map((a, i) => (
                      <React.Fragment key={a.id}>
                        {i === nowIdx && nowMarker}
                        {dayRow(a)}
                      </React.Fragment>
                    ))}
                    {nowIdx >= todayList.length && nowMarker}
                  </div>
                )}
              </div>
              <div style={{ ...panel, padding: "22px 24px" }}>
                <div style={{ ...eyebrow, marginBottom: 18 }}>{rule} Pendientes de hoy</div>
                {tareas.length === 0 ? (
                  <div style={{ padding: "26px 0", textAlign: "center", fontFamily: T.sans, fontSize: 12.5, color: T.textFaint }}>Todo al día. 🌿</div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                    {tareas.map((k, i) => tareaCard(k, i))}
                  </div>
                )}
              </div>
            </div>
          ),
          metrics: (
            <div style={{ ...panel, display: "flex", flexWrap: "wrap", gap: 4, padding: "20px 26px" }}>
              {stat("Pacientes totales", patients.length, "Pacientes activos", "pacientes", undefined, true)}
              {stat("Citas hoy", hoy.length, "Agendadas para hoy", "citas")}
              {stat("Nuevos pacientes", nuevosMes, "Añadidos este mes", "nuevos")}
              {stat("Ingresos hoy", ingresosHoy, "Generado hoy", "ingresos", fmt)}
            </div>
          ),
          funnel: <FunnelBlock />,
          evo: (
            <div className="jc-dash-grid" style={{ display: "grid", gridTemplateColumns: cols, gap: 18, alignItems: "start" }}>
              <div style={{ ...panel, padding: "22px 24px" }}>
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginBottom: 14 }}>
                  <div style={eyebrow}>{rule} Evolución de ingresos</div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontFamily: T.serif, fontSize: 24, color: T.text, lineHeight: 1 }}>{fmt(totalSemana)}</div>
                    <div style={{ fontFamily: T.sans, fontSize: 10.5, color: green, marginTop: 3 }}>↗ +{growth}% en la semana</div>
                  </div>
                </div>
                <Chart />
              </div>
              <div style={{ ...panel, padding: "22px 24px" }}>
                <div style={{ ...eyebrow, marginBottom: 14 }}>{rule} Accesos rápidos</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {acceso("crear", "Crear paciente", "Añadir nueva ficha", "pacientes")}
                  {acceso("cita", "Nueva cita", "Agendar atención", "agenda")}
                  {acceso("stock", "Inventario", "Stock e insumos", "inventario")}
                </div>
              </div>
            </div>
          )
        };
        // Cada bloque es arrastrable (grip superior que aparece al pasar el cursor) para reordenar.
        const wrap = (key, i) => (
          <div key={key} className="jc-dash-block" onDragOver={e => e.preventDefault()} onDrop={() => onDropKey(key)}
            style={{ position: "relative", marginBottom: 20, opacity: dragKey === key ? .4 : 1, transition: "opacity .18s " + T.ease, ...(DS ? DS.reveal(i) : {}) }}>
            <span className="jc-drag-grip" draggable onDragStart={() => setDragKey(key)} onDragEnd={() => setDragKey(null)} title="Arrastrar para reordenar"
              style={{ position: "absolute", top: -7, left: "50%", transform: "translateX(-50%)", zIndex: 6, cursor: "grab", width: 40, height: 6, borderRadius: 999, background: T.textFaint }} />
            {blocks[key]}
          </div>
        );
        return <div>{orderKeys.map((k, i) => wrap(k, i))}</div>;
      })()}

      {tab === "general" && !lux && (
        <div>
          {/* Embudo de marketing con ROAS — vista principal */}
          <FunnelBlock />
          {/* Indicadores Principales */}
          {(() => { const secHead = t => (
            <div style={{ fontFamily: T.sans, fontSize: 10.5, letterSpacing: ".16em", textTransform: "uppercase", color: T.text, fontWeight: 600, marginBottom: 9 }}>{t}</div>);
          return (<>
          {secHead("Indicadores Principales")}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px,1fr))", gap: 11, marginBottom: 14 }}>
            <Kpi ic="pacientes" label="Pacientes totales" value={patients.length} sub="Pacientes activos" popup="pacientes" />
            <Kpi ic="citas" label="Citas hoy" value={hoy.length} sub="Agendadas para hoy" popup="citas" />
            <Kpi ic="nuevos" label="Nuevos pacientes" value={nuevosMes} sub="Añadidos este mes" popup="nuevos" />
            <Kpi ic="ingresos" label="Ingresos hoy" value={fmt(ingresosHoy)} sub="Generado hoy" popup="ingresos" />
          </div>

          {/* Evolución de ingresos (compacta) */}
          <div style={{ background: T.surface, border: "1px solid " + T.line, borderRadius: 12, padding: "13px 16px", marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginBottom: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 32, height: 32, borderRadius: 9, background: navyAccent + "14", display: "flex", alignItems: "center", justifyContent: "center" }}><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke={navyAccent} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M3 17l5-5 4 4 8-8M21 8h-4M21 8v4" /></svg></div>
                <div><div style={{ fontFamily: T.serif, fontSize: 16, color: T.text }}>Evolución de ingresos</div><div style={{ fontFamily: T.sans, fontSize: 10.5, color: T.textMute }}>Estimado de la semana</div></div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontFamily: T.serif, fontSize: 22, color: T.text, lineHeight: 1 }}>{fmt(totalSemana)}</div>
                <div style={{ fontFamily: T.sans, fontSize: 11, color: green, marginTop: 3 }}>↗ +{growth}% en la semana</div>
              </div>
            </div>
            <Chart />
          </div>

          {/* Próximas 5 citas + Accesos rápidos */}
          <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 18, alignItems: "start" }}>
            <div>
              <div style={{ fontFamily: T.sans, fontSize: 11, letterSpacing: ".16em", textTransform: "uppercase", color: T.text, fontWeight: 600, marginBottom: 12 }}>Próximas 5 citas</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                {prox5.length ? prox5.map(citaRow) : <div style={{ fontFamily: T.sans, fontSize: 12.5, color: T.textFaint, padding: "20px 0" }}>No hay citas próximas.</div>}
              </div>
            </div>
            <div>
              <div style={{ fontFamily: T.sans, fontSize: 11, letterSpacing: ".16em", textTransform: "uppercase", color: T.text, fontWeight: 600, marginBottom: 12 }}>Accesos rápidos</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                {acceso("crear", "Crear paciente", "Añadir nueva ficha médica", "pacientes")}
                {acceso("cita", "Nueva cita", "Agendar una atención", "agenda")}
                {acceso("puntos", "Otorgar puntos", "Programa de fidelidad", "fidelidad")}
                {acceso("stock", "Inventario", "Stock e insumos", "inventario")}
              </div>
            </div>
          </div>
          </>); })()}
        </div>
      )}

      {tab === "citas" && (() => {
        // Agrupa las próximas citas POR DÍA (solo citas agendadas — NO incluye la campaña de re-citas).
        // Cada día es un desplegable estilo calendario: cabecera con la fecha + nº de citas; al tocar
        // se expande/colapsa la grilla de ese día. Por defecto abierto solo el día más cercano.
        const MESES_C = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
        const DOW_C = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
        const capC = s => s.charAt(0).toUpperCase() + s.slice(1);
        const dayKeyOfAppt = a => { const off = apptDayOff(a); const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + off); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
        const groupsMap = {};
        ord.forEach(a => { const k = dayKeyOfAppt(a); (groupsMap[k] = groupsMap[k] || []).push(a); });
        const dayKeys = Object.keys(groupsMap).sort();
        const labelOfKey = k => {
          const d = new Date(k + "T00:00:00"); const t = new Date(); t.setHours(0, 0, 0, 0);
          const diff = Math.round((d - t) / 86400000);
          if (diff === 0) return "Hoy · " + capC(DOW_C[d.getDay()]) + " " + d.getDate() + " " + MESES_C[d.getMonth()].slice(0, 3);
          if (diff === 1) return "Mañana · " + capC(DOW_C[d.getDay()]) + " " + d.getDate() + " " + MESES_C[d.getMonth()].slice(0, 3);
          return capC(DOW_C[d.getDay()]) + " " + d.getDate() + " de " + MESES_C[d.getMonth()] + (d.getFullYear() !== t.getFullYear() ? " " + d.getFullYear() : "");
        };
        const toggleDay = k => setOpenCitaDays(prev => { const n = new Set(prev); n.has(k) ? n.delete(k) : n.add(k); return n; });
        return (
          <div>
            <div style={{ fontFamily: T.sans, fontSize: 11, letterSpacing: ".16em", textTransform: "uppercase", color: T.text, fontWeight: 600, marginBottom: 12 }}>Próximas citas ({ord.length})</div>
            {dayKeys.length === 0 && <div style={{ fontFamily: T.sans, fontSize: 12.5, color: T.textFaint, padding: "20px 0" }}>No hay citas registradas.</div>}
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {dayKeys.map((k, gi) => {
                const grp = groupsMap[k];
                const isOpen = openCitaDays.size === 0 ? gi === 0 : openCitaDays.has(k);
                return (
                  <div key={k} style={{ background: T.surface, border: "1px solid " + T.line, borderRadius: 14, overflow: "hidden" }}>
                    <button onClick={() => toggleDay(k)} style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "13px 16px", background: "none", border: "none", cursor: "pointer", textAlign: "left" }}>
                      <div style={{ width: 34, height: 34, borderRadius: 9, background: navyAccent + "16", color: navyAccent, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M3 9h18M8 2v4M16 2v4" /></svg>
                      </div>
                      <span style={{ flex: 1, fontFamily: T.serif, fontSize: 16, color: T.text }}>{labelOfKey(k)}</span>
                      <span style={{ fontFamily: T.sans, fontSize: 11, color: T.textMute, background: T.bg, border: "1px solid " + T.line, borderRadius: 999, padding: "3px 10px", whiteSpace: "nowrap" }}>{grp.length} cita{grp.length === 1 ? "" : "s"}</span>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={T.textMute} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, transition: "transform .2s", transform: isOpen ? "rotate(180deg)" : "none" }}><path d="M6 9l6 6 6-6" /></svg>
                    </button>
                    {isOpen && (
                      <div style={{ padding: "0 14px 14px", borderTop: "1px solid " + T.lineSoft }}>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 10, marginTop: 12 }}>
                          {grp.map(citaRow)}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

      {tab === "notif" && (
        <div>
          <div style={{ fontFamily: T.sans, fontSize: 11, letterSpacing: ".16em", textTransform: "uppercase", color: T.text, fontWeight: 600, marginBottom: 12 }}>Notificaciones</div>
          {/* Misma grilla responsive que Próximas Citas: aprovecha todo el ancho, sin espacio muerto. */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 10 }}>
            {wa.map(m => notif("whatsapp", green, m.name + " escribió por WhatsApp", "\u201c" + m.msg + "\u201d · " + m.ago, "Responder", () => go("pendientes")))}
            {biz.map(b => notif("campana", navyAccent, b.name + " comentó en " + b.net, "\u201c" + b.msg + "\u201d · " + b.ago, "Ver", () => go("marketing")))}
            {sinConsent.length > 0 && notif("alerta", "#C9A227", sinConsent.length + " consentimiento(s) por firmar", "Revisa las fichas pendientes", "Ver", () => go("pendientes"))}
            {recitas.length > 0 && notif("whatsapp", green, recitas.length + " paciente(s) para re-citar", "Cumplieron el plazo de su próxima aplicación", "Ver", () => go("pacientes"))}
            {(wa.length + biz.length + sinConsent.length + recitas.length) === 0 && <div style={{ fontFamily: T.sans, fontSize: 12.5, color: T.textFaint, padding: "20px 0" }}>Todo al día. Sin notificaciones.</div>}
          </div>
        </div>
      )}
      <KpiPopup />
      {movCaja && <MovimientosCajaModal T={T} onClose={() => setMovCaja(false)} />}
    </div>
  );
}

// Offset de día (0=hoy, 1=mañana, -1=ayer) de una cita, DERIVADO de su fecha real
// (a.fecha, absoluta y permanente). Solo LEE — nunca modifica ni guarda la cita.
// Así la grilla ubica cada cita por la fecha que se agendó, y nunca se corre al
// cambiar el día. Si la cita no tiene fecha (demo/online antiguas), usa su `day`.
function apptDayOff(a) {
  if (a && a.fecha) {
    var t = new Date(a.fecha + "T00:00:00");
    if (!isNaN(t.getTime())) {
      var base = new Date(); base.setHours(0, 0, 0, 0);
      return Math.round((t.getTime() - base.getTime()) / 86400000);
    }
  }
  return (a && typeof a.day === "number") ? a.day : 0;
}

// Busca la ficha del paciente que corresponde a una cita. Prioriza el NOMBRE EXACTO sobre el
// teléfono: dos pacientes de una misma familia (madre/hija, pareja) suelen compartir número, y
// buscar primero por teléfono traía la ficha equivocada aunque la persona correcta ya tuviera
// su propia ficha (p.ej. importada de Excel) con el nombre exacto de la cita.
function matchPatientForAppt(appt, patients) {
  const clean = s => (s || "").replace(/\D/g, "");
  const an = (appt.name || "").toLowerCase().trim();
  const list = patients || [];
  // 1) Nombre exacto — la señal más confiable, no se ve afectada por teléfonos compartidos.
  let found = list.find(x => (x.name || "").toLowerCase().trim() === an);
  if (found) return found;
  // 2) Teléfono (últimos 8 dígitos) — solo si no hubo match exacto de nombre.
  const ap = clean(appt.phone || "");
  if (ap.length >= 8) found = list.find(x => { const xp = clean(x.phone || ""); return xp.length >= 8 && xp.slice(-8) === ap.slice(-8); });
  if (found) return found;
  // 3) Nombre parcial (un nombre es prefijo del otro) — último recurso.
  if (an.length >= 4) found = list.find(x => { const xn = (x.name || "").toLowerCase(); return xn.startsWith(an.split(" ")[0]) || an.startsWith(xn.split(" ")[0]); });
  return found || null;
}

function AdminApp() {
  // Modo día automático 08:00–18:00; modo noche 18:00–08:00.
  const autoTheme = () => { const h = new Date().getHours(); return (h >= 8 && h < 18) ? "cielo" : "azul"; };
  const autoPeriod = () => { const h = new Date().getHours(); return h >= 8 && h < 18 ? "day" : "night"; };
  // Carga desde localStorage si el usuario forzó el tema en el mismo período del día
  const loadTheme = () => {
    try { const s = JSON.parse(localStorage.getItem("jcm_theme_pref") || "null"); if (s && s.key && s.period === autoPeriod()) return s.key; } catch (e) {}
    return autoTheme();
  };
  const [themeKey, setThemeKey] = useState(loadTheme);
  const themeForced = useRef(loadTheme() !== autoTheme());
  // Re-evalúa el tema cada 5 min; si cambió el período, borra el forzado y aplica auto.
  useEffect(() => {
    const id = setInterval(() => {
      const curr = autoPeriod();
      try { const s = JSON.parse(localStorage.getItem("jcm_theme_pref") || "null"); if (s && s.period !== curr) { localStorage.removeItem("jcm_theme_pref"); themeForced.current = false; } } catch (e) {}
      if (!themeForced.current) setThemeKey(autoTheme());
    }, 300000);
    return () => clearInterval(id);
  }, []);
  // Tipografía unificada para TODAS las clínicas: Fraunces como serif/itálica (cuerpo en Jost).
  const _T0 = JCTHEME[themeKey];
  // Acento neutro global para Los Medique: el celeste vivo de los temas "azul"/"cielo" (T.accent
  // #4FB0C6 / #2E7FB0, alcanzables con el toggle día/noche) se sentía saturado. Lo reemplazamos por
  // un slate-azulado apagado — el MISMO que ya usaba el dashboard (navyAccent) — pero ahora a nivel
  // de T, así se propaga a TODO el panel (eyebrows, iconos, pestañas, fechas, avatares, chips…) sin
  // tocar pantalla por pantalla. Solo Los Medique; las demás clínicas conservan su acento del tema.
  // Nota: en el tema claro "cielo" el token `gold` (usado en las reglas/eyebrows) también es celeste
  // (mk() lo iguala al accent), así que lo neutralizamos a un plateado — si no, la línea del eyebrow
  // "AGENDA DE LA CLÍNICA" seguiría saliendo celeste.
  const _navyOverride = (typeof isLosMedique === "function" && isLosMedique())
    ? (_T0.dark
      ? { accent: "#7891A6", accentDeep: "#61798E", accentSoft: "rgba(120,145,166,.14)", gold: "#9AA6B2" }
      : { accent: "#5C7488", accentDeep: "#495F6D", accentSoft: "rgba(92,116,136,.12)", gold: "#8A929B" })
    : {};
  const T = Object.assign({}, _T0, { serif: "'Fraunces', Georgia, serif", ital: "'Fraunces', Georgia, serif" }, _navyOverride);
  const D = window.JCDATA, A = window.JCADMIN;

  const _initRoute = panelParseRoute(); // sección/paciente inicial según la URL (/panel/<seccion>[/<id>])
  const [section, setSection] = useState(_initRoute.section);
  // Tour de bienvenida: se muestra una vez por clínica al entrar al panel (se marca tour_done_v1).
  const [showTour, setShowTour] = useState(() => { try { return !(window.DB && window.DB.get("tour_done_v1")); } catch (e) { return false; } });
  function closeTour() { try { window.DB && window.DB.set("tour_done_v1", true); } catch (e) {} setShowTour(false); }
  const [darCita, setDarCita] = useState(null); // prellenado del copiloto → abre modal "Dar cita"
  const [patients, setPatients] = useState(() => {
    // Carga hidratada: el índice "patients" es liviano y el historial vive en phist_<id>.
    var raw = (window.DB && window.DB.get("patients"));
    var arr = Array.isArray(raw)
      ? (window.jcmLoadPatientsFull ? window.jcmLoadPatientsFull() : raw)
      : A.patients;
    return arr.map(p => ({ ...p, points: p.points || [], history: Array.isArray(p.history) ? p.history : [] }));
  });
  const [openPatient, setOpenPatient] = useState(_initRoute.pid);
  // Deep-link a una pestaña de la ficha: /pacientes/<id>/<tab> → abre esa pestaña al recargar.
  const [openPatientTab, setOpenPatientTab] = useState(_initRoute.pid ? _initRoute.sub : null);
  // Command palette (⌘K / Ctrl+K): salto rápido por teclado a cualquier sección o paciente. Es el
  // acelerador de power-user que pedía la crítica impeccable (heurístico "flexibilidad y eficiencia",
  // el más bajo). Aditivo: no reemplaza la nav existente, solo agrega un camino rápido.
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQ, setCmdQ] = useState("");
  const [cmdIdx, setCmdIdx] = useState(0);
  // Cita abierta: deep-link desde el Contralor IA y, ahora, desde la propia URL /agenda/<idCita>.
  // Eso es lo que permite abrir una cita en otra pestaña: la pestaña nueva carga esa ruta y sabe
  // qué cita mostrar. La sub-ruta solo la usan vistas de configuración, así que aquí está libre.
  const [openApptId, setOpenApptId] = useState(_initRoute.section === "agenda" ? (_initRoute.sub || null) : null);
  const [appts, setAppts] = useState(() => {
    // Citas por clínica desde la BD (Firebase). Las reservas web ya entran aquí vía importWebBookings.
    var saved = (window.DB && window.DB.get("appointments"));
    if (Array.isArray(saved)) return saved.map(a => ({ ...a }));
    const base = D.appointments.map(a => ({ ...a }));
    try {
      const online = (window.DB && window.DB.get("bookings")) || [];
      online.forEach(b => base.push({
        id: b.id, name: b.name, phone: b.phone,
        proc: (b.items || []).map(i => ((i.qty || 1) > 1 ? i.qty + "× " : "") + i.name).join(" + ") || "Reserva online",
        // ALTO-09: copiar la fecha ISO real de la reserva. Antes se perdía (solo iba en `when`) y con
        // day:0 la cita caía SIEMPRE en "hoy". La agenda ubica por a.fecha; day queda como respaldo.
        fecha: b.fecha || "",
        time: b.time || "—", when: b.day || "Por coordinar",
        status: "pendiente", paid: !!b.pay, day: 0, online: true
      }));
    } catch (e) {}
    return base;
  });
  // Persistencia por clínica. Punto ÚNICO: el historial se guarda en phist_<id> y el
  // índice "patients" queda liviano (no topa el límite de 1 MB de la nube → sincroniza siempre).
  function savePatients(list) {
    try {
      if (window.jcmSavePatientsLight) window.jcmSavePatientsLight(list);
      else if (window.DB) window.DB.set("patients", list);
    } catch (e) {}
    return list;
  }
  function saveAppts(list) { try { window.DB && window.DB.set("appointments", list); } catch (e) {} return list; }

  // ── Sincronización robusta entre dispositivos ────────────────────────────────
  // (A+C) Al entrar: migra el historial inline → phist_<id> y saca las imágenes/firmas
  // base64 del bloque "patients" (reusa la optimización ya probada). Así el índice queda
  // liviano, baja del límite de 1 MB y vuelve a subir a la nube. No se pierde ningún dato.
  useEffect(() => {
    try {
      if (window.jcmSavePatientsLight) window.jcmSavePatientsLight(patients); // C: separa el historial
      if (window.optimizePatientsBlock) window.optimizePatientsBlock();        // A: separa imágenes/firmas
      if (window.JCSAAS && window.JCSAAS.retrySync) setTimeout(() => { try { window.JCSAAS.retrySync(); } catch (e) {} }, 1500);
    } catch (e) {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Guardar el nombre de la clínica (ClinicDataCard) emite 'jcm:config': el header (nombre/avatar
  // arriba a la derecha) lee clinicDisplayName() en cada render de AdminApp, pero un cambio en un
  // componente hijo (ConfigView) no re-renderiza al padre por sí solo — este contador fuerza ese
  // refresco para que el nombre se actualice arriba SIN tener que navegar de sección.
  const [, forceHeaderRefresh] = useState(0);
  useEffect(() => {
    function onCfg() { forceHeaderRefresh(x => x + 1); }
    window.addEventListener("jcm:config", onCfg);
    return () => window.removeEventListener("jcm:config", onCfg);
  }, []);

  // (B) Refresco en vivo: cuando otro dispositivo de la clínica sube un cambio, la nube
  // actualiza el almacenamiento local y emite 'jcsaas:data'. Aquí re-leemos pacientes y
  // agenda para que aparezcan SIN tener que recargar la página.
  useEffect(() => {
    function onData() {
      try {
        var raw = window.DB && window.DB.get("patients");
        if (Array.isArray(raw)) {
          var full = window.jcmLoadPatientsFull ? window.jcmLoadPatientsFull() : raw;
          setPatients(full.map(p => ({ ...p, points: p.points || [], history: Array.isArray(p.history) ? p.history : [] })));
        }
        var fa = window.DB && window.DB.get("appointments");
        if (Array.isArray(fa)) setAppts(fa.map(a => ({ ...a })));
      } catch (e) {}
    }
    window.addEventListener("jcsaas:data", onData);
    return () => window.removeEventListener("jcsaas:data", onData);
  }, []);

  const [navOpen, setNavOpen] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState(() => ({ ...SIDE_DEFAULT_COLLAPSED }));
  function toggleGroup(g) { setCollapsedGroups(s => ({ ...s, [g]: !s[g] })); }
  // Al cerrar el sidebar (cursor fuera o al navegar) las categorías vuelven a su estado compacto.
  function resetNavGroups() { setCollapsedGroups({ ...SIDE_DEFAULT_COLLAPSED }); }
  const [topGrp, setTopGrp] = useState(null); // menú de grupo abierto en la barra superior
  const [stripOpen, setStripOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifVer, setNotifVer] = useState(0); // se incrementa al marcar notificaciones como leídas
  const [profileOpen, setProfileOpen] = useState(false);
  const [profilePic, setProfilePic] = useState(() => { try { return localStorage.getItem("jcm_admin_photo") || null; } catch (e) { return null; } });
  const profileRef = useRef(null);
  const profilePhotoInput = useRef(null);
  useEffect(() => {
    const h = e => { if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  // Refresca la agenda sin recargar cuando se importan reservas web a mitad de sesión
  // (lo dispara jcmImportReservas en Integraciones → "Importar reservas").
  useEffect(() => {
    const reload = () => { try { var s = window.DB && window.DB.get("appointments"); if (Array.isArray(s)) setAppts(s.map(a => ({ ...a }))); } catch (e) {} };
    window.addEventListener("jcm:appts", reload);
    return () => window.removeEventListener("jcm:appts", reload);
  }, []);
  // Trae las reservas web a la agenda SOLAS: al abrir el panel y al volver a la pestaña
  // (con tope de 20 s para no leer Firestore de más). Refresca el estado para que aparezcan
  // sin tener que tocar el botón. importWebBookings es idempotente (marca importadas, dedup).
  const lastWebPull = useRef(0);
  useEffect(() => {
    let alive = true;
    function pull() {
      if (!(window.JCSAAS && window.JCSAAS.enabled)) return;
      const now = Date.now();
      if (now - lastWebPull.current < 20000) return;
      lastWebPull.current = now;
      try {
        importAllWeb().then(() => {
          if (!alive) return;
          try { const fresh = window.DB && window.DB.get("appointments"); if (Array.isArray(fresh)) setAppts(fresh.map(a => ({ ...a }))); } catch (e) {}
        });
      } catch (e) {}
    }
    pull();
    const onFocus = () => pull();
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onFocus);
    return () => { alive = false; window.removeEventListener("focus", onFocus); document.removeEventListener("visibilitychange", onFocus); };
  }, []);

  function updatePatient(id, patch) { setPatients(ps => savePatients(ps.map(p => p.id === id ? { ...p, ...patch } : p))); }
  // Marca de una sola vez todos los pacientes sin consentimiento como "firmado en papel"
  // (para la base importada de Excel, que ya tiene el consentimiento físico). Devuelve cuántos cambió.
  function markAllPaperConsent() {
    let n = 0;
    setPatients(ps => savePatients(ps.map(p => { if (!p.consent) { n++; return { ...p, consent: true, consentInfo: "Consentimiento firmado en papel" }; } return p; })));
    return n;
  }
  function addPatient(p) {
    // Bloquear duplicados por RUT o por nombre exacto (case-insensitive).
    const rutClean = (r) => (r || "").replace(/[.\-\s]/g, "").toLowerCase();
    const pRut = rutClean(p.rut);
    const pName = (p.name || "").toLowerCase().trim();
    const existing = patients.find(x => {
      if (!p.imported) { // importación masiva omite el chequeo para no bloquear el Excel
        if (pRut.length >= 6 && rutClean(x.rut) === pRut) return true;
        if (pName.length >= 4 && (x.name || "").toLowerCase().trim() === pName) return true;
      }
      return false;
    });
    if (existing) {
      try { window.jcmToast && window.jcmToast("Ya existe una ficha para \"" + existing.name + "\" (RUT o nombre duplicado).", "error"); } catch (e) {}
      return existing; // retorna el existente para que la cita quede ligada a él
    }
    // consent/tags/points/history por defecto vacíos, pero la importación puede traerlos
    // (p.ej. pacientes de Excel con consentimiento ya firmado en papel → consent:true).
    const np = { ...p, id: (window.jcmUid ? window.jcmUid("p") : "p" + Date.now()), tags: p.tags || [], consent: p.consent === true, points: p.points || [], history: p.history || [] };
    // Pacientes creados manualmente (Agenda / "+ Paciente") reciben la fecha de hoy para que
    // aparezcan ordenados en el filtro "Calendario". Los importados conservan la del Excel.
    if (np.fechaTs == null && !np.imported) np.fechaTs = Date.now();
    setPatients(ps => savePatients([np, ...ps]));
    if (!np.imported) jcmAudit("Paciente creado: " + (np.name || "—"));
    try { window.jcmToast && window.jcmToast("Paciente \"" + (np.name || "") + "\" guardado.", "ok"); } catch (e) {}
    return np;
  }
  function removePatient(id) {
    setPatients(ps => savePatients(ps.filter(p => p.id !== id)));
    try { window.jcmToast && window.jcmToast("Paciente eliminado.", "info"); } catch (e) {}
  }
  function addAppt(a) {
    setAppts(as => saveAppts([...as, { ...a, id: (window.jcmUid ? window.jcmUid("a") : "a" + Date.now()) }]));
    jcmAudit("Cita agendada: " + (a.name || "—") + (a.fecha ? " · " + a.fecha : "") + (a.time ? " " + a.time : "") + (a.proc ? " · " + a.proc : ""));
    try { window.jcmToast && window.jcmToast("Cita agendada.", "ok"); } catch (e) {}
  }
  function updateAppt(id, patch) {
    // Registro de actividad para cambios de estado de una cita (P25).
    if (patch && patch.status) {
      try {
        const prevA = appts.find(a => a.id === id);
        const lbl = { confirmada: "confirmada", atendida: "marcada como atendida", no_asistio: "marcada como no asistió", anulada: "anulada", pendiente: "vuelta a agendada" }[patch.status] || ("→ " + patch.status);
        if (prevA) jcmAudit("Cita " + lbl + ": " + (prevA.name || "—") + (prevA.time ? " " + prevA.time : ""));
      } catch (e) {}
    }
    setAppts(as => {
      // Si se confirma una cita que estaba pendiente de pago, bloquear el slot ahora
      if (patch.status === "confirmada") {
        const prev = as.find(a => a.id === id);
        if (prev && prev.status === "pendiente_pago" && prev.fecha && prev.time) {
          try {
            const map = (window.DB && window.DB.get('horarios_dates')) || {};
            const cur = Array.isArray(map[prev.fecha]) ? map[prev.fecha] : [];
            map[prev.fecha] = cur.filter(s => s !== prev.time);
            if (window.DB) window.DB.set('horarios_dates', map);
          } catch(e) {}
        }
      }
      return saveAppts(as.map(a => a.id === id ? { ...a, ...patch } : a));
    });
  }
  // Cancelar una cita la deja ANULADA (recuperable desde la bandeja de canceladas), no la borra.
  // Antes este camino —el botón "Cancelar cita" del modal de edición— hacía un filter que la
  // eliminaba, mientras que cancelar desde el menú de la vista semanal sí la dejaba anulada: dos
  // botones con el mismo nombre y resultados distintos, y el destructivo era irreversible.
  function removeAppt(id) {
    const appt = appts.find(a => a.id === id);
    if (appt && appt.fecha && appt.time) {
      try {
        // La base correcta es el horario del día (excepción de esa fecha, y si no la semanal).
        // Partir de [] dejaba el día con UNA sola hora disponible en la reserva web.
        const map = (window.DB && window.DB.get('horarios_dates')) || {};
        let cur = Array.isArray(map[appt.fecha]) ? map[appt.fecha].slice() : null;
        if (!cur) { try { cur = ((D.availability(new Date(appt.fecha + "T00:00:00").getDay()) || {}).slots || []).slice(); } catch (e2) { cur = []; } }
        if (!cur.includes(appt.time)) { cur.push(appt.time); cur.sort(); }
        map[appt.fecha] = cur;
        if (window.DB) window.DB.set('horarios_dates', map);
      } catch(e) {}
    }
    setAppts(as => saveAppts(as.map(a => a.id === id ? { ...a, status: "anulada", attended: false, anuladaAt: Date.now() } : a)));
  }
  // Trae las reservas hechas en la web (link público) a la agenda, AHORA y a demanda.
  // Lee directo Firestore (diagnóstico: cuántas hay), las importa y refresca la agenda.
  function syncWebBookings() {
    if (!(window.JCSAAS && window.JCSAAS.enabled)) return Promise.resolve({ ok: false, reason: "Este panel no está conectado a la nube." });
    var fetchP = window.JCSAAS.fetchBookings ? window.JCSAAS.fetchBookings() : Promise.resolve([]);
    return fetchP.then(function (pending) {
      var impP = window.JCSAAS.importWebBookings ? window.JCSAAS.importWebBookings() : Promise.resolve(0);
      return impP.then(function (added) {
        try { var fresh = window.DB && window.DB.get("appointments"); if (Array.isArray(fresh)) setAppts(fresh.map(a => ({ ...a }))); } catch (e) {}
        return { ok: true, pending: (pending || []).length, added: added || 0, clinicId: (window.JCSAAS.currentClinicId && window.JCSAAS.currentClinicId()) || "" };
      });
    }).catch(function (err) { return { ok: false, reason: (err && (err.code || err.message)) || "error" }; });
  }
  function nav(k) { setSection(k); setOpenPatient(null); setNavOpen(false); resetNavGroups(); }

  // Atajo global del command palette: ⌘K (Mac) / Ctrl+K (Win/Linux) lo abre desde cualquier lado;
  // Esc lo cierra (el propio input maneja Esc/flechas/Enter cuando está abierto). No pisa el atajo
  // si el foco ya está en un input de texto y el usuario NO usó el modificador.
  useEffect(() => {
    function onKey(e) {
      if ((e.metaKey || e.ctrlKey) && (e.key === "k" || e.key === "K")) {
        e.preventDefault(); setCmdQ(""); setCmdIdx(0); setCmdOpen(v => !v);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Multiusuario: si un PROFESIONAL llega (por URL/atrás) a una sección que sus permisos no incluyen,
  // se le redirige al Dashboard. Solo aplica a role 'professional'; al dueño no lo afecta.
  useEffect(() => {
    try {
      var role = (window.JCSAAS && window.JCSAAS.enabled && window.JCSAAS.currentRole) ? window.JCSAAS.currentRole() : 'owner';
      if (role !== 'professional') return;
      // SEG · Se eliminó el escape "if (openPatient) return". Abrir un paciente desde la Agenda
      // pone section='pacientes' y con ese early-return el gate no corría: un profesional sin el
      // permiso Pacientes veía (y editaba) la ficha clínica completa con un solo clic.
      var items = adminNavItems();
      // ALTO-03: se quitó el escape "|| section === 'pacientes'" que dejaba entrar a Pacientes SIEMPRE,
      // aun sin el permiso (bastaba escribir la URL). Ahora Pacientes se gatea por permiso como el
      // resto (PERM_NAV.Pacientes). El enforcement server-side real va con C-04 (permisos en la nube).
      var ok = items.some(function (n) { return n.k === section; });
      if (!ok) { setOpenPatient(null); setSection((items[0] && items[0].k) || 'dashboard'); }
    } catch (e) {}
  }, [section, openPatient]);

  // Mantiene la URL sincronizada con la sección/paciente (deep-linking): /panel/inventario, /panel/pacientes/<id>…
  useEffect(() => {
    try { var target = panelRoutePath(section, openPatient); if (location.pathname !== target) window.history.pushState({ s: section, p: openPatient }, "", target); } catch (e) {}
  }, [section, openPatient]);
  // Botón atrás/adelante del navegador → vuelve a la sección/paciente correspondiente.
  useEffect(() => {
    function onPop() { var r = panelParseRoute(); setSection(r.section); setOpenPatient(r.pid); setOpenPatientTab(r.pid ? r.sub : null); setNavOpen(false); }
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // ── Motor de recordatorios por CORREO ─────────────────────────────────────
  // Se ejecuta al abrir el panel (1 vez al día). Manda el recordatorio de cita por correo a los
  // pacientes que tengan email: r24 = cita de mañana, rmorning = cita de hoy. Dedup por cita+fecha
  // (sincronizado por DB→Firestore) para no reenviar. WhatsApp queda pendiente del canal Cloud API.
  useEffect(() => {
    try {
      var iso = function (d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); };
      var hoy = new Date(), hoyISO = iso(hoy);
      var lastRun = ""; try { lastRun = DB.get("auto_email_lastrun"); } catch (e) {}
      if (lastRun === hoyISO) return;
      if (!window.mediqueEmail) return;
      var rules = {}; try { (DB.get("automations") || []).forEach(function (r) { rules[r.id] = r.on; }); } catch (e) {}
      var r24on = rules.r24 !== false, rmornOn = rules.rmorning !== false;
      if (!r24on && !rmornOn) { try { DB.set("auto_email_lastrun", hoyISO); } catch (e) {} return; }
      var manana = new Date(hoy); manana.setDate(hoy.getDate() + 1); var manISO = iso(manana);
      var clinic = (function () { try { return DB.cfg().clinic_name || "tu clínica"; } catch (e) { return "tu clínica"; } })();
      var valido = function (e) { return e && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e); };
      var sent = {}; try { sent = DB.get("auto_email_sent") || {}; } catch (e) {}
      var timer = setTimeout(function () {
        var jobs = [];
        (appts || []).forEach(function (a) {
          // No recordar citas canceladas/anuladas ni no-show (si se canceló, no sale el correo automático).
          if (a.status === "anulada" || a.status === "cancelada" || a.status === "no_asistio") return;
          var esMan = a.fecha === manISO, esHoy = a.fecha === hoyISO;
          if (!(r24on && esMan) && !(rmornOn && esHoy)) return;
          var p = patients.find(function (x) { return x.id === a.patId; });
          var email = (p && p.email) || a.email; if (!valido(email)) return;
          var ruleId = esMan ? "r24" : "rmorning";
          var key = ruleId + ":" + (a.id || (a.patId + "" + a.fecha + a.time)) + ":" + a.fecha;
          if (sent[key]) return;
          var nombre = (((p && p.name) || a.name || "").split(" ")[0]) || "";
          var cuando = esMan ? "mañana" : "hoy";
          var text = "Hola " + nombre + ",\n\nTe recordamos tu cita en " + clinic + " " + cuando + (a.time ? " a las " + a.time : "") + (a.proc ? " (" + a.proc + ")" : "") + ".\n\nSi necesitas reprogramar, respóndenos este correo.\n\n— " + clinic;
          jobs.push({ key: key, email: email, text: text });
        });
        if (!jobs.length) { try { DB.set("auto_email_lastrun", hoyISO); } catch (e) {} return; }
        var ok = 0;
        var run = function (i) {
          if (i >= jobs.length) {
            try { DB.set("auto_email_sent", sent); DB.set("auto_email_lastrun", hoyISO); } catch (e) {}
            if (ok) { try { window.jcmToast && window.jcmToast(ok + " recordatorio(s) de cita enviado(s) por correo.", "ok"); } catch (e) {} }
            return;
          }
          var j = jobs[i];
          window.mediqueEmail({ to: j.email, subject: "Recordatorio de tu cita · " + clinic, text: j.text, replyTo: window.clinicReplyTo && window.clinicReplyTo() })
            .then(function (r) { if (r && r.ok) { sent[j.key] = true; ok++; } run(i + 1); })
            .catch(function () { run(i + 1); });
        };
        run(0);
      }, 5000);
      return function () { clearTimeout(timer); };
    } catch (e) {}
  }, []);

  // ── Motor de RESPALDO automático por correo (al abrir el panel) ──
  // Envía el respaldo .json de fichas+citas como adjunto al correo de la clínica. Reemplaza el
  // "descargar a mano". Dedup por fecha.
  // Frecuencia: JC Medical = DIARIO (a pedido, como red de seguridad reforzada); el resto = semanal.
  // Nota: al ser del lado cliente, se dispara la primera vez que se abre el panel cada día — no a una
  // hora exacta. Para JC Medical eso da un respaldo por día (captura el cierre del día previo).
  useEffect(function () {
    try {
      if (!window.jcmEmailBackup) return;
      var to = (window.clinicReplyTo && window.clinicReplyTo()) || "";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) return; // sin correo configurado → no hay a dónde enviarlo
      var clinicId = ""; try { clinicId = (window.JCSAAS && window.JCSAAS.currentClinicId && window.JCSAAS.currentClinicId()) || ""; } catch (e) {}
      var minDays = (clinicId === "jc-medical-qI9deP") ? 1 : 7; // JC Medical diario, resto semanal
      var last = ""; try { last = DB.get("auto_backup_lastrun") || ""; } catch (e) {}
      var now = new Date(); now.setHours(0, 0, 0, 0);
      if (last) { var ld = new Date(last + "T00:00:00"); if (!isNaN(ld.getTime()) && (now - ld) < minDays * 86400000) return; }
      var iso = now.getFullYear() + "-" + ("0" + (now.getMonth() + 1)).slice(-2) + "-" + ("0" + now.getDate()).slice(-2);
      // Después de los recordatorios (5s) para no encimar dos envíos al abrir.
      var timer = setTimeout(function () {
        window.jcmEmailBackup({ silent: true }).then(function (r) {
          if (r && r.ok) {
            try { DB.set("auto_backup_lastrun", iso); } catch (e) {}
            try { window.jcmToast && window.jcmToast("Respaldo enviado a tu correo.", "ok"); } catch (e) {}
          }
        });
      }, 11000);
      return function () { clearTimeout(timer); };
    } catch (e) {}
  }, []);

  const current = patients.find(p => p.id === openPatient);
  // Marca de "última ficha abierta" (para el orden de Pacientes › Recientes), CENTRALIZADA aquí:
  // antes solo se registraba al abrir un paciente desde la lista de Pacientes, así que abrirlo
  // desde Agenda, Pendientes, Contralor IA, Desempeño, el buscador o una notificación no contaba,
  // y el orden de "Recientes" no reflejaba la actividad real. Este efecto corre para CUALQUIER
  // entrada a la ficha, sin importar desde dónde se llegó.
  useEffect(() => {
    if (!openPatient) return;
    try { var m = (window.DB && DB.get("pat_opened")) || {}; m[openPatient] = Date.now(); window.DB && DB.set("pat_opened", m); } catch (e) {}
  }, [openPatient]);
  const _sinCons = (window.jcmConsentPending ? window.jcmConsentPending(patients, appts) : patients.filter(p => !p.consent));
  const pendCount = _sinCons.length + ((window.CADMIN || {}).waMessages || []).length + ((window.CADMIN || {}).bizComments || []).length;
  // La campana cuenta solo lo NO leído (se actualiza al pulsar "Leer todas"); notifVer fuerza el recálculo.
  const notifCount = (notifVer, unreadNotifCount(patients, appts));

  // Multiusuario: un profesional (role 'professional', no dueño) solo debe ver SU PROPIA agenda y
  // los pendientes de SUS propios pacientes — nunca los de otros profesionales del equipo. El dueño
  // (owner/staff) sigue viendo todo, sin cambios.
  const jcRole = (window.JCSAAS && window.JCSAAS.enabled && window.JCSAAS.currentRole) ? window.JCSAAS.currentRole() : 'owner';
  const isProfessionalSession = jcRole === 'professional';
  const myProName = isProfessionalSession ? (((window.JCSAAS.currentUserName && window.JCSAAS.currentUserName()) || '').trim().toLowerCase()) : '';
  const myAppts = (isProfessionalSession && myProName) ? appts.filter(a => ((a.prof || '').trim().toLowerCase()) === myProName) : appts;
  const myPatients = (isProfessionalSession && myProName) ? (() => { var ids = new Set(myAppts.map(function (a) { return a.patId; }).filter(Boolean)); return patients.filter(function (p) { return ids.has(p.id); }); })() : patients;

  let body;
  if (section === "dashboard") body = <DashboardView T={T} D={D} A={A} appts={appts} patients={patients} go={nav} />;
  else if (section === "appjcm") body = <AppJCMView T={T} />;
  else if (section === "resumen") body = <Resumen T={T} D={D} A={A} appts={appts} patients={patients} go={nav} updateAppt={updateAppt} removeAppt={removeAppt} themeKey={themeKey} setThemeKey={setThemeKey} />;
  else if (section === "agenda") body = <Agenda T={T} appts={isProfessionalSession ? myAppts : appts} patients={patients} addAppt={addAppt} addPatient={addPatient} updateAppt={updateAppt} removeAppt={removeAppt} onSyncWeb={syncWebBookings} onOpenPatient={(id) => { setOpenPatient(id); setSection("pacientes"); }} initialApptId={openApptId} onConsumeApptId={() => setOpenApptId(null)} />;
  else if (section === "pacientes") body = current
    ? <FichaMedica T={T} patient={current} updatePatient={updatePatient} removePatient={isProfessionalSession ? null : removePatient} onBack={() => { setOpenPatient(null); setOpenPatientTab(null); }} onAgendar={() => nav("agenda")} initialTab={openPatientTab} appts={isProfessionalSession ? myAppts : appts} updateAppt={updateAppt} />
    : <PacientesView T={T} patients={patients} appts={appts} onOpen={setOpenPatient} updatePatient={updatePatient} addPatient={addPatient} />;
  else if (section === "salaespera") body = <SalaEsperaView T={T} appts={appts} patients={patients} updatePatient={updatePatient} />;
  else if (section === "automatizaciones") body = <AutomatizacionesView T={T} />;
  else if (section === "agenteia") body = <AgenteIAView T={T} patients={patients} addAppt={addAppt} />;
  else if (section === "pendientes" || section === "contraloria") body = <PendientesView T={T} patients={isProfessionalSession ? myPatients : patients} appts={isProfessionalSession ? myAppts : appts} go={nav} openP={(id, tab) => { setOpenPatient(id); setOpenPatientTab(tab || null); setSection("pacientes"); }} updatePatient={updatePatient} goApt={(apptId) => { setOpenApptId(apptId); setSection("agenda"); }} />;
  else if (section === "servicios") body = <ServiciosView T={T} />;
  else if (section === "equipo") body = <EquipoView T={T} />;
  else if (section === "sucursales") body = <SucursalesView T={T} />;
  else if (section === "crm") body = <CrmView T={T} />;
  else if (section === "tutoriales") body = <TutorialesView T={T} go={nav} />;
  else if (section === "consentimientos") body = <ConsentimientosView T={T} />;
  else if (section === "fichaeditor") body = <FichaEditorView T={T} />;
  else if (section === "difusiones") body = <DifusionesView T={T} />;
  else if (section === "copilot") body = <CopilotConfigView T={T} />;
  else if (section === "fidelidad") body = <FidelidadView T={T} />;
  else if (section === "marketing") body = <MarketingView T={T} go={nav} />;
  else if (section === "administracion") body = <AdministracionView T={T} go={nav} patients={patients} appts={appts} addPatient={addPatient} updatePatient={updatePatient} markAllPaperConsent={markAllPaperConsent} />;
  else if (section === "inventario") body = <InventarioView T={T} />;
  else if (section === "caja") body = <CajaView T={T} />;
  else if (section === "integraciones") body = <IntegracionesView T={T} />;
  else if (section === "reportes") body = <ReportesView T={T} patients={patients} appts={appts} />;
  else if (section === "colaboracion") body = <ColaboracionView T={T} />;
  else if (section === "config") body = <ConfigView T={T} />;
  // ── Suite nueva (N1–N10) ──
  else if (section === "notasia") body = <NotasClinicasView T={T} patients={patients} updatePatient={updatePatient} />;
  else if (section === "resumenia") body = <ResumenClinicoView T={T} patients={patients} appts={appts} />;
  else if (section === "desempeno") body = <DesempenoView T={T} patients={patients} appts={appts} openP={(id, tab) => { setOpenPatient(id); setOpenPatientTab(tab || null); setSection("pacientes"); }} goApt={(apptId) => { setOpenApptId(apptId); setSection("agenda"); }} />;
  else if (section === "encuestas") body = <EncuestasView T={T} patients={patients} />;
  else if (section === "chatinterno") body = <ChatInternoView T={T} />;
  else if (section === "pagosgastos") body = <PagosGastosView T={T} />;
  else if (section === "remuneraciones") body = <RemuneracionesView T={T} />;
  else if (section === "laboratorios") body = <LaboratoriosView T={T} patients={patients} />;
  else if (section === "convenios") body = <ConveniosView T={T} />;
  else if (section === "boletas") body = <BoletasView T={T} patients={patients} />;
  else if (section === "pagosonline") body = <PagosOnlineView T={T} patients={patients} />;

  // SEG · Enforcement por RENDER (va DESPUÉS de toda la cadena, para que ninguna rama lo esquive).
  // El redirect de useEffect corre después de pintar y no cubre la URL directa ni el primer render
  // de _initRoute; esto sí. Sin el permiso de la sección, el árbol de la vista no se construye.
  if (!sectionAllowedFor(section)) body = <SinPermisoView T={T} />;

  const RAIL = 60, EXP = 212;
  // "shellLux" = look premium con foto de fondo (everest) + glass, gateado a Los Medique.
  const shellLux = typeof isLosMedique === "function" && isLosMedique();
  const everestBg = shellLux
    ? (T.dark
        ? "linear-gradient(rgba(9,11,15,.80), rgba(9,11,15,.90)), url('/assets/everest.jpg')"
        : "linear-gradient(rgba(238,238,240,.84), rgba(238,238,240,.91)), url('/assets/everest.jpg')")
    : null;
  // Barra izquierda oscura (color de la pestaña seleccionada): única navegación del panel.
  // Sidebar: claro en día (estilo Medique), oscuro en noche. En lux: translúcido (glass sobre la montaña).
  const SIDE_BG = shellLux ? (T.dark ? "rgba(13,16,22,.52)" : "rgba(255,255,255,.55)") : (T.dark ? "#0E131B" : "#FFFFFF"),
    SIDE_TX = T.dark ? "#EFEAE0" : "#1A1A14",
    SIDE_MUTE = T.dark ? "rgba(239,234,224,.55)" : "#5C5A50",
    SIDE_LINE = T.dark ? "rgba(239,234,224,.10)" : "rgba(20,20,15,.10)",
    SIDE_ACT = T.dark ? "rgba(239,234,224,.10)" : (T.accentSoft || "rgba(84,112,127,.12)");
  const SIDE_GLASS = shellLux ? { backdropFilter: window.JCDS.glassBlur.panel, WebkitBackdropFilter: window.JCDS.glassBlur.panel } : {};
  const SIDE_LOGO = "/assets/medique-logo.png";
  // Fusionar el buscador + la barra de navegación horizontal + el perfil en UNA sola fila (en vez de
  // dos filas separadas), para reducir el espacio superior sin usar — a pedido del usuario. Se arma
  // el contenido de la barra de navegación una sola vez (navBarInner) para poder ubicarlo en la fila
  // fusionada o en su fila propia según headerMerge, sin duplicar el JSX.
  // Deshecho a pedido del usuario (4-jul-2026): la barra de navegación vuelve a su fila propia,
  // separada del buscador — igual que el resto de las clínicas — para que nada quede cortado.
  const headerMerge = false;
  // Navegación ÚNICA = top bar (pedido): el sidebar de íconos se desactiva para no duplicar la
  // misma nav en dos lugares. Flag reversible — poner true restaura el sidebar tal cual estaba.
  const showSidebar = false;
  const navBarInner = (() => {
    const items = adminNavItems(); const byKey = {}; items.forEach(n => { byKey[n.k] = n.l; });
    const seg = shellLux;
    const segActive = seg ? (T.dark ? "rgba(255,255,255,.13)" : "rgba(255,255,255,.92)") : null;
    const segTx = seg ? (T.dark ? "#F2EDE6" : T.accent) : null;
    const segMute = seg ? (T.dark ? "rgba(239,234,224,.60)" : T.textMute) : null;
    const btnStyle = active => seg
      ? { flexShrink: 0, display: "inline-flex", alignItems: "center", gap: 6, padding: "7px 15px", borderRadius: 11, cursor: "pointer", border: "none", background: active ? segActive : "none", boxShadow: active ? "0 1px 3px rgba(0,0,0,.18)" : "none", color: active ? segTx : segMute, fontFamily: T.sans, fontSize: 12, fontWeight: active ? 600 : 500, whiteSpace: "nowrap", transition: "all .18s " + T.ease }
      : { flexShrink: 0, display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 14px", borderRadius: 10, cursor: "pointer", border: "1px solid " + (active ? T.accent : T.line), background: active ? T.accent : T.chipBg, color: active ? (T.onAccent || "#fff") : T.textMute, fontFamily: T.sans, fontSize: 11.5, fontWeight: active ? 600 : 500, whiteSpace: "nowrap", transition: "all .2s " + T.ease };
    // Pestañas fijas (acceso rápido) primero.
    const pins = NAV_PINNED.filter(k => byKey[k]).map(k => {
      const active = section === k;
      return (
        <a key={"pin-" + k} {...jcmLinkProps(jcmPanelHref(k), () => nav(k))} style={{ ...btnStyle(active), textDecoration: "none" }}>
          {k === "pendientes" && pendCount > 0 && <span style={{ width: 5, height: 5, borderRadius: "50%", background: active ? (seg ? "#C0285A" : (T.onAccent || "#fff")) : "#C0285A" }} />}
          {byKey[k]}
        </a>
      );
    });
    // Grupos desplegables con el resto (sin las fijas).
    const grps = NAV_TOP_GROUPS.map(g => {
      const keys = g.keys.filter(k => byKey[k] && NAV_PINNED.indexOf(k) < 0); if (!keys.length) return null;
      const activeInGroup = keys.indexOf(section) >= 0;
      const st = btnStyle(activeInGroup); st.gap = 7;
      return (
        <button key={g.l} onClick={e => { const r = e.currentTarget.getBoundingClientRect(); const MENU_W = 210; const rightAlign = r.left + MENU_W > window.innerWidth - 8; setTopGrp(topGrp && topGrp.l === g.l ? null : { l: g.l, x: r.left, right: rightAlign ? Math.max(8, window.innerWidth - r.right) : null, y: r.bottom + 5, keys: keys, byKey: byKey }); }}
          style={st}>
          {activeInGroup ? g.l + " · " + byKey[section] : g.l}
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M6 9l6 6 6-6" /></svg>
        </button>
      );
    });
    const divider = <span key="nav-div" style={{ flexShrink: 0, width: 1, alignSelf: "stretch", background: seg ? (T.dark ? "rgba(255,255,255,.12)" : "rgba(20,20,15,.12)") : T.line, margin: "3px 5px" }} />;
    const content = pins.concat(divider).concat(grps);
    if (!seg) return content;
    // Contenedor segmented glass (estilo Ficha): una sola pastilla redondeada translúcida.
    // `margin:0 auto` la centra en la página cuando hay espacio y la deja scrolleable desde el
    // inicio si llegara a desbordar (evita el bug de justify-content:center + overflow).
    return <div style={{ display: "inline-flex", alignItems: "center", gap: 3, margin: headerMerge ? "0" : "0 auto", background: T.dark ? "rgba(255,255,255,.055)" : "rgba(255,255,255,.5)", border: "1px solid " + (T.dark ? "rgba(255,255,255,.09)" : "rgba(255,255,255,.62)"), borderRadius: 16, padding: 4, backdropFilter: window.JCDS.glassBlur.panel, WebkitBackdropFilter: window.JCDS.glassBlur.panel, boxShadow: "0 8px 24px -14px rgba(0,0,0,.5)" }}>{content}</div>;
  })();
  return (
    <div className="jc-stage" style={{ background: T.dark ? "#070707" : "#DCD7CC" }}>
      <div className="jc-admin-frame" style={{ ...(everestBg ? { backgroundImage: everestBg, backgroundSize: "cover", backgroundPosition: "center top", backgroundRepeat: "no-repeat" } : { background: T.bg }), boxShadow: T.shadow, color: T.text, display: "flex", flexDirection: "row" }}>
        {/* SIDEBAR desactivado (pedido: la navegación única es el top bar). showSidebar lo restaura. */}
        {showSidebar && (
        <div onMouseEnter={() => setNavOpen(true)} onMouseLeave={() => { setNavOpen(false); resetNavGroups(); }}
          style={{ width: RAIL, flexShrink: 0, background: shellLux ? "transparent" : SIDE_BG, position: "relative", zIndex: 20 }}>
          <div style={{ position: "absolute", top: 0, left: 0, bottom: 0, width: navOpen ? EXP : RAIL, background: SIDE_BG, ...SIDE_GLASS, borderRight: "1px solid " + SIDE_LINE, transition: "width .22s " + T.ease, overflow: "hidden", display: "flex", flexDirection: "column", boxShadow: navOpen ? "8px 0 30px -10px rgba(0,0,0,.5)" : "none" }}>
            <a {...jcmLinkProps(jcmPanelHref("dashboard"), () => nav("dashboard"))} title="Ir al Dashboard" style={{ display: "flex", alignItems: "center", justifyContent: navOpen ? "flex-start" : "center", gap: 12, padding: navOpen ? "16px 18px" : "16px 0", background: "none", border: "none", cursor: "pointer", flexShrink: 0, textDecoration: "none", color: "inherit" }}>
              <span style={T.dark ? { width: 34, height: 34, borderRadius: 9, background: "#F2EDE6", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: "0 2px 8px -2px rgba(0,0,0,.4)" } : { width: 34, height: 34, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <img src={SIDE_LOGO} alt="Medique" style={{ width: 30, height: 30, objectFit: "contain" }} />
              </span>
              {navOpen && <span style={{ fontFamily: T.sans, fontSize: 13, letterSpacing: ".34em", textTransform: "lowercase", color: SIDE_MUTE, whiteSpace: "nowrap" }}>medique</span>}
            </a>
            <div className="jc-scroll" style={{ flex: 1, overflowY: "auto", overflowX: "hidden", padding: "6px 0" }}>
              {(() => { let curGroup = null; return adminNavItems().map(n => {
                if (SIDE_GROUP_HEAD[n.k]) curGroup = SIDE_GROUP_HEAD[n.k];
                const grp = curGroup;
                const locked = !!SIDE_LOCKED_OPEN[grp]; // Inicio y Clínica: siempre desplegados
                const collapsed = navOpen && !locked && !!collapsedGroups[grp];
                const active = section === n.k;
                const head = SIDE_GROUP_HEAD[n.k];
                return (
                  <React.Fragment key={n.k}>
                    {navOpen && head && (locked
                      ? <div style={{ display: "flex", alignItems: "center", gap: 6, width: "100%", fontFamily: T.sans, fontSize: 8.5, letterSpacing: ".18em", textTransform: "uppercase", color: SIDE_MUTE, opacity: .7, padding: "14px 19px 5px" }}>{head}</div>
                      : <button onClick={() => toggleGroup(grp)} title={collapsedGroups[grp] ? "Mostrar" : "Ocultar"} style={{ display: "flex", alignItems: "center", gap: 6, width: "100%", background: "none", border: "none", cursor: "pointer", fontFamily: T.sans, fontSize: 8.5, letterSpacing: ".18em", textTransform: "uppercase", color: SIDE_MUTE, opacity: .7, padding: "14px 19px 5px", textAlign: "left" }}>
                        <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ transform: collapsedGroups[grp] ? "rotate(-90deg)" : "none", transition: "transform .18s", flexShrink: 0 }}><path d="M6 9l6 6 6-6" /></svg>
                        {head}
                      </button>)}
                    {!navOpen && head && n.k !== "dashboard" && <div style={{ height: 1, background: SIDE_LINE, margin: "7px 14px" }} />}
                    {!collapsed && <a {...jcmLinkProps(jcmPanelHref(n.k), () => nav(n.k))} title={n.l} aria-label={n.l} aria-current={active ? "page" : undefined} style={{
                      display: "flex", alignItems: "center", justifyContent: navOpen ? "flex-start" : "center", gap: 14, width: "100%", boxSizing: "border-box", padding: navOpen ? "12px 19px" : "12px 0", background: active ? SIDE_ACT : "none",
                      border: "none", borderLeft: "3px solid " + (active ? T.accent : "transparent"), cursor: "pointer", whiteSpace: "nowrap", position: "relative", textDecoration: "none", color: "inherit"
                    }}>
                      {nIcon(n.k, active ? SIDE_TX : SIDE_MUTE)}
                      {navOpen && <span style={{ fontFamily: T.sans, fontSize: 12.5, letterSpacing: ".02em", color: active ? SIDE_TX : SIDE_MUTE }}>{n.l}</span>}
                      {n.k === "pendientes" && pendCount > 0 && (navOpen
                        ? <span style={{ marginLeft: "auto", fontFamily: T.sans, fontSize: 10, background: "#C0285A", color: "#fff", borderRadius: 999, padding: "2px 7px" }}>{pendCount}</span>
                        : <span style={{ position: "absolute", top: 7, right: 11, width: 7, height: 7, borderRadius: "50%", background: "#C0285A" }} />)}
                    </a>}
                  </React.Fragment>
                );
              }); })()}
            </div>
          </div>
        </div>
        )}

        {/* MAIN */}
        <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: shellLux ? (headerMerge ? "10px 18px" : "12px 18px 6px") : "13px 18px 10px", borderBottom: "1px solid " + ((shellLux && !headerMerge) ? "transparent" : T.line), background: shellLux ? "transparent" : T.navBg, backdropFilter: shellLux ? "none" : "blur(16px)", WebkitBackdropFilter: shellLux ? "none" : "blur(16px)", position: "relative", zIndex: 6, flexWrap: "wrap" }}>
            {/* Logo de la clínica (reubicado del sidebar quitado): ancla de marca arriba-izquierda +
                atajo al Dashboard, para no perder la marca al desactivar el sidebar. */}
            <a {...jcmLinkProps(jcmPanelHref("dashboard"), () => nav("dashboard"))} title="Ir al Dashboard" style={{ flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "none", border: "none", cursor: "pointer", padding: 0, textDecoration: "none", color: "inherit" }}>
              <span style={T.dark ? { width: 34, height: 34, borderRadius: 9, background: "#F2EDE6", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: "0 2px 8px -2px rgba(0,0,0,.4)" } : { width: 34, height: 34, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <img src={SIDE_LOGO} alt="Medique" style={{ width: 30, height: 30, objectFit: "contain" }} />
              </span>
            </a>
            {/* Izquierda: solo el buscador de pacientes (nombre, RUT, teléfono o correo).
                Fusionado (headerMerge): más chico, ancho fijo, para dejar sitio a la barra de navegación. */}
            <div style={headerMerge ? { flexShrink: 0, width: 170 } : undefined}>
              <PatientSearch T={T} patients={patients} compact={shellLux} onOpen={(id) => { setOpenPatient(id); setSection("pacientes"); }} />
            </div>
            {/* Fusionada: la barra de navegación horizontal ocupa el espacio central de ESTA fila
                (en vez de tener su propia fila abajo), para reducir el espacio superior sin usar. */}
            {headerMerge
              ? <div className="jc-scroll" style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 6, overflowX: "auto" }}>{navBarInner}</div>
              : <div style={{ flex: 1 }} />}
            {/* Derecha: dropdown de perfil */}
            <div ref={profileRef} style={{ position: "relative" }}>
              <button onClick={() => setProfileOpen(o => !o)} style={{ display: "flex", alignItems: "center", gap: 9, background: profileOpen ? (T.chipBg || "rgba(0,0,0,.06)") : "none", border: "1px solid " + (profileOpen ? T.chipBorder : "transparent"), cursor: "pointer", padding: "5px 10px 5px 6px", borderRadius: 10, transition: "all .15s" }}>
                <Avatar T={T} name={clinicDisplayName()} src={clinicAvatarSrc(profilePic)} size={32} />
                <div style={{ minWidth: 0, textAlign: "left" }}>
                  <div style={{ fontFamily: T.sans, fontSize: 12.5, fontWeight: 600, color: T.text, lineHeight: 1.1, whiteSpace: "nowrap" }}>{clinicDisplayName()}</div>
                  <div style={{ fontFamily: T.sans, fontSize: 10.5, color: T.textMute, lineHeight: 1.1 }}>Mi perfil</div>
                </div>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={T.textMute} strokeWidth="2.2" style={{ flexShrink: 0, transform: profileOpen ? "rotate(180deg)" : "none", transition: "transform .2s" }}><path d="M6 9l6 6 6-6"/></svg>
              </button>
              {profileOpen && (
                <div style={{ position: "absolute", top: "calc(100% + 8px)", right: 0, minWidth: 230, background: T.bg, border: "1px solid " + T.line, borderRadius: 14, boxShadow: "0 12px 40px -10px rgba(0,0,0,.4)", zIndex: 200, overflow: "hidden" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 18px 14px", borderBottom: "1px solid " + T.line }}>
                    <Avatar T={T} name={clinicDisplayName()} src={clinicAvatarSrc(profilePic)} size={42} />
                    <div>
                      <div style={{ fontFamily: T.sans, fontSize: 13.5, fontWeight: 600, color: T.text, lineHeight: 1.2 }}>{clinicDisplayName()}</div>
                      <div style={{ fontFamily: T.sans, fontSize: 11, color: T.textMute, marginTop: 2 }}>Administrador</div>
                    </div>
                  </div>
                  {[
                    { label: "Cambiar foto", action: "photo", icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg> },
                    { label: "Configuración", action: "config", icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg> },
                    { label: "Cerrar sesión", action: "logout", danger: true, icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg> }
                  ].map(item => (
                    <button key={item.action} onClick={() => {
                      if (item.action === "photo") { profilePhotoInput.current && profilePhotoInput.current.click(); }
                      else if (item.action === "config") { nav("config"); setProfileOpen(false); }
                      else if (item.action === "logout") { if (window.JCSAAS && window.JCSAAS.enabled) { window.JCSAAS.logout().then(function () { location.reload(); }); } else { if (window.jcmAdminEndSession) window.jcmAdminEndSession(); location.reload(); } }
                    }} style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", padding: "12px 18px", background: "none", border: "none", borderTop: "1px solid " + T.lineSoft, cursor: "pointer", color: item.danger ? "#C0285A" : T.text, fontFamily: T.sans, fontSize: 13, textAlign: "left" }}>
                      <span style={{ color: item.danger ? "#C0285A" : T.textMute, display: "flex" }}>{item.icon}</span>
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
              <input ref={profilePhotoInput} type="file" accept="image/*" style={{ display: "none" }} onChange={e => {
                const f = e.target.files && e.target.files[0]; if (!f) return;
                const r = new FileReader();
                r.onload = ev => { try { localStorage.setItem("jcm_admin_photo", ev.target.result); setProfilePic(ev.target.result); } catch (e) {} setProfileOpen(false); };
                r.readAsDataURL(f);
              }} />
            </div>
            {!shellLux && <button onClick={() => window.jcmHardRefresh && window.jcmHardRefresh()} title="Actualizar panel" style={{ width: 36, height: 36, borderRadius: "50%", border: "1px solid " + T.chipBorder, background: T.chipBg, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: T.textMute }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/>
                <path d="M21 3v5h-5"/>
                <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/>
                <path d="M8 16H3v5"/>
              </svg>
            </button>}
            <button onClick={() => setNotifOpen(true)} title="Notificaciones" style={{ position: "relative", width: 36, height: 36, borderRadius: "50%", border: "1px solid " + T.chipBorder, background: T.chipBg, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: T.textMute }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0" /></svg>
              {notifCount > 0 && <span style={{ position: "absolute", top: -2, right: -2, minWidth: 16, height: 16, padding: "0 4px", borderRadius: 999, background: "#C0285A", color: "#fff", fontFamily: T.sans, fontSize: 9, display: "flex", alignItems: "center", justifyContent: "center" }}>{notifCount}</span>}
            </button>
            <button onClick={() => { const nk = T.dark ? "cielo" : "azul"; themeForced.current = true; setThemeKey(nk); try { localStorage.setItem("jcm_theme_pref", JSON.stringify({ key: nk, period: autoPeriod() })); } catch (e) {} }} title={T.dark ? "Modo día" : "Modo noche"} style={{ width: 36, height: 36, borderRadius: "50%", border: "1px solid " + T.chipBorder, background: T.chipBg, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: T.textMute }}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">{T.dark ? <><circle cx="12" cy="12" r="4.5" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" /></> : <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />}</svg>
            </button>
          </div>

          {/* barra dashboard horizontal · grupos desplegables (F8) · en lux: segmented glass (estilo Ficha).
              Si headerMerge, esta fila propia NO se dibuja: el mismo contenido (navBarInner) ya se ubicó
              arriba, fusionado con el buscador y el perfil. */}
          {!headerMerge && (
            <div className="jc-scroll" style={{ display: "flex", gap: 6, overflowX: "auto", padding: shellLux ? "12px 16px" : "7px 16px", borderBottom: shellLux ? "none" : "1px solid " + T.line, background: shellLux ? "transparent" : T.navBg, position: "relative", zIndex: 5, flexShrink: 0 }}>
              {navBarInner}
            </div>
          )}
          {topGrp && (<>
            <div onClick={() => setTopGrp(null)} style={{ position: "fixed", inset: 0, zIndex: 50 }} />
            <div className="jc-scroll" style={{ position: "fixed", top: topGrp.y, zIndex: 51, background: T.bg, border: "1px solid " + T.line, borderRadius: 10, boxShadow: T.shadow, padding: 5, minWidth: 190, maxHeight: "70vh", overflowY: "auto", ...(topGrp.right != null ? { right: topGrp.right } : { left: topGrp.x }) }}>
              {topGrp.keys.map(k => (
                <a key={k} {...jcmLinkProps(jcmPanelHref(k), () => { nav(k); setTopGrp(null); })} style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", boxSizing: "border-box", textAlign: "left", padding: "9px 13px", borderRadius: 7, border: "none", background: section === k ? T.accent : "transparent", color: section === k ? (T.onAccent || "#fff") : T.text, cursor: "pointer", fontFamily: T.sans, fontSize: 12.5, whiteSpace: "nowrap", textDecoration: "none" }}>
                  {k === "pendientes" && pendCount > 0 && <span style={{ width: 6, height: 6, borderRadius: "50%", background: section === k ? (T.onAccent || "#fff") : "#C0285A" }} />}
                  {topGrp.byKey[k]}
                </a>
              ))}
            </div>
          </>)}

          <div id="jcm-main-scroll" className="jc-scroll" style={{ flex: 1, overflowY: "auto", padding: "18px 20px" }}>
            <div key={section + (openPatient || "")} style={{ animation: "jcFade .3s " + T.ease, maxWidth: 1500, margin: "0 auto" }}>{body}</div>
          </div>
        </div>
        <Copilot T={T} patients={patients} appts={appts} addAppt={addAppt} onDarCita={(pf) => setDarCita(pf)} />
        {darCita && <NewCitaModal T={T} patients={patients} addPatient={addPatient} appts={appts} time={darCita.time} day={darCita.day} prefill={darCita} onClose={() => setDarCita(null)} onSave={(a) => { addAppt(a); setDarCita(null); }} onOpenPatient={(id) => { setOpenPatient(id); setSection("pacientes"); }} addAppt={addAppt} />}
        {notifOpen && <NotifPopup T={T} patients={patients} appts={appts} onClose={() => setNotifOpen(false)} onChanged={() => setNotifVer(v => v + 1)} go={(k) => { setNotifOpen(false); nav(k); }} openP={(id) => { setNotifOpen(false); setOpenPatient(id); setSection("pacientes"); }} />}
        {showTour && <WelcomeTour T={T} go={(k) => nav(k)} onClose={closeTour} />}
        {cmdOpen && (() => {
          const q = cmdQ.trim().toLowerCase();
          const norm = s => ("" + (s || "")).toLowerCase();
          const navMatches = adminNavItems()
            .filter(n => !q || norm(n.l).includes(q))
            .map(n => ({ type: "nav", key: n.k, label: n.l }));
          const patMatches = !q ? [] : patients
            .filter(p => jcmPatientMatch(p, q))
            .slice(0, 6)
            .map(p => ({ type: "patient", id: p.id, label: p.name || "Sin nombre", sub: [p.rut, p.age ? p.age + " años" : ""].filter(Boolean).join(" · ") }));
          const results = navMatches.concat(patMatches);
          const idx = results.length ? Math.min(cmdIdx, results.length - 1) : 0;
          const run = (c) => { if (!c) return; if (c.type === "nav") nav(c.key); else if (c.type === "patient") { setOpenPatient(c.id); setSection("pacientes"); } setCmdOpen(false); };
          const onKey = (e) => {
            if (e.key === "Escape") { setCmdOpen(false); return; }
            if (e.key === "ArrowDown") { e.preventDefault(); setCmdIdx(i => Math.min((results.length ? Math.min(i, results.length - 1) : 0) + 1, Math.max(0, results.length - 1))); }
            else if (e.key === "ArrowUp") { e.preventDefault(); setCmdIdx(i => Math.max(i - 1, 0)); }
            else if (e.key === "Enter") { e.preventDefault(); run(results[idx]); }
          };
          return (
            <div onMouseDown={() => setCmdOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 120, background: "rgba(6,8,12,.5)", backdropFilter: "blur(2px)", WebkitBackdropFilter: "blur(2px)", display: "flex", alignItems: "flex-start", justifyContent: "center", paddingTop: "12vh", animation: "jcFade .12s ease" }}>
              <div role="dialog" aria-label="Buscar y navegar" onMouseDown={e => e.stopPropagation()} style={{ width: "min(560px, 92vw)", background: T.bg, border: "1px solid " + T.line, borderRadius: 14, boxShadow: "0 30px 80px -20px rgba(0,0,0,.6)", overflow: "hidden" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 11, padding: "14px 16px", borderBottom: "1px solid " + T.line }}>
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke={T.textMute} strokeWidth="1.8" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4-4" /></svg>
                  <input autoFocus value={cmdQ} onChange={e => { setCmdQ(e.target.value); setCmdIdx(0); }} onKeyDown={onKey} data-nocap="" placeholder="Ir a una sección o buscar un paciente…" style={{ flex: 1, background: "transparent", border: "none", outline: "none", color: T.text, fontFamily: T.sans, fontSize: 15 }} />
                  <span style={{ flexShrink: 0, fontFamily: T.sans, fontSize: 10.5, color: T.textFaint, border: "1px solid " + T.line, borderRadius: 5, padding: "2px 6px" }}>Esc</span>
                </div>
                <div className="jc-scroll" style={{ maxHeight: "48vh", overflowY: "auto", padding: 6 }}>
                  {results.length === 0 && <div style={{ padding: "22px 14px", textAlign: "center", fontFamily: T.sans, fontSize: 13, color: T.textMute }}>Sin coincidencias{q ? " para “" + cmdQ.trim() + "”" : ""}.</div>}
                  {results.map((c, i) => (
                    <button key={c.type + (c.key || c.id)} onMouseEnter={() => setCmdIdx(i)} onClick={() => run(c)} style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", textAlign: "left", padding: "10px 12px", borderRadius: 9, border: "none", cursor: "pointer", background: i === idx ? (T.accentSoft || T.accent + "1c") : "transparent" }}>
                      <span style={{ flexShrink: 0, width: 26, display: "flex", alignItems: "center", justifyContent: "center", color: c.type === "patient" ? T.textMute : T.accent }}>
                        {c.type === "patient"
                          ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="12" cy="8" r="4" /><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1" /></svg>
                          : nIcon(c.key, i === idx ? T.accent : T.textMute)}
                      </span>
                      <span style={{ flex: 1, minWidth: 0 }}>
                        <span style={{ display: "block", fontFamily: T.sans, fontSize: 13.5, color: T.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.label}</span>
                        {c.sub && <span style={{ display: "block", fontFamily: T.sans, fontSize: 11, color: T.textMute, marginTop: 1 }}>{c.sub}</span>}
                      </span>
                      <span style={{ flexShrink: 0, fontFamily: T.sans, fontSize: 10, letterSpacing: ".1em", textTransform: "uppercase", color: T.textFaint }}>{c.type === "patient" ? "Paciente" : "Sección"}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}

/* ─────────── NOTIFICACIONES (popup desde la campana) ─────────── */
// Las notificaciones se derivan del estado (pacientes sin consentimiento, etc.).
// "Leer todas" guarda las claves vistas en notif_read para que no reaparezcan en la campana.
function notifReadList() { try { var v = window.DB && DB.get("notif_read"); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
function notifMarkAllRead(keys) { try { var set = {}; notifReadList().forEach(function (k) { set[k] = 1; }); (keys || []).forEach(function (k) { set[k] = 1; }); window.DB && DB.set("notif_read", Object.keys(set)); } catch (e) {} }
function unreadNotifCount(patients, appts) {
  var read = {}; notifReadList().forEach(function (k) { read[k] = 1; });
  var n = 0;
  var sc = (window.jcmConsentPending ? window.jcmConsentPending(patients, appts) : (patients || []).filter(function (p) { return !p.consent; }));
  sc.forEach(function (p) { if (!read["c" + p.id]) n++; });
  (((window.CADMIN || {}).waMessages) || []).forEach(function (m) { if (!read["w" + m.id]) n++; });
  (((window.CADMIN || {}).bizComments) || []).forEach(function (b) { if (!read["b" + b.id]) n++; });
  var recitas = (window.recitaDue ? window.recitaDue(patients) : []);
  recitas.forEach(function (x) { if (!read["re" + x.p.id]) n++; });
  var tasks = []; try { tasks = ((window.DB && DB.get("admin_tasks")) || []).filter(function (t) { return !t.done; }); } catch (e) {}
  tasks.forEach(function (t) { if (!read["t" + t.id]) n++; });
  return n;
}
function NotifPopup({ T, patients, appts, onClose, go, openP, onChanged }) {
  const D = window.JCDATA;
  const [tab, setTab] = useState("todo");
  // Excluye las notificaciones ya marcadas como leídas (botón "Leer todas").
  const read = {}; notifReadList().forEach(k => { read[k] = 1; });
  const wa = (((window.CADMIN || {}).waMessages) || []).filter(m => !read["w" + m.id]);
  const biz = (((window.CADMIN || {}).bizComments) || []).filter(b => !read["b" + b.id]);
  // Los consentimientos pendientes: se pueden descartar con X en el popup (se marcan como leídos),
  // pero siguen visibles en Pendientes hasta que se firmen realmente.
  const sinConsent = (window.jcmConsentPending ? window.jcmConsentPending(patients, appts) : patients.filter(p => !p.consent)).filter(p => !read["c" + p.id]);
  // Pacientes que ya cumplieron el plazo para su próxima aplicación (re-cita).
  const recitas = (window.recitaDue ? window.recitaDue(patients) : []).filter(x => !read["re" + x.p.id]);
  let tasks = []; try { tasks = ((window.DB && DB.get("admin_tasks")) || []).filter(t => !t.done && !read["t" + t.id]); } catch (e) {}
  const otros = [...wa, ...biz, ...tasks];
  const total = sinConsent.length + recitas.length + otros.length;
  function leerTodas() {
    const keys = [].concat(
      sinConsent.map(p => "c" + p.id), recitas.map(x => "re" + x.p.id),
      wa.map(m => "w" + m.id), biz.map(b => "b" + b.id), tasks.map(t => "t" + t.id)
    );
    notifMarkAllRead(keys);
    if (onChanged) onChanged();
    onClose();
  }
  // Descarta UNA notificación: la marca como leída y refresca, sin cerrar el panel.
  function leerUna(key) { notifMarkAllRead([key]); if (onChanged) onChanged(); }
  const row = (key, color, ic, title, sub, action, fn) => (
    <div key={key} style={{ display: "flex", alignItems: "flex-start", gap: 11, padding: "11px 14px", borderBottom: "1px solid " + T.lineSoft }}>
      <div style={{ width: 32, height: 32, borderRadius: 9, flexShrink: 0, background: color + "1A", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{ic}</svg>
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: T.sans, fontSize: 12.5, color: T.text, lineHeight: 1.35 }}>{title}</div>
        <div style={{ fontFamily: T.sans, fontSize: 11, color: T.textMute, marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{sub}</div>
      </div>
      {action && <button onClick={fn} style={{ flexShrink: 0, fontFamily: T.sans, fontSize: 10.5, fontWeight: 600, color: T.accent, background: "none", border: "1px solid " + T.line, borderRadius: 7, padding: "6px 10px", cursor: "pointer" }}>{action}</button>}
      <button onClick={() => leerUna(key)} title="Descartar esta notificación" style={{ flexShrink: 0, width: 24, height: 24, display: "flex", alignItems: "center", justifyContent: "center", background: "none", border: "none", cursor: "pointer", color: T.textFaint, padding: 0 }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M18 6 6 18M6 6l12 12" /></svg>
      </button>
    </div>
  );
  const ICb = <><path d="M21 11.5a8.5 8.5 0 0 1-12.5 7.5L3 20l1-5A8.5 8.5 0 1 1 21 11.5z" /></>;
  const ICa = <><path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" /></>;
  const ICc = <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0" /></>;
  const ICk = <><path d="M9 11l3 3 8-8" /><path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9" /></>;
  // Tabs de categoría — solo las que tienen elementos
  const tabs = [
    { id: "todo",        label: "Todo",           n: total },
    { id: "consents",   label: "Consentimientos", n: sinConsent.length },
    { id: "recita",     label: "Re-cita",         n: recitas.length },
    { id: "otros",      label: "Otros",           n: otros.length },
  ].filter(t => t.id === "todo" || t.n > 0);
  const activeTab = tabs.find(t => t.id === tab) ? tab : "todo";
  const tabBtn = (t) => {
    const active = t.id === activeTab;
    return (
      <button key={t.id} onClick={() => setTab(t.id)} style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 11px", borderRadius: 8, border: active ? "1px solid " + T.accent : "1px solid " + T.lineSoft, background: active ? T.accent + "18" : "transparent", fontFamily: T.sans, fontSize: 11, fontWeight: active ? 600 : 400, color: active ? T.accent : T.textMute, cursor: "pointer", whiteSpace: "nowrap", transition: "all .15s" }}>
        {t.label}
        {t.n > 0 && <span style={{ fontFamily: T.sans, fontSize: 9.5, fontWeight: 700, background: active ? T.accent : T.lineSoft, color: active ? "#fff" : T.textMute, borderRadius: 999, padding: "1px 6px", lineHeight: 1.6 }}>{t.n}</span>}
      </button>
    );
  };
  // Filas visibles según tab activo
  const showConsents = activeTab === "todo" || activeTab === "consents";
  const showRecitas  = activeTab === "todo" || activeTab === "recita";
  const showOtros    = activeTab === "todo" || activeTab === "otros";
  const visibleCount = (showConsents ? sinConsent.length : 0) + (showRecitas ? recitas.length : 0) + (showOtros ? otros.length : 0);
  return (
    <>
      <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 70 }} />
      <div style={{ position: "fixed", top: 60, right: 20, zIndex: 71, width: 372, maxWidth: "calc(100vw - 32px)", maxHeight: "78vh", display: "flex", flexDirection: "column", background: T.bg, border: "1px solid " + T.line, borderRadius: 14, boxShadow: "0 24px 60px -18px rgba(0,0,0,.55)", overflow: "hidden", animation: "jcSlideUp .25s " + T.ease }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 16px", borderBottom: "1px solid " + T.line }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontFamily: T.serif, fontSize: 18, color: T.text }}>Notificaciones</span>
            {total > 0 && <span style={{ fontFamily: T.sans, fontSize: 10, fontWeight: 600, background: "#C0285A", color: "#fff", borderRadius: 999, padding: "2px 8px" }}>{total}</span>}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            {total > 0 && <button onClick={leerTodas} style={{ fontFamily: T.sans, fontSize: 11, fontWeight: 500, color: T.accent, background: "none", border: "none", cursor: "pointer", padding: "4px 6px" }}>Leer todas</button>}
            <button onClick={onClose} title="Cerrar" style={{ background: "none", border: "none", cursor: "pointer", color: T.textMute, display: "flex", padding: 2 }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M18 6 6 18M6 6l12 12" /></svg></button>
          </div>
        </div>
        {/* Tabs de categoría (solo si hay más de una categoría con elementos) */}
        {tabs.length > 1 && (
          <div style={{ display: "flex", gap: 6, padding: "10px 14px", borderBottom: "1px solid " + T.lineSoft, overflowX: "auto", flexShrink: 0 }}>
            {tabs.map(tabBtn)}
          </div>
        )}
        <div style={{ flex: 1, overflowY: "auto" }}>
          {total === 0 && <div style={{ padding: "34px 18px", textAlign: "center", fontFamily: T.sans, fontSize: 12.5, color: T.textFaint }}>Todo al día. Sin notificaciones.</div>}
          {visibleCount === 0 && total > 0 && <div style={{ padding: "28px 18px", textAlign: "center", fontFamily: T.sans, fontSize: 12.5, color: T.textFaint }}>Sin notificaciones en esta categoría.</div>}
          {showConsents && sinConsent.map(p => row("c" + p.id, "#C9A227", ICa, "Consentimiento por firmar", p.name, "Abrir ficha", () => openP(p.id)))}
          {showRecitas && recitas.map(({ p, r }) => row("re" + p.id, "#1F8A5B", ICb, "Toca re-citar · " + p.name, r.motivo, "WhatsApp", () => window.open(window.recitaWa ? window.recitaWa(p, r) : ("https://wa.me/" + (p.phone || "").replace(/\D/g, "")), "_blank", "noopener")))}
          {showOtros && wa.map(m => row("w" + m.id, "#1F8A5B", ICb, m.name + " escribió por WhatsApp", "\u201c" + m.msg + "\u201d · " + m.ago, "Responder", () => window.open("https://wa.me/" + (D ? D.wa : ""), "_blank", "noopener")))}
          {showOtros && biz.map(b => row("b" + b.id, T.accent, ICc, b.name + " comentó en " + b.net, "\u201c" + b.msg + "\u201d · " + b.ago, "Ver", () => go("marketing")))}
          {showOtros && tasks.map(t => row("t" + t.id, T.accent, ICk, "Pendiente del equipo", t.text, null, null))}
        </div>
        <button onClick={() => go("pendientes")} style={{ flexShrink: 0, padding: "13px", textAlign: "center", fontFamily: T.sans, fontSize: 12, fontWeight: 600, color: T.accent, background: T.surface, border: "none", borderTop: "1px solid " + T.line, cursor: "pointer" }}>Abrir Pendientes →</button>
      </div>
    </>
  );
}

/* ─────────── RESUMEN ─────────── */
function Resumen({ T, D, A, appts, patients, go, updateAppt, removeAppt, themeKey, setThemeKey }) {
  const now = new Date();
  const [edit, setEdit] = useState(null);
  // Estado REAL de Meta Ads: hay credenciales (token + cuenta) guardadas por la clínica.
  const metaConn = (() => { try { const c = (window.DB && window.DB.get("meta_creds")) || {}; return !!(c.token && c.account); } catch (e) { return false; } })();
  const [resModal, setResModal] = useState(null);
  const hoy = appts.filter(a => apptDayOff(a) === 0 && a.status !== "anulada").sort((a, b) => a.time.localeCompare(b.time));
  const next3 = appts.slice().sort((a, b) => (a.day - b.day) || a.time.localeCompare(b.time)).slice(0, 3);
  // Campañas REALES cacheadas desde Meta Ads (las llena Marketing). Sin demo.
  const camps = (() => { try { const s = window.DB && window.DB.get("campaigns"); if (Array.isArray(s)) return s.filter(c => c.real); } catch (e) {} return []; })();
  const reach = camps.reduce((s, c) => s + c.reach, 0), leads = camps.reduce((s, c) => s + c.leads, 0), spend = camps.reduce((s, c) => s + c.spend, 0);
  // Resumen semanal REAL: citas por día (lun→dom de la semana actual) y dinero cobrado. Sin demo.
  const wd = ["L", "M", "M", "J", "V", "S", "D"];
  const _wkBase = new Date(); _wkBase.setHours(0, 0, 0, 0);
  const _todayIdx = (_wkBase.getDay() + 6) % 7; // 0 = lunes
  const _wkMon = new Date(_wkBase); _wkMon.setDate(_wkBase.getDate() - _todayIdx);
  const _dk = dt => dt.getFullYear() + "-" + ("0" + (dt.getMonth() + 1)).slice(-2) + "-" + ("0" + dt.getDate()).slice(-2);
  const _apptDayIdx = a => {
    let d = null; try { d = a.fecha ? new Date(a.fecha + "T00:00:00") : null; } catch (e) { d = null; }
    if (!d || isNaN(d)) { d = new Date(_wkBase); d.setDate(_wkBase.getDate() + (apptDayOff(a) || 0)); }
    d.setHours(0, 0, 0, 0); return Math.round((d - _wkMon) / 86400000);
  };
  const week = [0, 0, 0, 0, 0, 0, 0];
  let wkCitas = 0;
  const wkAppts = [];
  (appts || []).forEach(a => {
    if (a.status === "anulada" || a.status === "cancelada") return;
    const di = _apptDayIdx(a);
    if (di >= 0 && di < 7) { week[di]++; wkCitas++; wkAppts.push(a); }
  });
  // Dinero REALMENTE cobrado esta semana (Caja: ingresos del lun→dom actual). Cifra real, no estimada.
  let wkMonto = 0;
  try {
    const _wkSun = new Date(_wkMon); _wkSun.setDate(_wkMon.getDate() + 6);
    const _mon = _dk(_wkMon), _sun = _dk(_wkSun);
    (window.cashMovimientos ? window.cashMovimientos() : []).forEach(m => {
      if (m.type === "ingreso" && m._day && m._day >= _mon && m._day <= _sun) wkMonto += (m.amount || 0);
    });
  } catch (e) {}
  const maxw = Math.max(1, week[0], week[1], week[2], week[3], week[4], week[5], week[6]);
  const sinCons = (window.jcmConsentPending ? window.jcmConsentPending(patients, appts) : patients.filter(p => !p.consent));

  // ─────────── Dashboard REDISEÑADO (gateado a Los Medique · preview antes del push global) ───────────
  // Reutiliza exactamente los mismos datos/handlers ya calculados arriba; solo cambia el layout.
  if (typeof isLosMedique === "function" && isLosMedique()) {
    const fechaLarga = now.toLocaleDateString("es-CL", { weekday: "long", day: "numeric", month: "long" });
    const kpis = [
      { l: "Citas hoy", n: hoy.length, v: hoy.length, c: T.accent, onClick: () => go("agenda") },
      { l: "Citas · semana", n: wkCitas, v: wkCitas, c: T.text, onClick: () => setResModal("citas") },
      { l: "Cobrado · semana", n: wkMonto, fmt: D.fmt, v: D.fmt(wkMonto), c: "#1F8A5B", small: true },
      { l: "Consent. pendientes", n: sinCons.length, v: sinCons.length, c: sinCons.length ? "#C0285A" : T.textMute, onClick: () => setResModal("consent") }
    ];
    const rule = <span style={{ display: "inline-block", width: 26, height: 1, background: T.gold || T.accent, verticalAlign: "middle" }} />;
    const eyebrow = { fontFamily: T.sans, fontSize: 9.5, letterSpacing: ".28em", textTransform: "uppercase", color: T.accent };
    const cardBase = { background: T.surface, border: "1px solid " + T.line, borderRadius: 16, boxShadow: T.shadow };
    const listRow = (a, showDay) => (
      <a key={a.id} {...jcmLinkProps(jcmPanelHref('agenda', null, a.id), () => setEdit(a))} style={{ display: "flex", alignItems: "center", gap: 14, padding: "13px 4px", background: "none", border: "none", borderBottom: "1px solid " + T.lineSoft, cursor: "pointer", textAlign: "left", width: "100%", boxSizing: "border-box", textDecoration: "none", color: "inherit", transition: "background .18s " + T.ease }}
        onMouseEnter={e => e.currentTarget.style.background = T.lineSoft} onMouseLeave={e => e.currentTarget.style.background = "none"}>
        <div style={{ flexShrink: 0, textAlign: "center", minWidth: 52 }}>
          <div style={{ fontFamily: T.serif, fontSize: 18, color: T.text, lineHeight: 1 }}>{a.time}</div>
          {showDay && <div style={{ fontFamily: T.sans, fontSize: 8, letterSpacing: ".14em", textTransform: "uppercase", color: T.accent, marginTop: 4 }}>{apptDayOff(a) === 0 ? "Hoy" : "Mañana"}</div>}
        </div>
        <div style={{ flex: 1, minWidth: 0, borderLeft: "1px solid " + T.line, paddingLeft: 14 }}>
          <div style={{ fontFamily: T.sans, fontSize: 13.5, fontWeight: 500, color: T.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.name}</div>
          <div style={{ fontFamily: T.sans, fontSize: 11, color: T.textMute, marginTop: 2 }}>{a.proc || "—"}</div>
        </div>
        <span style={{ flexShrink: 0, fontFamily: T.sans, fontSize: 9, letterSpacing: ".08em", textTransform: "uppercase", padding: "3px 9px", borderRadius: 999, color: a.status === "confirmada" ? "#1F8A5B" : T.textMute, border: "1px solid " + (a.status === "confirmada" ? "#1F8A5B55" : T.line) }}>{a.status === "confirmada" ? "Confirmada" : "Pendiente"}</span>
      </a>
    );
    return (
      <div style={{ maxWidth: 1180, margin: "0 auto" }}>
        {/* Hero editorial */}
        <div style={{ marginBottom: 26 }}>
          {/* Saludo eliminado (pedido, consistente con el Dashboard): la fecha queda de título. */}
          <h1 style={{ fontFamily: T.serif, fontWeight: 400, fontSize: 40, letterSpacing: "-.015em", color: T.text, marginTop: 0, lineHeight: 1.02, textTransform: "capitalize" }}>{fechaLarga}</h1>
          <div style={{ fontFamily: T.sans, fontSize: 12.5, color: T.textMute, marginTop: 8 }}>{wkCitas} {wkCitas === 1 ? "cita" : "citas"} esta semana{wkMonto > 0 ? " · " + D.fmt(wkMonto) + " cobrado" : ""}</div>
        </div>

        {/* KPIs */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 14, marginBottom: 26 }}>
          {kpis.map((k, i) => (
            <div key={i} onClick={k.onClick} style={{ ...cardBase, padding: "20px 22px", cursor: k.onClick ? "pointer" : "default", transition: "transform .2s " + T.ease + ", border-color .2s", ...(window.JCDS ? window.JCDS.reveal(i) : {}) }}
              onMouseEnter={e => { if (k.onClick) { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.borderColor = T.accent + "66"; } }}
              onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.borderColor = T.line; }}>
              <div style={{ ...eyebrow, fontSize: 9, letterSpacing: ".16em", color: T.textMute }}>{k.l}</div>
              <div style={{ fontFamily: T.serif, fontWeight: 400, fontSize: k.small ? 26 : 40, color: k.c, lineHeight: 1.05, marginTop: 10 }}>{typeof k.n === "number" ? <CountUp value={k.n} format={k.fmt} /> : k.v}</div>
            </div>
          ))}
        </div>

        {/* Dos columnas: Hoy + Próximas / Meta */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 18, alignItems: "start" }}>
          <div style={{ ...cardBase, padding: "20px 22px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <div style={eyebrow}>Agenda de hoy</div>
              <button onClick={() => go("agenda")} style={{ ...linkBtn(T), fontSize: 10 }}>Ver agenda →</button>
            </div>
            {hoy.length ? hoy.map(a => listRow(a, false)) : <div style={{ fontFamily: T.sans, fontSize: 12.5, color: T.textFaint, padding: "14px 0" }}>Sin citas hoy. Disfruta la calma o agenda una nueva.</div>}
            {next3.length > 0 && <>
              <div style={{ ...eyebrow, marginTop: 20, marginBottom: 10 }}>Próximas citas</div>
              {next3.map(a => listRow(a, true))}
            </>}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            {/* Ritmo semanal */}
            <div style={{ ...cardBase, padding: "20px 22px" }}>
              <div style={{ ...eyebrow, marginBottom: 16 }}>Ritmo de la semana</div>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 9, height: 92 }}>
                {week.map((v, i) => (
                  <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                    <div style={{ width: "100%", maxWidth: 30, height: (v / maxw * 66 + 4) + "px", background: i === _todayIdx ? T.accent : (T.dark ? "rgba(242,237,230,.16)" : "rgba(20,20,15,.12)"), borderRadius: 6, transition: "height .3s " + T.ease, ...(window.JCDS ? window.JCDS.barGrow(i) : {}) }} title={v + " cita" + (v === 1 ? "" : "s")} />
                    <span style={{ fontFamily: T.sans, fontSize: 9.5, color: i === _todayIdx ? T.accent : T.textMute, fontWeight: i === _todayIdx ? 600 : 400 }}>{wd[i]}</span>
                  </div>
                ))}
              </div>
            </div>
            {/* Meta Ads compacto */}
            <div style={{ ...cardBase, padding: "20px 22px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                <div style={eyebrow}>Meta · Anuncios</div>
                <button onClick={() => go("marketing")} style={{ ...linkBtn(T), fontSize: 10 }}>Marketing →</button>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                <span style={{ width: 30, height: 30, borderRadius: 8, background: "#1877F2", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: T.serif, fontSize: 17 }}>f</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: T.sans, fontSize: 12.5, fontWeight: 500, color: T.text }}>{camps.filter(c => c.active).length} campañas activas</div>
                  <div style={{ fontFamily: T.sans, fontSize: 10, color: metaConn ? "#1F8A5B" : T.textMute, marginTop: 2 }}>{metaConn ? "● Conectado" : "Sin conectar"}</div>
                </div>
                <button onClick={() => go("integraciones")} style={{ fontFamily: T.sans, fontSize: 9.5, letterSpacing: ".1em", textTransform: "uppercase", padding: "7px 12px", borderRadius: 999, cursor: "pointer", whiteSpace: "nowrap", background: metaConn ? "transparent" : "#1877F2", color: metaConn ? "#1F8A5B" : "#fff", border: metaConn ? "1px solid #1F8A5B" : "none" }}>{metaConn ? "Administrar" : "Conectar"}</button>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
                {[[( reach / 1000).toFixed(1) + "k", "Alcance"], [leads, "Leads"], [D.fmt(spend), "Inversión"]].map(([n, l], i) => (
                  <div key={i} style={{ textAlign: "center", padding: "12px 6px", borderRadius: 10, background: T.dark ? "rgba(242,237,230,.03)" : "rgba(20,20,15,.02)", border: "1px solid " + T.lineSoft }}>
                    <div style={{ fontFamily: T.serif, fontSize: 20, color: T.text }}>{n}</div>
                    <div style={{ fontFamily: T.sans, fontSize: 9, letterSpacing: ".1em", textTransform: "uppercase", color: T.textMute, marginTop: 3 }}>{l}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Modales reutilizados (detalle de citas/consent, edición) */}
        {resModal && (() => {
          const cfg = {
            pacientes: { title: "Pacientes", rows: patients.map(p => ({ k: p.id, a: p.name, b: p.rut || p.phone || "" })) },
            citas: { title: "Citas de la semana", rows: wkAppts.slice().sort((a, b) => apptDayOff(a) - apptDayOff(b) || (a.time || "").localeCompare(b.time || "")).map(a => ({ k: a.id, a: a.name, b: (apptDayOff(a) === 0 ? "Hoy " : "") + (a.time || "") + " · " + (a.proc || "") })) },
            consent: { title: "Consentimientos pendientes", rows: sinCons.map(p => ({ k: p.id, a: p.name, b: (p.tags && p.tags[0]) || "Paciente" })) }
          }[resModal];
          return (
            <AdModal T={T} title={cfg.title + " (" + cfg.rows.length + ")"} onClose={() => setResModal(null)} footer={<AdBtn T={T} primary full onClick={() => { setResModal(null); go(resModal === "citas" ? "agenda" : resModal === "consent" ? "pendientes" : "pacientes"); }}>Ir a la sección</AdBtn>}>
              <div style={{ display: "flex", flexDirection: "column" }}>
                {cfg.rows.length ? cfg.rows.map(r => (
                  <div key={r.k} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 2px", borderBottom: "1px solid " + T.lineSoft }}>
                    <Avatar T={T} name={r.a} size={36} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontFamily: T.sans, fontSize: 13, fontWeight: 500, color: T.text }}>{r.a}</div>
                      <div style={{ fontFamily: T.sans, fontSize: 11, color: T.textMute, marginTop: 2 }}>{r.b}</div>
                    </div>
                  </div>
                )) : <div style={{ fontFamily: T.sans, fontSize: 12.5, color: T.textFaint, padding: "16px 0" }}>Sin registros.</div>}
              </div>
            </AdModal>
          );
        })()}
        {edit && <CitaEditModal T={T} appt={edit} patients={patients} onClose={() => setEdit(null)} onSave={(patch) => { updateAppt(edit.id, patch); setEdit(null); }} onCancel={() => { removeAppt(edit.id); setEdit(null); }} />}
      </div>
    );
  }
  return (
    <div>
      {/* Saludo eliminado (pedido, consistente con el Dashboard): la fecha queda de título. */}
      <h1 style={{ fontFamily: T.serif, fontWeight: 300, fontSize: 32, letterSpacing: "-.02em", color: T.text, marginTop: 0, lineHeight: 1.05 }}>{now.toLocaleDateString("es-CL", { weekday: "long", day: "numeric", month: "long" })}</h1>

      {/* Resumen semanal */}
      <div style={{ background: T.surface, border: "1px solid " + T.line, borderRadius: 10, padding: "18px 18px", marginTop: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div style={{ fontFamily: T.sans, fontSize: 10, letterSpacing: ".2em", textTransform: "uppercase", color: T.accent }}>Resumen semanal</div>
          <div style={{ fontFamily: T.sans, fontSize: 11, color: T.textMute }}>{wkCitas} {wkCitas === 1 ? "cita" : "citas"}{wkMonto > 0 ? " · " + D.fmt(wkMonto) + " cobrado" : ""}</div>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 84 }}>
          {week.map((v, i) => (
            <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 7 }}>
              <div style={{ width: "100%", maxWidth: 26, height: (v / maxw * 60 + 4) + "px", background: i === _todayIdx ? T.accent : (T.dark ? "rgba(242,237,230,.18)" : "rgba(20,20,15,.14)"), borderRadius: 4 }} />
              <span style={{ fontFamily: T.sans, fontSize: 9.5, color: T.textMute }}>{wd[i]}</span>
            </div>
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginTop: 16, paddingTop: 16, borderTop: "1px solid " + T.lineSoft }}>
          <button onClick={() => setResModal("pacientes")} style={{ background: "none", border: "none", padding: 0, cursor: "pointer", textAlign: "left" }}><AdStat T={T} n={patients.length} l="Pacientes" /></button>
          <button onClick={() => setResModal("citas")} style={{ background: "none", border: "none", padding: 0, cursor: "pointer", textAlign: "left" }}><AdStat T={T} n={wkCitas} l="Citas semana" /></button>
          <button onClick={() => setResModal("consent")} style={{ background: "none", border: "none", padding: 0, cursor: "pointer", textAlign: "left" }}><AdStat T={T} n={sinCons.length} l="Consent. pend." accent={sinCons.length > 0} /></button>
        </div>
      </div>

      {resModal && (() => {
        const cfg = {
          pacientes: { title: "Pacientes", rows: patients.map(p => ({ k: p.id, a: p.name, b: p.rut || p.phone || "" })) },
          citas: { title: "Citas de la semana", rows: wkAppts.slice().sort((a, b) => apptDayOff(a) - apptDayOff(b) || (a.time || "").localeCompare(b.time || "")).map(a => ({ k: a.id, a: a.name, b: (apptDayOff(a) === 0 ? "Hoy " : "") + (a.time || "") + " · " + (a.proc || "") })) },
          consent: { title: "Consentimientos pendientes", rows: sinCons.map(p => ({ k: p.id, a: p.name, b: (p.tags && p.tags[0]) || "Paciente" })) }
        }[resModal];
        return (
          <AdModal T={T} title={cfg.title + " (" + cfg.rows.length + ")"} onClose={() => setResModal(null)} footer={<AdBtn T={T} primary full onClick={() => { setResModal(null); go(resModal === "citas" ? "agenda" : resModal === "consent" ? "pendientes" : "pacientes"); }}>Ir a la sección</AdBtn>}>
            <div style={{ display: "flex", flexDirection: "column" }}>
              {cfg.rows.length ? cfg.rows.map(r => (
                <div key={r.k} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 2px", borderBottom: "1px solid " + T.lineSoft }}>
                  <Avatar T={T} name={r.a} size={36} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: T.sans, fontSize: 13, fontWeight: 500, color: T.text }}>{r.a}</div>
                    <div style={{ fontFamily: T.sans, fontSize: 11, color: T.textMute, marginTop: 2 }}>{r.b}</div>
                  </div>
                </div>
              )) : <div style={{ fontFamily: T.sans, fontSize: 12.5, color: T.textFaint, padding: "16px 0" }}>Sin registros.</div>}
            </div>
          </AdModal>
        );
      })()}

      {/* Próximas 3 citas */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "24px 0 10px" }}>
        <div style={{ fontFamily: T.sans, fontSize: 10, letterSpacing: ".2em", textTransform: "uppercase", color: T.accent }}>{"Próximas " + next3.length + " cita" + (next3.length !== 1 ? "s" : "")}</div>
        <button onClick={() => go("agenda")} style={linkBtn(T)}>Ver agenda →</button>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {next3.map(a => (
          <a key={a.id} {...jcmLinkProps(jcmPanelHref('agenda', null, a.id), () => setEdit(a))} style={{ display: "flex", alignItems: "center", gap: 13, padding: "12px 14px", borderRadius: 8, background: T.surface, border: "1px solid " + T.line, cursor: "pointer", textAlign: "left", width: "100%", boxSizing: "border-box", textDecoration: "none", color: "inherit", }}>
            <div style={{ textAlign: "center", flexShrink: 0 }}>
              <div style={{ fontFamily: T.serif, fontSize: 19, color: T.text, lineHeight: 1 }}>{a.time}</div>
              <div style={{ fontFamily: T.sans, fontSize: 8.5, letterSpacing: ".1em", textTransform: "uppercase", color: T.accent, marginTop: 3 }}>{apptDayOff(a) === 0 ? "Hoy" : "Mañana"}</div>
            </div>
            <div style={{ flex: 1, minWidth: 0, borderLeft: "1px solid " + T.line, paddingLeft: 13 }}>
              <div style={{ fontFamily: T.sans, fontSize: 13.5, fontWeight: 500, color: T.text }}>{a.name}</div>
              <div style={{ fontFamily: T.sans, fontSize: 11, color: T.textMute, marginTop: 2 }}>{a.proc}</div>
            </div>
            {a.comentario ? <AdTag T={T} tone="warn">{a.comentario}</AdTag> : null}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={T.textFaint} strokeWidth="1.6" style={{ flexShrink: 0 }}><path d="M9 18l6-6-6-6" /></svg>
          </a>
        ))}
      </div>

      {/* Agenda de hoy */}
      <div style={{ fontFamily: T.sans, fontSize: 10, letterSpacing: ".2em", textTransform: "uppercase", color: T.accent, margin: "24px 0 10px" }}>Agenda de hoy</div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        {hoy.map(a => (
          <a key={a.id} {...jcmLinkProps(jcmPanelHref('agenda', null, a.id), () => setEdit(a))} style={{ display: "flex", gap: 14, padding: "11px 0", background: "none", border: "none", borderBottom: "1px solid " + T.lineSoft, cursor: "pointer", textAlign: "left", width: "100%", boxSizing: "border-box", alignItems: "center", textDecoration: "none", color: "inherit", }}>
            <div style={{ width: 46, fontFamily: T.serif, fontSize: 16, color: T.text }}>{a.time}</div>
            <div style={{ flex: 1, borderLeft: "1px solid " + T.line, paddingLeft: 13 }}>
              <div style={{ fontFamily: T.sans, fontSize: 13, color: T.text }}>{a.name}</div>
              <div style={{ fontFamily: T.sans, fontSize: 10.5, color: T.textMute, marginTop: 2 }}>{a.proc}</div>
            </div>
            <AdTag T={T} tone={a.status === "confirmada" ? "ok" : "warn"}>{a.status === "confirmada" ? "OK" : "Pend."}</AdTag>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={T.textFaint} strokeWidth="1.6" style={{ flexShrink: 0 }}><path d="M9 18l6-6-6-6" /></svg>
          </a>
        ))}
        {hoy.length === 0 && <div style={{ fontFamily: T.sans, fontSize: 12, color: T.textFaint, padding: "10px 0" }}>Sin citas hoy.</div>}
      </div>

      {/* Resumen Meta / anuncios */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "26px 0 10px" }}>
        <div style={{ fontFamily: T.sans, fontSize: 10, letterSpacing: ".2em", textTransform: "uppercase", color: T.accent }}>Resumen de Meta · Anuncios</div>
        <button onClick={() => go("marketing")} style={linkBtn(T)}>Marketing →</button>
      </div>
      <div style={{ background: T.surface, border: "1px solid " + T.line, borderRadius: 10, padding: "16px 18px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
          <span style={{ width: 28, height: 28, borderRadius: 7, background: "#1877F2", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: T.serif, fontSize: 16 }}>f</span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: T.sans, fontSize: 12.5, fontWeight: 500, color: T.text }}>Meta Ads · {camps.filter(c => c.active).length} campañas activas</div>
            <div style={{ fontFamily: T.sans, fontSize: 10, color: metaConn ? "#1F8A5B" : T.textMute, marginTop: 2 }}>{metaConn ? "● Conectado a Meta Ads" : "Sin conectar · conecta tu cuenta para ver datos reales"}</div>
          </div>
          <button onClick={() => go("integraciones")} style={{ fontFamily: T.sans, fontSize: 9.5, letterSpacing: ".1em", textTransform: "uppercase", padding: "8px 12px", borderRadius: 999, cursor: "pointer", whiteSpace: "nowrap", background: metaConn ? "transparent" : "#1877F2", color: metaConn ? "#1F8A5B" : "#fff", border: metaConn ? "1px solid #1F8A5B" : "none" }}>{metaConn ? "Administrar" : "Conectar"}</button>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: 14 }}>
          <AdStat T={T} n={(reach / 1000).toFixed(1) + "k"} l="Alcance" />
          <AdStat T={T} n={leads} l="Leads" />
          <AdStat T={T} n={D.fmt(spend)} l="Inversión" />
        </div>
        {camps.slice(0, 3).map(c => (
          <div key={c.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "9px 0", borderTop: "1px solid " + T.lineSoft }}>
            <div>
              <div style={{ fontFamily: T.sans, fontSize: 12.5, color: T.text }}>{c.name}</div>
              <div style={{ fontFamily: T.sans, fontSize: 10, color: T.textMute }}>{c.net} · {c.leads} leads</div>
            </div>
            <AdTag T={T} tone={c.active ? "ok" : "muted"}>{c.active ? "Activa" : "Pausada"}</AdTag>
          </div>
        ))}
      </div>
      {edit && <CitaEditModal T={T} appt={edit} patients={patients} onClose={() => setEdit(null)} onSave={(patch) => { updateAppt(edit.id, patch); setEdit(null); }} onCancel={() => { removeAppt(edit.id); setEdit(null); }} />}
    </div>
  );
}
function linkBtn(T) { return { fontFamily: T.sans, fontSize: 10.5, letterSpacing: ".1em", textTransform: "uppercase", color: T.accent, background: "none", border: "none", cursor: "pointer", padding: 0 }; }

function AdStat({ T, n, l, accent }) {
  const DS = window.JCDS, luxF = DS && (typeof jcdsLux === "function" ? jcdsLux() : false);
  // accent puede ser un color (string) o true (=crimson por defecto); null = neutro.
  const c = typeof accent === "string" ? accent : (accent ? "#C0285A" : null);
  if (luxF) return (
    <div style={{ ...DS.card(T), padding: "14px 12px", textAlign: "center", borderColor: c ? c + "55" : T.line, ...DS.reveal(0) }}>
      {c && <div style={{ width: 5, height: 5, borderRadius: 999, background: c, margin: "0 auto 8px" }} />}
      <div style={{ ...DS.text(T, "stat"), fontSize: 24, color: c || T.text }}>{n}</div>
      <div style={{ fontFamily: T.sans, fontSize: DS.ft.eyebrow, letterSpacing: ".12em", textTransform: "uppercase", color: T.textMute, marginTop: 6 }}>{l}</div>
    </div>
  );
  return <div style={{ background: c ? c + "14" : (T.dark ? "rgba(242,237,230,.03)" : "rgba(20,20,15,.02)"), border: "1px solid " + (c ? c + "66" : T.line), borderRadius: 8, padding: "14px 8px", textAlign: "center" }}>
    <div style={{ fontFamily: T.serif, fontSize: 26, color: c || T.text, lineHeight: 1 }}>{n}</div>
    <div style={{ fontFamily: T.sans, fontSize: 8.5, letterSpacing: ".12em", textTransform: "uppercase", color: T.accent, marginTop: 7 }}>{l}</div>
  </div>;
}

/* ─────────── FASE C · AGENDA DENTAL (helpers puros) ───────────
   Todo lo de abajo es ADITIVO y queda gateado por jcmDentalOn() en cada punto de uso.
   Si la clínica no es dental, ninguna de estas funciones altera el render histórico.
   Se escriben como funciones puras de nivel superior a propósito: son la única lógica
   testeable fuera de React (no hay framework de tests en el repo). */

// Gate único. Defensivo: si jcm_shared no cargó todavía, se responde `false` — degradar a la
// vertical histórica (estética) siempre es seguro; adivinar 'dental' no lo es.
function jcmDentalOn() { try { return !!(window.isDental && window.isDental()); } catch (e) { return false; } }
function jcmCfgSillones() { try { return (window.DB && DB.cfg().sillones) || []; } catch (e) { return []; } }
// Nomenclatura por vertical (jcm_shared). Defensivo: si aún no cargó, se cae al término histórico.
function jcmT() { try { return (window.jcmTerms && window.jcmTerms()) || {}; } catch (e) { return {}; } }

const JCM_SILLON_NONE = "Sin asignar";
const JCM_SILLONES_DEFAULT = ["Sillón 1", "Sillón 2", "Sillón 3"];

// Lista de sillones configurable (DB.cfg().sillones). Acepta array de strings o de objetos {name}.
// Si viene vacía / basura, cae a un default sensato para que el selector nunca quede sin opciones.
function jcmSillonList(raw) {
  const out = [], seen = {};
  (Array.isArray(raw) ? raw : []).forEach(function (s) {
    const n = String((s && s.name != null) ? s.name : (s == null ? "" : s)).trim();
    if (!n || seen[n]) return;
    seen[n] = 1; out.push(n);
  });
  return out.length ? out : JCM_SILLONES_DEFAULT.slice();
}

// Sillón de una cita. OJO: `camilla` se viene ESCRIBIENDO desde siempre pero nunca se había
// LEÍDO, así que el histórico está lleno de citas sin el campo, con "" o con valores que ya no
// están en la lista configurada. Todas esas caen en "Sin asignar" — nunca se ocultan.
function jcmSillonOf(appt) {
  const v = String(((appt || {}).camilla) || "").trim();
  return v || JCM_SILLON_NONE;
}

// Agrupa citas por sillón. Devuelve SIEMPRE los sillones configurados (aunque queden vacíos),
// más cualquier sillón histórico que aparezca en las citas y no esté configurado, y "Sin asignar"
// al final solo si hay citas ahí. Ninguna cita se pierde por el camino.
function jcmGroupBySillon(list, sillones) {
  const order = jcmSillonList(sillones), groups = {}, extra = [];
  order.forEach(function (n) { groups[n] = []; });
  (list || []).forEach(function (a) {
    const k = jcmSillonOf(a);
    if (!groups[k]) { groups[k] = []; if (k !== JCM_SILLON_NONE) extra.push(k); }
    groups[k].push(a);
  });
  const keys = order.concat(extra.sort());
  if (groups[JCM_SILLON_NONE] && groups[JCM_SILLON_NONE].length) keys.push(JCM_SILLON_NONE);
  return keys.map(function (k) { return { sillon: k, appts: groups[k] || [] }; });
}

// Tipo de atención dental → appt.tipoDental.
const JCM_TIPOS_DENTAL = ["Consulta", "Urgencia", "Ortodoncia", "Endodoncia", "Cirugía", "Control", "Limpieza"];
// Duraciones por defecto por tipo. Los tipos que no están aquí (Consulta, Ortodoncia, Control)
// conservan el default actual del modal — devolver null significa "no toques la duración".
const JCM_TIPO_DUR = { "Urgencia": "20 minutos", "Limpieza": "30 minutos", "Endodoncia": "60 minutos", "Cirugía": "90 minutos" };
function jcmTipoDentalDur(tipo) { return JCM_TIPO_DUR[String(tipo == null ? "" : tipo).trim()] || null; }

// Color por tipo. Se resuelve SOLO con tokens semánticos de JCDS (ok/danger/warn/info) y con
// T.accent — nunca con un hex de marca. JCDS expone 4 colores semánticos y los tipos son 7, así
// que los tipos se agrupan por familia clínica (rutina / seguimiento / alta acuidad) y se
// distinguen entre sí por la etiqueta de texto del chip. Si mañana JCDS suma tokens, esto es
// un cambio de una línea en el mapa de abajo.
const JCM_TIPO_TONE = { "Consulta": "info", "Control": "info", "Limpieza": "ok", "Urgencia": "danger", "Cirugía": "danger", "Endodoncia": "warn", "Ortodoncia": "accent" };
function jcmTipoDentalTone(tipo) { return JCM_TIPO_TONE[String(tipo == null ? "" : tipo).trim()] || null; }
function jcmTipoDentalColor(tipo, DS, T) {
  const tone = jcmTipoDentalTone(tipo);
  if (!tone) return null;
  if (tone === "accent") return (T && T.accent) || "#54707F";
  return (DS && DS[tone]) || null;
}

// Roles de equipo en dental. El EDITOR de equipo vive en jc-admin-c.jsx (fuera de alcance):
// aquí solo se expone el catálogo y el lector defensivo del campo `role` que ese editor ya guarda.
const JCM_ROLES_DENTAL = ["Dentista", "Asistente", "Ortodoncista", "Endodoncista"];
function jcmRolOf(member) { return String(((member || {}).role || (member || {}).cargo) || "").trim(); }

try {
  window.jcmSillonList = jcmSillonList; window.jcmSillonOf = jcmSillonOf; window.jcmGroupBySillon = jcmGroupBySillon;
  window.jcmTipoDentalDur = jcmTipoDentalDur; window.jcmTipoDentalColor = jcmTipoDentalColor; window.jcmTipoDentalTone = jcmTipoDentalTone;
  window.JCM_TIPOS_DENTAL = JCM_TIPOS_DENTAL; window.JCM_ROLES_DENTAL = JCM_ROLES_DENTAL; window.JCM_SILLON_NONE = JCM_SILLON_NONE;
} catch (e) {}

/* ─────────── AGENDA (tiempo real) ─────────── */
// HPX = px por hora en la vista DIARIA (rediseño estilo agenda + panel lateral). 84 → 15 min = 21 px:
// suficiente para el bloque de una línea (nombre · servicio … hora) y para el "+" del hueco libre,
// manteniendo la densidad del diseño de referencia. OPEN 08:00 / CLOSE 20:00.
const HPX = 84, OPEN = 480, CLOSE = 1200;
const OWNER_WA = "56997880877";
const wdN = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

function notifyCita(appt, patient, D) {
  const fecha = appt.fecha || "";
  const cli = (patient && patient.phone) ? patient.phone : (appt.phone || "");
  const lines = [];
  lines.push("📱 WhatsApp al paciente" + (cli ? " (" + cli + ")" : ""));
  lines.push("📱 WhatsApp a ti (+" + OWNER_WA + ")");
  lines.push("✉️ Correo de confirmación" + (appt.email ? " (" + appt.email + ")" : ""));
  return { lines, cli };
}

function Toast({ T, data, onClose }) {
  useEffect(() => { const id = setTimeout(onClose, 6000); return () => clearTimeout(id); }, []);
  return (
    <div style={{ position: "absolute", left: "50%", bottom: 22, transform: "translateX(-50%)", zIndex: 55, width: "min(360px, calc(100% - 32px))", background: T.dark ? "#16170f" : "#fff", border: "1px solid " + T.line, borderRadius: 12, boxShadow: "0 18px 50px -16px rgba(0,0,0,.5)", padding: "16px 18px", animation: "jcSlideUp .3s " + T.ease }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
        <span style={{ width: 24, height: 24, borderRadius: "50%", background: "#1F8A5B", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4"><path d="M20 6 9 17l-5-5" /></svg>
        </span>
        <div style={{ fontFamily: T.sans, fontSize: 13, fontWeight: 600, color: T.text }}>Cita creada · notificaciones enviadas</div>
      </div>
      {data.lines.map((l, i) => <div key={i} style={{ fontFamily: T.sans, fontSize: 11.5, color: T.textMute, padding: "3px 0" }}>{l}</div>)}
      {data.cli && <a href={"https://wa.me/" + data.cli.replace(/\D/g, "")} target="_blank" rel="noopener" style={{ display: "inline-block", marginTop: 10, fontFamily: T.sans, fontSize: 10.5, letterSpacing: ".1em", textTransform: "uppercase", color: "#1F8A5B", textDecoration: "none", border: "1px solid #1F8A5B", borderRadius: 999, padding: "8px 14px" }}>Abrir WhatsApp del paciente →</a>}
    </div>
  );
}

function procInitial(proc) {
  if (!proc) return "";
  const n = proc.toLowerCase();
  if (/botox|toxina|btx|tox\b/.test(n))              return "B";
  if (/rino/.test(n))                                  return "R";
  if (/sculptra|bioestim|col[aá]geno/.test(n))         return "S";
  if (/lipol[ií]t|disolver|lipolisis/.test(n))         return "L";
  if (/evaluac/.test(n))                               return "E";
  if (/mesoterap|vitamina|nctf|rejuran|salm[oó]n/.test(n)) return "M";
  if (/hialur|armoniz|juv[eé]derm/.test(n))            return "H";
  if (/quemador|grasa/.test(n))                         return "Q";
  if (/plasma|prp/.test(n))                             return "P";
  if (/control/.test(n))                                return "C";
  return proc.trim().charAt(0).toUpperCase();
}

function ApptBlock({ T, a, onClick, compact }) {
  const st = jcmApptState(a, T);
  const ini = procInitial(a.proc);
  const nameLabel = ini ? a.name + " • " + ini : a.name;
  return (
    <div data-appt onClick={e => { e.stopPropagation(); onClick(a); }} style={{ cursor: "pointer", background: T.surface2, border: "1px solid " + st.color + "66", borderRadius: 6, padding: compact ? "5px 7px" : "8px 11px", overflow: "hidden" }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 6, alignItems: "center" }}>
        <span style={{ display: "flex", alignItems: "center", gap: 6, minWidth: 0 }}>
          <span aria-hidden="true" style={{ width: 6, height: 6, borderRadius: "50%", background: st.color, flexShrink: 0 }} />
          {a.proc && <span aria-hidden="true" title={jcmProcColor(a.proc).label} style={{ width: 6, height: 6, borderRadius: "50%", background: jcmProcColor(a.proc).color, flexShrink: 0 }} />}
          <span style={{ fontFamily: T.sans, fontSize: compact ? 10.5 : 12.5, fontWeight: 500, color: T.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{nameLabel}</span>
        </span>
        {!compact && <span style={{ fontFamily: T.sans, fontSize: 11, color: st.color, flexShrink: 0 }}>{a.time}</span>}
      </div>
      <div style={{ fontFamily: T.sans, fontSize: compact ? 9 : 10.5, color: T.textMute, marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{compact ? a.time + " · " + a.proc : a.proc}</div>
      {!compact && st.key !== "pendiente" && <div style={{ marginTop: 4, display: "inline-block", fontFamily: T.sans, fontSize: 9, fontWeight: 600, letterSpacing: ".04em", color: st.color, background: st.color + "1a", borderRadius: 5, padding: "2px 6px" }}>{st.label}</div>}
    </div>
  );
}

function ICSImportModal({ T, onClose, onImport }) {
  const [step, setStep] = useState(1);
  const [rows, setRows] = useState([]);
  const [drag, setDrag] = useState(false);

  function parseICS(text) {
    const unfolded = text.replace(/\r\n[ \t]/g, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    const events = [];
    const blocks = unfolded.split(/BEGIN:VEVENT/i);
    blocks.slice(1).forEach(function(block) {
      const endIdx = block.search(/END:VEVENT/i);
      if (endIdx < 0) return;
      const ev = {};
      block.substring(0, endIdx).split("\n").forEach(function(line) {
        const ci = line.indexOf(":");
        if (ci < 0) return;
        const key = line.substring(0, ci).split(";")[0].toUpperCase();
        const val = line.substring(ci + 1).trim();
        if (key === "DTSTART") ev.dtstart = val;
        else if (key === "DTEND") ev.dtend = val;
        else if (key === "SUMMARY") ev.summary = val.replace(/\\,/g, ",").replace(/\\n/g, " ").replace(/\\/g, "");
        else if (key === "DESCRIPTION") ev.description = val.replace(/\\n/g, " ").replace(/\\,/g, ",").replace(/\\/g, "");
      });
      if (ev.dtstart && ev.summary) events.push(ev);
    });
    events.sort(function(a, b) { return (a.dtstart || "").localeCompare(b.dtstart || ""); });
    return events;
  }

  function parseDate(dtStr) {
    if (!dtStr) return { fecha: "", hora: "10:00" };
    const clean = dtStr.replace(/Z$/, "").replace(/[^0-9T]/g, "");
    const parts = clean.split("T");
    const dp = parts[0] || "";
    const tp = parts[1] || "";
    const fecha = dp.length >= 8 ? dp.slice(0,4) + "-" + dp.slice(4,6) + "-" + dp.slice(6,8) : "";
    const hora = tp.length >= 4 ? tp.slice(0,2) + ":" + tp.slice(2,4) : "10:00";
    return { fecha, hora };
  }

  function handleFile(file) {
    if (!file || !/\.ics$/i.test(file.name)) {
      window.jcmToast && window.jcmToast("Selecciona un archivo .ics del calendario.", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = function(e) {
      const evs = parseICS(e.target.result);
      if (!evs.length) { window.jcmToast && window.jcmToast("No se encontraron eventos en el archivo.", "error"); return; }
      setRows(evs.map(function(ev) {
        const { fecha, hora } = parseDate(ev.dtstart);
        return { sel: true, fecha, hora, name: ev.summary || "", proc: "", nota: ev.description || "", _src: ev.summary || "" };
      }));
      setStep(2);
    };
    reader.readAsText(file, "UTF-8");
  }

  function upd(i, field, val) {
    setRows(function(rs) { return rs.map(function(r, idx) { return idx === i ? Object.assign({}, r, { [field]: val }) : r; }); });
  }

  function doImport() {
    const sel = rows.filter(function(r) { return r.sel && r.fecha; });
    if (!sel.length) { window.jcmToast && window.jcmToast("Selecciona al menos una cita.", "error"); return; }
    sel.forEach(function(r) {
      onImport({ name: r.name || "Sin nombre", proc: r.proc || r._src || "Cita importada", fecha: r.fecha, time: r.hora || "10:00", comentario: r.nota || "", status: "pendiente", importadoICS: true });
    });
    window.jcmToast && window.jcmToast(sel.length + " cita(s) importadas desde el calendario.", "ok");
    onClose();
  }

  const selCount = rows.filter(function(r) { return r.sel; }).length;
  const inp = { fontFamily: T.sans, fontSize: 12, color: T.text, background: T.bg, border: "1px solid " + T.line, borderRadius: 6, padding: "4px 7px" };

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 1200, background: "rgba(0,0,0,.65)", backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <div style={{ background: T.surface, borderRadius: 20, width: "100%", maxWidth: step === 2 ? 720 : 440, maxHeight: "90vh", display: "flex", flexDirection: "column", overflow: "hidden", boxShadow: "0 28px 70px rgba(0,0,0,.55)" }}>
        <div style={{ padding: "22px 22px 16px", display: "flex", alignItems: "flex-start", gap: 12, borderBottom: "1px solid " + T.line }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: T.serif, fontSize: 20, color: T.text }}>Importar desde calendario</div>
            <div style={{ fontFamily: T.sans, fontSize: 12, color: T.textMute, marginTop: 3 }}>
              {step === 1 ? "Sube un archivo .ics exportado desde iPhone, iCloud, Google Calendar u otro." : rows.length + " evento(s) encontrados — revisa y confirma cuales importar"}
            </div>
          </div>
          <button onClick={onClose} style={{ flexShrink: 0, width: 34, height: 34, borderRadius: 9, border: "1px solid " + T.line, background: "none", color: T.textMute, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
          </button>
        </div>

        {step === 1 && (
          <div style={{ padding: "22px" }}>
            <div style={{ background: T.bg, border: "1px solid " + T.line, borderRadius: 12, padding: "14px 16px", marginBottom: 18 }}>
              <div style={{ fontFamily: T.sans, fontSize: 12, fontWeight: 600, color: T.text, marginBottom: 6 }}>Como exportar desde iPhone</div>
              <div style={{ fontFamily: T.sans, fontSize: 11.5, color: T.textMute, lineHeight: 1.65 }}>
                1. Abre <strong>iCloud.com</strong> en Safari o Chrome<br />
                2. Ve a <strong>Calendario</strong> y selecciona tu calendario<br />
                3. Toca el icono de compartir y elige <strong>Exportar .ics</strong><br />
                4. Descarga el archivo y subelo aqui
              </div>
            </div>
            <div
              onDragOver={function(e) { e.preventDefault(); setDrag(true); }}
              onDragLeave={function() { setDrag(false); }}
              onDrop={function(e) { e.preventDefault(); setDrag(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
              onClick={function() { document.getElementById("jcm-ics-input").click(); }}
              style={{ border: "2px dashed " + (drag ? T.accent : T.line), borderRadius: 14, padding: "40px 20px", textAlign: "center", cursor: "pointer", transition: "border-color .2s, background .2s", background: drag ? T.accent + "0c" : "transparent" }}>
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke={drag ? T.accent : T.textMute} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: 10 }}>
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              <div style={{ fontFamily: T.sans, fontSize: 14, fontWeight: 500, color: T.text }}>Arrastra el archivo .ics aqui</div>
              <div style={{ fontFamily: T.sans, fontSize: 12, color: T.textMute, marginTop: 4 }}>o haz clic para seleccionarlo</div>
            </div>
            <input id="jcm-ics-input" type="file" accept=".ics" style={{ display: "none" }} onChange={function(e) { if (e.target.files[0]) handleFile(e.target.files[0]); }} />
          </div>
        )}

        {step === 2 && (
          <>
            <div style={{ padding: "12px 22px 8px", display: "flex", alignItems: "center", gap: 10 }}>
              <label style={{ display: "flex", alignItems: "center", gap: 7, fontFamily: T.sans, fontSize: 12, color: T.textMute, cursor: "pointer" }}>
                <input type="checkbox" checked={selCount === rows.length} onChange={function(e) { setRows(function(rs) { return rs.map(function(r) { return Object.assign({}, r, { sel: e.target.checked }); }); }); }} />
                Seleccionar todas
              </label>
              <div style={{ marginLeft: "auto", fontFamily: T.sans, fontSize: 12, color: T.accent, fontWeight: 600 }}>{selCount} seleccionadas</div>
            </div>
            <div style={{ flex: 1, overflowY: "auto", padding: "0 22px" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr>{["", "Fecha", "Hora", "Nombre paciente", "Procedimiento", "Nota"].map(function(h, i) {
                    return <th key={i} style={{ fontFamily: T.sans, fontSize: 10, fontWeight: 600, letterSpacing: ".07em", textTransform: "uppercase", color: T.textFaint, padding: "8px 5px", textAlign: "left", borderBottom: "1px solid " + T.line, whiteSpace: "nowrap" }}>{h}</th>;
                  })}</tr>
                </thead>
                <tbody>
                  {rows.map(function(r, i) {
                    return (
                      <tr key={i} style={{ opacity: r.sel ? 1 : 0.4, borderBottom: "1px solid " + T.line + "55" }}>
                        <td style={{ padding: "8px 5px" }}><input type="checkbox" checked={r.sel} onChange={function(e) { upd(i, "sel", e.target.checked); }} /></td>
                        <td style={{ padding: "8px 5px" }}><input type="date" value={r.fecha} onChange={function(e) { upd(i, "fecha", e.target.value); }} style={Object.assign({}, inp, { width: 130 })} /></td>
                        <td style={{ padding: "8px 5px" }}><input type="time" value={r.hora} onChange={function(e) { upd(i, "hora", e.target.value); }} style={Object.assign({}, inp, { width: 82 })} /></td>
                        <td style={{ padding: "8px 5px" }}><input value={r.name} onChange={function(e) { upd(i, "name", e.target.value); }} placeholder="Nombre del paciente" style={Object.assign({}, inp, { width: 160 })} /></td>
                        <td style={{ padding: "8px 5px" }}><input value={r.proc} onChange={function(e) { upd(i, "proc", e.target.value); }} placeholder={r._src || "Procedimiento"} style={Object.assign({}, inp, { width: 150 })} /></td>
                        <td style={{ padding: "8px 5px" }}><span style={{ fontFamily: T.sans, fontSize: 11, color: T.textMute, display: "block", maxWidth: 120, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={r.nota}>{r.nota || "—"}</span></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div style={{ padding: "14px 22px", borderTop: "1px solid " + T.line, display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <AdBtn T={T} onClick={function() { setStep(1); }}>Otro archivo</AdBtn>
              <AdBtn T={T} primary onClick={doImport}>Importar {selCount} cita(s)</AdBtn>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function Agenda({ T, appts, patients, addAppt, addPatient, updateAppt, removeAppt, onOpenPatient, onSyncWeb, initialApptId, onConsumeApptId }) {
  const [webBusy, setWebBusy] = useState(false);
  function traerWeb() {
    if (webBusy || !onSyncWeb) return;
    setWebBusy(true);
    Promise.resolve(onSyncWeb()).then(function (r) {
      if (!r || !r.ok) { window.jcmToast && window.jcmToast("No se pudieron traer las reservas: " + ((r && r.reason) || "error") + ".", "error"); }
      else if (r.added > 0) window.jcmToast && window.jcmToast(r.added + " reserva(s) web traída(s) a la agenda.", "ok");
      else if (r.pending > 0) window.jcmToast && window.jcmToast(r.pending + " reserva(s) en la nube, ya estaban en la agenda.", "info");
      else window.jcmToast && window.jcmToast("No hay reservas web nuevas en la nube. Si acabas de agendar y no llega, es la escritura desde el link público (App Check / dominio).", "info");
    }).catch(function () { window.jcmToast && window.jcmToast("Error al traer las reservas.", "error"); })
      .then(function () { setWebBusy(false); });
  }
  const [view, setView] = useState("semana");
  const [day, setDay] = useState(0);
  const [monthDate, setMonthDate] = useState(() => new Date());
  // Deep-link desde Contralor IA: "Citas sin profesional" con un solo resultado abre la cita directo.
  useEffect(() => {
    if (!initialApptId) return;
    const a = (appts || []).find(x => x.id === initialApptId);
    if (a) { setDay(apptDayOff(a)); setView("dia"); setEdit(a); setEditOnly(null); }
    if (onConsumeApptId) onConsumeApptId();
  }, [initialApptId]);
  // Destino de una cita al abrirla en OTRA pestaña: la ficha clínica del paciente, que es lo que
  // se quiere consultar aparte. El clic normal sigue abriendo la cita aquí mismo. Si la cita no
  // está enlazada a ninguna ficha (reserva web sin paciente creado), cae a la propia cita.
  const apptHref = a => {
    try {
      const p = (patients || []).find(x => window.jcmApptDePaciente && window.jcmApptDePaciente(a, x));
      if (p) return jcmPanelHref("pacientes", p.id);
    } catch (e) {}
    return jcmPanelHref("agenda", null, a.id);
  };
  const [nueva, setNueva] = useState(null);
  const [edit, setEdit] = useState(null);
  const [editOnly, setEditOnly] = useState(null); // null = edición completa · "fecha" | "duracion" = solo ese campo
  const [toast, setToast] = useState(null);
  const dayScrollRef = useRef(null); // vista diaria: auto-scroll a la primera cita del día
  const [hoverA, setHoverA] = useState(null); // { a, x, y } · vista previa al pasar el cursor (vista día/lista)
  const dayShowT = useRef(null); const dayHideT = useRef(null); // retardo mostrar/ocultar la tarjeta (vista día)
  const [editComD, setEditComD] = useState(null); // appt para popup de comentario (vista día)
  const [cancelArmD, setCancelArmD] = useState(null); // id de cita "armada": pide 2º click para cancelar (vista día)
  const [fichaConfirm, setFichaConfirm] = useState(null); // { appt, patient|null }
  const [selProf, setSelProf] = useState(""); // profesional filtrado en la vista diaria (vacío = el primero)
  const dentalOn = jcmDentalOn();            // FASE C · gate de la vertical dental (constante en runtime)
  const [selSillon, setSelSillon] = useState(""); // FASE C · sillón filtrado en la vista diaria ("" = todos)
  const [dayProfOpen, setDayProfOpen] = useState(false);
  const [quickPop, setQuickPop] = useState(null); // { type: "bloquear"|"recordatorio", x, y } · tarjeta de Acciones rápidas, junto al cursor
  const [now, setNow] = useState(new Date());
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(id); }, []);
  // El mini-calendario del panel diario sigue al día seleccionado (sin pisar la navegación de meses < >).
  useEffect(() => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + day); setMonthDate(new Date(d.getFullYear(), d.getMonth(), 1)); }, [day]);
  // Scroll al tope al montar (evita que al navegar se quede en la posición anterior).
  useEffect(() => { const el = document.getElementById("jcm-main-scroll"); if (el) el.scrollTop = 0; }, []);
  const D = window.JCDATA;
  // Profesional seleccionado (vista diaria) — igual que la semanal: se filtra solo si hay 2+ profesionales.
  const dayTeam = (() => { try { var t = window.DB && DB.get("team"); if (Array.isArray(t) && t.length) return t; } catch (e) {} return []; })();
  const dayMultiProf = dayTeam.length >= 2;
  const dayFirstProf = dayTeam[0] ? dayTeam[0].name : "";
  const curProf = selProf || dayFirstProf;
  const dayProfMatch = a => !dayMultiProf || ((a.prof || "").trim() ? (a.prof || "").trim() === curProf : curProf === dayFirstProf);
  // Citas del día. En dental se puede además acotar a un sillón; en estética `daySillonMatch` es
  // siempre true, así que el filtro histórico queda intacto.
  const daySillonMatch = a => !dentalOn || !selSillon || jcmSillonOf(a) === selSillon;
  const listAllSillones = appts.filter(a => apptDayOff(a) === day && a.status !== "anulada" && dayProfMatch(a));
  const list = listAllSillones.filter(daySillonMatch);
  // Agrupación por sillón del día (solo dental). Se calcula sobre listAllSillones para que los
  // contadores de los chips NO cambien al filtrar, y para que "Sin asignar" sea siempre visible.
  const daySillonGroups = dentalOn ? jcmGroupBySillon(listAllSillones, jcmCfgSillones()) : [];
  // Citas anuladas agrupadas por fecha de cita (no por fecha de anulación).
  const anuladas = appts.filter(a => a.status === "anulada").sort((a, b) => (b.anuladaAt || 0) - (a.anuladaAt || 0));
  const anuladasByDay = anuladas.reduce((acc, a) => { const k = a.fecha || "sin-fecha"; (acc[k] = acc[k] || []).push(a); return acc; }, {});
  const anuladaDayKeys = Object.keys(anuladasByDay).sort().reverse();
  const [openADays, setOpenADays] = useState(() => new Set(anuladaDayKeys.slice(0, 1)));
  function toggleADay(k) { setOpenADays(prev => { const n = new Set(prev); n.has(k) ? n.delete(k) : n.add(k); return n; }); }
  function fmtADay(fechaStr) {
    if (!fechaStr || fechaStr === "sin-fecha") return "Sin fecha";
    try {
      const today = new Date(); today.setHours(0,0,0,0);
      const d = new Date(fechaStr + "T00:00:00"); d.setHours(0,0,0,0);
      const diff = Math.round((d - today) / 86400000);
      if (diff === 0) return "Hoy, " + d.toLocaleDateString("es-CL", { day: "numeric", month: "short" });
      if (diff === -1) return "Ayer, " + d.toLocaleDateString("es-CL", { day: "numeric", month: "short" });
      return d.toLocaleDateString("es-CL", { weekday: "short", day: "numeric", month: "short", year: d.getFullYear() !== today.getFullYear() ? "numeric" : undefined });
    } catch (e) { return fechaStr; }
  }
  // Apila citas solapadas en la vista lista
  const listStacked = (() => {
    // MIN_BLK: alto mínimo de un bloque de cita de 30 min o más (layout de DOS filas:
    // hora+duración y nombre+procedimiento, que necesitan ~46 px). Las citas cortas
    // (< 30 min, ej. 15 min = 21 px reales) usan un layout compacto de UNA fila y NO
    // se estiran a este piso — si no, la caja invade el siguiente slot de 15 min y
    // tapa el botón "+" para agendar ahí (ver _compact más abajo).
    const MIN_BLK = 48;
    const sorted = [...list].sort((a, b) => mins(a.time) - mins(b.time));
    let cur = -1;
    return sorted.map(a => {
      const dur = parseInt(a.dur) || 60;
      const compact = dur < 30;
      const nat = dur * HPX / 60;
      const h = compact ? Math.max(20, nat) : Math.max(MIN_BLK, nat);
      const top0 = (mins(a.time) - OPEN) * HPX / 60;
      const pushed = cur >= 0 && top0 < cur;
      const top = pushed ? cur + 2 : top0;
      cur = top + h;
      return { ...a, _top: top, _h: h, _compact: compact };
    });
  })();
  // Slots LIBRES de la vista diaria: un "+" clicable en cada tramo (15 o 30 min) NO cubierto por una
  // cita, igual que en la vista semanal. Así el hueco disponible se ve SIEMPRE, aunque las cajas de
  // citas queden pegadas entre sí (antes solo se veía la línea de tiempo vacía, sin señal de dónde agendar).
  const daySlotMin = adminSlotMins();
  const daySlots = (() => {
    const out = [];
    const p2 = n => (n < 10 ? "0" : "") + n;
    for (let m = OPEN; m < CLOSE; m += daySlotMin) {
      const blocked = list.some(a => { const as = mins(a.time), ad = parseInt(a.dur) || 60; return m >= as && m < as + ad; });
      if (blocked) continue;
      out.push({ hhmm: p2(Math.floor(m / 60)) + ":" + p2(m % 60), top: (m - OPEN) * HPX / 60, h: daySlotMin * HPX / 60 });
    }
    return out;
  })();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const showNow = day === 0 && nowMin >= OPEN && nowMin <= CLOSE;
  const hours = []; for (let h = OPEN / 60; h < CLOSE / 60; h++) hours.push(h);
  const week = []; const b0 = new Date(); for (let off = 0; off < 7; off++) { const dt = new Date(b0); dt.setDate(b0.getDate() + off); week.push({ off, dd: dt.getDate(), wd: wdN[dt.getDay()], lbl: off === 0 ? "Hoy" : off === 1 ? "Mañana" : wdN[dt.getDay()], count: appts.filter(a => apptDayOff(a) === off && a.status !== "anulada").length }); }

  // ── Datos de la vista DIARIA (rediseño: timeline + panel lateral de información) ──
  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const DOW_FULL = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  const capS = s => s.charAt(0).toUpperCase() + s.slice(1);
  const p2 = n => (n < 10 ? "0" : "") + n;
  const hhmmOf = m => p2(Math.floor(m / 60)) + ":" + p2(m % 60);
  const dayDate = (() => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + day); return d; })();
  const dayTitle = capS(DOW_FULL[dayDate.getDay()]) + " " + dayDate.getDate() + " de " + MESES[dayDate.getMonth()] + ", " + dayDate.getFullYear();
  const fmtDur = m => { const h = Math.floor(m / 60), mm = m % 60; return (h ? h + "h" : "") + (h && mm ? " " : "") + (mm ? mm + "m" : (h ? "" : "0m")); };
  const endOf = a => hhmmOf(mins(a.time) + (parseInt(a.dur) || 60));
  const dayTotalMin = list.reduce((s, a) => s + (parseInt(a.dur) || 60), 0);
  const daySorted = [...list].sort((a, b) => mins(a.time) - mins(b.time));
  const dayFirst = daySorted[0] || null, dayLast = daySorted[daySorted.length - 1] || null;
  // Encabezado de la tarjeta del timeline: antes repetía la misma fecha que ya muestra la barra
  // superior (ruido visual, a pedido del usuario). Ahora muestra un dato dinámico — la cita en
  // curso / la próxima / la primera del día — que no está en ningún otro lado de la pantalla.
  const dayHeaderInfo = (() => {
    if (!dayFirst) return "Sin citas agendadas";
    if (day === 0) {
      const current = daySorted.find(a => mins(a.time) <= nowMin && nowMin < mins(a.time) + (parseInt(a.dur) || 60));
      if (current) return "En curso: " + current.name + " · hasta " + endOf(current);
      const upcoming = daySorted.find(a => mins(a.time) > nowMin);
      if (upcoming) {
        const startsIn = mins(upcoming.time) - nowMin;
        return "Próxima cita: " + upcoming.name + " · " + (startsIn < 60 ? "en " + startsIn + " min" : "a las " + upcoming.time);
      }
      return "Sin más citas por hoy";
    }
    return "Primera cita: " + dayFirst.name + " a las " + dayFirst.time;
  })();
  // Vista diaria: al entrar (o cambiar de día), ubicar el scroll en la primera cita en vez de arrancar
  // en las 08:00 — evita el scroll manual cuando el día parte más tarde. Probado en preview de
  // "medique admin" y liberado a TODAS las clínicas (push global).
  useEffect(() => {
    if (view !== "dia") return;
    const el = dayScrollRef.current;
    if (!el) return;
    if (!dayFirst) { el.scrollTop = 0; return; }
    const top = (mins(dayFirst.time) - OPEN) * HPX / 60;
    el.scrollTop = Math.max(0, top - 40); // deja un poco de contexto arriba de la primera cita
  }, [view, day, dayFirst && dayFirst.id]);
  const dayWindowMin = (() => {
    try { const av = window.JCDATA && window.JCDATA.availForDate && window.JCDATA.availForDate(dayDate); if (av && av.open && av.slots && av.slots.length) { const sm = av.slots.map(mins); return (Math.max.apply(null, sm) + 30) - Math.min.apply(null, sm); } } catch (e) {}
    return CLOSE - OPEN;
  })();
  const dayFreeMin = Math.max(0, dayWindowMin - dayTotalMin);
  const dayFirstFree = daySlots[0] ? daySlots[0].hhmm : "10:00";
  const dayOccupPct = dayWindowMin > 0 ? Math.min(100, Math.round((dayTotalMin / dayWindowMin) * 100)) : 0;
  // Día abierto/cerrado (según horario publicado para esta fecha) — insignia junto al título.
  const dayIsOpen = (() => {
    try { const av = window.JCDATA && window.JCDATA.availForDate && window.JCDATA.availForDate(dayDate); if (av) return !!av.open; } catch (e) {}
    return true;
  })();
  const dayFechaKey = dayDate.getFullYear() + "-" + p2(dayDate.getMonth() + 1) + "-" + p2(dayDate.getDate());
  // Mini-calendario del mes (panel lateral). monthDate marca el mes visible; el día activo es dayDate.
  const miniY = monthDate.getFullYear(), miniMo = monthDate.getMonth();
  const miniFirstDow = (new Date(miniY, miniMo, 1).getDay() + 6) % 7; // Lun = 0
  const miniCells = []; for (let i = 0; i < 42; i++) { const cd = new Date(miniY, miniMo, 1 - miniFirstDow + i); miniCells.push({ date: cd, inMonth: cd.getMonth() === miniMo }); }
  const dayKeyOf = d => d.getFullYear() + "-" + d.getMonth() + "-" + d.getDate();
  const todayKey = dayKeyOf(new Date());
  const offsetOfDate = d => { const t = new Date(); t.setHours(0, 0, 0, 0); const dd = new Date(d); dd.setHours(0, 0, 0, 0); return Math.round((dd - t) / 86400000); };

  function clickTimeline(e) {
    if (e.target.closest("[data-appt]")) return;
    const r = e.currentTarget.getBoundingClientRect();
    let m = OPEN + Math.round(((e.clientY - r.top) / HPX * 60) / 15) * 15;
    m = Math.max(OPEN, Math.min(CLOSE - 30, m));
    setNueva({ time: Math.floor(m / 60).toString().padStart(2, "0") + ":" + (m % 60).toString().padStart(2, "0"), day, fromSlot: true });
  }
  function onCreate(a) {
    addAppt(a);
  }
  // "Ficha" desde la tarjeta de acciones rápidas (vista día): mismo criterio de búsqueda
  // (por teléfono, si no por nombre) que ya usa la vista semana.
  function verFichaDaily(appt) {
    setFichaConfirm({ appt, patient: matchPatientForAppt(appt, patients) });
  }
  // Tarjeta "Acciones rápidas" (panel lateral, vista día): bloquear una hora libre del día
  // deja de aparecer disponible en la app del paciente / link de reserva.
  function bloquearHoraDaily(hhmm) {
    try {
      const av = (D && D.availForDate) ? D.availForDate(dayDate) : { slots: [] };
      D.saveDateSlots(dayFechaKey, (av.slots || []).filter(s => s !== hhmm));
      window.jcmToast && window.jcmToast("Hora " + hhmm + " bloqueada para " + dayTitle.toLowerCase() + ".", "ok");
    } catch (e) {}
    setQuickPop(null);
  }
  // Recordatorio manual por WhatsApp a una cita de hoy (reusa el texto ya usado en la tarjeta de la cita).
  function enviarRecordatorioDaily(a) {
    const ph = (a.phone || "").replace(/\D/g, "");
    if (ph.length >= 8) window.open("https://wa.me/" + ph + "?text=" + encodeURIComponent(jcmRecordatorioMsg(a)), "_blank", "noopener");
    else window.jcmToast && window.jcmToast("Este paciente no tiene teléfono registrado.", "info");
    setQuickPop(null);
  }
  const tabBtn = (k, l) => <button onClick={() => setView(k)} style={{ flex: 1, fontFamily: T.sans, fontSize: 11, fontWeight: 500, letterSpacing: ".1em", textTransform: "uppercase", padding: "10px", borderRadius: 7, cursor: "pointer", background: view === k ? T.text : "transparent", color: view === k ? T.bg : T.textMute, border: "none" }}>{l}</button>;

  // Cabecera colapsada a una sola línea para TODAS las clínicas (el toggle de vista y
  // "+ Nueva Cita" se inyectan dentro de la barra de la semana, SemanaGrid).
  const isBase = true;
  const DS = window.JCDS, luxF = DS && (typeof jcdsLux === "function" ? jcdsLux() : false);
  // Glass de la vista diaria (mismo sistema JCDS de 2 niveles): panel = cards grandes; small = bloques de cita.
  const dayGlass = r => (luxF && DS && DS._glass) ? DS._glass(T, r) : { background: T.surface, border: "1px solid " + T.line, borderRadius: r, boxShadow: T.shadow || "none" };
  const daySmallBlur = (luxF && DS && DS.glassBlur) ? { backdropFilter: DS.glassBlur.small, WebkitBackdropFilter: DS.glassBlur.small } : {};
  // Toggle de vista con ICONOS (día / semana / mes), glass en lux — como estaba originalmente.
  const viewToggleNode = (() => {
    const btn = (k, title, icon) => {
      const on = view === k;
      return <button key={k} onClick={() => setView(k)} title={title} style={luxF
        ? { display: "flex", alignItems: "center", justifyContent: "center", width: 34, height: 30, borderRadius: (DS.r.ctl || 8), cursor: "pointer", border: "none", background: on ? (T.dark ? "rgba(255,255,255,.14)" : "rgba(255,255,255,.92)") : "transparent", boxShadow: on ? "0 1px 3px rgba(0,0,0,.18)" : "none", color: on ? T.text : T.textMute, transition: "background .18s, color .18s" }
        : { display: "flex", alignItems: "center", justifyContent: "center", width: 36, height: 32, borderRadius: 7, cursor: "pointer", border: "none", background: on ? T.accent : "transparent", color: on ? (T.onAccent || "#fff") : T.textMute }}>{icon}</button>;
    };
    const wrap = luxF
      ? { display: "inline-flex", gap: 2, background: T.dark ? "rgba(255,255,255,.05)" : "rgba(255,255,255,.45)", border: "1px solid " + T.line, borderRadius: (DS.r.seg || 12), padding: 3, ...daySmallBlur }
      : { display: "inline-flex", gap: 4, background: T.surface, border: "1px solid " + T.line, borderRadius: 9, padding: 4 };
    return <div style={wrap}>
      {btn("dia", "Vista lista / día", <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" /></svg>)}
      {btn("semana", "Vista calendario / semana", <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M3 9h18M8 2v4M16 2v4" /></svg>)}
      {btn("mes", "Vista mensual", <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M3 10h18M8 2v4M16 2v4" /><circle cx="8" cy="14.5" r="1" fill="currentColor" stroke="none" /><circle cx="12" cy="14.5" r="1" fill="currentColor" stroke="none" /><circle cx="16" cy="14.5" r="1" fill="currentColor" stroke="none" /></svg>)}
    </div>;
  })();
  const [icsMod, setIcsMod] = useState(false);
  // En la vista DIARIA, "Nueva Cita" salta directo al paso de datos del paciente (fromSlot) con el
  // primer horario libre del día que se está viendo — en vez de la grilla de selección de hora. En
  // semana/mes mantiene la grilla (elegir día/hora primero).
  const nuevaBtnNode = <AdBtn T={T} primary onClick={() => setNueva(view === "dia" ? { time: dayFirstFree, day, fromSlot: true } : { time: "10:00", day: 0 })}>+ Nueva Cita</AdBtn>;
  const icsBtnNode = (
    <button onClick={() => setIcsMod(true)} title="Importar citas desde archivo de calendario (.ics)"
      style={{ display: "inline-flex", alignItems: "center", gap: 6, height: 34, padding: "0 13px", border: "1px solid " + T.line, background: T.surface, borderRadius: 9, fontFamily: T.sans, fontSize: 12, color: T.textMute, cursor: "pointer", whiteSpace: "nowrap" }}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M3 9h18M8 2v4M16 2v4M12 14l-2 2 2 2M12 14h4" /></svg>
      Importar .ics
    </button>
  );

  return (
    // Aire a los costados alineando TODA la agenda (hero, barra, grilla) a un mismo borde y a un tope
    // ancho centrado. No se usa el 1180 del Dashboard a propósito: un calendario necesita ancho (Cron/
    // Google Calendar no encierran la grilla), pero 1560 le da respiro sin apretar las 7 columnas.
    <div style={luxF ? { maxWidth: 1560, margin: "0 auto" } : undefined}>
      {/* Hero editorial (Los Medique): titular protagonista arriba de la agenda (ref. #3/#5).
          Scrim de legibilidad (design audit 7.4): el texto flota sobre la foto everest; un halo
          suave (oscuro en dark / claro en light) garantiza contraste aunque detrás caiga una zona
          clara u oscura de la montaña, sin agregar una caja opaca que rompa el look editorial. */}
      {luxF && (() => {
        const heroShadow = T.dark ? "0 1px 14px rgba(0,0,0,.55)" : "0 1px 14px rgba(255,255,255,.7)";
        const n = appts.filter(a => apptDayOff(a) === 0 && a.status !== "anulada").length;
        // Compacto (ref. del usuario): título + insignia "N citas hoy" en una sola línea, en vez del
        // bloque de 3 líneas (eyebrow + título + subtítulo) que ocupaba espacio de más arriba de la barra.
        if (typeof isMediqueAdminPreview === "function" && isMediqueAdminPreview()) {
          return (
            <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "0 0 12px" }}>
              <h1 style={{ fontFamily: T.serif, fontWeight: 400, fontSize: 20, letterSpacing: "-.01em", color: T.text, margin: 0, lineHeight: 1, textShadow: heroShadow }}>Agenda</h1>
              <span style={{ fontFamily: T.sans, fontSize: 10.5, fontWeight: 600, color: T.accent, background: T.accent + "18", borderRadius: 999, padding: "3px 10px", whiteSpace: "nowrap" }}>{n} cita{n === 1 ? "" : "s"} hoy</span>
            </div>
          );
        }
        return (
          <div style={{ margin: "0 0 12px" }}>
            {/* Eyebrow "Agenda de la clínica" quitado (distill): decía lo mismo que el h1 "Reservas y
                Citas" justo debajo — kicker redundante, no aporta contexto nuevo. */}
            <h1 style={{ fontFamily: T.serif, fontWeight: 400, fontSize: "clamp(19px, 2vw, 23px)", letterSpacing: "-.01em", color: T.text, margin: 0, lineHeight: 1.05, textShadow: heroShadow }}>Reservas y Citas</h1>
            <div style={{ fontFamily: T.sans, fontSize: 11.5, color: T.textMute, marginTop: 4, textShadow: heroShadow }}>{n === 0 ? "No hay citas para hoy." : n + " cita" + (n === 1 ? "" : "s") + " hoy."} Gestiona horarios, confirma asistencias y agenda nuevas atenciones.</div>
          </div>
        );
      })()}
      {/* Cabecera grande: solo en clínicas que NO son la base (v2 la colapsa a una línea en SemanaGrid). */}
      {!isBase && (
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 18, flexWrap: "wrap" }}>
          <div style={{ width: 46, height: 46, borderRadius: 12, background: T.accent + "18", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={T.accent} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M3 9h18M8 2v4M16 2v4" /></svg>
          </div>
          <div style={{ flex: 1, minWidth: 200 }}>
            <h1 style={{ fontFamily: T.serif, fontWeight: 300, fontSize: 28, letterSpacing: "-.02em", color: T.text, margin: 0 }}>Reservas y Citas</h1>
            <div style={{ fontFamily: T.sans, fontSize: 12.5, color: T.textMute, marginTop: 2 }}>Gestiona la agenda de la clínica, confirma asistencias y asigna puntos.</div>
          </div>
          {viewToggleNode}
          {onSyncWeb && <AdBtn T={T} onClick={traerWeb}>{webBusy ? "Trayendo…" : "↻ Traer reservas web"}</AdBtn>}
          {nuevaBtnNode}
        </div>
      )}
      {/* Barra superior de la vista DIARIA: fecha + Hoy/‹/› + toggle a la izquierda; acciones a la derecha. */}
      {isBase && view === "dia" && (() => {
        const ctlGlass = luxF ? { background: T.dark ? "rgba(255,255,255,.05)" : "rgba(255,255,255,.5)", ...daySmallBlur } : { background: T.surface };
        const navBtn = { display: "flex", alignItems: "center", justifyContent: "center", width: 34, height: 34, borderRadius: 9, border: "1px solid " + T.line, color: T.textMute, cursor: "pointer", ...ctlGlass };
        return (
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
            <div style={{ width: 34, height: 34, borderRadius: 9, background: T.accent + "18", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke={T.accent} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M3 9h18M8 2v4M16 2v4" /></svg>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
              <div style={{ fontFamily: T.serif, fontSize: 18, color: T.text, whiteSpace: "nowrap" }}>{dayTitle}</div>
              <span style={{ fontFamily: T.sans, fontSize: 10.5, fontWeight: 600, padding: "3px 10px", borderRadius: 999, whiteSpace: "nowrap", color: dayIsOpen ? "#16A34A" : "#C0285A", background: (dayIsOpen ? "#16A34A" : "#C0285A") + "18" }}>{dayIsOpen ? "Día abierto" : "Día cerrado"}</span>
            </div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <button onClick={() => setDay(0)} style={{ height: 34, padding: "0 15px", borderRadius: 9, border: "1px solid " + T.line, color: T.textMute, fontFamily: T.sans, fontSize: 12.5, cursor: "pointer", ...ctlGlass }}>Hoy</button>
            <button onClick={() => setDay(day - 1)} title="Día anterior" style={navBtn}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg></button>
            <button onClick={() => setDay(day + 1)} title="Día siguiente" style={navBtn}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6" /></svg></button>
            </div>
            {viewToggleNode}
            <div style={{ flex: 1, minWidth: 8 }} />
            {dayMultiProf && (() => {
              const iniOf = nm => (nm || "?").trim().split(/\s+/).map(w => w[0]).slice(0, 2).join("").toUpperCase();
              const col = (dayTeam.find(x => x.name === curProf) || {}).color || T.accent;
              return (
                <div style={{ position: "relative" }}>
                  <button onClick={() => setDayProfOpen(o => !o)} title="Ver agenda de un profesional" style={{ display: "flex", alignItems: "center", gap: 8, height: 34, padding: "0 12px 0 5px", border: "1px solid " + T.line, borderRadius: 9, color: T.text, fontFamily: T.sans, fontSize: 12.5, cursor: "pointer", maxWidth: 220, ...ctlGlass }}>
                    <span style={{ width: 24, height: 24, borderRadius: "50%", background: col + "22", color: col, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, flexShrink: 0 }}>{iniOf(curProf)}</span>
                    <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{curProf}</span>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M6 9l6 6 6-6" /></svg>
                  </button>
                  {dayProfOpen && (<React.Fragment>
                    <div onClick={() => setDayProfOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 60 }} />
                    <div style={{ position: "absolute", top: 40, right: 0, minWidth: 210, background: T.bg, border: "1px solid " + T.line, borderRadius: 10, boxShadow: "0 18px 44px -20px rgba(0,0,0,.55)", zIndex: 61, overflow: "hidden", padding: 4 }}>
                      {dayTeam.map(m => { const on = m.name === curProf; const c = m.color || T.accent; return (
                        <button key={m.id || m.name} onClick={() => { setSelProf(m.name); setDayProfOpen(false); }} style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", textAlign: "left", padding: "9px 12px", background: on ? T.accent + "14" : "transparent", border: "none", borderRadius: 7, cursor: "pointer", fontFamily: T.sans, fontSize: 12.5, color: on ? T.accent : T.text }}>
                          <span style={{ width: 22, height: 22, borderRadius: "50%", background: c + "22", color: c, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9.5, fontWeight: 700, flexShrink: 0 }}>{iniOf(m.name)}</span>
                          {m.name}
                        </button>
                      ); })}
                    </div>
                  </React.Fragment>)}
                </div>
              );
            })()}
            {icsBtnNode}
            {nuevaBtnNode}
          </div>
        );
      })()}

      {view === "semana" ? (
        <SemanaGrid T={T} week={week} appts={appts} apptHref={apptHref} viewToggle={viewToggleNode} nuevaBtn={nuevaBtnNode} icsBtn={icsBtnNode} onNew={(off, time) => setNueva({ time, day: off, fromSlot: true })} onEdit={(appt, only) => { setEdit(appt); setEditOnly(only || null); }} updateAppt={updateAppt} removeAppt={removeAppt} onDay={(off) => { setDay(off); setView("dia"); }} onVerFicha={(appt) => {
          setFichaConfirm({ appt, patient: matchPatientForAppt(appt, patients) });
        }} />
      ) : view === "mes" ? (
        <MonthGrid T={T} appts={appts} monthDate={monthDate} setMonthDate={setMonthDate} viewToggle={viewToggleNode} icsBtn={icsBtnNode} nuevaBtn={nuevaBtnNode} onDay={(off) => { setDay(off); setView("dia"); }} />
      ) : (
        <div className="jc-day-cols" style={{ display: "flex", gap: 16, alignItems: "stretch", flexWrap: "wrap" }}>
          {/* ── Columna izquierda: timeline del día ── (misma altura que el panel lateral: cabecera
              fija + área con scroll propio que se reparte el resto — así ambas columnas terminan
              parejas y "Citas anuladas" queda pegado abajo, sin el hueco vacío de horas sin citas). */}
          {/* Sin tinte de fondo (igual que el contenedor de la grilla semanal): solo borde, para que la
              foto se vea al 100% detrás del timeline — antes el panel glass (aunque translúcido) le
              restaba nitidez a la montaña comparado con la vista semanal. */}
          <div className="jc-day-timeline" style={{ flex: "1 1 460px", minWidth: 0, height: "72vh", display: "flex", flexDirection: "column", overflow: "hidden", border: "1px solid " + T.line, borderRadius: luxF ? 16 : 12, boxShadow: luxF ? T.shadow : "none" }}>
            <div style={{ flexShrink: 0, textAlign: "center", padding: "11px 16px", borderBottom: "1px solid " + T.lineSoft, fontFamily: T.sans, fontSize: 12.5, fontWeight: 500, color: T.textMute }}>
              {(typeof isMediqueAdminPreview === "function" && isMediqueAdminPreview()) ? dayHeaderInfo : dayTitle}
            </div>
            {/* FASE C (solo dental) · Filtro por sillón. Los contadores se calculan sobre TODAS las
                citas del día, así que "Sin asignar" (citas antiguas sin `camilla`) siempre está a la
                vista con su número real y nunca queda escondida detrás de un filtro. */}
            {dentalOn && daySillonGroups.length > 0 && (
              <div className="jc-scroll" style={{ flexShrink: 0, display: "flex", gap: 6, alignItems: "center", overflowX: "auto", padding: "8px 12px", borderBottom: "1px solid " + T.lineSoft }}>
                <span style={{ flexShrink: 0, fontFamily: T.sans, fontSize: 9.5, letterSpacing: ".12em", textTransform: "uppercase", color: T.textFaint, marginRight: 2 }}>{jcmT().boxes || "Sillones"}</span>
                {[{ sillon: "", appts: listAllSillones }].concat(daySillonGroups).map(g => {
                  const on = selSillon === g.sillon;
                  const lblTxt = g.sillon || "Todos";
                  return (
                    <button key={lblTxt} onClick={() => setSelSillon(g.sillon)} title={lblTxt + " · " + g.appts.length + " cita" + (g.appts.length === 1 ? "" : "s")}
                      style={{ flexShrink: 0, display: "inline-flex", alignItems: "center", gap: 5, padding: "4px 10px", borderRadius: DS ? DS.r.pill : 999, cursor: "pointer",
                        fontFamily: T.sans, fontSize: 11, fontWeight: on ? 600 : 500,
                        background: on ? T.accent : "transparent", color: on ? T.onAccent : T.textMute,
                        border: "1px solid " + (on ? T.accent : T.line) }}>
                      {lblTxt}
                      <span style={{ fontSize: 9.5, fontWeight: 600, opacity: .75 }}>{g.appts.length}</span>
                    </button>
                  );
                })}
              </div>
            )}
            <div ref={dayScrollRef} className="jc-scroll" style={{ flex: "1 1 auto", minHeight: 0, overflowY: "auto", padding: "12px 0 10px" }}>
              <div onClick={clickTimeline} style={{ position: "relative", height: hours.length * HPX, cursor: "copy" }}>
                {/* Líneas y etiquetas cada 15 min (hora en punto marcada) */}
                {(() => { const rows = []; for (let m = OPEN; m <= CLOSE; m += 15) rows.push(m); return rows.map(m => {
                  const isHour = m % 60 === 0; const top = (m - OPEN) * HPX / 60;
                  return (
                    <div key={m} style={{ position: "absolute", left: 0, right: 0, top, height: 0, borderTop: "1px solid " + (isHour ? T.line : T.lineSoft) }}>
                      <span style={{ position: "absolute", left: 10, top: -7, fontFamily: T.sans, fontSize: isHour ? 10.5 : 9, fontWeight: isHour ? 600 : 400, color: isHour ? T.textMute : T.textFaint }}>{hhmmOf(m)}</span>
                    </div>
                  );
                }); })()}
                {/* Slots libres: "+" clicable en cada hueco disponible (igual que la vista semanal) */}
                {daySlots.map(s => (
                  <button key={s.hhmm} className="jc-cell" onClick={e => { e.stopPropagation(); setNueva({ time: s.hhmm, day, fromSlot: true }); }} title={"Agendar " + s.hhmm}
                    style={{ position: "absolute", left: 60, right: 8, top: s.top, height: s.h, background: "transparent", border: "none", borderRadius: 6, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", padding: 0, zIndex: 1 }}>
                    <span className="jc-cell-add" style={{ width: 16, height: 16, borderRadius: "50%", border: "1px solid " + T.line, color: T.accent, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
                    </span>
                  </button>
                ))}
                {/* Bloques de cita — una línea: nombre · servicio [inicial] … rango + duración */}
                {listStacked.map(a => { const col = jcmApptState(a, T).color; const ini = procInitial(a.proc);
                  // FASE C (solo dental) · color por tipo de atención. NO reemplaza el color de
                  // ESTADO (pendiente / confirmada / atendida / no asistió…), que es la señal que la
                  // agenda lleva usando siempre: el tipo se pinta como franja izquierda + chip, así
                  // conviven las dos lecturas. En estética `tCol` es null y el bloque queda idéntico.
                  const tCol = dentalOn ? jcmTipoDentalColor(a.tipoDental, DS, T) : null;
                  return (
                  <a key={a.id} data-appt href={apptHref(a)}
                    onClick={e => { if (!jcmPlainClick(e)) return; e.preventDefault(); e.stopPropagation(); if (dayShowT.current) { clearTimeout(dayShowT.current); dayShowT.current = null; } setHoverA(null); setEdit(a); setEditOnly(null); }}
                    onMouseEnter={e => {
                      if (!(typeof isMediqueAdminPreview === "function" && isMediqueAdminPreview())) return;
                      if (dayHideT.current) clearTimeout(dayHideT.current);
                      if (dayShowT.current) clearTimeout(dayShowT.current);
                      const mx = e.clientX, my = e.clientY;
                      dayShowT.current = setTimeout(() => {
                        let x = mx + 16; if (x + 280 > window.innerWidth) x = mx - 296;
                        setHoverA({ a, x: Math.max(8, x), y: Math.max(8, Math.min(my - 10, window.innerHeight - 380)) });
                      }, 200);
                    }}
                    onMouseLeave={() => { if (dayShowT.current) { clearTimeout(dayShowT.current); dayShowT.current = null; } if (dayHideT.current) clearTimeout(dayHideT.current); dayHideT.current = setTimeout(() => setHoverA(null), 160); }}
                    style={{ position: "absolute", left: 60, right: 8, top: a._top, height: a._h, background: col + (T.dark ? (luxF ? "1e" : "26") : (luxF ? "14" : "1c")), ...daySmallBlur, border: "1px solid " + col + (luxF ? "2a" : "33"), borderRadius: luxF ? DS.r.ctl : 6, padding: a._compact ? "0 11px" : "5px 11px", overflow: "hidden", cursor: "pointer", display: "flex", flexDirection: "column", justifyContent: "center", gap: 2, zIndex: 2, boxShadow: "0 2px 10px -6px rgba(0,0,0,.5)", ...(tCol ? { borderLeft: "4px solid " + tCol } : {}) }}>
                    {a._compact ? (
                      /* Citas cortas (<30 min): una sola fila — la caja queda delgada (alto real) y no
                         invade el slot siguiente ni tapa su botón "+". */
                      <div style={{ display: "flex", alignItems: "center", gap: 7, minWidth: 0 }}>
                        <span aria-hidden="true" style={{ width: 6, height: 6, borderRadius: "50%", background: col, flexShrink: 0 }} /><span aria-hidden="true" title={jcmProcColor(a.proc).label} style={{ width: 6, height: 6, borderRadius: "50%", background: jcmProcColor(a.proc).color, flexShrink: 0 }} />
                        <span style={{ fontFamily: T.sans, fontSize: 10.5, fontWeight: 600, color: T.text, whiteSpace: "nowrap", flexShrink: 0 }}>{a.time}</span>
                        {ini && <span style={{ flexShrink: 0, fontFamily: T.sans, fontSize: 8, fontWeight: 700, color: col, background: col + "33", borderRadius: 4, padding: "1px 4px" }}>{ini}</span>}
                        {/* Cita corta (<30 min): no cabe la etiqueta del tipo, solo un punto del color. */}
                        {tCol && <span aria-hidden="true" title={"Tipo: " + a.tipoDental} style={{ flexShrink: 0, width: 6, height: 6, borderRadius: 2, background: tCol }} />}
                        <span style={{ fontFamily: T.sans, fontSize: 11, fontWeight: 600, color: T.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.name}</span>
                      </div>
                    ) : (
                      <>
                        {/* Fila superior: rango horario + duración (izq) · inicial del procedimiento (der) — igual que la referencia */}
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                          <span style={{ display: "flex", alignItems: "baseline", gap: 7, minWidth: 0 }}>
                            <span aria-hidden="true" style={{ width: 6, height: 6, borderRadius: "50%", background: col, flexShrink: 0 }} /><span aria-hidden="true" title={jcmProcColor(a.proc).label} style={{ width: 6, height: 6, borderRadius: "50%", background: jcmProcColor(a.proc).color, flexShrink: 0 }} />
                            <span style={{ fontFamily: T.sans, fontSize: 11.5, fontWeight: 600, color: T.text, whiteSpace: "nowrap" }}>{a.time} - {endOf(a)}</span>
                            <span style={{ fontFamily: T.sans, fontSize: 10.5, color: T.textMute, whiteSpace: "nowrap" }}>{(parseInt(a.dur) || 60)} min</span>
                          </span>
                          {/* En estética se renderiza EXACTAMENTE el chip histórico (rama `else`);
                              el envoltorio flex solo existe cuando hay tipo dental que mostrar. */}
                          {tCol ? (
                            <span style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
                              <span title={"Tipo: " + a.tipoDental} style={{ fontFamily: T.sans, fontSize: 8.5, fontWeight: 700, color: tCol, background: tCol + "22", border: "1px solid " + tCol + "44", borderRadius: 4, padding: "0 5px", whiteSpace: "nowrap" }}>{a.tipoDental}</span>
                              {ini && <span style={{ fontFamily: T.sans, fontSize: 8.5, fontWeight: 700, color: col, background: col + "33", borderRadius: 4, padding: "1px 5px" }}>{ini}</span>}
                            </span>
                          ) : (ini && <span style={{ flexShrink: 0, fontFamily: T.sans, fontSize: 8.5, fontWeight: 700, color: col, background: col + "33", borderRadius: 4, padding: "1px 5px" }}>{ini}</span>)}
                        </div>
                        {/* Fila inferior: nombre del paciente + procedimiento */}
                        <div style={{ display: "flex", alignItems: "baseline", gap: 8, minWidth: 0 }}>
                          <span style={{ fontFamily: T.sans, fontSize: 12.5, fontWeight: 600, color: T.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.name}</span>
                          {a.proc && <span style={{ fontFamily: T.sans, fontSize: 11, color: T.textMute, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.proc}</span>}
                          {/* FASE C (solo dental): sillón asignado, o "Sin asignar" en las citas
                              históricas que nunca tuvieron `camilla`. */}
                          {dentalOn && <span style={{ marginLeft: "auto", flexShrink: 0, fontFamily: T.sans, fontSize: 10, color: T.textFaint, whiteSpace: "nowrap" }}>{jcmSillonOf(a)}</span>}
                        </div>
                      </>
                    )}
                  </a>
                ); })}
                {showNow && (
                  <div style={{ position: "absolute", left: 54, right: 0, top: (nowMin - OPEN) * HPX / 60, height: 0, borderTop: "2px solid #C0285A", zIndex: 5, pointerEvents: "none" }}>
                    <span style={{ position: "absolute", left: 0, top: -7, width: 8, height: 8, borderRadius: "50%", background: "#C0285A" }} />
                    <span style={{ position: "absolute", right: 4, top: -16, fontFamily: T.sans, fontSize: 9, letterSpacing: ".1em", color: "#C0285A", textTransform: "uppercase" }}>Ahora {fmtTime(now)}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
          {/* ── Columna derecha: panel de información del día ── */}
          {(() => {
            const card = { ...dayGlass(16), padding: 15 };
            const secT = { fontFamily: T.sans, fontSize: 10, letterSpacing: ".14em", textTransform: "uppercase", color: T.textMute, marginBottom: 11 };
            const navMini = { display: "flex", alignItems: "center", justifyContent: "center", width: 28, height: 28, borderRadius: 8, border: "1px solid " + T.line, background: "transparent", color: T.textMute, cursor: "pointer" };
            const infoRow = (l, v) => <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 0", fontFamily: T.sans, fontSize: 13 }}><span style={{ color: T.textMute }}>{l}</span><span style={{ color: T.text, fontWeight: 600 }}>{v}</span></div>;
            return (
              <div className="jc-scroll jc-day-sidebar" style={{ flex: "0 0 320px", maxWidth: "100%", height: "72vh", overflowY: "auto", display: "flex", flexDirection: "column", gap: 14, paddingRight: 2 }}>
                {/* Mini-calendario */}
                <div style={card}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                    <button onClick={() => setMonthDate(new Date(miniY, miniMo - 1, 1))} style={navMini}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg></button>
                    <span style={{ fontFamily: T.serif, fontSize: 14.5, color: T.text }}>{capS(MESES[miniMo])} {miniY}</span>
                    <button onClick={() => setMonthDate(new Date(miniY, miniMo + 1, 1))} style={navMini}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6" /></svg></button>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 2, marginBottom: 4 }}>
                    {["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"].map(w => <div key={w} style={{ textAlign: "center", fontFamily: T.sans, fontSize: 9.5, color: T.textFaint, padding: "2px 0" }}>{w}</div>)}
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 2 }}>
                    {miniCells.map((c, i) => { const sel = dayKeyOf(c.date) === dayKeyOf(dayDate); const isTd = dayKeyOf(c.date) === todayKey; return (
                      <button key={i} onClick={() => setDay(offsetOfDate(c.date))} style={{ height: 30, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", border: "none", cursor: "pointer", background: sel ? T.accent : "transparent", color: sel ? (T.onAccent || "#fff") : (c.inMonth ? T.text : T.textFaint), fontFamily: T.sans, fontSize: 12, fontWeight: (sel || isTd) ? 600 : 400, boxShadow: (!sel && isTd) ? "inset 0 0 0 1px " + T.accent : "none" }}>{c.date.getDate()}</button>
                    ); })}
                  </div>
                  <button onClick={() => setDay(0)} style={{ width: "100%", marginTop: 12, padding: "9px", borderRadius: 9, border: "1px solid " + T.line, background: "transparent", color: T.textMute, fontFamily: T.sans, fontSize: 12.5, cursor: "pointer" }}>Ir a hoy</button>
                </div>
                {/* Información del día */}
                <div style={card}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 11 }}>
                    <div style={{ ...secT, marginBottom: 0 }}>Información del día</div>
                    <button onClick={e => { e.stopPropagation(); setQuickPop({ type: "bloquear", x: Math.max(8, e.clientX - 288), y: Math.min(e.clientY, window.innerHeight - 300) }); }} style={{ fontFamily: T.sans, fontSize: 11, fontWeight: 600, color: T.accent, background: "none", border: "none", cursor: "pointer", padding: 0 }}>Editar</button>
                  </div>
                  {infoRow("Citas", list.length)}
                  {infoRow("Duración total", fmtDur(dayTotalMin))}
                  {infoRow("Tiempo libre", fmtDur(dayFreeMin))}
                  <div style={{ marginTop: 9 }}>
                    <div style={{ height: 5, borderRadius: 999, background: T.lineSoft, overflow: "hidden" }}>
                      <div style={{ width: dayOccupPct + "%", height: "100%", borderRadius: 999, background: T.accent }} />
                    </div>
                    <div style={{ textAlign: "right", fontFamily: T.sans, fontSize: 10.5, color: T.textFaint, marginTop: 5 }}>{dayOccupPct}% ocupado</div>
                  </div>
                </div>
                {/* FASE C (solo dental) · Ocupación por sillón. Se lista SIEMPRE el sillón completo
                    configurado (aunque tenga 0 citas) y "Sin asignar" cuando hay citas antiguas sin
                    `camilla`, para que ninguna cita quede fuera del recuento. */}
                {dentalOn && daySillonGroups.length > 0 && (
                  <div style={card}>
                    <div style={secT}>{jcmT().boxes || "Sillones"}</div>
                    {daySillonGroups.map(g => {
                      const gm = g.appts.reduce((s, a) => s + (parseInt(a.dur) || 60), 0);
                      const on = selSillon === g.sillon;
                      return (
                        <button key={g.sillon} onClick={() => setSelSillon(on ? "" : g.sillon)} title={on ? "Quitar filtro" : "Ver solo " + g.sillon}
                          style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, padding: "7px 8px", marginBottom: 2, borderRadius: 8, cursor: "pointer",
                            background: on ? (T.chipBg || "transparent") : "transparent", border: "1px solid " + (on ? T.line : "transparent"), fontFamily: T.sans, fontSize: 13, textAlign: "left" }}>
                          <span style={{ color: g.sillon === JCM_SILLON_NONE ? T.textFaint : T.textMute, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{g.sillon}</span>
                          <span style={{ flexShrink: 0, color: T.text, fontWeight: 600 }}>{g.appts.length} · {fmtDur(gm)}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
                {/* Acciones rápidas: "Bloquear horario" y "Agendar recordatorio" abren una tarjeta
                    junto al cursor (no fija a la derecha de la pantalla) para elegir hora / paciente. */}
                <div style={card}>
                  <div style={secT}>Acciones rápidas</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                    <AdBtn T={T} primary onClick={() => setNueva({ time: dayFirstFree, day, fromSlot: true })}>+ Nueva cita</AdBtn>
                    {[["bloquear", "Bloquear horario", <svg key="i1" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M6 18L18 6" /></svg>],
                      ["recordatorio", "Agendar recordatorio", <svg key="i2" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 01-3.46 0" /></svg>]
                    ].map(([type, lbl, icon]) => (
                      <button key={type} onClick={e => { e.stopPropagation(); const x = Math.max(8, Math.min(e.clientX + 10, window.innerWidth - 296)); const y = Math.max(8, Math.min(e.clientY, window.innerHeight - 320)); setQuickPop({ type, x, y }); }}
                        style={{ display: "flex", alignItems: "center", gap: 9, height: 38, padding: "0 13px", borderRadius: 9, border: "1px solid " + T.line, background: "transparent", color: T.text, fontFamily: T.sans, fontSize: 12.5, cursor: "pointer" }}>
                        {icon}{lbl}
                      </button>
                    ))}
                  </div>
                </div>
                {/* Próximas citas: primeras citas agendadas después del día que se está viendo. */}
                {(() => {
                  const upcoming = appts.filter(a => a.status !== "anulada" && apptDayOff(a) > day).sort((a, b) => apptDayOff(a) - apptDayOff(b) || mins(a.time) - mins(b.time)).slice(0, 3);
                  return (
                    <div style={card}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 11 }}>
                        <div style={{ ...secT, marginBottom: 0 }}>Próximas citas</div>
                        <button onClick={() => setView("semana")} style={{ fontFamily: T.sans, fontSize: 11, fontWeight: 600, color: T.accent, background: "none", border: "none", cursor: "pointer", padding: 0 }}>Ver agenda</button>
                      </div>
                      {upcoming.length === 0 && <div style={{ fontFamily: T.sans, fontSize: 12, color: T.textFaint }}>Sin próximas citas agendadas.</div>}
                      {upcoming.map((a, i) => { const off = apptDayOff(a); const dt = new Date(); dt.setHours(0, 0, 0, 0); dt.setDate(dt.getDate() + off); const stt = jcmApptState(a, T); return (
                        <div key={a.id} onClick={() => { setDay(off); setView("dia"); }} style={{ display: "flex", gap: 10, padding: "9px 0", borderTop: i > 0 ? "1px solid " + T.lineSoft : "none", cursor: "pointer" }}>
                          <div style={{ width: 3, borderRadius: 3, background: stt.color, flexShrink: 0 }} />
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontFamily: T.sans, fontSize: 10.5, color: T.textMute, textTransform: "capitalize" }}>{capS(DOW_FULL[dt.getDay()])}, {dt.getDate()} {MESES[dt.getMonth()].slice(0, 3)}</div>
                            <div style={{ fontFamily: T.sans, fontSize: 13, fontWeight: 600, color: T.text, marginTop: 1 }}>{a.time}</div>
                            <div style={{ fontFamily: T.sans, fontSize: 12.5, color: T.text }}>{a.name}</div>
                            {a.proc && <div style={{ fontFamily: T.sans, fontSize: 11, color: T.textMute }}>{a.proc}</div>}
                          </div>
                        </div>
                      ); })}
                    </div>
                  );
                })()}
              </div>
            );
          })()}
        </div>
      )}

      {/* Citas anuladas: agrupadas por día, desplegables. */}
      {anuladas.length > 0 && (
        <div style={{ marginTop: 22, background: T.surface, border: "1px solid " + T.line, borderRadius: 12, overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "14px 18px 10px" }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#9AA0A6", flexShrink: 0 }} />
            <div style={{ fontFamily: T.sans, fontSize: 10, letterSpacing: ".2em", textTransform: "uppercase", color: T.textMute }}>Citas anuladas ({anuladas.length})</div>
            <div style={{ marginLeft: "auto", fontFamily: T.sans, fontSize: 11, color: T.textFaint }}>Restaura si fue un error</div>
          </div>
          {anuladaDayKeys.map((k, ki) => {
            const group = anuladasByDay[k];
            const isOpen = openADays.has(k);
            return (
              <div key={k} style={{ borderTop: ki === 0 ? "1px solid " + T.lineSoft : "1px solid " + T.lineSoft }}>
                {/* Cabecera del día — clic para desplegar/colapsar */}
                <button onClick={() => toggleADay(k)} style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "11px 18px", background: "none", border: "none", cursor: "pointer", textAlign: "left" }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9AA0A6" strokeWidth="2" strokeLinecap="round" style={{ flexShrink: 0, transition: "transform .2s", transform: isOpen ? "rotate(0deg)" : "rotate(-90deg)" }}><path d="M6 9l6 6 6-6" /></svg>
                  <span style={{ fontFamily: T.sans, fontSize: 12.5, fontWeight: 600, color: T.textMute, flex: 1 }}>{fmtADay(k)}</span>
                  <span style={{ fontFamily: T.sans, fontSize: 11, color: T.textFaint, background: T.lineSoft, borderRadius: 999, padding: "2px 8px" }}>{group.length} cita{group.length !== 1 ? "s" : ""}</span>
                </button>
                {/* Lista de citas del día */}
                {isOpen && (
                  <div style={{ borderTop: "1px solid " + T.lineSoft }}>
                    {group.map((a, ai) => (
                      <div key={a.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 18px", borderBottom: ai < group.length - 1 ? "1px solid " + T.lineSoft : "none", background: T.bg }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontFamily: T.sans, fontSize: 13, fontWeight: 500, color: T.textMute, textDecoration: "line-through", textDecorationColor: "#9AA0A6" }}>{a.name}</div>
                          <div style={{ fontFamily: T.sans, fontSize: 11, color: T.textMute, marginTop: 2 }}>{[a.proc, a.time && (a.time + " h")].filter(Boolean).join("  ·  ")}{a.phone ? "  ·  " + a.phone : ""}</div>
                          {a.anuladaAt && <div style={{ fontFamily: T.sans, fontSize: 10.5, color: T.textFaint, marginTop: 2 }}>Anulada el {new Date(a.anuladaAt).toLocaleDateString("es-CL", { day: "numeric", month: "short" })} · {new Date(a.anuladaAt).toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" })}</div>}
                        </div>
                        <button onClick={() => updateAppt(a.id, { status: "pendiente", anuladaAt: null })} style={{ flexShrink: 0, fontFamily: T.sans, fontSize: 11, color: T.accent, background: "none", border: "1px solid " + T.line, borderRadius: 7, padding: "6px 11px", cursor: "pointer" }}>Restaurar</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {icsMod && <ICSImportModal T={T} onClose={() => setIcsMod(false)} onImport={addAppt} />}
      {nueva && <NewCitaModal T={T} patients={patients} addPatient={addPatient} appts={appts} time={nueva.time} day={nueva.day} prefill={nueva.fromSlot ? { time: nueva.time, day: nueva.day } : undefined} onClose={() => setNueva(null)} onSave={onCreate} onOpenPatient={onOpenPatient} addAppt={addAppt} />}
      {edit && <CitaEditModal T={T} appt={edit} only={editOnly} patients={patients} onClose={() => { setEdit(null); setEditOnly(null); }} onSave={(patch) => { updateAppt(edit.id, patch); setEdit(null); setEditOnly(null); }} onCancel={() => { removeAppt(edit.id); setEdit(null); setEditOnly(null); }} />}
      {toast && <Toast T={T} data={toast} onClose={() => setToast(null)} />}
      {fichaConfirm && (
        <div onMouseDown={e => { if (e.target === e.currentTarget) setFichaConfirm(null); }} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.48)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div onClick={e => e.stopPropagation()} style={{ background: T.bg, borderRadius: 16, padding: 24, maxWidth: 390, width: "100%", boxShadow: "0 24px 60px -18px rgba(0,0,0,.5)", border: "1px solid " + T.line }}>
            <div style={{ fontFamily: T.sans, fontSize: 10, letterSpacing: ".14em", textTransform: "uppercase", color: T.accent, marginBottom: 12 }}>Ir a ficha del paciente</div>
            <div style={{ marginBottom: 14, padding: "12px 14px", background: T.surface, borderRadius: 10, border: "1px solid " + T.line }}>
              <div style={{ fontFamily: T.sans, fontSize: 11, color: T.textMute, marginBottom: 3 }}>Cita agendada</div>
              <div style={{ fontFamily: T.serif, fontSize: 17, color: T.text }}>{fichaConfirm.appt.name}</div>
              {fichaConfirm.appt.phone && <div style={{ fontFamily: T.sans, fontSize: 12, color: T.textMute }}>{fichaConfirm.appt.phone}</div>}
              <div style={{ fontFamily: T.sans, fontSize: 12, color: T.textMute }}>{fichaConfirm.appt.proc}</div>
            </div>
            {fichaConfirm.patient ? (
              <div style={{ marginBottom: 14, padding: "12px 14px", background: "rgba(31,138,91,.08)", borderRadius: 10, border: "1px solid rgba(31,138,91,.28)" }}>
                <div style={{ fontFamily: T.sans, fontSize: 10, color: "#1F8A5B", marginBottom: 4 }}>✓ Paciente encontrado</div>
                <div style={{ fontFamily: T.serif, fontSize: 16, color: T.text }}>{fichaConfirm.patient.name}</div>
                <div style={{ fontFamily: T.sans, fontSize: 11.5, color: T.textMute }}>{[fichaConfirm.patient.phone, fichaConfirm.patient.rut].filter(Boolean).join(" · ")}</div>
                {/* La búsqueda cae por teléfono: si dos personas comparten número (familia), puede traer
                    a la persona equivocada. Se avisa y se ofrece crear una ficha nueva para la cita. */}
                <div style={{ fontFamily: T.sans, fontSize: 11, color: T.textMute, marginTop: 8, paddingTop: 8, borderTop: "1px solid rgba(31,138,91,.2)", lineHeight: 1.5 }}>¿No es esta persona? Puede que compartan teléfono. Crea una ficha nueva para <b style={{ color: T.text }}>{fichaConfirm.appt.name}</b>.</div>
              </div>
            ) : (
              <div style={{ marginBottom: 18, padding: "12px 14px", background: "rgba(192,40,90,.07)", borderRadius: 10, border: "1px solid rgba(192,40,90,.22)" }}>
                <div style={{ fontFamily: T.sans, fontSize: 10, color: "#C0285A", marginBottom: 3 }}>Sin ficha registrada</div>
                <div style={{ fontFamily: T.sans, fontSize: 12.5, color: T.text, marginBottom: 0 }}>No existe una ficha para este paciente. Puedes crearla ahora con los datos de la cita.</div>
              </div>
            )}
            {(() => {
              // Crea la ficha con los datos de la CITA (no del paciente encontrado) y la abre.
              const crearFichaNueva = () => {
                const a = fichaConfirm.appt;
                const np = addPatient({ name: (a.name || "").trim(), phone: (a.phone || "").trim(), rut: (a.rut || "").trim(), email: (a.email || "").trim(), age: 0 });
                if (np && np.id && onOpenPatient) onOpenPatient(np.id);
                setFichaConfirm(null);
              };
              if (fichaConfirm.patient) return (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <button onClick={crearFichaNueva} style={{ width: "100%", fontFamily: T.sans, fontSize: 12.5, fontWeight: 600, padding: "11px", borderRadius: 8, cursor: "pointer", background: "transparent", color: T.accent, border: "1px solid " + T.accent }}>+ Crear ficha nueva para {fichaConfirm.appt.name}</button>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button onClick={() => setFichaConfirm(null)} style={{ flex: 1, fontFamily: T.sans, fontSize: 13, fontWeight: 500, padding: "11px", borderRadius: 8, cursor: "pointer", background: T.surface, color: T.textMute, border: "1px solid " + T.line }}>Cancelar</button>
                    <button onClick={() => { if (onOpenPatient) onOpenPatient(fichaConfirm.patient.id); setFichaConfirm(null); }} style={{ flex: 1, fontFamily: T.sans, fontSize: 13, fontWeight: 600, padding: "11px", borderRadius: 8, cursor: "pointer", background: T.accent, color: T.onAccent || "#fff", border: "none" }}>Ir a esta ficha</button>
                  </div>
                </div>
              );
              return (
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => setFichaConfirm(null)} style={{ flex: 1, fontFamily: T.sans, fontSize: 13, fontWeight: 500, padding: "11px", borderRadius: 8, cursor: "pointer", background: T.surface, color: T.textMute, border: "1px solid " + T.line }}>Cancelar</button>
                  <button onClick={crearFichaNueva} style={{ flex: 2, fontFamily: T.sans, fontSize: 13, fontWeight: 600, padding: "11px", borderRadius: 8, cursor: "pointer", background: T.accent, color: T.onAccent || "#fff", border: "none" }}>Crear ficha ahora</button>
                </div>
              );
            })()}
          </div>
        </div>
      )}
      {/* Tarjeta de acciones rápidas al pasar el cursor sobre una cita (vista día) — mismo diseño y
          botones que ya tiene la vista semana (avatar + estado + tabla + Ficha/Confirmar/Atendido/
          No asistió/Cancelar/Comentario), a pedido del usuario para tener paridad entre ambas vistas. */}
      {hoverA && hoverA.a && !edit && (() => {
        const a = hoverA.a, isPP = a.status === "pendiente_pago";
        const _hs2 = jcmApptState(a, T); const ac = _hs2.color, estado = _hs2.label;
        const ini = (a.name || "").split(" ").slice(0, 2).map(w => (w[0] || "")).join("").toUpperCase();
        const rows = [["Hora", a.time], ["Duración", (parseInt(a.dur) || 60) + " min"], ["Procedimiento", a.proc || "—"], ["Estado", estado, ac]];
        if ((a.prof || "").trim()) rows.push(["Profesional", a.prof, (dayTeam.find(x => x.name === a.prof) || {}).color || T.accent]);
        return (
          <div onMouseEnter={() => { if (dayHideT.current) clearTimeout(dayHideT.current); }} onMouseLeave={() => setHoverA(null)}
            style={{ position: "fixed", left: hoverA.x, top: hoverA.y, zIndex: 90, width: 280, background: T.bg, border: "1px solid " + T.line, borderRadius: luxF ? DS.r.panel : 12, boxShadow: "0 20px 50px -16px rgba(0,0,0,.55)", overflow: "hidden", animation: "jcFade .14s ease" }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "13px 15px 11px", borderBottom: "1px solid " + T.lineSoft }}>
              <div style={{ width: 36, height: 36, borderRadius: 9, background: ac, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: T.sans, fontSize: 12.5, fontWeight: 600, flexShrink: 0 }}>{ini}</div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontFamily: T.serif, fontSize: 16, color: T.text, lineHeight: 1.15 }}>{a.name}</div>
                <div style={{ fontFamily: T.sans, fontSize: 10, fontWeight: 600, letterSpacing: ".08em", textTransform: "uppercase", color: ac, marginTop: 3 }}>{estado}</div>
              </div>
            </div>
            <div style={{ padding: "6px 15px 11px" }}>
              {rows.map(([k, v, c], i) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 14, padding: "7px 0", borderBottom: i < rows.length - 1 ? "1px solid " + T.lineSoft : "none" }}>
                  <span style={{ fontFamily: T.sans, fontSize: 11.5, color: T.textMute, flexShrink: 0 }}>{k}</span>
                  <span style={{ fontFamily: T.sans, fontSize: 12.5, fontWeight: 600, color: c || T.text, textAlign: "right", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{v}</span>
                </div>
              ))}
            </div>
            {a.comentario && <div style={{ padding: "0 15px 11px" }}><div style={{ padding: "9px 11px", background: T.surface, borderRadius: 8, fontFamily: T.sans, fontSize: 11.5, color: T.text, lineHeight: 1.5, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{a.comentario}</div></div>}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6, padding: "0 15px 13px" }}>
              {(() => {
                const isConf = a.status === "confirmada";
                const confirmarAsist = () => { const ph = (a.phone || "").replace(/\D/g, ""); if (ph.length >= 8) window.open("https://wa.me/" + ph + "?text=" + encodeURIComponent(jcmConfirmAsistMsg(a)), "_blank", "noopener"); else window.jcmToast && window.jcmToast("Este paciente no tiene teléfono registrado.", "info"); };
                return [
                  ["Ficha",      () => { verFichaDaily(a); },                                                              T.textMute, ""],
                  [isConf ? "Confirmada ✓" : "Confirmar", () => updateAppt(a.id, { status: isConf ? "pendiente" : "confirmada", attended: false }), "#16A34A", isConf ? "green" : ""],
                  ["Confirmar asist.", confirmarAsist,                                                                     "#1F8A5B",  ""],
                  ["Atendido",   () => updateAppt(a.id, { status: "atendida",   attended: true }),                        "#C9A227",  ""],
                  ["No asistió", () => updateAppt(a.id, { status: "no_asistio", attended: false }),                       "#C0285A",  ""],
                  ["Cancelar",   () => { updateAppt(a.id, { status: "anulada", attended: false, anuladaAt: Date.now() }); jcmCancelNotice(a); }, "#C0285A",  "red"],
                  ["Comentario", () => { setEditComD(a); },                                                                T.textMute, ""]
                ].map(([lbl, fn, col, st]) => {
                  const isCancel = lbl === "Cancelar";
                  const armed = isCancel && cancelArmD === a.id;
                  const filledRed = st === "red" || armed, filledGreen = st === "green";
                  const bg = filledRed ? "#C0285A" : filledGreen ? "#16A34A" : T.surface;
                  const brd = filledRed ? "#C0285A" : filledGreen ? "#16A34A" : T.line;
                  const fg = (filledRed || filledGreen) ? "#fff" : col;
                  const onClk = () => {
                    if (isCancel && !armed) { setCancelArmD(a.id); setTimeout(() => setCancelArmD(c => c === a.id ? null : c), 3500); return; }
                    if (isCancel) setCancelArmD(null);
                    fn(); if (lbl !== "Confirmar asist.") setHoverA(null);
                  };
                  return <button key={lbl} onClick={onClk} title={armed ? "Toca de nuevo para cancelar la cita" : ""} style={{ height: 30, borderRadius: 7, border: "1px solid " + brd, background: bg, color: fg, fontFamily: T.sans, fontSize: 10.5, fontWeight: (filledRed || filledGreen) ? 600 : 500, cursor: "pointer", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", padding: "0 4px" }}>{armed ? "¿Seguro? Sí" : lbl}</button>;
                });
              })()}
            </div>
          </div>
        );
      })()}
      {editComD && <ComentarioPopup T={T} appt={editComD} updateAppt={updateAppt} onClose={() => setEditComD(null)} />}
      {/* Tarjeta de "Acciones rápidas" del sidebar (bloquear horario / recordatorio): se abre
          junto al cursor con el que se hizo clic, igual que la vista previa de una cita — no
          queda fija a la derecha de la pantalla. */}
      {quickPop && (
        <React.Fragment>
          <div onClick={() => setQuickPop(null)} style={{ position: "fixed", inset: 0, zIndex: 90 }} />
          <div onClick={e => e.stopPropagation()} style={{ position: "fixed", left: quickPop.x, top: quickPop.y, zIndex: 91, width: 280, maxHeight: 320, overflowY: "auto", background: T.bg, border: "1px solid " + T.line, borderRadius: luxF ? DS.r.panel : 12, boxShadow: "0 20px 50px -16px rgba(0,0,0,.55)", padding: "13px 14px", animation: "jcFade .14s ease" }} className="jc-scroll">
            {quickPop.type === "bloquear" ? (
              <React.Fragment>
                <div style={{ fontFamily: T.sans, fontSize: 11, fontWeight: 600, letterSpacing: ".06em", textTransform: "uppercase", color: T.textMute, marginBottom: 10 }}>Bloquear hora · {dayTitle}</div>
                {daySlots.length === 0 && <div style={{ fontFamily: T.sans, fontSize: 12, color: T.textFaint }}>No quedan horas libres este día.</div>}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 6 }}>
                  {daySlots.map(s => (
                    <button key={s.hhmm} onClick={() => bloquearHoraDaily(s.hhmm)} style={{ padding: "7px 4px", borderRadius: 7, border: "1px solid " + T.line, background: "transparent", color: T.text, fontFamily: T.sans, fontSize: 12, cursor: "pointer" }}>{s.hhmm}</button>
                  ))}
                </div>
              </React.Fragment>
            ) : (
              <React.Fragment>
                <div style={{ fontFamily: T.sans, fontSize: 11, fontWeight: 600, letterSpacing: ".06em", textTransform: "uppercase", color: T.textMute, marginBottom: 10 }}>Recordatorio por WhatsApp · {dayTitle}</div>
                {list.length === 0 && <div style={{ fontFamily: T.sans, fontSize: 12, color: T.textFaint }}>No hay citas agendadas este día.</div>}
                {list.slice().sort((a, b) => mins(a.time) - mins(b.time)).map((a, i) => (
                  <button key={a.id} onClick={() => enviarRecordatorioDaily(a)} style={{ width: "100%", textAlign: "left", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, padding: "9px 4px", borderTop: i > 0 ? "1px solid " + T.lineSoft : "none", borderLeft: "none", borderRight: "none", borderBottom: "none", background: "transparent", cursor: "pointer" }}>
                    <span style={{ minWidth: 0 }}>
                      <div style={{ fontFamily: T.sans, fontSize: 12.5, fontWeight: 600, color: T.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.name}</div>
                      <div style={{ fontFamily: T.sans, fontSize: 11, color: T.textMute }}>{a.time}{a.proc ? " · " + a.proc : ""}</div>
                    </span>
                    <span style={{ fontFamily: T.sans, fontSize: 10.5, color: T.accent, flexShrink: 0 }}>Enviar</span>
                  </button>
                ))}
              </React.Fragment>
            )}
          </div>
        </React.Fragment>
      )}
    </div>
  );
}

const PROC_LIST = () => { const D = window.JCDATA; const p = []; D.catalog.forEach(s => s.groups.forEach(g => g.items.forEach(it => p.push(it.n)))); return p; };
// Genera <optgroup> agrupando los procedimientos por su categoría (desde los servicios de la clínica).
function procOptionsByCat(names) {
  const catOf = {};
  try { (window.clinicServiceList ? window.clinicServiceList() : []).forEach(s => { if (s && s.name) catOf[s.name] = s.cat || "Otros"; }); } catch (e) {}
  const byCat = {};
  (names || []).forEach(n => { const c = catOf[n] || "Otros"; (byCat[c] = byCat[c] || []).push(n); });
  return Object.keys(byCat).sort().map(c => React.createElement("optgroup", { key: c, label: c }, byCat[c].map(n => React.createElement("option", { key: n, value: n }, n))));
}
const selS = T => ({ width: "100%", padding: "12px 13px", borderRadius: 4, border: "1px solid " + T.line, background: T.surface, color: T.text, fontFamily: T.sans, fontSize: 13.5, outline: "none" });
const lblS = T => ({ display: "block", fontFamily: T.sans, fontSize: 9.5, letterSpacing: ".16em", textTransform: "uppercase", color: T.textMute, marginBottom: 7 });
// Slots de 30 min usados en el panel (8:00–19:30)
const ADMIN_HALF_HOURS = (() => { const s = []; for (let h = 8; h <= 20; h++) { s.push((h<10?"0":"")+h+":00"); s.push((h<10?"0":"")+h+":30"); } return s; })();
// Slots cada 15 min para agendar (permite citas de 15/45 min: p.ej. agendar a las 17:15 tras una de 15 min).
const ADMIN_QUARTER_HOURS = (() => { const s = []; for (let h = 8; h <= 20; h++) { ["00", "15", "30", "45"].forEach(m => s.push((h < 10 ? "0" : "") + h + ":" + m)); } return s; })();
// Granularidad de la agenda: 15 min solo para JC Medical (clínica base / modo local); 30 min para el resto.
function adminSlotMins() { try { return (typeof clinicSeeded === "function" && clinicSeeded()) ? 15 : 30; } catch (e) { return 30; } }
function adminSlots() { return adminSlotMins() === 15 ? ADMIN_QUARTER_HOURS : ADMIN_HALF_HOURS; }

// Estado de una cita → etiqueta + color (estilo Medilink). "pendiente" usa el acento del tema.
function jcmApptState(a, T) {
  a = a || {};
  if (a.status === "anulada" || a.status === "cancelada") return { key: "anulada", label: "Anulada", color: "#9AA0A6" };
  if (a.status === "no_asistio") return { key: "no_asistio", label: "No asistió", color: "#C0285A" };
  if (a.status === "atendiendose") return { key: "atendiendose", label: "Atendiéndose", color: "#1F8A5B" };
  if (a.attended || a.status === "atendida") return { key: "atendida", label: "Atendida", color: "#C29A3B" };
  if (a.status === "en_sala") return { key: "en_sala", label: "En sala de espera", color: "#0E7490" };
  if (a.status === "pendiente_pago") return { key: "pendiente_pago", label: "⏳ Pago pendiente", color: "#B8860B" };
  if (a.status === "confirmada") return { key: "confirmada", label: "Confirmada", color: "#16A34A" };
  return { key: "pendiente", label: "Pendiente", color: (T && T.accent) || "#8A7E6B" };
}
if (typeof window !== "undefined") window.jcmApptState = jcmApptState;

// Procedimiento de una cita → color, para reconocer de un vistazo el tipo de atención
// (segundo punto, junto al punto de ESTADO). Se resuelve por palabras clave sobre el texto
// libre de a.proc (mismo criterio que procInitial). Familias:
//   morado   = toxina botulínica (Botox, bruxismo, hiperhidrosis)
//   plateado = ácido hialurónico / rellenos (labios, rinomodelación, ojeras, surcos)
//   rojo     = bioestimuladores (Sculptra, PLLA, Radiesse, colágeno)
//   dorado   = quemadores de grasa (papada, deoxicólico, lipólisis)
// Cualquier otro procedimiento (evaluación, mesoterapia, control…) → neutro.
var JCM_PROC_COLORS = { botox: "#9C7BD4", ah: "#C2C9D2", bio: "#C0285A", quem: "#CDA434", otro: "#6E7681" };
function jcmProcColor(proc) {
  var p = (proc || "").toLowerCase();
  if (/botox|toxina|b[oó]tox|bruxismo|maset|hiperhidros|axila/.test(p)) return { key: "botox", label: "Toxina botulínica", color: JCM_PROC_COLORS.botox };
  if (/hialur|[aá]cido h|relleno|labio|rinomodel|ojera|surco|perfilado|mentón|menton/.test(p)) return { key: "ah", label: "Ácido hialurónico", color: JCM_PROC_COLORS.ah };
  if (/sculptra|plla|bioestim|radiesse|col[aá]geno|inductor/.test(p)) return { key: "bio", label: "Bioestimulador", color: JCM_PROC_COLORS.bio };
  if (/quemador|grasa|papada|deoxic[oó]lico|lip[oó]lisis|lipopapada|reduc/.test(p)) return { key: "quem", label: "Quemador de grasa", color: JCM_PROC_COLORS.quem };
  return { key: "otro", label: proc || "Procedimiento", color: JCM_PROC_COLORS.otro };
}
if (typeof window !== "undefined") window.jcmProcColor = jcmProcColor;
function ComentarioPopup({ T, appt, updateAppt, onClose }) {
  const [txt, setTxt] = useState(appt.comentario || "");
  const save = () => { updateAppt(appt.id, { comentario: txt.trim() }); onClose(); };
  return (
    <>
      <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 94, background: "rgba(0,0,0,.38)" }} />
      <div onClick={e => e.stopPropagation()} style={{ position: "fixed", left: "50%", top: "50%", transform: "translate(-50%,-50%)", zIndex: 95, width: 340, background: T.bg, border: "1px solid " + T.line, borderRadius: 14, boxShadow: "0 24px 60px -16px rgba(0,0,0,.6)", padding: "22px 20px 18px", animation: "jcFade .16s ease" }}>
        <div style={{ fontFamily: T.serif, fontSize: 16, color: T.text, marginBottom: 4 }}>{appt.name}</div>
        <div style={{ fontFamily: T.sans, fontSize: 11.5, color: T.textMute, marginBottom: 14 }}>{appt.time} · {appt.proc || "Procedimiento"}</div>
        <div style={{ fontFamily: T.sans, fontSize: 10.5, letterSpacing: ".08em", textTransform: "uppercase", color: T.textMute, marginBottom: 6 }}>Comentario</div>
        <textarea value={txt} onChange={e => setTxt(e.target.value)} placeholder="Ej. Abona el día de la atención" rows={3} style={{ width: "100%", boxSizing: "border-box", background: T.surface, border: "1px solid " + T.line, borderRadius: 8, padding: "9px 11px", fontFamily: T.sans, fontSize: 13, color: T.text, resize: "vertical", outline: "none" }} autoFocus />
        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          <button onClick={onClose} style={{ flex: 1, height: 36, borderRadius: 8, border: "1px solid " + T.line, background: "transparent", color: T.textMute, fontFamily: T.sans, fontSize: 12.5, cursor: "pointer" }}>Cancelar</button>
          <button onClick={save} style={{ flex: 2, height: 36, borderRadius: 8, border: "none", background: T.accent, color: T.onAccent, fontFamily: T.sans, fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>Guardar comentario</button>
        </div>
      </div>
    </>
  );
}
// Vista mensual de la agenda (día / semana / mes). Cada celda muestra el número de citas del día
// y hasta 3 nombres; clic en un día abre la vista "día" para esa fecha.
function MonthGrid({ T, appts, monthDate, setMonthDate, onDay, viewToggle, icsBtn, nuevaBtn }) {
  const DS = window.JCDS, luxF = DS && (typeof jcdsLux === "function" ? jcdsLux() : false);
  const y = monthDate.getFullYear(), m = monthDate.getMonth();
  const first = new Date(y, m, 1);
  const startOff = (first.getDay() + 6) % 7; // lunes = 0
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const today = new Date(); today.setHours(0, 0, 0, 0);
  function toISO(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function offOf(d) { return Math.round((d.getTime() - today.getTime()) / 86400000); }
  // Profesional (mismo criterio auto-contenido que día/semana): solo se filtra si hay 2+ en el equipo.
  const team = (() => { try { var t = window.DB && DB.get("team"); if (Array.isArray(t) && t.length) return t; } catch (e) {} return []; })();
  const multiProf = team.length >= 2;
  const firstProf = team[0] ? team[0].name : "";
  const [selProf, setSelProf] = useState(firstProf);
  const [profOpen, setProfOpen] = useState(false);
  const profMatch = a => !multiProf || ((a.prof || "").trim() ? (a.prof || "").trim() === selProf : selProf === firstProf);
  const profIni = nm => (nm || "?").trim().split(/\s+/).map(w => w[0]).slice(0, 2).join("").toUpperCase();
  const selProfColor = (() => { const t2 = team.find(x => x.name === selProf); return (t2 && t2.color) || T.accent; })();
  const apptsByDay = {};
  (appts || []).forEach(a => { if (a.status === "anulada" || !profMatch(a)) return; const k = a.fecha; if (!k) return; (apptsByDay[k] = apptsByDay[k] || []).push(a); });
  const cells = [];
  for (let i = 0; i < startOff; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(y, m, d));
  // "Julio 2026" (sin "de" y con una sola mayúscula): toLocaleDateString + textTransform:capitalize
  // producía "Julio De 2026" (capitalizaba también la preposición). Se arma el texto a mano.
  const MESES_MG = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const monthLbl = MESES_MG[m].charAt(0).toUpperCase() + MESES_MG[m].slice(1) + " " + y;
  const diasSemana = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
  const todayCol = (today.getDay() + 6) % 7;
  const isCurMonth = today.getFullYear() === y && today.getMonth() === m;
  const ctlGlass = luxF ? { background: T.dark ? "rgba(255,255,255,.05)" : "rgba(255,255,255,.5)" } : { background: T.surface };
  const navBtn = { width: 34, height: 34, borderRadius: 9, border: "1px solid " + T.line, color: T.textMute, cursor: "pointer", fontFamily: T.sans, fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, ...ctlGlass };
  return (
    <div>
      {/* Encabezado IDÉNTICO al de la vista día/semana (mismo lenguaje y tipografía, a pedido del
          usuario): ícono + fecha serif + Hoy + ‹ › + toggle de vistas (íconos) a la IZQUIERDA;
          profesional + Importar .ics + "Nueva Cita" a la DERECHA. */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
        <div style={{ width: 34, height: 34, borderRadius: 9, background: T.accent + "18", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke={T.accent} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M3 9h18M8 2v4M16 2v4" /></svg>
        </div>
        <div style={{ fontFamily: T.serif, fontSize: 18, color: T.text, whiteSpace: "nowrap" }}>{monthLbl}</div>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <button onClick={() => setMonthDate(new Date())} style={{ ...navBtn, width: "auto", padding: "0 15px", fontSize: 12.5 }}>Hoy</button>
          <button onClick={() => setMonthDate(new Date(y, m - 1, 1))} style={navBtn} title="Mes anterior"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg></button>
          <button onClick={() => setMonthDate(new Date(y, m + 1, 1))} style={navBtn} title="Mes siguiente"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6" /></svg></button>
        </div>
        {viewToggle}
        <div style={{ flex: 1, minWidth: 8 }} />
        {multiProf && (
          <div style={{ position: "relative" }}>
            <button onClick={() => setProfOpen(o => !o)} title="Ver agenda de un profesional" style={{ display: "flex", alignItems: "center", gap: 8, height: 34, padding: "0 12px 0 5px", border: "1px solid " + T.line, borderRadius: 9, color: T.text, fontFamily: T.sans, fontSize: 12.5, cursor: "pointer", maxWidth: 220, ...ctlGlass }}>
              <span style={{ width: 24, height: 24, borderRadius: "50%", background: selProfColor + "22", color: selProfColor, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, flexShrink: 0 }}>{profIni(selProf)}</span>
              <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{selProf || "Profesional"}</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M6 9l6 6 6-6" /></svg>
            </button>
            {profOpen && (<React.Fragment>
              <div onClick={() => setProfOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 60 }} />
              <div style={{ position: "absolute", top: 40, right: 0, minWidth: 210, background: T.bg, border: "1px solid " + T.line, borderRadius: 10, boxShadow: "0 18px 44px -20px rgba(0,0,0,.55)", zIndex: 61, overflow: "hidden", padding: 4 }}>
                {team.map(t2 => { const on = t2.name === selProf; const c = t2.color || T.accent; return (
                  <button key={t2.id || t2.name} onClick={() => { setSelProf(t2.name); setProfOpen(false); }} style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", textAlign: "left", padding: "9px 12px", background: on ? T.accent + "14" : "transparent", border: "none", borderRadius: 7, cursor: "pointer", fontFamily: T.sans, fontSize: 12.5, color: on ? T.accent : T.text }}>
                    <span style={{ width: 22, height: 22, borderRadius: "50%", background: c + "22", color: c, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9.5, fontWeight: 700, flexShrink: 0 }}>{profIni(t2.name)}</span>
                    {t2.name}
                  </button>
                ); })}
              </div>
            </React.Fragment>)}
          </div>
        )}
        {icsBtn}
        {nuevaBtn}
      </div>
      {/* Grilla GLASS (referencia): la foto del fondo se transparenta a través de las celdas. En vez del
          truco "gap:1 sobre fondo sólido" (que obligaba a poner T.bg opaco en cada celda y tapaba la foto),
          cada celda es transparente y dibuja sus propias líneas con borderRight/borderBottom sutiles. Un
          velo translúcido MUY leve solo da legibilidad al texto sin volver la celda opaca. */}
      {(() => {
        const veil = T.dark ? "rgba(10,14,22,.28)" : "rgba(255,255,255,.30)";        // velo de legibilidad, deja ver la montaña
        const veilHead = T.dark ? "rgba(10,14,22,.42)" : "rgba(255,255,255,.45)";     // cabecera de días un poco más marcada
        const gridLine = "1px solid " + T.line;
        const cellBlur = { backdropFilter: "blur(2px)", WebkitBackdropFilter: "blur(2px)" };
        const chipBg = T.dark ? "rgba(12,16,24,.55)" : "rgba(255,255,255,.62)";       // chip de cita translúcido (deja pasar la foto)
        return (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0,1fr))", border: gridLine, borderRadius: 12, overflow: "hidden", ...cellBlur }}>
            {diasSemana.map((d, i) => <div key={d} style={{ background: veilHead, padding: "9px 6px", textAlign: "center", fontFamily: T.sans, fontSize: 10.5, fontWeight: 700, letterSpacing: ".1em", textTransform: "uppercase", color: (isCurMonth && i === todayCol) ? T.accent : T.textMute, borderRight: i < 6 ? gridLine : "none", borderBottom: gridLine, minWidth: 0 }}>{d}</div>)}
            {cells.map((d, i) => {
              const col = i % 7;
              const isLastRow = i >= cells.length - (cells.length % 7 === 0 ? 7 : cells.length % 7);
              const cellBorders = { borderRight: col < 6 ? gridLine : "none", borderBottom: isLastRow ? "none" : gridLine };
              if (!d) return <div key={i} style={{ background: veil, minHeight: 100, minWidth: 0, ...cellBorders }} />;
              const iso = toISO(d);
              const list = apptsByDay[iso] || [];
              const isToday = iso === toISO(today);
              const ordered = list.slice().sort((x, y) => (x.time || "").localeCompare(y.time || ""));
              return (
                <button key={i} onClick={() => onDay(offOf(d))} style={{ textAlign: "left", background: isToday ? T.accent + "1e" : veil, minHeight: 100, minWidth: 0, padding: "7px 7px", border: "none", ...cellBorders, cursor: "pointer", display: "flex", flexDirection: "column", gap: 3 }}>
                  <span style={{ fontFamily: T.sans, fontSize: 12, fontWeight: isToday ? 700 : 500, color: isToday ? T.accent : T.text, width: 22, height: 22, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: isToday ? T.accent + "33" : "transparent", flexShrink: 0 }}>{d.getDate()}</span>
                  {ordered.slice(0, 3).map((a, idx) => { const c = jcmApptState(a, T).color; return (
                    <span key={idx} title={(a.time ? a.time + " · " : "") + (a.name || "Cita") + (a.proc ? " · " + a.proc : "")} style={{ display: "flex", alignItems: "center", gap: 5, background: chipBg, ...cellBlur, borderRadius: 4, padding: "2px 6px", fontFamily: T.sans, fontSize: 9.5, fontWeight: 500, color: T.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", minWidth: 0 }}>
                      <span aria-hidden="true" style={{ width: 5, height: 5, borderRadius: "50%", background: c, flexShrink: 0 }} />
                      <span aria-hidden="true" style={{ width: 5, height: 5, borderRadius: "50%", background: jcmProcColor(a.proc).color, flexShrink: 0 }} />
                      {a.time ? a.time + " " : ""}{a.name || "Cita"}
                    </span>
                  ); })}
                  {ordered.length > 3 && <span style={{ fontFamily: T.sans, fontSize: 9, color: T.accent, paddingLeft: 3 }}>+{ordered.length - 3} más</span>}
                </button>
              );
            })}
          </div>
        );
      })()}
    </div>
  );
}
function SemanaGrid({ T, week, appts, onNew, onEdit, updateAppt, removeAppt, onDay, onVerFicha, viewToggle, nuevaBtn, icsBtn, apptHref }) {
  // Destino al abrir la cita en otra pestaña. Lo calcula Agenda (tiene la lista de pacientes);
  // aquí solo se usa. Si no llega, se cae a la propia cita para no dejar el enlace vacío.
  apptHref = apptHref || (a => jcmPanelHref("agenda", null, a.id));
  const D = window.JCDATA;
  const DS = window.JCDS, luxF = DS && (typeof jcdsLux === "function" ? jcdsLux() : false);
  const [wkOff, setWkOff] = useState(0);
  const [wkMiniMonth, setWkMiniMonth] = useState(() => new Date()); // mes visible del mini-calendario (sidebar)
  const [menu, setMenu] = useState(null); // appt id abierto
  const [menuPos, setMenuPos] = useState({ x: 0, y: 0 });
  const [menuDayOff, setMenuDayOff] = useState(null);
  const [hover, setHover] = useState(null); // { a, x, y } · vista previa momentánea al pasar el cursor
  const [editCom, setEditCom] = useState(null); // appt para popup de comentario rápido
  const [cancelArm, setCancelArm] = useState(null); // id de cita "armada": pide segundo click para cancelar
  const hideT = useRef(null); // retardo para poder mover el cursor de la cita al tooltip (acciones)
  const wkScrollRef = useRef(null); // auto-scroll a la primera cita de la semana (igual que la vista día)
  const showT = useRef(null); // retardo de 0,2s antes de mostrar el popover: al recorrer la agenda con
  // el cursor (sin intención de detenerse), antes se abría al instante en cada cita y molestaba.
  // ── Nueva agenda (estilo Medilink barra) — ACTIVA PARA TODAS LAS CLÍNICAS ──
  // Semana lun→dom, profesional desplegable, hora a ambos lados, cabecera en una línea,
  // tarjeta hover con acciones. La única diferencia por clínica es la granularidad de la
  // agenda (15 min en JC Medical / 30 min en clínicas cliente), que la maneja adminSlotMins().
  const v2 = true;
  // Sidebar de la semana (mini-calendario + Resumen del día): quitado a pedido explícito del
  // usuario (4-jul-2026) — la vista semanal deja solo el calendario a ancho completo.
  const wkSidebar = false;
  const activeAppt = menu ? appts.find(a => a.id === menu) : null;
  // Equipo de la clínica → desplegable de profesional (ver una agenda a la vez, sin "Todos").
  const team = (() => { try { var t = window.DB && DB.get("team"); if (Array.isArray(t) && t.length) return t; } catch (e) {} try { if (window.CADMIN && Array.isArray(CADMIN.team) && CADMIN.team.length) return CADMIN.team; } catch (e) {} return []; })();
  const multiProf = team.length >= 2; // solo se filtra cuando hay 2+ profesionales
  const firstProf = team[0] ? team[0].name : "";
  const [selProf, setSelProf] = useState(firstProf);
  const [profOpen, setProfOpen] = useState(false);
  // Una cita pertenece al profesional seleccionado por su nombre; las sin profesional asignado
  // se muestran bajo el primero (así no desaparece ninguna cita antigua o de reserva web).
  const profMatch = a => !multiProf || ((a.prof || "").trim() ? (a.prof || "").trim() === selProf : selProf === firstProf);
  const selProfColor = (() => { const m = team.find(x => x.name === selProf); return (m && m.color) || T.accent; })();
  const profIni = nm => (nm || "?").trim().split(/\s+/).map(w => w[0]).slice(0, 2).join("").toUpperCase();
  const DOWS = ["DOM", "LUN", "MAR", "MIÉ", "JUE", "VIE", "SÁB"];
  const DOWS_FULL = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  const MES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const start = new Date(today); start.setDate(today.getDate() - (v2 ? ((today.getDay() + 6) % 7) : today.getDay()) + wkOff * 7); // v2: lunes→domingo · clásico: domingo→sábado
  const days = []; for (let i = 0; i < 7; i++) { const dt = new Date(start); dt.setDate(start.getDate() + i); days.push({ date: dt, dd: dt.getDate(), dow: DOWS[dt.getDay()], off: Math.round((dt - today) / 86400000), isToday: dt.getTime() === today.getTime() }); }
  const last = days[6].date;
  const hours = []; for (let h = 8; h <= 20; h++) hours.push(h);
  const hourOf = t => parseInt((t || "0").split(":")[0], 10);
  const atCell = (off, h) => appts.filter(a => apptDayOff(a) === off && hourOf(a.time) === h);
  // Mismo "glass" translúcido que usan los controles de día/mes (antes esta vista usaba T.surface
  // opaco), para que Hoy/‹/›/profesional se vean idénticos en las tres vistas.
  const ctlGlass = luxF ? { background: T.dark ? "rgba(255,255,255,.05)" : "rgba(255,255,255,.5)" } : { background: T.surface };
  const navBtn = { width: 34, height: 34, borderRadius: 9, border: "1px solid " + T.line, color: T.textMute, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", ...ctlGlass };
  const WPX = 70, WK_OPEN = 8, WK_CLOSE = 20; // jornada 08:00–20:00; cada hora (incl. 20:00) es una casilla completa
  const wkGridH = (WK_CLOSE - WK_OPEN + 1) * WPX; // +1 hora para que las 20:00 tengan casilla completa (cierre 21:00 sin etiqueta)
  const slots = adminSlots(), slotPx = WPX * adminSlotMins() / 60; // 15 min (JC Medical) o 30 min (otras clínicas)
  const topW = t => (mins(t) - WK_OPEN * 60) * WPX / 60;
  // Cita más temprana de la semana visible (para ubicar el scroll inicial ahí, igual que la vista día).
  const wkFirstMin = (() => {
    const offs = days.map(d => d.off);
    const mn = appts.filter(a => a.status !== "anulada" && offs.indexOf(apptDayOff(a)) >= 0 && (!v2 || profMatch(a)))
      .reduce((min, a) => Math.min(min, mins(a.time)), Infinity);
    return isFinite(mn) ? mn : null;
  })();
  // Al entrar a la vista semanal (o cambiar de semana/profesional), ubicar el scroll en la primera
  // cita en vez de arrancar en 08:00 — evita el scroll manual cuando la semana parte más tarde.
  useEffect(() => {
    const el = wkScrollRef.current; if (!el) return;
    if (wkFirstMin == null) { el.scrollTop = 0; return; }
    el.scrollTop = Math.max(0, (wkFirstMin - WK_OPEN * 60) * WPX / 60 - 40); // deja algo de contexto arriba
  }, [wkOff, selProf, wkFirstMin]);

  // Apila citas solapadas verticalmente (ancho completo, empuja las siguientes hacia abajo)
  const stackAppts = list => {
    if (!list.length) return [];
    const sorted = [...list].sort((a, b) => mins(a.time) - mins(b.time));
    let cursor = -1;
    return sorted.map(a => {
      const dur = parseInt(a.dur) || 60;
      const fullH = Math.max(20, dur * WPX / 60);
      const natural = topW(a.time);
      const pushed = cursor >= 0 && natural < cursor;
      const top = pushed ? cursor + 2 : natural;
      // Antes: las citas "empujadas" (pegadas a la anterior) se truncaban a máx 26px
      // sin importar su duración → una de 60 min se veía como una de 15. Ahora todo
      // bloque mide proporcional a sus minutos reales (fullH); el apilado por `top`
      // ya evita el solape empujando la siguiente hacia abajo.
      const h = fullH;
      cursor = top + h;
      return { ...a, _top: top, _h: h };
    });
  };

  // Sidebar de la vista SEMANAL (mini-calendario + Resumen de HOY). Solo si wkSidebar; si no, null y
  // la grilla ocupa el 100% (idéntico a antes). Mismo criterio y estilo que el sidebar de la vista Día.
  const weekSidebarBlock = !wkSidebar ? null : (() => {
    const card = { ...((luxF && DS && DS._glass) ? DS._glass(T, 16) : { background: T.surface, border: "1px solid " + T.line, borderRadius: 16, boxShadow: T.shadow || "none" }), padding: 15 };
    const secT = { fontFamily: T.sans, fontSize: 10, letterSpacing: ".14em", textTransform: "uppercase", color: T.textMute, marginBottom: 11 };
    const navMini = { display: "flex", alignItems: "center", justifyContent: "center", width: 28, height: 28, borderRadius: 8, border: "1px solid " + T.line, background: "transparent", color: T.textMute, cursor: "pointer" };
    const infoRow = (l, v) => <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 0", fontFamily: T.sans, fontSize: 13 }}><span style={{ color: T.textMute }}>{l}</span><span style={{ color: T.text, fontWeight: 600 }}>{v}</span></div>;
    const fmtDur = m => { const h = Math.floor(m / 60), mm = m % 60; return (h ? h + "h" : "") + (h && mm ? " " : "") + (mm ? mm + "m" : (h ? "" : "0m")); };
    const y = wkMiniMonth.getFullYear(), mo = wkMiniMonth.getMonth();
    const firstDow = (new Date(y, mo, 1).getDay() + 6) % 7;
    const cells = []; for (let i = 0; i < 42; i++) { const cd = new Date(y, mo, 1 - firstDow + i); cells.push({ date: cd, inMonth: cd.getMonth() === mo }); }
    const keyOf = d => d.getFullYear() + "-" + d.getMonth() + "-" + d.getDate();
    const todayD = new Date(); todayD.setHours(0, 0, 0, 0);
    const todayKey = keyOf(todayD);
    const offsetOfDate = d => { const t = new Date(); t.setHours(0, 0, 0, 0); const dd = new Date(d); dd.setHours(0, 0, 0, 0); return Math.round((dd - t) / 86400000); };
    // Resumen de HOY (no de la semana en pantalla): mismo criterio que la vista Día.
    const todayList = appts.filter(a => apptDayOff(a) === 0 && a.status !== "anulada" && (!v2 || profMatch(a)));
    const todayTotalMin = todayList.reduce((s, a) => s + (parseInt(a.dur) || 60), 0);
    const todayWindowMin = (() => {
      try { const av = window.JCDATA && window.JCDATA.availForDate && window.JCDATA.availForDate(todayD); if (av && av.open && av.slots && av.slots.length) { const sm = av.slots.map(mins); return (Math.max.apply(null, sm) + 30) - Math.min.apply(null, sm); } } catch (e) {}
      return (WK_CLOSE - WK_OPEN) * 60;
    })();
    const todayFreeMin = Math.max(0, todayWindowMin - todayTotalMin);
    return (
      <div style={{ flex: "0 0 320px", maxWidth: "100%", display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={card}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <button onClick={() => setWkMiniMonth(new Date(y, mo - 1, 1))} style={navMini}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg></button>
            <span style={{ fontFamily: T.serif, fontSize: 14.5, color: T.text }}>{MES[mo].charAt(0).toUpperCase() + MES[mo].slice(1)} {y}</span>
            <button onClick={() => setWkMiniMonth(new Date(y, mo + 1, 1))} style={navMini}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6" /></svg></button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 2, marginBottom: 4 }}>
            {["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"].map(w => <div key={w} style={{ textAlign: "center", fontFamily: T.sans, fontSize: 9.5, color: T.textFaint, padding: "2px 0" }}>{w}</div>)}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 2 }}>
            {cells.map((c, i) => { const isTd = keyOf(c.date) === todayKey; return (
              <button key={i} onClick={() => onDay(offsetOfDate(c.date))} style={{ height: 30, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", border: "none", cursor: "pointer", background: isTd ? T.accent : "transparent", color: isTd ? (T.onAccent || "#fff") : (c.inMonth ? T.text : T.textFaint), fontFamily: T.sans, fontSize: 12, fontWeight: isTd ? 600 : 400 }}>{c.date.getDate()}</button>
            ); })}
          </div>
          <button onClick={() => onDay(0)} style={{ width: "100%", marginTop: 12, padding: "9px", borderRadius: 9, border: "1px solid " + T.line, background: "transparent", color: T.textMute, fontFamily: T.sans, fontSize: 12.5, cursor: "pointer" }}>Ir a hoy</button>
        </div>
        <div style={card}>
          <div style={secT}>Resumen del día</div>
          {infoRow("Citas", todayList.length)}
          {infoRow("Duración total", fmtDur(todayTotalMin))}
          {infoRow("Tiempo libre", fmtDur(todayFreeMin))}
        </div>
      </div>
    );
  })();

  return (
    <div>
      {/* Barra de navegación de la semana. En luxF (Los Medique) se agrupa en 2 clústeres (design audit):
          IZQUIERDA = contexto + navegación temporal (título, Hoy, ‹ ›, vista) · DERECHA = filtro + acciones
          (profesional como chip con avatar, Importar, + Nueva Cita). En el resto de clínicas queda la fila
          plana de siempre. */}
      {(() => {
        const hoyBtn = <button onClick={() => setWkOff(0)} style={{ fontFamily: T.sans, fontSize: 12.5, fontWeight: 500, color: wkOff === 0 ? T.textMute : T.text, border: "1px solid " + T.line, borderRadius: luxF ? DS.r.ctl : 9, height: 34, padding: "0 16px", cursor: "pointer", ...ctlGlass }}>Hoy</button>;
        const prevBtn = <button onClick={() => setWkOff(wkOff - 1)} title="Semana anterior" style={navBtn}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg></button>;
        const nextBtn = <button onClick={() => setWkOff(wkOff + 1)} title="Semana siguiente" style={navBtn}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6" /></svg></button>;
        const profNode = (v2 && team.length > 0) ? (
          <div style={{ position: "relative" }}>
            <button onClick={() => setProfOpen(o => !o)} title="Ver agenda de un profesional" style={{ display: "flex", alignItems: "center", gap: 8, height: 34, padding: luxF ? "0 12px 0 5px" : "0 13px", border: "1px solid " + T.line, borderRadius: luxF ? 9 : 9, color: T.text, fontFamily: T.sans, fontSize: 12.5, cursor: "pointer", maxWidth: 220, ...ctlGlass }}>
              {luxF
                ? <span style={{ width: 24, height: 24, borderRadius: "50%", background: selProfColor + "22", color: selProfColor, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: T.sans, fontSize: 10, fontWeight: 700, flexShrink: 0 }}>{profIni(selProf)}</span>
                : <span style={{ width: 9, height: 9, borderRadius: "50%", background: selProfColor, flexShrink: 0 }} />}
              <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{selProf || "Profesional"}</span>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={T.textFaint} strokeWidth="2" style={{ flexShrink: 0 }}><path d="M6 9l6 6 6-6" /></svg>
            </button>
            {profOpen && (
              <>
                <div onClick={() => setProfOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 60 }} />
                <div style={{ position: "absolute", right: 0, top: "calc(100% + 6px)", minWidth: 224, background: T.surface, border: "1px solid " + T.line, borderRadius: 10, boxShadow: T.shadow, overflow: "hidden", zIndex: 61 }}>
                  <div style={{ padding: "9px 14px 6px", fontFamily: T.sans, fontSize: 9.5, letterSpacing: ".14em", textTransform: "uppercase", color: T.textFaint }}>Agenda por profesional</div>
                  {team.map(m => {
                    const sucs = Array.isArray(m.sucursales) ? m.sucursales.filter(Boolean) : [];
                    const showSuc = sucs.length > 1;
                    return (
                    <button key={m.id || m.name} onClick={() => { setSelProf(m.name); setProfOpen(false); }} style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", textAlign: "left", padding: "10px 14px", background: m.name === selProf ? T.accent + "14" : "transparent", border: "none", cursor: "pointer", fontFamily: T.sans, fontSize: 12.5, color: m.name === selProf ? T.accent : T.textMute }}>
                      {luxF
                        ? <span style={{ width: 24, height: 24, borderRadius: "50%", background: (m.color || T.accent) + "22", color: m.color || T.accent, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: T.sans, fontSize: 9.5, fontWeight: 700, flexShrink: 0 }}>{profIni(m.name)}</span>
                        : <span style={{ width: 9, height: 9, borderRadius: "50%", background: m.color || T.accent, flexShrink: 0 }} />}
                      <span style={{ flex: 1, minWidth: 0 }}>
                        <span style={{ display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{m.name}</span>
                        {showSuc && <span style={{ display: "block", fontSize: 10, color: T.textFaint, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", marginTop: 1 }}>{sucs.join(" · ")}</span>}
                      </span>
                      {m.name === selProf && <span style={{ fontSize: 10 }}>✓</span>}
                    </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        ) : null;
        const iconNode = v2 ? (
          <div style={{ width: 34, height: 34, borderRadius: 9, background: T.accent + "18", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke={T.accent} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M3 9h18M8 2v4M16 2v4" /></svg>
          </div>
        ) : null;
        const titleNode = (
          <div style={{ ...(luxF ? { minWidth: 150 } : { flex: 1, minWidth: 160 }), fontFamily: T.serif, fontSize: v2 ? 18 : 21, color: T.text }}>
            {days[0].dd} de <span style={{ fontStyle: "italic", color: T.accent }}>{cap(MES[start.getMonth()])}</span> – {last.getDate()} de <span style={{ fontStyle: "italic", color: T.accent }}>{cap(MES[last.getMonth()])}</span>
          </div>
        );
        if (luxF) return (
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
            {/* Cluster izquierdo: contexto + navegación temporal */}
            {iconNode}
            {titleNode}
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>{hoyBtn}{prevBtn}{nextBtn}</div>
            {v2 && viewToggle}
            {/* Empuja las acciones al extremo derecho */}
            <div style={{ flex: 1, minWidth: 8 }} />
            {/* Cluster derecho: filtro + acciones */}
            {profNode}
            {v2 && icsBtn}
            {v2 && nuevaBtn}
          </div>
        );
        return (
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
            {iconNode}
            {titleNode}
            {v2 && viewToggle}
            {v2 && icsBtn}
            {v2 && nuevaBtn}
            {profNode}
            {hoyBtn}{prevBtn}{nextBtn}
          </div>
        );
      })()}

      <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
       <div style={{ flex: "1 1 0", minWidth: 0 }}>
      <div ref={wkScrollRef} className="jc-scroll" style={{ overflowX: "auto", overflowY: "auto", maxHeight: v2 ? "76vh" : "74vh", margin: (v2 && !luxF) ? "0 10px" : 0, border: "1px solid " + T.line, borderRadius: v2 ? 16 : 12, boxShadow: v2 ? T.shadow : "none" }}>
        <div style={{ minWidth: 900 }}>
          {/* Encabezado días (en v2: hora a ambos lados) */}
          <div style={{ display: "grid", gridTemplateColumns: v2 ? "52px repeat(7, minmax(112px,1fr)) 52px" : "52px repeat(7, minmax(112px,1fr))", position: "sticky", top: 0, zIndex: 3, background: T.navBg, backdropFilter: "blur(8px)" }}>
            <div style={{ borderBottom: "1px solid " + T.line }} />
            {days.map((d, i) => (
              v2 ? (
                /* Encabezado horizontal en una línea (ahorra espacio): "Lunes 22 jun" */
                <div key={i} style={{ padding: "11px 6px", textAlign: "center", borderBottom: "1px solid " + T.line, borderLeft: "1px solid " + T.lineSoft, background: d.isToday ? T.accent + "12" : "transparent", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  <span style={{ fontFamily: T.serif, fontSize: 15.5, color: d.isToday ? T.accent : T.text }}>{DOWS_FULL[d.date.getDay()]} {d.dd}</span>
                  <span style={{ fontFamily: T.sans, fontSize: 10, color: d.isToday ? T.accent : T.textMute, marginLeft: 5 }}>{MES[d.date.getMonth()].slice(0, 3)}</span>
                </div>
              ) : (
                <div key={i} style={{ padding: "12px 4px 10px", textAlign: "center", borderBottom: "1px solid " + T.line, borderLeft: "1px solid " + T.lineSoft }}>
                  <div style={{ fontFamily: T.sans, fontSize: 9.5, letterSpacing: ".1em", color: d.isToday ? T.accent : T.textMute }}>{d.dow}</div>
                  {d.isToday
                    ? <div style={{ margin: "3px auto 0", width: 30, height: 30, borderRadius: "50%", background: T.accent, color: T.onAccent || "#fff", fontFamily: T.serif, fontSize: 17, display: "flex", alignItems: "center", justifyContent: "center" }}>{d.dd}</div>
                    : <div style={{ fontFamily: T.serif, fontSize: 19, color: T.text, marginTop: 2 }}>{d.dd}</div>}
                </div>
              )
            ))}
            {v2 && <div style={{ borderBottom: "1px solid " + T.line, borderLeft: "1px solid " + T.lineSoft }} />}
          </div>
          {/* Timeline continuo por columna */}
          <div style={{ display: "flex", position: "relative" }}>
            {/* Etiquetas de hora (en punto y media hora) */}
            <div style={{ width: 52, flexShrink: 0, position: "relative", height: wkGridH, borderRight: "1px solid " + T.lineSoft, overflow: "hidden" }}>
              {ADMIN_HALF_HOURS.map((hhmm, i) => {
                const half = hhmm.endsWith(":30"); // las medias horas, más pequeñas y tenues
                return (
                  <div key={hhmm} style={{ position: "absolute", top: i * (WPX / 2) + 2, right: 6, fontFamily: T.sans, fontSize: half ? 9 : (v2 ? 10.5 : 10), fontWeight: (v2 && !half) ? 600 : 400, color: luxF ? (half ? T.textMute : T.text) : (v2 ? (half ? T.textFaint : T.textMute) : T.textFaint), opacity: half ? (v2 ? 0.8 : 0.5) : 1, pointerEvents: "none", userSelect: "none" }}>
                    {hhmm}
                  </div>
                );
              })}
            </div>
            {/* Columnas de días */}
            {days.map((d, ci) => {
              const da = appts.filter(a => apptDayOff(a) === d.off && a.status !== "anulada" && mins(a.time) >= WK_OPEN * 60 && mins(a.time) < (WK_CLOSE + 1) * 60 && (!v2 || profMatch(a)));
              return (
                <div key={ci} style={{ flex: "1 1 0", minWidth: 112, position: "relative", height: wkGridH, borderLeft: "1px solid " + T.lineSoft, background: d.isToday ? T.accent + "08" : "transparent" }}>
                  {/* Zonas clicables (15 o 30 min según la clínica); bloqueadas si hay una cita que cubre ese tramo */}
                  {slots.map((hhmm, i) => {
                    const isHourLine = hhmm.endsWith(":00"); // borde marcado en la hora en punto
                    const isHalfLine = hhmm.endsWith(":30"); // borde sutil en la media hora
                    // v2: el "+" no se dibuja donde hay una cita visible (sin ruido detrás de las citas).
                    const blocked = v2
                      ? da.some(a => { const as = mins(a.time), ad = parseInt(a.dur) || 60, ts = mins(hhmm); return ts >= as && ts < as + ad; })
                      : appts.some(a => { if (a.day !== d.off) return false; const as = mins(a.time), ad = parseInt(a.dur) || 60, ts = mins(hhmm); return ts >= as && ts < as + ad; });
                    return (
                      <div key={hhmm} style={{ position: "absolute", left: 0, right: 0, top: i * slotPx, height: slotPx, borderBottom: (isHourLine || isHalfLine) ? "1px solid " + T.lineSoft : "none" }}>
                        {!blocked && <button className="jc-cell" onClick={() => onNew(d.off, hhmm)} title={"Agendar " + hhmm}
                          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", background: "transparent", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", padding: 0 }}>
                          <span className="jc-cell-add" style={{ width: 15, height: 15, borderRadius: "50%", border: "1px solid " + T.line, color: T.accent, display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
                          </span>
                        </button>}
                      </div>
                    );
                  })}
                  {/* Bloques de citas apilados verticalmente */}
                  {stackAppts(da).map(a => {
                    const isPendPago = a.status === "pendiente_pago";
                    const accentColor = jcmApptState(a, T).color;
                    const procC = jcmProcColor(a.proc).color; // color por PROCEDIMIENTO (2º indicador)
                    // Hora de término = inicio + duración; se muestra siempre (sin hover) junto al servicio.
                    const _durMin = parseInt(a.dur) || 60;
                    const _endMin = mins(a.time) + _durMin;
                    const horaFin = String(Math.floor(_endMin / 60)).padStart(2, "0") + ":" + String(_endMin % 60).padStart(2, "0");
                    const tall = a._h >= 38; // hay altura para la 2ª línea (servicio + hora fin)
                    return (
                      <a key={a.id} className="jc-appt" href={apptHref(a)}
                        style={{ position: "absolute", left: 1, right: 1, top: a._top, height: a._h, zIndex: 2, textDecoration: "none", color: "inherit" }}
                        onMouseEnter={e => {
                          if (hideT.current) clearTimeout(hideT.current);
                          if (showT.current) clearTimeout(showT.current);
                          const mx = e.clientX, my = e.clientY;
                          showT.current = setTimeout(() => {
                            if (v2) { let x = mx + 16; if (x + 280 > window.innerWidth) x = mx - 296; setHover({ a, x: Math.max(8, x), y: Math.max(8, Math.min(my - 10, window.innerHeight - 360)) }); }
                            else { setHover({ a, x: Math.min(mx + 16, window.innerWidth - 250), y: Math.max(8, Math.min(my - 10, window.innerHeight - 180)) }); }
                          }, 200);
                        }}
                        onMouseLeave={() => { if (showT.current) { clearTimeout(showT.current); showT.current = null; } if (v2) { if (hideT.current) clearTimeout(hideT.current); hideT.current = setTimeout(() => setHover(null), 160); } else setHover(null); }}
                        onClick={e => { if (!jcmPlainClick(e)) return; e.preventDefault(); e.stopPropagation(); if (showT.current) { clearTimeout(showT.current); showT.current = null; } setHover(null); const r = e.currentTarget.getBoundingClientRect(); setMenuPos({ x: Math.min(r.left, window.innerWidth - 210), y: Math.min(r.bottom + 4, window.innerHeight - 290) }); setMenuDayOff(d.off); setMenu(menu === a.id ? null : a.id); }}>
                        {v2 ? (
                          /* Estilo "Medilink barra": tinte leve del color del estado (ya no barra lateral —
                             ban de impeccable, side-stripe border; el tinte + el badge de inicial ya bastan).
                             La tarjeta muestra SIEMPRE (sin hover) nombre + hora de inicio y, si hay altura,
                             servicio + hora de término — la info operativa que recepción necesita de un vistazo
                             (ref. del usuario). En Los Medique (luxF) el tinte es cristal esmerilado (backdrop-blur
                             Nivel 2) para que la montaña del fondo se transparente y la cita no sea un bloque
                             pastel opaco. */
                          <div style={{ height: "100%", cursor: "pointer", background: isPendPago ? "#B8860B" + (T.dark ? "22" : "16") : accentColor + (T.dark ? (luxF ? "1e" : "26") : (luxF ? "14" : "1c")), ...(luxF ? { backdropFilter: window.JCDS.glassBlur.small, WebkitBackdropFilter: window.JCDS.glassBlur.small } : {}), border: "1px solid " + accentColor + (luxF ? "2a" : "33"), borderRadius: luxF ? DS.r.ctl : 6, padding: tall ? "4px 6px 4px 8px" : "0 6px 0 8px", overflow: "hidden", display: "flex", alignItems: tall ? "stretch" : "center", gap: 6 }}>
                            <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 1 }}>
                              <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                                <span style={{ flex: 1, minWidth: 0, fontFamily: T.sans, fontSize: 11, fontWeight: 600, color: T.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.name}</span>
                                <span style={{ flexShrink: 0, fontFamily: T.sans, fontSize: 10, fontWeight: 600, color: T.text }}>{a.time}</span>
                              </div>
                              {tall && <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                                <span style={{ flex: 1, minWidth: 0, fontFamily: T.sans, fontSize: 9.5, color: T.textMute, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{isPendPago ? "⏳ Pago pendiente" : (a.proc || "Cita")}</span>
                                <span style={{ flexShrink: 0, fontFamily: T.sans, fontSize: 9.5, color: T.textFaint }}>– {horaFin}</span>
                              </div>}
                            </div>
                            {/* "bioestim" cubre citas antiguas guardadas antes de renombrar el catálogo a Sculptra —
                                mismo procedimiento, incluso si el texto guardado en esa cita sigue diciendo "Bioestimulación". */}
                            {a.proc && <span title={jcmProcColor(a.proc).label} style={{ flexShrink: 0, alignSelf: tall ? "flex-start" : "center", width: 15, height: 15, borderRadius: 3, background: procC + "33", color: procC, fontFamily: T.sans, fontSize: 8.5, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", letterSpacing: 0 }}>{/bioestim/i.test(a.proc) ? "S" : a.proc[0].toUpperCase()}</span>}
                          </div>
                        ) : (
                          <div style={{ height: "100%", cursor: "pointer", background: isPendPago ? "#FFF8E1" + "22" : T.surface, border: "1px solid " + (isPendPago ? "#B8860B44" : T.line), borderRadius: 6, padding: "4px 6px", overflow: "hidden", boxShadow: "0 2px 6px rgba(40,38,30,.08)" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                              <span style={{ width: 6, height: 6, borderRadius: "50%", background: accentColor, flexShrink: 0 }} />
                              {a.proc && <span aria-hidden="true" title={jcmProcColor(a.proc).label} style={{ width: 6, height: 6, borderRadius: "50%", background: procC, flexShrink: 0 }} />}
                              <span style={{ flex: 1, minWidth: 0, fontFamily: T.sans, fontSize: 11, fontWeight: 600, color: T.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.name}</span>
                            </div>
                            {a._h > 26 && <div style={{ fontFamily: T.sans, fontSize: 9.5, color: T.textMute, marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.time} · {(parseInt(a.dur) || 60)} min{a.proc ? " · " + (isPendPago ? "⏳ Pago pendiente" : a.proc) : ""}</div>}
                          </div>
                        )}
                      </a>
                    );
                  })}
                </div>
              );
            })}
            {/* Etiquetas de hora del lado derecho (solo v2: hora a ambos lados, estilo Medilink) */}
            {v2 && (
              <div style={{ width: 52, flexShrink: 0, position: "relative", height: wkGridH, borderLeft: "1px solid " + T.lineSoft, overflow: "hidden" }}>
                {ADMIN_HALF_HOURS.map((hhmm, i) => {
                  const half = hhmm.endsWith(":30");
                  return (
                    <div key={hhmm} style={{ position: "absolute", top: i * (WPX / 2) + 2, left: 6, fontFamily: T.sans, fontSize: half ? 9 : 10.5, fontWeight: half ? 400 : 600, color: luxF ? (half ? T.textMute : T.text) : (half ? T.textFaint : T.textMute), opacity: half ? 0.8 : 1, pointerEvents: "none", userSelect: "none" }}>
                      {hhmm}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
      <p style={{ fontFamily: T.sans, fontSize: 10.5, color: T.textFaint, marginTop: 12 }}>Pasa el mouse por un horario libre y toca el <b style={{ color: T.accent }}>+</b> para agendar · pasa el cursor por una cita para ver el detalle y acciones.</p>
       </div>
       {weekSidebarBlock}
      </div>
      {/* Tarjeta al pasar el cursor: avatar + estado + tabla (Hora/Duración/Procedimiento/Estado/Profesional) + acciones rápidas.
          Interactiva: el retardo de cierre permite mover el cursor de la cita a la tarjeta para tocar un botón. */}
      {hover && hover.a && !menu && (() => {
        const a = hover.a, isPP = a.status === "pendiente_pago";
        const _hs = jcmApptState(a, T); const ac = _hs.color, estado = _hs.label;
        const ini = (a.name || "").split(" ").slice(0, 2).map(w => (w[0] || "")).join("").toUpperCase();
        const rows = [["Hora", a.time], ["Duración", (parseInt(a.dur) || 60) + " min"], ["Procedimiento", a.proc || "—"], ["Estado", estado, ac]];
        if ((a.prof || "").trim()) rows.push(["Profesional", a.prof, (team.find(x => x.name === a.prof) || {}).color || T.accent]);
        return v2 ? (
          <div onMouseEnter={() => { if (hideT.current) clearTimeout(hideT.current); }} onMouseLeave={() => setHover(null)}
            style={{ position: "fixed", left: hover.x, top: hover.y, zIndex: 90, width: 280, background: T.bg, border: "1px solid " + T.line, borderRadius: luxF ? DS.r.panel : 12, boxShadow: "0 20px 50px -16px rgba(0,0,0,.55)", overflow: "hidden", animation: "jcFade .14s ease" }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "13px 15px 11px", borderBottom: "1px solid " + T.lineSoft }}>
              <div style={{ width: 36, height: 36, borderRadius: 9, background: ac, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: T.sans, fontSize: 12.5, fontWeight: 600, flexShrink: 0 }}>{ini}</div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontFamily: T.serif, fontSize: 16, color: T.text, lineHeight: 1.15 }}>{a.name}</div>
                <div style={{ fontFamily: T.sans, fontSize: 10, fontWeight: 600, letterSpacing: ".08em", textTransform: "uppercase", color: ac, marginTop: 3 }}>{estado}</div>
              </div>
            </div>
            <div style={{ padding: "6px 15px 11px" }}>
              {rows.map(([k, v, c], i) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 14, padding: "7px 0", borderBottom: i < rows.length - 1 ? "1px solid " + T.lineSoft : "none" }}>
                  <span style={{ fontFamily: T.sans, fontSize: 11.5, color: T.textMute, flexShrink: 0 }}>{k}</span>
                  <span style={{ fontFamily: T.sans, fontSize: 12.5, fontWeight: 600, color: c || T.text, textAlign: "right", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{v}</span>
                </div>
              ))}
            </div>
            {a.comentario && <div style={{ padding: "0 15px 11px" }}><div style={{ padding: "9px 11px", background: T.surface, borderRadius: 8, fontFamily: T.sans, fontSize: 11.5, color: T.text, lineHeight: 1.5, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{a.comentario}</div></div>}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6, padding: "0 15px 13px" }}>
              {(() => {
                const isConf = a.status === "confirmada";
                // Manual, ~1 día antes: pide al paciente confirmar su asistencia por WhatsApp (para
                // quienes no tienen correo). Abre WhatsApp con el mensaje jcmConfirmAsistMsg. (P4)
                const confirmarAsist = () => { const ph = (a.phone || "").replace(/\D/g, ""); if (ph.length >= 8) window.open("https://wa.me/" + ph + "?text=" + encodeURIComponent(jcmConfirmAsistMsg(a)), "_blank", "noopener"); else window.jcmToast && window.jcmToast("Este paciente no tiene teléfono registrado.", "info"); };
                // [label, fn, color, style]  style: "" normal · "red" cancelar · "green" confirmado activo
                return [
                  ["Ficha",      () => { if (onVerFicha) onVerFicha(a); },                                                T.textMute, ""],
                  // Confirmar es un TOGGLE: si ya está confirmada, vuelve a "agendado" (pendiente). (P1)
                  [isConf ? "Confirmada ✓" : "Confirmar", () => updateAppt(a.id, { status: isConf ? "pendiente" : "confirmada", attended: false }), "#16A34A", isConf ? "green" : ""],
                  ["Confirmar asist.", confirmarAsist,                                                                     "#1F8A5B",  ""],
                  ["Atendido",   () => updateAppt(a.id, { status: "atendida",   attended: true }),                        "#C9A227",  ""],
                  ["No asistió", () => updateAppt(a.id, { status: "no_asistio", attended: false }),                       "#C0285A",  ""],
                  ["Cancelar",   () => { updateAppt(a.id, { status: "anulada", attended: false, anuladaAt: Date.now() }); jcmCancelNotice(a); }, "#C0285A",  "red"],
                  ["Comentario", () => { setEditCom(a); },                                                                T.textMute, ""]
                ].map(([lbl, fn, col, st]) => {
                  // Cancelar pide confirmación con un segundo click (evita anular una cita por error).
                  const isCancel = lbl === "Cancelar";
                  const armed = isCancel && cancelArm === a.id;
                  const filledRed = st === "red" || armed, filledGreen = st === "green";
                  const bg = filledRed ? "#C0285A" : filledGreen ? "#16A34A" : T.surface;
                  const brd = filledRed ? "#C0285A" : filledGreen ? "#16A34A" : T.line;
                  const fg = (filledRed || filledGreen) ? "#fff" : col;
                  const onClk = () => {
                    if (isCancel && !armed) { setCancelArm(a.id); setTimeout(() => setCancelArm(c => c === a.id ? null : c), 3500); return; } // 1º click: armar
                    if (isCancel) setCancelArm(null);
                    fn(); if (lbl !== "Confirmar asist.") setHover(null);
                  };
                  return <button key={lbl} onClick={onClk} title={armed ? "Toca de nuevo para cancelar la cita" : ""} style={{ height: 30, borderRadius: 7, border: "1px solid " + brd, background: bg, color: fg, fontFamily: T.sans, fontSize: 10.5, fontWeight: (filledRed || filledGreen) ? 600 : 500, cursor: "pointer", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", padding: "0 4px" }}>{armed ? "¿Seguro? Sí" : lbl}</button>;
                });
              })()}
            </div>
          </div>
        ) : (
          /* Vista clásica (otras clínicas): tabla simple, sin acciones */
          <div style={{ position: "fixed", left: hover.x, top: hover.y, zIndex: 90, width: 232, background: T.bg, border: "1px solid " + T.line, borderRadius: 10, boxShadow: "0 18px 44px -14px rgba(0,0,0,.5)", padding: "12px 14px", pointerEvents: "none", animation: "jcFade .14s ease" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 8 }}>
              <span aria-hidden="true" style={{ width: 7, height: 7, borderRadius: "50%", background: ac, flexShrink: 0 }} />
              <div style={{ fontFamily: T.serif, fontSize: 15, color: T.text }}>{a.name}</div>
            </div>
            {[["Hora", a.time], ["Duración", (parseInt(a.dur) || 60) + " min"], ["Procedimiento", a.proc || "—"], ["Estado", estado]].map(([k, v]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", gap: 10, padding: "3px 0", fontFamily: T.sans, fontSize: 11.5 }}>
                <span style={{ color: T.textMute }}>{k}</span>
                <span style={{ color: T.text, fontWeight: 500, textAlign: "right" }}>{v}</span>
              </div>
            ))}
            {a.comentario && (
              <div style={{ marginTop: 8, paddingTop: 8, borderTop: "1px solid " + T.lineSoft }}>
                <div style={{ fontFamily: T.sans, fontSize: 10, letterSpacing: ".1em", textTransform: "uppercase", color: T.textMute, marginBottom: 3 }}>Comentario</div>
                <div style={{ fontFamily: T.sans, fontSize: 11.5, color: T.text, lineHeight: 1.5, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{a.comentario}</div>
              </div>
            )}
          </div>
        );
      })()}
      {menu && activeAppt && (
        <>
          <div onClick={() => setMenu(null)} style={{ position: "fixed", inset: 0, zIndex: 79 }} />
          <div onClick={e => e.stopPropagation()} style={{ position: "fixed", left: menuPos.x, top: menuPos.y, zIndex: 80, minWidth: 210, background: T.bg, border: "1px solid " + T.line, borderRadius: 8, boxShadow: "0 16px 40px -12px rgba(0,0,0,.5)", overflow: "hidden", padding: "4px 0", animation: "jcSlideUp .2s ease" }}>
            {[
              ["Ver ficha del paciente", () => { if (onVerFicha) onVerFicha(activeAppt); setMenu(null); }],
              ["✎ Editar duración", () => { onEdit(activeAppt, "duracion"); setMenu(null); }, T.accent],
              ["📅 Cambiar fecha", () => { onEdit(activeAppt, "fecha"); setMenu(null); }, T.accent],
              ["__sep", null],
              ["Agregar comentario", () => { setEditCom(activeAppt); setMenu(null); }],
              ["__sep", null],
              ...(activeAppt.status === "pendiente_pago" ? [["✓ Confirmar transferencia", () => { updateAppt(activeAppt.id, { status: "confirmada" }); setMenu(null); }, "#1F8A5B"]] : []),
              ["Confirmar cita", () => { updateAppt(activeAppt.id, { status: "confirmada", attended: false }); setMenu(null); }, "#16A34A"],
              ["Confirmar asistencia (WhatsApp)", () => {
                const ph = (activeAppt.phone || "").replace(/\D/g, "");
                if (ph.length >= 8) window.open("https://wa.me/" + ph + "?text=" + encodeURIComponent(jcmConfirmAsistMsg(activeAppt)), "_blank", "noopener");
                else window.jcmToast && window.jcmToast("Este paciente no tiene teléfono registrado.", "info");
                setMenu(null);
              }, "#1F8A5B"],
              ["Marcar como atendido", () => { updateAppt(activeAppt.id, { status: "atendida", attended: true }); setMenu(null); }],
              ["No asistió", () => { updateAppt(activeAppt.id, { status: "no_asistio", attended: false }); setMenu(null); }, "#C0285A"],
              ["__sep", null],
              ["Anular cita", () => { updateAppt(activeAppt.id, { status: "anulada", attended: false, anuladaAt: Date.now() }); jcmCancelNotice(activeAppt); setMenu(null); }, "#C0285A"]
            ].map((it, i) => it[0] === "__sep"
              ? <div key={i} style={{ height: 1, background: T.lineSoft, margin: "4px 0" }} />
              : <button key={i} onClick={it[1]} style={{ display: "block", width: "100%", textAlign: "left", padding: "10px 14px", background: "none", border: "none", cursor: "pointer", fontFamily: T.sans, fontSize: 12.5, color: it[2] || T.text }}>{it[0]}</button>)}
          </div>
        </>
      )}
      {editCom && <ComentarioPopup T={T} appt={editCom} updateAppt={updateAppt} onClose={() => setEditCom(null)} />}
    </div>
  );
}

function Summ({ T, k, v }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "7px 0", borderBottom: "1px solid " + T.lineSoft }}>
      <span style={{ fontFamily: T.sans, fontSize: 10.5, letterSpacing: ".1em", textTransform: "uppercase", color: T.textMute }}>{k}</span>
      <span style={{ fontFamily: T.sans, fontSize: 13, fontWeight: 500, color: T.text, textAlign: "right" }}>{v}</span>
    </div>
  );
}

function NewCitaModal({ T, patients, addPatient, time, day, onClose, onSave, prefill, appts, onOpenPatient, addAppt }) {
  const D = window.JCDATA;
  const A = window.JCADMIN;
  const [savedPatId, setSavedPatId] = useState(""); // ficha del paciente recién agendado (para "Ir a la ficha")
  const team = (window.CADMIN || { team: [] }).team;
  const especialidades = D.catalog.map(s => s.sec);
  // Prellenado por el copiloto (voz/texto): salta al paso 2 con la hora ya elegida.
  const pf = prefill || {};
  // Semana visible = hoy + 6 días (nunca días pasados). Se calcula ANTES de los estados
  // para poder preseleccionar el próximo hueco disponible.
  const wdN = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
  const b0 = new Date();
  const _MESES3 = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
  const week = []; for (let off = 0; off < 7; off++) { const dt = new Date(b0); dt.setDate(b0.getDate() + off); week.push({ off, dd: dt.getDate(), mm: _MESES3[dt.getMonth()], wd: wdN[dt.getDay()], wday: dt.getDay() }); }
  const dayInfo = off => { const dt = new Date(b0); dt.setDate(b0.getDate() + off); return { wd: wdN[dt.getDay()], dd: dt.getDate(), mm: _MESES3[dt.getMonth()] }; };
  // Un slot de HOY que ya pasó no debe poder verse ni agendarse (ilógico). nowMin = minutos del día actual.
  const nowMin = b0.getHours() * 60 + b0.getMinutes();
  const slotPast = (off, h) => off === 0 && mins(h) < nowMin;
  // Si el prellenado apunta a una hora ya pasada, se descarta y se usa el próximo hueco real.
  const pfValid = pf.time && !slotPast(pf.day || 0, pf.time);
  const [step, setStep] = useState(pfValid ? 2 : 1);
  // parámetros
  const [esp, setEsp] = useState("Todas");
  const [proc, setProc] = useState(pf.proc || "Evaluación general");
  const [prof, setProf] = useState(team[0] ? team[0].name : clinicDisplayName());
  const [recurso, setRecurso] = useState("No especificado");
  // FASE C · vertical dental. Se resuelve una sola vez por montaje: la vertical no cambia en caliente.
  const dentalOn = jcmDentalOn();
  const sillonOpts = dentalOn ? jcmSillonList(jcmCfgSillones()) : null;
  // `camilla` es el MISMO campo de siempre (en dental se rotula "Sillón"); no se inventa uno nuevo.
  const [camilla, setCamilla] = useState(() => dentalOn ? (sillonOpts[0] || "Box 1") : "Box 1");
  const [tipoDental, setTipoDental] = useState(dentalOn ? JCM_TIPOS_DENTAL[0] : "");
  const [dur, setDur] = useState("30 minutos");
  // slotBlk y nextFree van DESPUÉS de `dur` y `prof` porque ahora dependen de ellos.
  // Un slot está bloqueado si el tramo de la cita QUE SE VA A CREAR se cruza con una existente del
  // MISMO profesional. Antes solo se miraba si la hora de inicio caía dentro de otra cita: con una
  // cita de 30 min a las 10:30, elegir 60 min a las 10:00 no se marcaba y se agendaban dos
  // pacientes encima. Y como no se filtraba por profesional, la cita de uno tapaba la hora del otro.
  const slotBlk = (off, h) => {
    const ts = mins(h), te = ts + (parseInt(dur) || 30);
    return (appts || []).some(a => {
      if (a.status === "anulada" || a.status === "cancelada") return false;
      if (apptDayOff(a) !== off) return false;
      if (team.length >= 2) {
        const duenio = ((a.prof || "").trim()) || (team[0] && team[0].name) || "";
        if (duenio !== prof) return false; // otro profesional: no bloquea esta agenda
      }
      const as = mins(a.time), ae = as + (parseInt(a.dur) || 60);
      return ts < ae && as < te; // solapamiento real de tramos
    });
  };
  // Próximo hueco disponible (primer slot futuro y libre, recorriendo día a día). Base de la recomendación
  // y del fallback cuando se abre desde un día cuyos horarios ya vencieron (muestra el día siguiente).
  const nextFree = (() => { for (const w of week) { for (const h of adminSlots()) { if (!slotPast(w.off, h) && !slotBlk(w.off, h)) return { dayOff: w.off, time: h }; } } return null; })();
  // Si el usuario tocó la duración a mano, el tipo de atención ya NO la pisa.
  const durTouched = useRef(false);
  function pickTipoDental(v) {
    setTipoDental(v);
    if (durTouched.current) return;
    const d = jcmTipoDentalDur(v);
    if (d) setDur(d);
  }
  // Opciones de duración: en estética son EXACTAMENTE las históricas (15/30/45/60); en dental se
  // suman 20 y 90 porque son las duraciones por defecto de Urgencia y Cirugía.
  const DUR_OPTS = dentalOn
    ? ["15 minutos", "20 minutos", "30 minutos", "45 minutos", "60 minutos", "90 minutos"]
    : ["15 minutos", "30 minutos", "45 minutos", "60 minutos"];
  // Sucursal (Área 2) y notas de la cita (Área 9).
  let sucursalesList = []; try { sucursalesList = ((window.DB && window.DB.get("sucursales")) || []).map(s => s.name).filter(Boolean); } catch (e) {}
  const [sucursal, setSucursal] = useState(pf.sucursal || (sucursalesList[0] || ""));
  const [notas, setNotas] = useState(pf.notas || "");
  const [repetir, setRepetir] = useState(0); // repeticiones semanales adicionales
  // selección
  const [pick, setPick] = useState(pfValid ? { dayOff: pf.day || 0, time: pf.time } : (pf.time ? nextFree : null)); // {dayOff, time}. Si el prellenado ya pasó, cae al próximo hueco (puede ser el día siguiente).
  // paciente
  const [tipo, setTipo] = useState(pf.patName && !pf.patId ? "nuevo" : "existente");
  const [pid, setPid] = useState(pf.patId || "");
  const [patQ, setPatQ] = useState("");
  const [showAllPat, setShowAllPat] = useState(false); // P9: por defecto solo 2 pacientes recientes
  const [nombre, setNombre] = useState(pf.patName && !pf.patId ? pf.patName : "");
  const [rut, setRut] = useState("");
  const [phone, setPhone] = useState("+56 9 ");
  const [email, setEmail] = useState("");
  const [sendMail, setSendMail] = useState(true);
  // origen / campaña — para estadística y conexión con Meta Ads
  const ORIGEN_ORG = ["Paciente antiguo / fidelizado", "Orgánico · Instagram", "Orgánico · Facebook", "Orgánico · TikTok", "Referido de paciente", "Pasó por la clínica (walk-in)", "Búsqueda en Google"];
  const metaCamps = ((window.CADMIN || { campaigns: [] }).campaigns || []).filter(c => c.active);
  const metaConn = (((window.CADMIN || { integrations: [] }).integrations || []).find(i => /meta/i.test(i.name)) || {}).connected;
  const [origen, setOrigen] = useState("");

  // "Todas" usa la lista completa de servicios de la clínica (catálogo base + servicios propios creados en Servicios).
  const allClinicProcs = (window.clinicServiceList ? Array.from(new Set(window.clinicServiceList().map(s => s.name))) : PROC_LIST());
  const procsByEsp = esp === "Todas" ? allClinicProcs : (D.catalog.find(s => s.sec === esp) || { groups: [] }).groups.reduce((a, g) => a.concat(g.items.map(i => i.n)), []);
  const pat = patients.find(p => p.id === pid);
  const finalName = tipo === "existente" ? (pat ? pat.name : "") : nombre;
  const finalPhone = pat ? pat.phone : phone;
  const finalEmail = pat ? pat.email : email;
  const selStyle = selS(T), lbl = lblS(T);

  // En estética esto es `{}` y el objeto de la cita queda idéntico al histórico, campo por campo.
  const dentalFields = dentalOn ? { tipoDental } : {};

  function confirm() {
    try {
      const apptFecha = new Date(b0.getFullYear(), b0.getMonth(), b0.getDate() + pick.dayOff).toISOString().slice(0, 10);
      // Para paciente nuevo: guardarlo en la lista de pacientes si addPatient está disponible
      let resolvedPatId = pat ? pat.id : "";
      if (tipo === "nuevo" && typeof addPatient === "function") {
        try {
          // La fecha del paciente nuevo = la fecha de la cita que se está agendando (no la de hoy).
          const np = addPatient({ name: nombre.trim(), rut: rut.trim(), phone: phone.trim(), email: email.trim(), age: 0, fechaTs: new Date(apptFecha + "T00:00:00").getTime() });
          if (np && np.id) resolvedPatId = np.id;
        } catch (e) {}
      }
      setSavedPatId(resolvedPatId || "");
      // Repetir cita: copias semanales adicionales a la misma hora (solo si hay addAppt).
      if (repetir > 0 && typeof addAppt === "function") {
        for (var _i = 1; _i <= repetir; _i++) {
          var _rf = new Date(b0.getFullYear(), b0.getMonth(), b0.getDate() + pick.dayOff + 7 * _i).toISOString().slice(0, 10);
          addAppt({ name: finalName, patId: resolvedPatId, rut: pat ? pat.rut : rut, phone: finalPhone, email: finalEmail, proc, prof, sucursal, recurso, camilla, ...dentalFields, dur, origen, comentario: notas, time: pick.time, day: pick.dayOff + 7 * _i, fecha: _rf, status: "pendiente", paid: false });
        }
      }
      onSave({ name: finalName, patId: resolvedPatId, rut: pat ? pat.rut : rut, phone: finalPhone, email: finalEmail, proc, prof, sucursal, recurso, camilla, ...dentalFields, dur, origen, comentario: notas, time: pick.time, day: pick.dayOff, fecha: apptFecha, status: "pendiente", paid: false });
      // Bloquear el slot en jcm_horarios_dates para que no aparezca disponible en la app del paciente.
      // Se hace para la cita Y para cada repetición semanal: antes solo se bloqueaba la primera
      // fecha, así que el link público seguía ofreciendo esa hora las semanas siguientes y un
      // paciente podía reservar encima. Se parte de la excepción del día si existe, y si no del
      // horario semanal (partir de [] dejaba el día con una sola hora disponible).
      try {
        const fechas = [apptFecha];
        for (var _b = 1; _b <= (repetir || 0); _b++) {
          fechas.push(new Date(b0.getFullYear(), b0.getMonth(), b0.getDate() + pick.dayOff + 7 * _b).toISOString().slice(0, 10));
        }
        const mapa = (window.DB && window.DB.get("horarios_dates")) || {};
        fechas.forEach(function (f) {
          let base = Array.isArray(mapa[f]) ? mapa[f] : null;
          if (!base) { try { base = ((D.availability(new Date(f + "T00:00:00").getDay()) || {}).slots || []); } catch (e2) { base = []; } }
          D.saveDateSlots(f, base.filter(s => s !== pick.time));
        });
      } catch (e) {}
      // Auto-abrir WhatsApp si el checkbox estaba marcado y hay teléfono
      if (sendMail) {
        const waP = (finalPhone || "").replace(/[^0-9]/g, "");
        if (waP.length >= 8) {
          const wk2 = dayInfo(pick.dayOff);
          const msg2 = encodeURIComponent(jcmCitaConfirmMsg(finalName, wk2, pick.time, proc, prof, esControlPostProc(proc, pat)));
          setTimeout(() => window.open("https://api.whatsapp.com/send?phone=" + waP + "&text=" + msg2, "_blank", "noopener"), 400);
        }
      }
      setStep(3);
    } catch (e) {
      console.error("Error al confirmar cita:", e);
    }
  }

  // STEP 3 — éxito
  if (step === 3) {
    const wk = dayInfo(pick.dayOff);
    const apptFecha = new Date(b0.getFullYear(), b0.getMonth(), b0.getDate() + pick.dayOff).toISOString().slice(0, 10);
    const waPhone = (finalPhone || "").replace(/[^0-9]/g, "");
    const waMsg = encodeURIComponent(jcmCitaConfirmMsg(finalName, wk, pick.time, proc, prof, esControlPostProc(proc, pat)));
    const waUrl = "https://api.whatsapp.com/send?phone=" + waPhone + "&text=" + waMsg;
    const daySlots = D ? (D.availability(new Date(apptFecha + "T00:00:00").getDay()).slots || []) : [];
    // Generar y descargar un evento .ics para el calendario nativo, con recordatorio 24 h antes
    function addToCalendar() {
      try {
        const pad = n => String(n).padStart(2, "0");
        const durMin = parseInt(dur, 10) || 60;
        const start = new Date(apptFecha + "T" + pick.time + ":00");
        const end = new Date(start.getTime() + durMin * 60000);
        const fmt = d => d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + "T" + pad(d.getHours()) + pad(d.getMinutes()) + "00";
        const now = new Date();
        const stamp = now.getUTCFullYear() + pad(now.getUTCMonth() + 1) + pad(now.getUTCDate()) + "T" + pad(now.getUTCHours()) + pad(now.getUTCMinutes()) + pad(now.getUTCSeconds()) + "Z";
        const esc = s => String(s || "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
        const ics = [
          "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Medique//Agenda//ES", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
          "BEGIN:VEVENT",
          "UID:cita-" + Date.now() + "@medique",
          "DTSTAMP:" + stamp,
          "DTSTART:" + fmt(start),
          "DTEND:" + fmt(end),
          "SUMMARY:" + esc("Cita " + clinicDisplayName() + " · " + proc),
          "DESCRIPTION:" + esc("Paciente: " + (finalName || "—") + "\nProfesional: " + prof + "\nProcedimiento: " + proc),
          "LOCATION:" + esc(clinicDisplayName()),
          "BEGIN:VALARM", "TRIGGER:-PT24H", "ACTION:DISPLAY", "DESCRIPTION:" + esc("Recordatorio: cita en " + clinicDisplayName() + " mañana"), "END:VALARM",
          "END:VEVENT", "END:VCALENDAR"
        ].join("\r\n");
        // Calendario NATIVO del dispositivo (Apple Calendar en Mac/iPhone/iPad, o el
        // calendario por defecto en otros equipos) mediante un archivo .ics estándar.
        const ua = navigator.userAgent || "";
        const isMobile = /iPhone|iPad|iPod|Android/i.test(ua);
        if (isMobile) {
          // Móvil: abrir el .ics directamente → iOS/Android muestran la hoja "Agregar evento".
          window.location.href = "data:text/calendar;charset=utf-8," + encodeURIComponent(ics);
          return;
        }
        // Escritorio (Mac, etc.): descargar el .ics → se abre en el calendario nativo (Apple Calendar).
        const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url; a.download = "cita-" + apptFecha + ".ics";
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 4000);
      } catch (e) { console.error("Error al crear evento de calendario:", e); }
    }
    return (
      <AdModal T={T} title="Cita agendada" onClose={onClose} wide footer={<div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <AdBtn T={T} onClick={onClose}>Cerrar</AdBtn>
        {savedPatId && onOpenPatient && <AdBtn T={T} onClick={() => { onOpenPatient(savedPatId); onClose(); }}>👤 Ir a la ficha</AdBtn>}
        <AdBtn T={T} onClick={addToCalendar}>📅 Agregar al calendario</AdBtn>
        {waPhone && <AdBtn T={T} primary onClick={() => window.open(waUrl, "_blank")}>📱 Notificar por WhatsApp</AdBtn>}
      </div>}>
        <div style={{ textAlign: "center", padding: "10px 0 4px" }}>
          <div style={{ width: 60, height: 60, borderRadius: "50%", background: "rgba(31,138,91,.15)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#1F8A5B" strokeWidth="2.2"><path d="M20 6 9 17l-5-5" /></svg>
          </div>
          <h2 style={{ fontFamily: T.serif, fontWeight: 300, fontSize: 26, color: T.text }}>¡Cita agendada con éxito!</h2>
          <p style={{ fontFamily: T.sans, fontSize: 12, color: T.textMute, marginTop: 6 }}>El horario fue bloqueado en el sistema</p>
        </div>
        <div style={{ background: "rgba(31,138,91,.07)", border: "1px solid rgba(31,138,91,.28)", borderRadius: 10, padding: "14px 16px", marginTop: 14 }}>
          <Summ T={T} k="Paciente" v={finalName || "—"} />
          <Summ T={T} k="Procedimiento" v={proc} />
          <Summ T={T} k="Profesional" v={prof} />
          {sucursal && <Summ T={T} k="Sucursal" v={sucursal} />}
          <Summ T={T} k="Fecha" v={wk.wd + " " + wk.dd + " " + wk.mm} />
          <Summ T={T} k="Hora" v={pick.time} />
        </div>
        {daySlots.length > 0 && (() => {
          // Horarios ocupados por OTRAS citas del mismo día (no el recién agendado).
          const takenByOthers = new Set(
            (appts || [])
              .filter(a => (a.fecha === apptFecha || a.day === pick.dayOff) && a.time && a.time !== pick.time)
              .map(a => a.time)
          );
          return (
          <div style={{ marginTop: 14 }}>
            <div style={{ fontFamily: T.sans, fontSize: 9.5, letterSpacing: ".14em", textTransform: "uppercase", color: T.textMute, marginBottom: 8 }}>Horarios del día</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
              {daySlots.map(s => {
                const sel = s === pick.time;          // recién agendado → bloqueado
                const taken = takenByOthers.has(s);   // ocupado por otra cita
                return <span key={s} style={{
                  fontFamily: T.sans, fontSize: 11, padding: "5px 9px", borderRadius: 6,
                  background: sel ? T.accent : (taken ? T.surface : T.chipBg),
                  color: sel ? (T.onAccent || "#fff") : (taken ? T.textFaint : T.text),
                  border: "1px solid " + (sel ? T.accent : (taken ? T.lineSoft : T.chipBorder)),
                  fontWeight: sel ? 600 : 400,
                  textDecoration: taken ? "line-through" : "none"
                }}>{s}</span>;
              })}
            </div>
            <p style={{ fontFamily: T.sans, fontSize: 10.5, color: T.textFaint, marginTop: 6 }}>Solo el horario agendado quedó bloqueado · los demás siguen disponibles</p>
          </div>
          );
        })()}
      </AdModal>
    );
  }

  // STEP 2 — paciente
  if (step === 2) {
    const wk = dayInfo(pick.dayOff);
    const ok = (finalName || "").trim();
    return (
      <AdModal T={T} title="Dar cita · datos del paciente" onClose={onClose} wide
        footer={<div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", flex: 1 }}>
            <input type="checkbox" checked={sendMail} onChange={e => setSendMail(e.target.checked)} />
            <span style={{ fontFamily: T.sans, fontSize: 11.5, color: T.textMute }}>Notificar por WhatsApp</span>
          </label>
          <AdBtn T={T} onClick={() => setStep(1)}>Atrás</AdBtn>
          <AdBtn T={T} primary onClick={() => ok && confirm()}>Continuar</AdBtn>
        </div>}>
        <div style={{ background: "rgba(31,138,91,.08)", border: "1px solid rgba(31,138,91,.3)", borderRadius: 8, padding: "12px 14px", marginBottom: 12, fontFamily: T.sans, fontSize: 12.5, color: T.text }}>
          Cita seleccionada · <b>{wk.wd} {wk.dd} {wk.mm}</b> a las <b>{pick.time}</b> · {prof}{sucursalesList.length > 0 && sucursal ? " · " + sucursal : ""}
        </div>
        {(() => {
          const _sv = (window.clinicServiceList ? (window.clinicServiceList().find(s => s.name === proc) || {}) : {});
          const _price = _sv.price || 0;
          if (!_price) return null;
          return (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, background: T.surface, border: "1px solid " + T.line, borderRadius: 8, padding: "11px 14px", marginBottom: 16 }}>
              <span style={{ fontFamily: T.sans, fontSize: 12, color: T.textMute }}>Valor del tratamiento</span>
              <span style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                <span style={{ fontFamily: T.serif, fontSize: 18, color: T.accent }}>{(window.JCDATA ? window.JCDATA.fmt(_price) : "$" + _price)}</span>
                <span style={{ fontFamily: T.sans, fontSize: 10.5, color: T.textFaint }}>se cobra al atender</span>
              </span>
            </div>
          );
        })()}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 10, marginBottom: 16 }}>
          <div>
            <span style={lbl}>Hora</span>
            <input type="time" step="900" value={pick.time} onChange={e => e.target.value && setPick({ ...pick, time: e.target.value })} style={selStyle} />
          </div>
          <div>
            <span style={lbl}>Tratamiento</span>
            <select value={proc} onChange={e => setProc(e.target.value)} style={selStyle}>
              <option value="Evaluación general">Evaluación general</option>
              {(window.JCDATA && window.JCDATA.catalog ? window.JCDATA.catalog : []).map(sec => (
                <optgroup key={sec.sec} label={sec.sec}>
                  {sec.groups.flatMap(g => g.items).map(it => <option key={it.n} value={it.n}>{it.n}</option>)}
                </optgroup>
              ))}
            </select>
          </div>
          <div>
            <span style={lbl}>Duración</span>
            <select value={dur} onChange={e => setDur(e.target.value)} style={selStyle}>
              <option>15 minutos</option>
              <option>30 minutos</option>
              <option>45 minutos</option>
              <option>60 minutos</option>
              <option>90 minutos</option>
            </select>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
          {[["existente", "Paciente existente"], ["nuevo", "Paciente nuevo"]].map(([k, l]) => (
            <button key={k} onClick={() => setTipo(k)} style={{ flex: 1, fontFamily: T.sans, fontSize: 11.5, fontWeight: 500, padding: "12px", borderRadius: 7, cursor: "pointer", background: tipo === k ? T.surface2 : T.surface, color: tipo === k ? T.text : T.textMute, border: "1px solid " + (tipo === k ? T.accent : T.line) }}>{l}</button>
          ))}
        </div>
        {tipo === "existente"
          ? <div><span style={lbl}>Paciente</span>
              <div style={{ position: "relative", marginBottom: 8 }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={T.textMute} strokeWidth="1.7" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></svg>
                <input value={patQ} onChange={e => setPatQ(e.target.value)} placeholder="Buscar por nombre o RUT…" style={{ ...selStyle, paddingLeft: 34 }} />
              </div>
              <div className="jc-scroll" style={{ maxHeight: 230, overflowY: "auto", border: "1px solid " + T.line, borderRadius: 8 }}>
                {(() => {
                  const q = patQ.trim().toLowerCase(); const qNorm = q.replace(/[^0-9k]/g, "");
                  const recency = p => p.updatedAt || p.created || p.lastVisit || p.ts || 0;
                  const btn = p => (
                    <button key={p.id} onClick={() => setPid(p.id)} style={{ display: "block", width: "100%", textAlign: "left", padding: "10px 13px", background: pid === p.id ? (T.surface2 || T.accent + "14") : "transparent", border: "none", borderBottom: "1px solid " + T.lineSoft, cursor: "pointer" }}>
                      <div style={{ fontFamily: T.sans, fontSize: 13, fontWeight: 500, color: T.text }}>{p.name}</div>
                      <div style={{ fontFamily: T.sans, fontSize: 11, color: T.textMute }}>{p.rut || p.phone || "Paciente"}</div>
                    </button>
                  );
                  if (q) {
                    const fl = patients.filter(p => jcmPatientMatch(p, patQ));
                    return fl.length ? fl.map(btn) : <div style={{ padding: "16px 13px", fontFamily: T.sans, fontSize: 12, color: T.textFaint }}>Sin resultados para "{patQ}".</div>;
                  }
                  // Sin búsqueda: solo los 2 pacientes más recientes; el resto queda desplegable. (P9)
                  const ord = [...patients].sort((a, b) => recency(b) - recency(a));
                  const shown = showAllPat ? ord : ord.slice(0, 2);
                  return <>
                    {shown.length ? shown.map(btn) : <div style={{ padding: "16px 13px", fontFamily: T.sans, fontSize: 12, color: T.textFaint }}>Aún no hay pacientes. Usa "Paciente nuevo" o busca por nombre.</div>}
                    {patients.length > 2 && <button onClick={() => setShowAllPat(s => !s)} style={{ display: "block", width: "100%", textAlign: "center", padding: "10px 13px", background: "transparent", border: "none", cursor: "pointer", fontFamily: T.sans, fontSize: 11.5, fontWeight: 600, color: T.accent }}>{showAllPat ? "Ver menos" : "Ver todos los pacientes (" + patients.length + ")"}</button>}
                  </>;
                })()}
              </div>
            </div>
          : <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
              <AdField T={T} label="Nombre completo" value={nombre} onChange={setNombre} placeholder="Ej: Paciente nuevo" />
              <AdField T={T} label="RUT" value={rut} onChange={v => setRut(window.jcmFmtRut ? window.jcmFmtRut(v) : v)} placeholder="12.345.678-9" />
              <AdField T={T} label="Teléfono móvil (WhatsApp)" value={phone} onChange={v => { const pfx = "+56 9 "; const digits = v.startsWith(pfx) ? v.slice(pfx.length).replace(/\D/g,"") : v.replace(/\D/g,""); setPhone(pfx + digits); }} inputMode="tel" placeholder="+56 9 1234 5678" />
              <AdField T={T} label="Correo" value={email} onChange={setEmail} inputMode="email" placeholder="correo@ejemplo.com" />
            </div>}
        <div style={{ marginTop: 18, paddingTop: 16, borderTop: "1px solid " + T.line }}>
          <span style={lbl}>Notas de la cita <span style={{ color: T.textMute, textTransform: "none", letterSpacing: 0, fontWeight: 400 }}>· opcional</span></span>
          <textarea value={notas} onChange={e => setNotas(e.target.value)} rows={2} placeholder="Observaciones, indicaciones o excepciones de pago…" style={{ width: "100%", padding: "11px 13px", borderRadius: 8, border: "1px solid " + T.line, background: T.surface, color: T.text, fontFamily: T.sans, fontSize: 13, outline: "none", resize: "vertical", boxSizing: "border-box", marginBottom: 4 }} />
        </div>
        {addAppt && <div style={{ marginTop: 14, paddingTop: 16, borderTop: "1px solid " + T.line }}>
          <span style={lbl}>Repetir esta cita</span>
          <select value={repetir} onChange={e => setRepetir(parseInt(e.target.value, 10) || 0)} style={selStyle}>
            <option value={0}>No repetir</option>
            <option value={1}>Semanal · 1 cita extra</option>
            <option value={3}>Semanal · 3 citas extra (4 sesiones)</option>
            <option value={5}>Semanal · 5 citas extra (6 sesiones)</option>
            <option value={7}>Semanal · 7 citas extra (8 sesiones)</option>
          </select>
          {repetir > 0 && <div style={{ fontFamily: T.sans, fontSize: 11, color: T.textMute, marginTop: 7, lineHeight: 1.5 }}>Se crearán {repetir} cita{repetir === 1 ? "" : "s"} más, una por semana a la misma hora.</div>}
        </div>}
        <div style={{ marginTop: 14, paddingTop: 16, borderTop: "1px solid " + T.line }}>
          <span style={lbl}>Campaña / Origen <span style={{ color: T.textMute, textTransform: "none", letterSpacing: 0, fontWeight: 400 }}>· para estadística</span></span>
          <select value={origen} onChange={e => setOrigen(e.target.value)} style={selStyle}>
            <option value="">Seleccionar origen…</option>
            <optgroup label="Orgánico / directo">
              {ORIGEN_ORG.map(o => <option key={o} value={o}>{o}</option>)}
            </optgroup>
            <optgroup label={"Publicidad · Meta Ads" + (metaConn ? " (campañas activas)" : "")}>
              {metaCamps.length
                ? metaCamps.map(c => <option key={c.id} value={"Meta · " + c.name}>{c.name}{c.net ? " · " + c.net : ""}</option>)
                : <option value="Meta · campaña activa">Conecta Meta para ver tus campañas</option>}
              <option value="Meta · otra campaña">Otra campaña de Meta…</option>
            </optgroup>
          </select>
          <div style={{ fontFamily: T.sans, fontSize: 11, color: T.textMute, marginTop: 7, lineHeight: 1.5 }}>
            {metaConn
              ? "Las campañas pagadas se sincronizan desde Meta Ads. Se guarda en la cita para medir de dónde llega cada paciente."
              : "Conecta Meta Ads en Integraciones para listar tus campañas activas automáticamente."}
          </div>
        </div>
      </AdModal>
    );
  }

  // STEP 1 — parámetros + grilla semanal
  return (
    <AdModal T={T} title="Dar cita (agendar)" onClose={onClose} wide
      footer={<div style={{ display: "flex", gap: 10, alignItems: "center" }}><div style={{ flex: 1, fontFamily: T.sans, fontSize: 12, color: T.textMute }}>{pick ? "1 hora seleccionada · " + pick.time : "0 horas seleccionadas"}</div><AdBtn T={T} onClick={onClose}>Cerrar</AdBtn><AdBtn T={T} primary onClick={() => pick && setStep(2)}>Continuar</AdBtn></div>}>
      {/* Recomendación: próximo hueco disponible — botón sobre los horarios, alineado con el título. */}
      {nextFree && (() => { const di = dayInfo(nextFree.dayOff); const isSel = pick && pick.dayOff === nextFree.dayOff && pick.time === nextFree.time; return (
        <button onClick={() => setPick({ dayOff: nextFree.dayOff, time: nextFree.time })}
          style={{ display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 14, padding: "8px 13px", borderRadius: 999, cursor: "pointer",
            background: isSel ? T.accent + "1e" : (T.surface2 || T.accent + "10"), border: "1px solid " + (isSel ? T.accent + "88" : T.line), fontFamily: T.sans }}>
          <span aria-hidden="true" style={{ width: 7, height: 7, borderRadius: "50%", background: "#16A34A", flexShrink: 0 }} />
          <span style={{ fontSize: 12, color: T.textMute }}>Próximo disponible:</span>
          <span style={{ fontSize: 12.5, fontWeight: 600, color: T.text }}>{di.wd} {di.dd} {di.mm} · {nextFree.dayOff === 0 ? "hoy " : (nextFree.dayOff === 1 ? "mañana " : "")}{nextFree.time}</span>
          {!isSel && <span style={{ fontSize: 11.5, fontWeight: 600, color: T.accent }}>Usar →</span>}
        </button>
      ); })()}
      <div style={{ display: "grid", gridTemplateColumns: "200px 1fr", gap: 18, alignItems: "start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
          <div><span style={lbl}>Especialidad</span><select value={esp} onChange={e => { setEsp(e.target.value); }} style={selStyle}><option>Todas</option>{especialidades.map(s => <option key={s}>{s}</option>)}</select></div>
          <div><span style={lbl}>Procedimiento</span><select value={proc} onChange={e => setProc(e.target.value)} style={selStyle}><option value="Evaluación general">Evaluación general</option>{procOptionsByCat(procsByEsp)}</select></div>
          {/* En dental se rotula "Odontólogo" y se muestra el rol del integrante (Dentista, Asistente,
              Ortodoncista, Endodoncista) que se edita en Clínica › Equipo. El VALOR guardado sigue
              siendo el nombre, igual que siempre — el rol es solo ayuda visual para elegir. */}
          <div><span style={lbl}>{dentalOn ? (jcmT().profesional || "Profesional") : "Profesional"}</span><select value={prof} onChange={e => setProf(e.target.value)} style={selStyle}>{team.map(t => { const r = dentalOn ? jcmRolOf(t) : ""; return <option key={t.id} value={t.name}>{r ? t.name + " · " + r : t.name}</option>; })}</select></div>
          {sucursalesList.length > 0 && <div><span style={lbl}>Sucursal</span><select value={sucursal} onChange={e => setSucursal(e.target.value)} style={selStyle}>{sucursalesList.map(s => <option key={s} value={s}>{s}</option>)}</select></div>}
          <div><span style={lbl}>Recurso</span><select value={recurso} onChange={e => setRecurso(e.target.value)} style={selStyle}><option>No especificado</option><option>Sala de procedimientos</option><option>Sala de evaluación</option></select></div>
          {/* FASE C · Tipo de atención (solo dental): prellena la duración salvo que ya la hayan tocado. */}
          {dentalOn && <div><span style={lbl}>Tipo</span><select value={tipoDental} onChange={e => pickTipoDental(e.target.value)} style={selStyle}>{JCM_TIPOS_DENTAL.map(t => <option key={t} value={t}>{t}</option>)}</select></div>}
          {/* Mismo campo `camilla` de siempre. En dental cambia el rótulo (Sillón) y las opciones
              salen de DB.cfg().sillones; en estética son las tres históricas, sin tocar. */}
          {dentalOn
            ? <div><span style={lbl}>{jcmT().box || "Sillón"}</span><select value={camilla} onChange={e => setCamilla(e.target.value)} style={selStyle}>{sillonOpts.map(s => <option key={s} value={s}>{s}</option>)}</select></div>
            : <div><span style={lbl}>Box / Camilla</span><select value={camilla} onChange={e => setCamilla(e.target.value)} style={selStyle}><option>Box 1</option><option>Box 2</option><option>Camilla 1</option></select></div>}
          <div><span style={lbl}>Duración</span><select value={dur} onChange={e => { durTouched.current = true; setDur(e.target.value); }} style={selStyle}>{DUR_OPTS.map(d => <option key={d} value={d}>{d}</option>)}</select></div>
        </div>
        <div style={{ overflowX: "auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(80px,1fr))", gap: 6, minWidth: 620 }}>
            {week.map(w => (
              <div key={w.off} style={{ textAlign: "center" }}>
                <div style={{ fontFamily: T.sans, fontSize: 10, letterSpacing: ".06em", textTransform: "uppercase", color: T.textMute, paddingBottom: 4 }}>{w.wd}</div>
                <div style={{ fontFamily: T.serif, fontSize: 15, color: T.text, paddingBottom: 8 }}>{w.dd} {w.mm}</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  {adminSlots().filter(h => !slotPast(w.off, h)).map(h => {
                    const sel = pick && pick.dayOff === w.off && pick.time === h;
                    const blk = slotBlk(w.off, h);
                    return <button key={h} disabled={blk} onClick={() => !blk && setPick({ dayOff: w.off, time: h })}
                      style={{ fontFamily: T.sans, fontSize: 10.5, padding: "6px 2px", borderRadius: 5,
                        cursor: blk ? "not-allowed" : "pointer",
                        background: sel ? T.accent : (blk ? T.lineSoft : "transparent"),
                        color: sel ? T.onAccent : (blk ? T.textFaint : T.accent),
                        border: "1px solid " + (sel ? T.accent : (blk ? T.lineSoft : T.line)),
                        opacity: blk ? 0.55 : 1 }}>{h}</button>;
                  })}
                  {/* Hoy con todos los horarios vencidos: se avisa en vez de dejar la columna vacía. */}
                  {w.off === 0 && adminSlots().filter(h => !slotPast(w.off, h)).length === 0 && <span style={{ fontFamily: T.sans, fontSize: 10, color: T.textFaint, padding: "8px 2px" }}>Sin horas hoy</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdModal>
  );
}

function CitaEditModal({ T, appt, patients, only, onClose, onSave, onCancel }) {
  const D = window.JCDATA;
  const procs = (window.clinicServiceList ? Array.from(new Set(window.clinicServiceList().map(s => s.name))) : PROC_LIST());
  const [proc, setProc] = useState(appt.proc);
  const [fecha, setFecha] = useState(appt.fecha || new Date().toISOString().slice(0, 10));
  const [t, setT] = useState(appt.time);
  const [status, setStatus] = useState(appt.status || "pendiente");
  const [dur, setDur] = useState(appt.dur || "30 minutos");
  const [comentario, setComentario] = useState(appt.comentario || "");
  const [origen, setOrigen] = useState(appt.origen || "Orgánico · Instagram");
  const [confirmCancel, setConfirmCancel] = useState(false);
  const ORIGEN_ORG = ["Orgánico · Instagram", "Orgánico · Facebook", "Orgánico · TikTok", "Referido de paciente", "Pasó por la clínica (walk-in)", "Búsqueda en Google"];
  const metaCamps = ((window.CADMIN || { campaigns: [] }).campaigns || []).filter(c => c.active);
  const horas = D.availability(new Date(fecha + "T00:00:00").getDay()).slots;
  const pat = patients.find(p => p.name === appt.name);
  // La agenda ubica las citas por "day" (offset de días respecto a hoy), no por "fecha".
  // Al reprogramar hay que recalcular ese offset desde la fecha elegida, o la cita no se mueve.
  function buildPatch(extra) {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const day = Math.round((new Date(fecha + "T00:00:00") - today) / 86400000);
    return Object.assign({ proc, fecha, time: t, status, comentario, origen, dur, day }, extra || {});
  }
  // Edición acotada desde el menú rápido de la Agenda: solo "Cambiar fecha" (fecha + hora, para
  // reagendar) o "Editar duración" — sin el resto de campos (procedimiento, estado, comentario…).
  if (only === "fecha" || only === "duracion") {
    return (
      <AdModal T={T} title={only === "fecha" ? "Cambiar fecha" : "Editar duración"} onClose={onClose}
        footer={<div style={{ display: "flex", gap: 10 }}><AdBtn T={T} onClick={onClose}>Cancelar</AdBtn><AdBtn T={T} primary onClick={() => onSave(buildPatch())}>Guardar cambios</AdBtn></div>}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
          <Avatar T={T} name={appt.name} size={40} />
          <div style={{ fontFamily: T.sans, fontSize: 14, fontWeight: 500, color: T.text }}>{appt.name}</div>
        </div>
        {only === "fecha" ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div><span style={lblS(T)}>Fecha</span><MiniCalendar T={T} selected={fecha} onSelect={setFecha} /></div>
            <div><span style={lblS(T)}>Hora</span>
              <input type="time" value={t} onChange={e => setT(e.target.value)} step={adminSlotMins() * 60}
                list="jcm-edit-hour-list-only" style={{ ...selS(T), cursor: "pointer" }} />
              <datalist id="jcm-edit-hour-list-only">
                {adminSlots().map(h => <option key={h} value={h} />)}
              </datalist>
            </div>
          </div>
        ) : (
          <div><span style={lblS(T)}>Duración</span>
            <select value={dur} onChange={e => setDur(e.target.value)} style={selS(T)}>
              <option>15 minutos</option>
              <option>30 minutos</option>
              <option>45 minutos</option>
              <option>60 minutos</option>
              <option>90 minutos</option>
            </select>
          </div>
        )}
      </AdModal>
    );
  }
  return (
    <AdModal T={T} title="Editar cita" onClose={onClose}
      footer={
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {appt.status === "pendiente_pago" && (
            <button onClick={() => onSave(buildPatch({ status: "confirmada" }))}
              style={{ width: "100%", fontFamily: T.sans, fontSize: 11, letterSpacing: ".12em", textTransform: "uppercase", padding: "14px", borderRadius: 4, border: "none", background: "#1F8A5B", color: "#fff", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2"><path d="M20 6 9 17l-5-5" /></svg>
              Confirmar transferencia · bloquear hora
            </button>
          )}
          <AdBtn T={T} primary full onClick={() => onSave(buildPatch())}>Guardar cambios</AdBtn>
          {confirmCancel
            ? <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => setConfirmCancel(false)} style={{ flex: 1, fontFamily: T.sans, fontSize: 10.5, letterSpacing: ".12em", textTransform: "uppercase", padding: "13px", borderRadius: 4, border: "1px solid " + T.chipBorder, background: "transparent", color: T.textMute, cursor: "pointer" }}>Volver</button>
                <button onClick={onCancel} style={{ flex: 1, fontFamily: T.sans, fontSize: 10.5, letterSpacing: ".12em", textTransform: "uppercase", padding: "13px", borderRadius: 4, border: "none", background: "#C0285A", color: "#fff", cursor: "pointer" }}>Sí, cancelar cita</button>
              </div>
            : <button onClick={() => setConfirmCancel(true)} style={{ width: "100%", fontFamily: T.sans, fontSize: 10.5, letterSpacing: ".12em", textTransform: "uppercase", padding: "13px", borderRadius: 4, border: "1px solid #C0285A", background: "transparent", color: "#C0285A", cursor: "pointer" }}>Cancelar cita</button>}
        </div>
      }>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
        <Avatar T={T} name={appt.name} size={44} />
        <div>
          <div style={{ fontFamily: T.sans, fontSize: 15, fontWeight: 500, color: T.text }}>{appt.name}</div>
          {pat && <div style={{ fontFamily: T.sans, fontSize: 11, color: T.textMute, marginTop: 2 }}>{pat.phone}</div>}
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div><span style={lblS(T)}>Procedimiento</span>
          <select value={proc} onChange={e => setProc(e.target.value)} style={selS(T)}>
            <option value="Evaluación general">Evaluación general</option>
            {procOptionsByCat(procs)}
          </select>
        </div>
        <div><span style={lblS(T)}>Fecha</span><MiniCalendar T={T} selected={fecha} onSelect={setFecha} /></div>
        <div><span style={lblS(T)}>Hora</span>
          <input type="time" value={t} onChange={e => setT(e.target.value)} step={adminSlotMins() * 60}
            list="jcm-edit-hour-list" style={{ ...selS(T), cursor: "pointer" }} />
          <datalist id="jcm-edit-hour-list">
            {adminSlots().map(h => <option key={h} value={h} />)}
          </datalist>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <div style={{ flex: 1 }}><span style={lblS(T)}>Estado</span>
            <select value={status} onChange={e => setStatus(e.target.value)} style={selS(T)}>
              <option value="pendiente">Pendiente</option>
              <option value="confirmada">Confirmada</option>
            </select>
          </div>
          <div style={{ flex: 1 }}><span style={lblS(T)}>Duración</span>
            <select value={dur} onChange={e => setDur(e.target.value)} style={selS(T)}>
              <option>15 minutos</option>
              <option>30 minutos</option>
              <option>45 minutos</option>
              <option>60 minutos</option>
              <option>90 minutos</option>
            </select>
          </div>
        </div>
        <div><span style={lblS(T)}>Comentario de la cita <span style={{ textTransform: "none", letterSpacing: 0, color: T.textFaint }}>· excepciones de pago u observaciones</span></span>
          <input value={comentario} onChange={e => setComentario(e.target.value)} placeholder="Ej. Abona el día de la atención" style={selS(T)} />
        </div>
        <div><span style={lblS(T)}>Campaña / Origen</span>
          <select value={origen} onChange={e => setOrigen(e.target.value)} style={selS(T)}>
            {ORIGEN_ORG.indexOf(origen) === -1 && metaCamps.every(c => "Meta · " + c.name !== origen) && <option value={origen}>{origen}</option>}
            <optgroup label="Orgánico / directo">
              {ORIGEN_ORG.map(o => <option key={o} value={o}>{o}</option>)}
            </optgroup>
            <optgroup label="Publicidad · Meta Ads">
              {metaCamps.map(c => <option key={c.id} value={"Meta · " + c.name}>{c.name}{c.net ? " · " + c.net : ""}</option>)}
              <option value="Meta · otra campaña">Otra campaña de Meta…</option>
            </optgroup>
          </select>
        </div>
        {pat && <a href={"https://wa.me/" + (pat.phone || "").replace(/\D/g, "")} target="_blank" rel="noopener" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, fontFamily: T.sans, fontSize: 10.5, letterSpacing: ".1em", textTransform: "uppercase", color: "#1F8A5B", textDecoration: "none", border: "1px solid #1F8A5B", borderRadius: 4, padding: "12px" }}>Escribir por WhatsApp</a>}
      </div>
    </AdModal>
  );
}

Object.assign(window, { AdminApp, Resumen, AdStat, Agenda, NewCitaModal, CitaEditModal, Toast, ApptBlock, notifyCita, fmtTime, mins, nIcon, linkBtn });

/* ─────────── ACCESO AL PANEL (gate con contraseña) ─────────── */
function AdminGate() {
  const T = (window.JCTHEME && window.JCTHEME.editorial) || { bg: "#070707", surface: "#141414", line: "rgba(255,255,255,.14)", text: "#F2EDE6", textMute: "rgba(242,237,230,.6)", accent: "#B9C2CB", gold: "#B9C2CB", serif: "Cormorant Garamond, serif", sans: "Jost, sans-serif", primaryBg: "#F2EDE6", primaryText: "#070707" };
  const setup = !window.jcmAdminHasPass || !window.jcmAdminHasPass();
  const [authed, setAuthed] = useState(() => !setup && window.jcmAdminHasSession && window.jcmAdminHasSession());
  const [view, setView] = useState("main"); // main | recover | reset
  const [u, setU] = useState(""); // usuario (crear / iniciar sesión)
  const [p1, setP1] = useState(""); const [p2, setP2] = useState("");
  const [rEmail, setREmail] = useState(""); const [rWa, setRWa] = useState("");
  const [np1, setNp1] = useState(""); const [np2, setNp2] = useState("");
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);

  const D = window.JCDATA || {};
  const regEmail = (((D.contact && D.contact.email) || "")).trim().toLowerCase();
  const regWa = ((D.wa || "") + "").replace(/\D/g, "");
  const dig = s => (s || "").replace(/\D/g, "");
  const maskEmail = e => { const i = e.indexOf("@"); return i > 2 ? e.slice(0, 2) + "•••" + e.slice(i) : e; };
  const maskWa = w => w.length >= 4 ? "+•• • •••• " + w.slice(-4) : w;

  async function submit() {
    setErr(""); setBusy(true);
    try {
      if (setup) {
        if (p1 !== p2) { setErr("Las contraseñas no coinciden."); setBusy(false); return; }
        const r = await window.jcmAdminSetPass(p1, u);
        if (!r.ok) { setErr(r.msg); setBusy(false); return; }
      } else {
        const r = await window.jcmAdminCheck(u, p1);
        if (!r.ok) { setErr(r.msg); setBusy(false); return; }
      }
      setAuthed(true);
    } catch (e) { setErr("Error. Intenta nuevamente."); }
    setBusy(false);
  }

  // Verifica identidad con el correo + WhatsApp registrados de la clínica.
  function verifyIdentity() {
    setErr("");
    const okMail = !!regEmail && rEmail.trim().toLowerCase() === regEmail;
    const okWa = !!regWa && dig(rWa).slice(-8) === regWa.slice(-8);
    if (!okMail || !okWa) { setErr("El correo o el WhatsApp no coinciden con los registrados de la clínica."); return; }
    setView("reset");
  }
  async function doReset() {
    setErr("");
    if ((np1 || "").length < 8) { setErr("La contraseña debe tener al menos 8 caracteres."); return; }
    if (np1 !== np2) { setErr("Las contraseñas no coinciden."); return; }
    setBusy(true);
    try { const r = await window.jcmAdminSetPass(np1, (window.jcmAdminUser && window.jcmAdminUser()) || "admin"); if (!r.ok) { setErr(r.msg); setBusy(false); return; } setAuthed(true); }
    catch (e) { setErr("Error. Intenta nuevamente."); }
    setBusy(false);
  }

  if (authed) return <AdminApp />;

  const inp = { width: "100%", padding: "13px 14px", borderRadius: 6, border: "1px solid " + T.line, background: T.surface, color: T.text, fontFamily: T.sans, fontSize: 14, outline: "none", boxSizing: "border-box" };
  const primaryBtn = (label, onClick, disabled) => (
    <button onClick={onClick} disabled={disabled} style={{ marginTop: 4, padding: "14px", borderRadius: 6, border: "none", background: T.primaryBg, color: T.primaryText, fontFamily: T.sans, fontSize: 12, fontWeight: 500, letterSpacing: ".14em", textTransform: "uppercase", cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.6 : 1 }}>{label}</button>
  );
  const linkBtn = (label, onClick) => (
    <button onClick={onClick} style={{ background: "none", border: "none", cursor: "pointer", color: T.accent, fontFamily: T.sans, fontSize: 12, textDecoration: "underline", padding: 6 }}>{label}</button>
  );

  let title, subtitle, body, footer;

  if (view === "recover") {
    title = "Recuperar acceso";
    subtitle = "Verifica tu identidad con el correo y el WhatsApp registrados de la clínica. Si coinciden, podrás crear una contraseña nueva.";
    body = (
      <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
        <input value={rEmail} autoFocus onChange={e => setREmail(e.target.value)} placeholder="Correo registrado" inputMode="email" style={inp} />
        {regEmail && <div style={{ fontFamily: T.sans, fontSize: 10.5, color: T.textMute, marginTop: -4 }}>Pista: {maskEmail(regEmail)}</div>}
        <input value={rWa} onChange={e => setRWa(e.target.value)} onKeyDown={e => { if (e.key === "Enter") verifyIdentity(); }} placeholder="WhatsApp registrado (+56 9 …)" inputMode="tel" style={inp} />
        {regWa && <div style={{ fontFamily: T.sans, fontSize: 10.5, color: T.textMute, marginTop: -4 }}>Pista: {maskWa(regWa)}</div>}
        {err && <div style={{ fontFamily: T.sans, fontSize: 12, color: "#E0607A" }}>{err}</div>}
        {primaryBtn("Verificar", verifyIdentity, !rEmail || !rWa)}
      </div>
    );
    footer = linkBtn("← Volver al inicio de sesión", () => { setView("main"); setErr(""); });
  } else if (view === "reset") {
    title = "Crea una contraseña nueva";
    subtitle = "Identidad verificada. Define tu nueva contraseña (mínimo 8 caracteres).";
    body = (
      <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
        <input type="password" value={np1} autoFocus onChange={e => setNp1(e.target.value)} placeholder="Nueva contraseña" style={inp} />
        <input type="password" value={np2} onChange={e => setNp2(e.target.value)} onKeyDown={e => { if (e.key === "Enter") doReset(); }} placeholder="Repite la contraseña" style={inp} />
        {err && <div style={{ fontFamily: T.sans, fontSize: 12, color: "#E0607A" }}>{err}</div>}
        {primaryBtn(busy ? "Guardando…" : "Guardar y entrar", doReset, busy || !np1)}
      </div>
    );
  } else {
    title = setup ? "Crea tu usuario" : "Acceso privado";
    subtitle = setup ? "Es la primera vez que abres el panel. Crea tu usuario y contraseña (mínimo 8 caracteres). Solo se guardan cifrados en este dispositivo." : "Ingresa tu usuario y contraseña para continuar.";
    body = (
      <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
        <input value={u} autoFocus onChange={e => setU(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && !setup) submit(); }} placeholder="Usuario" autoComplete="username" style={inp} />
        <input type="password" value={p1} onChange={e => setP1(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && !setup) submit(); }} placeholder={setup ? "Contraseña (mín. 8)" : "Contraseña"} autoComplete={setup ? "new-password" : "current-password"} style={inp} />
        {setup && <input type="password" value={p2} onChange={e => setP2(e.target.value)} onKeyDown={e => { if (e.key === "Enter") submit(); }} placeholder="Repite la contraseña" autoComplete="new-password" style={inp} />}
        {err && <div style={{ fontFamily: T.sans, fontSize: 12, color: "#E0607A" }}>{err}</div>}
        {primaryBtn(busy ? "Procesando…" : (setup ? "Crear y entrar" : "Entrar"), submit, busy || !u || !p1)}
      </div>
    );
    footer = !setup ? linkBtn("¿Olvidaste tu contraseña?", () => { setView("recover"); setErr(""); }) : null;
  }

  return (
    <div style={{ minHeight: "100dvh", display: "flex", alignItems: "center", justifyContent: "center", background: T.bg, padding: 24 }}>
      <div style={{ width: "100%", maxWidth: 360 }}>
        <div style={{ fontFamily: T.sans, fontSize: 10, letterSpacing: ".28em", textTransform: "uppercase", color: T.accent, textAlign: "center" }}>Medique · Panel clínico</div>
        <h1 style={{ fontFamily: T.serif, fontWeight: 300, fontSize: 36, color: T.text, textAlign: "center", margin: "12px 0 6px", lineHeight: 1.05 }}>{title}</h1>
        <p style={{ fontFamily: T.sans, fontSize: 12.5, color: T.textMute, textAlign: "center", lineHeight: 1.6, margin: "0 0 22px" }}>{subtitle}</p>
        {body}
        <div style={{ textAlign: "center", marginTop: 14 }}>{footer}</div>
        <p style={{ fontFamily: T.sans, fontSize: 10.5, color: T.textMute, textAlign: "center", marginTop: 10, lineHeight: 1.6 }}>Sesión protegida · expira en 4 horas de inactividad.</p>
      </div>
    </div>
  );
}
/* ─────────── TOUR DE BIENVENIDA · primer ingreso al panel (slides guiados) ─────────── */
function WelcomeTour({ T, go, onClose }) {
  const cfg0 = (() => { try { return (window.DB && DB.get("config")) || {}; } catch (e) { return {}; } })();
  const biz0 = (() => { try { return (window.DB && DB.get("clinic_biz")) || {}; } catch (e) { return {}; } })();
  const clinicNm = (() => { try { return (window.JCSAAS && window.JCSAAS.enabled && window.JCSAAS.currentClinic && (window.JCSAAS.currentClinic() || {}).name) || ""; } catch (e) { return ""; } })();
  const STEPS = ["intro", "clinica", "rut", "equipo", "servicios", "inventario", "listo"];
  const [step, setStep] = useState(0);
  const [name, setName] = useState(cfg0.clinic_name || clinicNm || "");
  const [addr, setAddr] = useState(cfg0.clinic_addr || "");
  const [wa, setWa] = useState((cfg0.wa_number || "").replace(/^569/, "").replace(/^56/, ""));
  const [rut, setRut] = useState(biz0.rut || "");
  const [team, setTeam] = useState(() => { try { return DB.get("team") || []; } catch (e) { return []; } });
  const [svcs, setSvcs] = useState(() => { try { return DB.get("services_custom") || []; } catch (e) { return []; } });
  const [inv, setInv] = useState(() => { try { return DB.get("inv_items") || []; } catch (e) { return []; } });
  const [tN, setTN] = useState(""), [tR, setTR] = useState("");
  const SVC_CATS = ["Toxina botulínica", "Ácido hialurónico", "Sculptra de colágeno", "Mesoterapia", "Lipolíticos inyectables"];
  const [sN, setSN] = useState(""), [sP, setSP] = useState(""), [sD, setSD] = useState("30"), [sC, setSC] = useState(SVC_CATS[0]), [sCustom, setSCustom] = useState("");
  const [iN, setIN] = useState(""), [iS, setIS] = useState(""), [iU, setIU] = useState("unidades"), [iP, setIP] = useState("");
  const uid = pre => (window.jcmUid ? window.jcmUid(pre) : pre + Date.now());
  function saveClinic() { try { var c = DB.get("config") || {}; c.clinic_name = name.trim(); c.clinic_addr = addr.trim(); c.wa_number = wa ? ("569" + wa) : ""; DB.set("config", c); } catch (e) {} }
  function saveRut() { try { var b = DB.get("clinic_biz") || { razon: "", rut: "", plan: "" }; b.rut = rut.trim(); DB.set("clinic_biz", b); } catch (e) {} }
  // Lee el valor más reciente desde la BD (no el estado capturado al montar): evita pisar
  // miembros/servicios agregados por el onboarding previo o por clics rápidos.
  function freshList(key, fallback) { try { var v = DB.get(key); return Array.isArray(v) ? v : fallback; } catch (e) { return fallback; } }
  function addTeam() {
    if (tN.trim().length < 2) return;
    var n = freshList("team", team).concat([{ id: uid("t"), name: tN.trim(), role: tR.trim() || "Profesional", active: true, color: "#8B9EB0" }]);
    setTeam(n); try { DB.set("team", n); } catch (e) {}
    if (window.CADMIN) window.CADMIN.team = n; // fuente en vivo que lee el resto del panel
    setTN(""); setTR("");
  }
  function addSvc() {
    if (sN.trim().length < 2) return;
    var catVal = (sC === "__other__") ? (sCustom.trim() || "Otro") : sC;
    var n = [{ id: uid("svc"), name: sN.trim(), cat: catVal, price: parseInt((sP + "").replace(/\D/g, ""), 10) || 0, dur: parseInt(sD, 10) || 30, pts: 0, desc: "" }].concat(freshList("services_custom", svcs));
    setSvcs(n); try { DB.set("services_custom", n); } catch (e) {}
    setSN(""); setSP(""); setSD("30"); // se mantiene la categoría para agregar varios de la misma
  }
  function addInv() { if (iN.trim().length < 2) return; var n = freshList("inv_items", inv).concat([{ id: uid("i"), name: iN.trim(), cat: "Insumo clínico", stock: parseInt((iS + "").replace(/\D/g, ""), 10) || 0, min: 0, unit: iU || "unidades", price: parseInt((iP + "").replace(/\D/g, ""), 10) || 0 }]); setInv(n); try { DB.set("inv_items", n); } catch (e) {} setIN(""); setIS(""); setIP(""); }
  function onWa(v) { var d = (v || "").replace(/\D/g, ""); if (d.indexOf("56") === 0) d = d.slice(2); if (d.charAt(0) === "9") d = d.slice(1); setWa(d.slice(0, 8)); }
  function rmFrom(list, setList, key, id) { var n = list.filter(x => x.id !== id); setList(n); try { DB.set(key, n); } catch (e) {} if (key === "team" && window.CADMIN) window.CADMIN.team = n; }
  const kind = STEPS[step];
  function next() { if (kind === "clinica") saveClinic(); if (kind === "rut") saveRut(); setStep(s => Math.min(s + 1, STEPS.length - 1)); }
  function back() { setStep(s => Math.max(s - 1, 0)); }
  const inp = { width: "100%", background: "rgba(255,255,255,.05)", border: "1px solid " + T.line, borderRadius: 9, padding: "11px 13px", fontFamily: T.sans, fontSize: 14, color: T.text, outline: "none", boxSizing: "border-box" };
  const lbl = { display: "block", fontFamily: T.sans, fontSize: 9.5, letterSpacing: ".14em", textTransform: "uppercase", color: T.textMute, marginBottom: 6 };
  const titleS = { fontFamily: T.serif, fontSize: 22, color: T.text, marginBottom: 6 };
  const subS = { fontFamily: T.sans, fontSize: 12.5, color: T.textMute, lineHeight: 1.5, marginBottom: 16 };
  const field = (label, node) => <label style={{ display: "block", marginBottom: 12 }}><span style={lbl}>{label}</span>{node}</label>;
  const chip = (txt, onDel) => <span style={{ display: "inline-flex", alignItems: "center", gap: 6, background: T.surface, border: "1px solid " + T.line, borderRadius: 999, padding: "5px 6px 5px 11px", fontFamily: T.sans, fontSize: 12, color: T.text, margin: "0 6px 6px 0" }}>{txt}<button onClick={onDel} style={{ background: "none", border: "none", cursor: "pointer", color: T.textFaint, display: "flex", padding: 1 }}><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6 6 18M6 6l12 12" /></svg></button></span>;
  const addBtn = onClick => <button onClick={onClick} style={{ flexShrink: 0, fontFamily: T.sans, fontSize: 12.5, fontWeight: 600, color: T.primaryText || "#fff", background: T.primaryBg || T.accent, border: "none", borderRadius: 9, padding: "0 16px", cursor: "pointer" }}>Agregar</button>;
  const delBtn = onClick => <button onClick={onClick} style={{ background: "none", border: "none", cursor: "pointer", color: T.textFaint, display: "flex" }}><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6 6 18M6 6l12 12" /></svg></button>;
  const rowItem = (main, meta, onDel) => <div style={{ display: "flex", alignItems: "center", gap: 8, background: T.surface, border: "1px solid " + T.line, borderRadius: 9, padding: "8px 11px" }}><span style={{ flex: 1, minWidth: 0, fontFamily: T.sans, fontSize: 13, color: T.text }}>{main}</span>{meta && <span style={{ fontFamily: T.sans, fontSize: 12, color: T.textMute }}>{meta}</span>}{delBtn(onDel)}</div>;
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 90, background: "rgba(8,12,20,.62)", backdropFilter: "blur(7px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ width: "100%", maxWidth: 480, maxHeight: "88vh", display: "flex", flexDirection: "column", background: T.bg, border: "1px solid " + T.line, borderRadius: 18, padding: "22px 22px 18px", animation: "jcSlideUp .4s cubic-bezier(.22,1,.36,1) both", boxShadow: "0 30px 80px -30px rgba(0,0,0,.6)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 11, marginBottom: 16 }}>
          <span style={{ width: 38, height: 38, borderRadius: 10, background: "#F2EDE6", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: "0 2px 10px -3px rgba(0,0,0,.5)" }}>
            <img src="/assets/medique-logo.png" alt="Medique" style={{ width: 33, height: 33, objectFit: "contain" }} />
          </span>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: T.serif, fontSize: 18, color: T.text, lineHeight: 1 }}>Configura tu clínica</div>
            <div style={{ fontFamily: T.sans, fontSize: 11, color: T.textMute, marginTop: 3 }}>Paso {step + 1} de {STEPS.length}</div>
          </div>
          <button onClick={onClose} title="Cerrar" style={{ background: "none", border: "none", cursor: "pointer", color: T.textMute, display: "flex", padding: 4 }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M18 6 6 18M6 6l12 12" /></svg></button>
        </div>

        <div key={step} className="jc-scroll" style={{ animation: "jcFade .3s ease both", overflowY: "auto", flex: 1, minHeight: 200, paddingRight: 2 }}>
          {kind === "intro" && (
            <div style={{ textAlign: "center", paddingTop: 6 }}>
              <div style={titleS}>¡Bienvenido a Medique!</div>
              <div style={{ ...subS, textAlign: "center", maxWidth: 360, margin: "0 auto" }}>Vamos a dejar tu clínica lista en unos pasos. Toma un par de minutos — pero no es obligatorio ahora: puedes saltarlo y completarlo cuando quieras desde Configuración.</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 18, textAlign: "left" }}>
                {[["Datos de tu clínica", "Nombre, dirección y WhatsApp"], ["RUT de la clínica", "Para tus documentos"], ["Profesionales", "Quién atiende"], ["Servicios", "Tus procedimientos y precios"], ["Inventario", "Tus insumos"]].map((c, idx) => (
                  <div key={idx} style={{ display: "flex", alignItems: "center", gap: 11, background: T.surface, border: "1px solid " + T.line, borderRadius: 10, padding: "10px 13px" }}>
                    <span style={{ width: 22, height: 22, borderRadius: "50%", flexShrink: 0, background: T.accent + "1c", color: T.accent, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: T.sans, fontSize: 11, fontWeight: 700 }}>{idx + 1}</span>
                    <span style={{ flex: 1 }}><span style={{ display: "block", fontFamily: T.sans, fontSize: 13, fontWeight: 500, color: T.text }}>{c[0]}</span><span style={{ display: "block", fontFamily: T.sans, fontSize: 11, color: T.textMute }}>{c[1]}</span></span>
                  </div>
                ))}
              </div>
            </div>
          )}
          {kind === "clinica" && (<>
            <div style={titleS}>Datos de tu clínica</div>
            <div style={subS}>Aparecen en tu página de reserva y en los mensajes a tus pacientes.</div>
            {field("Nombre de la clínica", <input value={name} onChange={e => setName(e.target.value)} placeholder="Ej: Clínica Aurora" style={inp} />)}
            {field("Dirección", <input value={addr} onChange={e => setAddr(e.target.value)} placeholder="Calle, número, ciudad" style={inp} />)}
            {field("WhatsApp de contacto", <input value={"+56 9 " + wa} onChange={e => onWa(e.target.value)} inputMode="numeric" style={inp} />)}
          </>)}
          {kind === "rut" && (<>
            <div style={titleS}>RUT de la clínica</div>
            <div style={subS}>El RUT de tu empresa (o el tuyo), para los documentos y la facturación.</div>
            {field("RUT", <input value={rut} onChange={e => setRut(window.jcmFmtRut ? window.jcmFmtRut(e.target.value) : e.target.value)} placeholder="xx.xxx.xxx-x" style={inp} />)}
            {rut.trim() && window.jcmValidRut && !window.jcmValidRut(rut) && <div style={{ fontFamily: T.sans, fontSize: 11, color: "#C0285A", marginTop: -6 }}>Revisa el dígito verificador.</div>}
          </>)}
          {kind === "equipo" && (<>
            <div style={titleS}>Profesionales</div>
            <div style={subS}>Quién realiza las atenciones. Agrega al menos uno (puedes sumar más después en Equipo).</div>
            <div style={{ display: "flex", flexWrap: "wrap", marginBottom: team.length ? 12 : 0 }}>{team.map(m => <span key={m.id}>{chip(m.name, () => rmFrom(team, setTeam, "team", m.id))}</span>)}</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <input value={tN} onChange={e => setTN(e.target.value)} placeholder="Nombre" style={inp} />
              <input value={tR} onChange={e => setTR(e.target.value)} placeholder="Rol (ej. Médico)" style={inp} />
            </div>
            <div style={{ marginTop: 8, display: "flex", justifyContent: "flex-end" }}>{addBtn(addTeam)}</div>
          </>)}
          {kind === "servicios" && (<>
            <div style={titleS}>Servicios</div>
            <div style={subS}>Tus procedimientos con categoría, precio y duración. Aparecen en la agenda y en tu reserva online.</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: svcs.length ? 12 : 0 }}>{svcs.map(s => <div key={s.id}>{rowItem(s.name, [s.cat, (s.price ? "$" + s.price.toLocaleString("es-CL") : ""), s.dur + "min"].filter(Boolean).join(" · "), () => rmFrom(svcs, setSvcs, "services_custom", s.id))}</div>)}</div>
            <input value={sN} onChange={e => setSN(e.target.value)} placeholder="Nombre del servicio" style={{ ...inp, marginBottom: 8 }} />
            <select value={sC} onChange={e => setSC(e.target.value)} style={{ ...inp, marginBottom: 8 }}>
              {SVC_CATS.map(c => <option key={c} value={c}>{c}</option>)}
              <option value="__other__">Otra categoría (escribir)…</option>
            </select>
            {sC === "__other__" && <input value={sCustom} onChange={e => setSCustom(e.target.value)} placeholder="Nombre de la categoría" style={{ ...inp, marginBottom: 8 }} />}
            <div style={{ display: "flex", gap: 8 }}>
              <input value={sP} onChange={e => setSP(e.target.value.replace(/\D/g, ""))} inputMode="numeric" placeholder="Precio $" style={inp} />
              <select value={sD} onChange={e => setSD(e.target.value)} style={{ ...inp, width: 100 }}>{[15, 30, 45, 60, 90].map(d => <option key={d} value={String(d)}>{d} min</option>)}</select>
              {addBtn(addSvc)}
            </div>
          </>)}
          {kind === "inventario" && (<>
            <div style={titleS}>Inventario</div>
            <div style={subS}>Tus insumos y su stock. Opcional, pero te ayuda a controlar lo que usas.</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: inv.length ? 12 : 0 }}>{inv.map(it => <div key={it.id}>{rowItem(it.name, it.stock + " " + it.unit + (it.price ? " · $" + Number(it.price).toLocaleString("es-CL") : ""), () => rmFrom(inv, setInv, "inv_items", it.id))}</div>)}</div>
            <input value={iN} onChange={e => setIN(e.target.value)} placeholder="Nombre del insumo" style={{ ...inp, marginBottom: 8 }} />
            <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
              <input value={iS} onChange={e => setIS(e.target.value.replace(/\D/g, ""))} inputMode="numeric" placeholder="Stock" style={inp} />
              <select value={iU} onChange={e => setIU(e.target.value)} style={{ ...inp, width: 120 }}>
                {["unidades", "viales", "jeringas", "tubos", "cajas", "paquetes", "rollos"].map(u => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <input value={iP ? Number(iP).toLocaleString("es-CL") : ""} onChange={e => setIP(e.target.value.replace(/\D/g, ""))} inputMode="numeric" placeholder="Costo por unidad $" style={inp} />
              {addBtn(addInv)}
            </div>
          </>)}
          {kind === "listo" && (
            <div style={{ textAlign: "center", paddingTop: 10 }}>
              <div style={{ width: 64, height: 64, borderRadius: "50%", background: "rgba(31,138,91,.14)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#1F8A5B" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
              </div>
              <div style={titleS}>Tu clínica está configurada y puedes usarla</div>
              <div style={{ ...subS, textAlign: "center", maxWidth: 360, margin: "0 auto" }}>Todo quedó guardado. Puedes ajustar cualquier dato cuando quieras desde cada sección del panel.</div>
            </div>
          )}
        </div>

        <div style={{ display: "flex", justifyContent: "center", gap: 6, margin: "16px 0 14px" }}>
          {STEPS.map((_, idx) => <span key={idx} style={{ width: idx === step ? 18 : 7, height: 7, borderRadius: 999, background: idx === step ? T.accent : T.line, transition: "width .25s, background .25s" }} />)}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {kind === "listo" ? (
            <button onClick={onClose} style={{ flex: 1, fontFamily: T.sans, fontSize: 13, fontWeight: 600, color: T.primaryText || "#fff", background: T.primaryBg || T.accent, border: "none", borderRadius: 9, padding: "13px", cursor: "pointer" }}>Empezar a usar Medique</button>
          ) : (<>
            {step > 0 && <button onClick={back} style={{ fontFamily: T.sans, fontSize: 12.5, color: T.textMute, background: "transparent", border: "1px solid " + T.line, borderRadius: 9, padding: "11px 16px", cursor: "pointer" }}>Anterior</button>}
            {/* Salida persistente en TODOS los pasos (antes solo el paso 0 tenía "Saltar" visible; dentro
                del wizard la única salida era la X chica → se sentía obligatorio). Ahora se puede dejar
                para después desde cualquier paso, sin perder lo ya guardado. */}
            <button onClick={onClose} style={{ fontFamily: T.sans, fontSize: 12.5, color: T.textMute, background: "transparent", border: "none", padding: "11px 6px", cursor: "pointer" }}>{step > 0 ? "Terminar después" : "Saltar por ahora"}</button>
            <div style={{ flex: 1 }} />
            <button onClick={next} style={{ fontFamily: T.sans, fontSize: 13, fontWeight: 600, color: T.primaryText || "#fff", background: T.primaryBg || T.accent, border: "none", borderRadius: 9, padding: "12px 22px", cursor: "pointer" }}>{kind === "intro" ? "Comenzar" : "Guardar y seguir"}</button>
          </>)}
        </div>
      </div>
    </div>
  );
}
/* ─────────── ONBOARDING · primer ingreso de una clínica nueva ─────────── */
function OnboardingWizard({ T, onDone }) {
  const clinic = (window.JCSAAS && window.JCSAAS.currentClinic && window.JCSAAS.currentClinic()) || {};
  const cfg0 = (window.DB && window.DB.get("config")) || {};
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState(clinic.name || cfg0.clinic_name || "");
  const [addr, setAddr] = useState(cfg0.clinic_addr || "");
  const [wa, setWa] = useState(cfg0.wa_number || "");
  const OB_DAYS = [["Lun", 1], ["Mar", 2], ["Mié", 3], ["Jue", 4], ["Vie", 5], ["Sáb", 6], ["Dom", 0]];
  const OB_TIMES = (() => { const a = []; for (let h = 7; h <= 22; h++) { a.push((h < 10 ? "0" : "") + h + ":00"); if (h < 22) a.push((h < 10 ? "0" : "") + h + ":30"); } return a; })();
  const [sched, setSched] = useState(() => {
    if (cfg0.clinic_hours_struct) return cfg0.clinic_hours_struct;
    var def = {}; OB_DAYS.forEach(function (d) { def[d[1]] = { on: d[1] >= 1 && d[1] <= 5, from: "10:00", to: "19:00" }; }); return def;
  });
  // Resumen legible a partir del horario estructurado (agrupa días con el mismo rango).
  function buildHoursStr(sc) {
    var groups = {};
    OB_DAYS.forEach(function (d) { var s = sc[d[1]]; if (s && s.on) { var k = s.from + "–" + s.to; (groups[k] = groups[k] || []).push(d[0]); } });
    return Object.keys(groups).map(function (k) { return groups[k].join(", ") + " " + k; }).join(" · ");
  }
  function onWaOb(v) {
    var dgt = (v || "").replace(/\D/g, "");
    if (dgt.indexOf("56") === 0) dgt = dgt.slice(2);  // código de país
    if (dgt.charAt(0) === "9") dgt = dgt.slice(1);    // el 9 móvil del prefijo visible (+56 9); el resto es el número
    dgt = dgt.slice(0, 8);
    setWa("569" + dgt);
  }
  var waObDisplay = "+56 9 " + ((wa || "").replace(/^569/, "").replace(/^56/, ""));
  const [memName, setMemName] = useState("");
  const [memRole, setMemRole] = useState("");
  const [meta, setMeta] = useState("");

  const steps = [
    { k: "clinica", n: "Tu clínica", t: "Cuéntanos de tu clínica", s: "Estos datos aparecen en tu página de reserva y en las confirmaciones a tus pacientes. Puedes editarlos cuando quieras desde Configuración." },
    { k: "equipo", n: "Tu equipo", t: "Agrega tu primer profesional", s: "Quién realiza las atenciones. Podrás sumar más miembros y permisos desde la sección Equipo." },
    { k: "marketing", n: "Marketing", t: "Conecta tu inversión (opcional)", s: "Si haces campañas en Meta, registra tu gasto mensual para ver tu retorno real. También puedes hacerlo más tarde." }
  ];
  const cur = steps[step];
  const last = step === steps.length - 1;

  function finish() {
    setSaving(true);
    try {
      var cfg = (window.DB && window.DB.get("config")) || {};
      cfg.clinic_name = name.trim();
      cfg.clinic_addr = addr.trim();
      cfg.wa_number = (wa || "").replace(/\D/g, "");
      cfg.clinic_hours_struct = sched;
      cfg.clinic_hours = buildHoursStr(sched);
      if ((meta || "").replace(/\D/g, "")) cfg.meta_spend_mes = parseInt(meta.replace(/\D/g, ""), 10) || 0;
      window.DB && window.DB.set("config", cfg);
      if (memName.trim()) {
        var team = (window.DB && window.DB.get("team")) || [];
        team.push({ id: "t" + Date.now(), name: memName.trim(), role: (memRole.trim() || "Profesional"), active: true, color: "#8B9EB0" });
        window.DB && window.DB.set("team", team);
        if (window.CADMIN) window.CADMIN.team = team;
      }
      window.DB && window.DB.set("onboarded_v1", true);
    } catch (e) {}
    onDone();
  }
  function next() { if (last) finish(); else setStep(step + 1); }
  // En el paso 1 exigimos el nombre de la clínica; el resto es opcional.
  const canNext = step !== 0 || name.trim().length > 1;

  const field = (label, value, set, opts) => {
    opts = opts || {};
    return (
      <label style={{ display: "block", marginBottom: 13 }}>
        <span style={{ display: "block", fontFamily: T.sans, fontSize: 10.5, letterSpacing: ".14em", textTransform: "uppercase", color: T.textMute, marginBottom: 6 }}>{label}</span>
        <input value={value} onChange={e => set(e.target.value)} type={opts.type || "text"} inputMode={opts.inputMode} data-only={opts.only} placeholder={opts.ph}
          style={{ width: "100%", background: "rgba(255,255,255,.04)", border: "1px solid " + T.line, borderRadius: 10, padding: "12px 14px", fontFamily: T.sans, fontSize: 14, color: T.text, outline: "none" }} />
      </label>
    );
  };

  // Mismo fondo que la pantalla de login inicial (SaasGate → wrap()), para que el onboarding se
  // sienta parte del mismo flujo de acceso. Aquí va el póster fijo, no el video: son 3 pasos de
  // formulario y el movimiento detrás distrae (y el video ya cumplió su momento en el login).
  return (
    <div className="jc-stage" style={{
      backgroundImage: "linear-gradient(rgba(9,11,15,.60), rgba(9,11,15,.80)), url('/assets/login-cumbres.jpg')",
      backgroundColor: T.bg, backgroundSize: "cover", backgroundPosition: "center", backgroundRepeat: "no-repeat",
      minHeight: "100dvh", padding: "24px 16px"
    }}>
      <div style={{ width: "100%", maxWidth: 460, animation: "jcSlideUp .5s cubic-bezier(.22,1,.36,1) both" }}>
        {/* Encabezado */}
        <div style={{ display: "flex", alignItems: "center", gap: 11, marginBottom: 22 }}>
          <span style={{ width: 42, height: 42, borderRadius: 11, background: "#F2EDE6", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: "0 2px 10px -3px rgba(0,0,0,.5)" }}>
            <img src="/assets/medique-logo.png" alt="Medique" style={{ width: 37, height: 37, objectFit: "contain" }} />
          </span>
          <div>
            <div style={{ fontFamily: T.serif, fontSize: 20, color: T.text, lineHeight: 1 }}>Bienvenido a Medique</div>
            <div style={{ fontFamily: T.sans, fontSize: 11.5, color: T.textMute, marginTop: 3 }}>Configuremos tu clínica en 3 pasos</div>
          </div>
        </div>

        {/* Progreso */}
        <div style={{ display: "flex", gap: 7, marginBottom: 24 }}>
          {steps.map((s, i) => (
            <div key={s.k} style={{ flex: 1 }}>
              <div style={{ height: 4, borderRadius: 4, background: i <= step ? T.primaryBg : "rgba(255,255,255,.12)", transition: "background .3s ease" }} />
              <div style={{ fontFamily: T.sans, fontSize: 10, letterSpacing: ".08em", textTransform: "uppercase", color: i <= step ? T.text : T.textMute, marginTop: 7 }}>{s.n}</div>
            </div>
          ))}
        </div>

        {/* Tarjeta del paso */}
        <div key={cur.k} style={{ background: T.surface, border: "1px solid " + T.line, borderRadius: 16, padding: "22px 20px", animation: "jcFade .35s ease both" }}>
          <div style={{ fontFamily: T.serif, fontSize: 22, color: T.text, marginBottom: 6 }}>{cur.t}</div>
          <div style={{ fontFamily: T.sans, fontSize: 12.5, color: T.textMute, lineHeight: 1.55, marginBottom: 20 }}>{cur.s}</div>

          {step === 0 && (<>
            {field("Nombre de la clínica", name, setName, { ph: "Ej. Clínica Aurora" })}
            {field("Dirección", addr, setAddr, { ph: "Calle, número, ciudad" })}
            {/* WhatsApp con prefijo +56 9 fijo (no se borra), solo números */}
            <label style={{ display: "block", marginBottom: 13 }}>
              <span style={{ display: "block", fontFamily: T.sans, fontSize: 10.5, letterSpacing: ".14em", textTransform: "uppercase", color: T.textMute, marginBottom: 6 }}>WhatsApp de contacto</span>
              <input value={waObDisplay} onChange={e => onWaOb(e.target.value)} inputMode="numeric" placeholder="+56 9 1234 5678"
                style={{ width: "100%", background: "rgba(255,255,255,.04)", border: "1px solid " + T.line, borderRadius: 10, padding: "12px 14px", fontFamily: T.sans, fontSize: 14, color: T.text, outline: "none" }} />
            </label>
            {/* Horario de atención: días seleccionables + rango horario por día */}
            <div style={{ marginBottom: 4 }}>
              <span style={{ display: "block", fontFamily: T.sans, fontSize: 10.5, letterSpacing: ".14em", textTransform: "uppercase", color: T.textMute, marginBottom: 8 }}>Horario de atención</span>
              <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                {OB_DAYS.map(([lbl, v]) => {
                  const s = sched[v] || { on: false, from: "10:00", to: "19:00" };
                  const setDay = patch => setSched({ ...sched, [v]: { ...s, ...patch } });
                  // Desplegables on-brand (en vez del selector nativo de hora, que se ve anticuado).
                  const wrap = { position: "relative", display: "inline-flex", alignItems: "center" };
                  const selTime = { appearance: "none", WebkitAppearance: "none", MozAppearance: "none", background: "rgba(255,255,255,.05)", border: "1px solid " + T.line, borderRadius: 9, padding: "8px 26px 8px 11px", fontFamily: T.sans, fontSize: 13, color: T.text, outline: "none", cursor: "pointer", width: 92 };
                  const caret = <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={T.textMute} strokeWidth="2.4" style={{ position: "absolute", right: 9, pointerEvents: "none" }}><path d="M6 9l6 6 6-6" /></svg>;
                  const timeSel = (val, key) => (
                    <span style={wrap}>
                      <select value={val} onChange={e => setDay({ [key]: e.target.value })} style={selTime}>
                        {OB_TIMES.map(t => <option key={t} value={t}>{t}</option>)}
                      </select>{caret}
                    </span>
                  );
                  return (
                    <div key={v} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <button onClick={() => setDay({ on: !s.on })} style={{ width: 54, flexShrink: 0, fontFamily: T.sans, fontSize: 11.5, fontWeight: 600, padding: "9px 0", borderRadius: 9, cursor: "pointer", background: s.on ? T.primaryBg : "transparent", color: s.on ? T.primaryText : T.textMute, border: "1px solid " + (s.on ? T.primaryBg : T.line) }}>{lbl}</button>
                      {s.on ? (
                        <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1 }}>
                          {timeSel(s.from, "from")}
                          <span style={{ color: T.textMute, fontSize: 12 }}>a</span>
                          {timeSel(s.to, "to")}
                        </div>
                      ) : <span style={{ flex: 1, fontFamily: T.sans, fontSize: 12, color: T.textFaint }}>Cerrado</span>}
                    </div>
                  );
                })}
              </div>
            </div>
          </>)}

          {step === 1 && (<>
            {field("Nombre del profesional", memName, setMemName, { ph: "Ej. Dra. Camila Soto" })}
            {field("Rol o especialidad", memRole, setMemRole, { ph: "Ej. Médico cirujano" })}
            <div style={{ fontFamily: T.sans, fontSize: 11, color: T.textMute, marginTop: 4 }}>¿Trabajas sola/o? Puedes dejarlo en blanco y configurarlo después.</div>
          </>)}

          {step === 2 && (<>
            {field("Gasto mensual en Meta Ads (CLP)", meta, setMeta, { type: "tel", inputMode: "numeric", only: "num", ph: "Ej. 300000" })}
            <div style={{ fontFamily: T.sans, fontSize: 11.5, color: T.textMute, lineHeight: 1.55, marginTop: 4 }}>Esto activa tu embudo de retorno (ROAS) en el panel. La conexión completa con tu cuenta de Meta la haces desde <b style={{ color: T.text }}>Marketing</b> cuando quieras.</div>
          </>)}
        </div>

        {/* Acciones */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 18 }}>
          {step > 0
            ? <button onClick={() => setStep(step - 1)} style={{ background: "none", border: "none", cursor: "pointer", fontFamily: T.sans, fontSize: 13, color: T.textMute }}>← Atrás</button>
            : <button onClick={finish} style={{ background: "none", border: "none", cursor: "pointer", fontFamily: T.sans, fontSize: 12.5, color: T.textMute }}>Saltar por ahora</button>}
          <div style={{ flex: 1 }} />
          <button onClick={next} disabled={!canNext || saving}
            style={{ background: canNext ? T.primaryBg : "rgba(255,255,255,.12)", color: canNext ? T.primaryText : T.textMute, border: "none", borderRadius: 11, padding: "13px 26px", fontFamily: T.sans, fontSize: 13.5, fontWeight: 600, cursor: canNext ? "pointer" : "default", letterSpacing: ".01em" }}>
            {last ? "Entrar al panel" : "Siguiente"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─────────── ACCESO SaaS (multi-clínica · Firebase) ─────────── */
/* Estilos del acceso (login, registro, recuperar, 2FA, plan inactivo). Van en un <style> propio y
   no en JC_Admin.html porque solo viven en estas pantallas: el resto del panel nunca los usa.
   Lenguaje: cristal esmerilado sobre el video de cumbres + Sora para los títulos (el resto del
   panel sigue en Marcellus/Jost — el acceso es la única pantalla con tipografía propia).
   Todo lo animado se apaga con prefers-reduced-motion al final del bloque. */
// El CSS del acceso vive en jc-proto/jc-theme.js (window.JCM_LOGIN_CSS) para que el panel MÓVIL
// use exactamente el mismo login sin duplicar el bloque.
const LOGIN_CSS = (typeof window !== "undefined" && window.JCM_LOGIN_CSS) || "";

/* Animación de "viaje a la cumbre" mientras se prepara el panel. Los mensajes avanzan cada 1,9 s y
   se detienen en el último: si Firestore tarda, es mejor quedarse en "Casi listo…" que mentir con
   un progreso que vuelve a empezar. */
function LoginTravel() {
  const MSGS = ["Verificando tu acceso…", "Cargando los datos de tu clínica…", "Preparando tu agenda…", "Casi listo…"];
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI(n => (n + 1 < MSGS.length ? n + 1 : n)), 1900);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="jcl-travel">
      <div className="jcl-rail">
        <span className="jcl-goal" aria-hidden="true">🏔️</span>
        <span className="jcl-rider" aria-hidden="true"><span className="jcl-bob">🚡</span></span>
      </div>
      <div className="jcl-steps" role="status" aria-live="polite">{MSGS[i]}</div>
    </div>
  );
}

// Fondo del login: se queda en el póster (sin video) si el sistema pide menos movimiento o si el
// dispositivo está en ahorro de datos. Se evalúa UNA vez: el login no debe cambiar a mitad de sesión.
const LOGIN_STILL = (function () {
  try {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
    var c = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    return !!(c && c.saveData);
  } catch (e) { return false; }
})();

function SaasGate() {
  const T = (window.JCTHEME && window.JCTHEME.editorial) || { bg: "#070707", surface: "#141414", line: "rgba(255,255,255,.14)", text: "#F2EDE6", textMute: "rgba(242,237,230,.6)", accent: "#B9C2CB", gold: "#B9C2CB", serif: "Cormorant Garamond, serif", sans: "Jost, sans-serif", primaryBg: "#F2EDE6", primaryText: "#070707" };
  const [phase, setPhase] = useState("loading"); // loading | auth | blocked | otp | migrate | onboarding | app
  const [view, setView] = useState("login");      // login | register | recover
  const [clinic, setClinic] = useState("");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [err, setErr] = useState(""); const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  // "entering" cubre el hueco entre que Firebase valida y que el panel monta: onAuth apaga busy de
  // inmediato, pero importAllWeb() puede tardar segundos y sin esto reaparecía el formulario.
  const [entering, setEntering] = useState(false);
  // 2FA por email (solo si JCSAAS_CONFIG.mfa === true): código en dispositivo nuevo.
  const [otpInfo, setOtpInfo] = useState(null); const [otpCode, setOtpCode] = useState(""); const [otpErr, setOtpErr] = useState("");
  const MFA_ON = !!(window.JCSAAS_CONFIG && window.JCSAAS_CONFIG.mfa === true);
  function devKey() { try { return "jcm_2fadev_" + (window.JCSAAS.currentClinicId() || ""); } catch (e) { return "jcm_2fadev_"; } }
  // Entrar al panel SIEMPRE, pase lo que pase con la importación de reservas web.
  // Antes se hacía `importAllWeb().finally(→ app)`: si esa lectura a Firestore no resolvía nunca
  // —no rechaza, se queda colgada: caché IndexedDB bloqueada entre pestañas, App Check sin token,
  // red que acepta la conexión y no responde— la pantalla "Entrando a tu panel" se eternizaba con
  // la sesión ya validada. El panel no puede depender de una lectura de red para montar: se entra
  // a los 6 s como máximo y la importación sigue por su cuenta (lo que traiga aparece igual).
  function enterPanel() {
    let done = false;
    const go = function () { if (!done) { done = true; setPhase("app"); } };
    setTimeout(go, 6000);
    try { importAllWeb().finally(go); } catch (e) { go(); }
  }
  function proceed() {
    setEntering(true);
    // Nada de la preparación previa puede dejar al usuario fuera: si algo revienta (localStorage
    // lleno, datos corruptos), se entra igual en vez de quedarse en la pantalla de carga.
    try {
      if (window.JCSAAS.isFreshClinic() && window.JCSAAS.hasLegacyData()) { setPhase("migrate"); return; }
      scopeClinicData();
      if (!window.JCM_BASE && !(window.DB && window.DB.get("onboarded_v1"))) { setPhase("onboarding"); return; }
    } catch (e) {
      try { console.error("[login] falló la preparación del panel, se entra igual:", e); } catch (_) {}
      setPhase("app"); return;
    }
    enterPanel();
  }
  function otpSend() {
    setOtpErr(""); setOtpCode("");
    window.mediqueOtp("send", {}).then(function (r) {
      if (r && r.ok) setOtpInfo(r);
      else setOtpErr((r && r.error) || "No se pudo enviar el código.");
    });
  }
  function otpVerify() {
    if (!otpInfo) return;
    setOtpErr("");
    window.mediqueOtp("verify", { code: otpCode.trim(), exp: otpInfo.exp, sig: otpInfo.sig }).then(function (r) {
      if (r && r.ok && r.device) {
        // Con el navegador lleno, localStorage.setItem fallaba callado y el equipo nunca quedaba
        // "de confianza": pedía el código en CADA entrada. jcmStoreSet con prioridad hace sitio.
        try { if (window.jcmStoreSet) window.jcmStoreSet(devKey(), r.device, true); else localStorage.setItem(devKey(), r.device); } catch (e) {}
        proceed();
      }
      else setOtpErr((r && r.error) || "Código incorrecto.");
    });
  }

  useEffect(() => {
    window.JCSAAS.onAuth(payload => {
      setBusy(false); // cualquier resultado de auth debe liberar el botón "Entrando…"
      if (!payload) { setPhase("auth"); return; }
      if (payload.incomplete) {
        setPhase("auth");
        setErr("Tu cuenta no tiene una clínica asociada todavía. Escríbenos por WhatsApp para activarla.");
        return;
      }
      const a = window.JCSAAS.access();
      if (!a.ok) { setPhase("blocked"); return; }
      // 2FA: si está activa y este dispositivo no es de confianza, pedir código por email.
      if (MFA_ON) {
        let dev = ""; try { dev = (window.jcmStoreGet ? window.jcmStoreGet(devKey()) : localStorage.getItem(devKey())) || ""; } catch (e) {}
        // SEG · Antes CUALQUIER resultado no-ok caía en proceed(): bastaba con que la petición a
        // /api/otp fallara (o que el atacante la bloqueara desde devtools) para saltarse el 2FA.
        // Ahora se distinguen los dos casos:
        //  · "no configurado" (falta OTP_SECRET en Vercel) → se deja pasar A PROPÓSITO, para no
        //    dejar a nadie afuera, pero se avisa fuerte en consola. Es una decisión de despliegue.
        //  · fallo transitorio (red, 5xx) → NO se pasa: se vuelve al login para reintentar.
        // OJO — límite conocido: este control es de UI. El OTP corre DESPUÉS de
        // signInWithEmailAndPassword, así que la sesión de Firebase ya es válida y las reglas ya
        // conceden acceso: quien tenga la contraseña puede leer datos desde la consola sin pasar
        // por esta pantalla. El 2FA real exige un custom claim verificado en firestore.rules.
        window.mediqueOtp("check", { device: dev }).then(function (r) {
          if (r && r.ok && r.trusted) { proceed(); }
          else if (r && r.ok) { setPhase("otp"); otpSend(); }   // configurado pero dispositivo nuevo
          else if (r && r.configured === false) {
            console.error("[2FA] /api/otp no está configurado (falta OTP_SECRET): el segundo factor NO se está aplicando.");
            proceed();
          } else {
            setPhase("auth");
            setErr("No pudimos verificar el segundo factor. Revisa tu conexión e inténtalo de nuevo.");
          }
        }).catch(function () {
          setPhase("auth");
          setErr("No pudimos verificar el segundo factor. Revisa tu conexión e inténtalo de nuevo.");
        });
        return;
      }
      proceed();
    });
    const t = setTimeout(() => setPhase(p => p === "loading" ? "auth" : p), 9000);
    return () => clearTimeout(t);
  }, []);

  async function doLogin() {
    setErr(""); setBusy(true);
    try {
      await window.JCSAAS.login(email, pass);
      // Respaldo: si onAuth no resuelve en 8 s (red/Firestore lento), no dejar el botón pegado.
      setTimeout(() => setBusy(b => { if (b) setErr("Está tardando más de lo normal. Intenta de nuevo."); return false; }), 8000);
    } catch (e) { setErr(authMsg(e)); setBusy(false); }
  }
  async function doRegister() { setErr(""); setBusy(true); try { await window.JCSAAS.register({ clinicName: clinic, email, password: pass }); } catch (e) { setErr(e && e.msg ? e.msg : authMsg(e)); setBusy(false); } }
  async function doRecover() { setErr(""); setMsg(""); setBusy(true); try { await window.JCSAAS.resetPassword(email); setMsg("Te enviamos un correo para restablecer tu contraseña."); } catch (e) { setErr(authMsg(e)); } setBusy(false); }
  async function doMigrate(importing) {
    setBusy(true);
    if (importing) { try { await window.JCSAAS.migrateLocal(); } catch (e) {} }
    setBusy(false); try { scopeClinicData(); } catch (e) {} enterPanel();
  }
  function authMsg(e) {
    const c = (e && e.code) || "";
    if (c.indexOf("email-already-in-use") >= 0) return "Ese correo ya tiene una cuenta. Inicia sesión.";
    if (c.indexOf("invalid-credential") >= 0 || c.indexOf("wrong-password") >= 0 || c.indexOf("user-not-found") >= 0) return "Correo o contraseña incorrectos.";
    if (c.indexOf("invalid-email") >= 0) return "El correo no es válido.";
    if (c.indexOf("weak-password") >= 0) return "La contraseña debe tener al menos 6 caracteres.";
    if (c.indexOf("too-many-requests") >= 0) return "Demasiados intentos. Espera unos minutos.";
    if (c.indexOf("network") >= 0) return "Sin conexión. Revisa tu internet.";
    if (c.indexOf("configuration-not-found") >= 0) return "Falta habilitar Correo/contraseña en Firebase.";
    return "No se pudo completar. Intenta nuevamente.";
  }

  if (phase === "app") return <AdminApp />;
  if (phase === "onboarding") return <OnboardingWizard T={T} onDone={() => { try { importAllWeb(); } catch (e) {} setPhase("app"); }} />;

  const pBtn = (label, onClick, disabled) => (<button className="jcl-btn" onClick={onClick} disabled={disabled}>{label}</button>);
  const gBtn = (label, onClick) => (<button className="jcl-ghost" onClick={onClick}>{label}</button>);
  const link = (label, onClick) => (<button className="jcl-link" onClick={onClick}>{label}</button>);
  // Fondo del acceso: video de cumbres en loop bajo el mismo velo oscuro del panel "lux".
  // El póster (primer fotograma del video) va como background del contenedor: pinta al instante,
  // cubre la descarga del mp4 y queda de fondo fijo si el video no carga o si LOGIN_STILL lo apaga.
  // La tarjeta lleva key={title}: al cambiar de vista (login → registro → recuperar) se remonta y
  // vuelve a entrar animada. El video queda FUERA de la tarjeta, así que nunca se reinicia.
  const wrap = (title, subtitle, body, footer) => (
    <div className="jcl-stage" style={{ backgroundImage: "url('/assets/login-cumbres.jpg')", backgroundColor: T.bg }}>
      <style dangerouslySetInnerHTML={{ __html: LOGIN_CSS }} />
      {!LOGIN_STILL && (
        <video className="jcl-video" autoPlay muted loop playsInline preload="auto" aria-hidden="true" tabIndex={-1} poster="/assets/login-cumbres.jpg">
          <source src="/assets/login-cumbres.mp4" type="video/mp4" />
        </video>
      )}
      {/* Velo más suave que el de la foto original (.76→.90): el video ya es una escena nocturna y
          con el velo antiguo la montaña quedaba casi negra. El cristal sostiene la legibilidad. */}
      <div className="jcl-veil" />
      <div className="jcl-halo" />
      <div className="jcl-card" key={title}>
        <div className="jcl-sheen" />
        <div className="jcl-st jcl-eyebrow" style={{ animationDelay: ".05s" }}>Medique · Panel clínico</div>
        <h1 className="jcl-st jcl-title" style={{ animationDelay: ".12s" }}>{title}</h1>
        <p className="jcl-st jcl-sub" style={{ animationDelay: ".18s" }}>{subtitle}</p>
        <div className="jcl-st" style={{ animationDelay: ".24s" }}>{body}</div>
        <div className="jcl-st jcl-foot" style={{ animationDelay: ".3s" }}>{footer}</div>
      </div>
    </div>
  );

  if (phase === "loading") return wrap("Conectando…", "Estamos verificando tu sesión.", <LoginTravel />, null);

  if (phase === "otp") {
    return wrap("Verifica que eres tú", otpInfo
      ? ("Es la primera vez que entras desde este dispositivo. Te enviamos un código de 6 dígitos a " + (otpInfo.email || "tu correo") + ".")
      : "Enviando un código de verificación a tu correo…",
      <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
        <input value={otpCode} autoFocus onChange={e => { setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6)); setOtpErr(""); }}
          onKeyDown={e => { if (e.key === "Enter" && otpCode.length === 6) otpVerify(); }} inputMode="numeric" placeholder="······"
          data-nocap="" className="jcl-in jcl-otp" />
        {otpErr && <div className="jcl-err">{otpErr}</div>}
        {pBtn("Verificar y entrar", otpVerify, otpCode.length !== 6)}
        <div style={{ textAlign: "center" }}>{link("Reenviar código", otpSend)}</div>
      </div>,
      link("Cerrar sesión", () => window.JCSAAS.logout()));
  }

  if (phase === "migrate") {
    const cn = (window.JCSAAS.currentClinic() || {}).name || "tu clínica";
    return wrap("Importar tus datos", "Detectamos datos de una clínica guardados en este equipo. ¿Quieres importarlos a " + cn + "? (agenda, pacientes, caja, inventario, configuración…)",
      <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
        {pBtn(busy ? "Importando…" : "Sí, importar mis datos", () => doMigrate(true), busy)}
        {gBtn("Empezar desde cero", () => doMigrate(false))}
      </div>, null);
  }

  if (phase === "blocked") {
    const a = window.JCSAAS.access();
    // Cuenta recién creada: en revisión hasta que el super-admin la apruebe en /admin.
    if (a.status === "pending") {
      return wrap("Cuenta en revisión", "¡Gracias por registrar tu clínica! Tu cuenta quedó creada y está pendiente de aprobación. Te avisaremos apenas la activemos (suele ser muy rápido).",
        <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
          <a href={"https://wa.me/56997880877?text=" + encodeURIComponent("Hola, acabo de registrar mi clínica en Medique y quiero solicitar acceso a mi cuenta.")} target="_blank" rel="noopener" style={{ textDecoration: "none", display: "block", textAlign: "center" }}>{pBtn("Solicitar acceso por WhatsApp", () => {}, false)}</a>
          {link("Cerrar sesión", () => window.JCSAAS.logout())}
        </div>, null);
    }
    if (a.status === "rejected") {
      return wrap("Solicitud no aprobada", "Tu solicitud de cuenta no fue aprobada. Si crees que es un error, contáctanos por WhatsApp.",
        <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
          <a href={"https://wa.me/56997880877?text=" + encodeURIComponent("Hola, mi solicitud de cuenta en Medique no fue aprobada y quiero consultar.")} target="_blank" rel="noopener" style={{ textDecoration: "none" }}>{pBtn("Contactar por WhatsApp", () => {}, false)}</a>
          {link("Cerrar sesión", () => window.JCSAAS.logout())}
        </div>, null);
    }
    const txt = a.status === "trial_expired" ? "Tu prueba gratuita de 14 días terminó." : (a.status === "suspended" ? "Tu cuenta está suspendida." : "Tu plan no está activo.");
    return wrap("Plan inactivo", txt + " Para reactivar el acceso, escríbenos por WhatsApp y activamos tu plan.",
      <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
        <a href={"https://wa.me/56997880877?text=" + encodeURIComponent("Hola, quiero activar el plan de mi clínica en el panel.")} target="_blank" rel="noopener" style={{ textDecoration: "none" }}>{pBtn("Activar por WhatsApp", () => {}, false)}</a>
        {link("Cerrar sesión", () => window.JCSAAS.logout())}
      </div>, null);
  }

  // Viaje a la cumbre: desde que se aprieta "Entrar" (busy) hasta que el panel monta (entering).
  // Va DESPUÉS de los phase checks, así que migrate/otp/blocked/onboarding siguen mandando.
  if (entering || (busy && view === "login")) {
    return wrap("Entrando a tu panel", "Estamos dejando todo listo para ti.", <LoginTravel />, null);
  }

  if (view === "register") {
    return wrap("Crea tu clínica", "Tu cuenta queda en revisión y la aprobamos a la brevedad. Luego tienes 14 días de prueba gratis, sin tarjeta.",
      <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
        <input value={clinic} autoFocus onChange={e => setClinic(e.target.value)} placeholder="Nombre de la clínica" className="jcl-in" />
        <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Correo" inputMode="email" autoComplete="email" data-nocap="" className="jcl-in" />
        <input type="password" value={pass} onChange={e => setPass(e.target.value)} onKeyDown={e => { if (e.key === "Enter") doRegister(); }} placeholder="Contraseña (mín. 6)" autoComplete="new-password" className="jcl-in" />
        {err && <div className="jcl-err">{err}</div>}
        {pBtn(busy ? "Creando…" : "Crear cuenta y empezar", doRegister, busy || !clinic || !email || !pass)}
        <div className="jcl-fine">
          Al crear tu cuenta aceptas los <a href="/terminos" target="_blank" rel="noopener">Términos de Servicio</a> y la <a href="/privacidad" target="_blank" rel="noopener">Política de Privacidad</a>.
        </div>
      </div>,
      <span style={{ fontFamily: T.sans, fontSize: 12, color: T.textMute }}>¿Ya tienes cuenta? {link("Inicia sesión", () => { setView("login"); setErr(""); })}</span>);
  }
  if (view === "recover") {
    return wrap("Recuperar contraseña", "Te enviaremos un enlace a tu correo para restablecerla.",
      <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
        <input value={email} autoFocus onChange={e => setEmail(e.target.value)} placeholder="Correo de tu cuenta" inputMode="email" data-nocap="" className="jcl-in" />
        {err && <div className="jcl-err">{err}</div>}
        {msg && <div className="jcl-ok">{msg}</div>}
        {pBtn(busy ? "Enviando…" : "Enviar enlace", doRecover, busy || !email)}
      </div>,
      link("← Volver", () => { setView("login"); setErr(""); setMsg(""); }));
  }
  return wrap("Iniciar sesión", "Entra al panel de tu clínica.",
    <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
      <input value={email} autoFocus onChange={e => setEmail(e.target.value)} placeholder="Correo" inputMode="email" autoComplete="email" data-nocap="" className="jcl-in" />
      <input type="password" value={pass} onChange={e => setPass(e.target.value)} onKeyDown={e => { if (e.key === "Enter") doLogin(); }} placeholder="Contraseña" autoComplete="current-password" className="jcl-in" />
      {err && <div className="jcl-err">{err}</div>}
      {pBtn(busy ? "Entrando…" : "Entrar", doLogin, busy || !email || !pass)}
      <div style={{ textAlign: "center" }}>{link("¿Olvidaste tu contraseña?", () => { setView("recover"); setErr(""); })}</div>
    </div>,
    <span style={{ fontFamily: T.sans, fontSize: 12, color: T.textMute }}>¿Clínica nueva? {link("Crear cuenta (14 días gratis)", () => { setView("register"); setErr(""); })}</span>);
}

Object.assign(window, { AdminGate, SaasGate });

// ALTO-08: ErrorBoundary global. Sin esto, si CUALQUIER componente lanza en render (un .map sobre
// algo que no es array, JSON corrupto de la clínica, etc.), React 18 desmonta TODO el árbol →
// pantalla en blanco sin recuperación salvo recargar. Aquí lo atrapamos y mostramos un aviso con
// botón de recargar (los datos ya guardados no se pierden).
class JCErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { failed: false }; }
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error, info) { try { console.error("[JCM] Error de render:", error, info); } catch (e) {} }
  render() {
    if (this.state.failed) return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, fontFamily: "-apple-system,'Segoe UI',Arial,sans-serif", textAlign: "center", background: "#0E131B" }}>
        <div style={{ maxWidth: 420 }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>⚠</div>
          <h2 style={{ fontSize: 18, margin: "0 0 8px", color: "#fff" }}>Algo se interrumpió</h2>
          <p style={{ fontSize: 13, color: "#aab", lineHeight: 1.6, margin: "0 0 18px" }}>La vista tuvo un problema al cargar. Tus datos guardados están a salvo. Recarga la página para continuar.</p>
          <button onClick={() => { try { window.location.reload(); } catch (e) {} }} style={{ fontFamily: "inherit", fontSize: 12, fontWeight: 600, letterSpacing: ".08em", textTransform: "uppercase", padding: "12px 22px", borderRadius: 6, border: "none", cursor: "pointer", background: "#C9A227", color: "#111" }}>Recargar</button>
        </div>
      </div>
    );
    return this.props.children;
  }
}
// ALTO-08: red de captura global para errores async / event handlers / promesas rechazadas
// (que el ErrorBoundary NO atrapa), para que dejen rastro en consola en vez de pasar mudos.
try {
  window.addEventListener("error", function (e) { try { console.error("[JCM] error global:", e && (e.error || e.message)); } catch (_) {} });
  window.addEventListener("unhandledrejection", function (e) { try { console.error("[JCM] promesa sin manejar:", e && e.reason); } catch (_) {} });
} catch (e) {}

ReactDOM.createRoot(document.getElementById("root")).render(
  <JCErrorBoundary>
    {(window.JCSAAS && window.JCSAAS.enabled) ? <SaasGate /> : <AdminGate />}
  </JCErrorBoundary>
);
