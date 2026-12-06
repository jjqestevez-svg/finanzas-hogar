// =====================================================================
//  FINANZAS HOGAR · Interfaz
// =====================================================================
import * as C from './core.js';
import { SupabaseStore, DemoStore, DEMO_PASS } from './data.js';
import { I } from './icons.js';
import * as Sec from './security.js';
import * as N from './nugget.js';

const { esc, clp, pct, mesLabel, COMUN } = C;
const CFG = window.FH_CONFIG || {};
const $ = (s, r = document) => r.querySelector(s);

const S = {
  store: null, db: null, yo: null, mes: C.mesActual(), tab: 'inicio', sub: null,
  rates: null, ratesCache: {}, totales: {}, filtroCostos: 'activos', busy: false,
};

// ---------------------------------------------------------------------
//  Utilidades de UI
// ---------------------------------------------------------------------
function toast(msg, bad = false) {
  const t = $('#toast');
  t.textContent = (bad ? '' : '🐾 ') + msg; t.className = 'toast' + (bad ? ' bad' : ''); t.hidden = false;
  clearTimeout(toast._t); toast._t = setTimeout(() => { t.hidden = true; }, bad ? 5000 : 2800);
}
function aplicarAnchos(root = document) {
  root.querySelectorAll('[data-w]').forEach((el) => { el.style.width = Math.max(0, Math.min(100, Number(el.dataset.w))) + '%'; });
}
function abrirSheet(html) {
  const w = $('#sheet-wrap'); const s = $('#sheet');
  s.innerHTML = `<div class="grab"></div>${html}`;
  w.hidden = false; aplicarAnchos(s);
  document.body.style.overflow = 'hidden';
  const f = s.querySelector('input:not([type=hidden]):not([type=file]):not([type=checkbox]), select, textarea');
  if (f && window.innerWidth > 700) f.focus();
}
function cerrarSheet() { $('#sheet-wrap').hidden = true; $('#sheet').innerHTML = ''; document.body.style.overflow = ''; }
const sheetHead = (t, sub = '') => `<div class="sheet-h"><div><h2>${esc(t)}</h2>${sub ? `<small>${esc(sub)}</small>` : ''}</div><button class="icon-btn flat" data-a="cerrarSheet" aria-label="Cerrar">${I.x}</button></div>`;

const miembro = (id) => S.db.miembros.find((m) => m.id === id);
const nombre = (id) => (id === COMUN ? (S.db.ajustes.nombre_cuenta || 'Cuenta común') : miembro(id)?.nombre || '¿?');
function av(id, cls = '') {
  if (id === COMUN) return `<span class="av ccomun ${cls}" title="Cuenta común">${I.bank}</span>`;
  const m = miembro(id);
  return `<span class="av c${m?.color ?? 7} ${cls}" title="${esc(m?.nombre)}">${esc((m?.nombre || '?')[0])}</span>`;
}
const activos = () => S.db.miembros.filter((m) => m.activo !== false);
const categorias = () => (S.db.ajustes.categorias?.length ? S.db.ajustes.categorias : C.CATEGORIAS_BASE);
const mesCerrado = (mes) => S.db.cierres.some((c) => c.mes === mes);
const esAdmin = () => S.yo?.rol === 'admin';
const solicitudesPendientes = () => (esAdmin() ? S.db.solicitudes.filter((x) => x.estado === 'pendiente') : []);
const representa = (id) => id === S.yo.id || (id === COMUN && (!S.db.ajustes.admin_cuenta || S.db.ajustes.admin_cuenta === S.yo.id));
const misLiquidaciones = () => ({
  pagar: S.db.liquidaciones.filter((l) => l.estado === 'pendiente' && representa(l.de)),
  confirmar: S.db.liquidaciones.filter((l) => l.estado === 'informada' && representa(l.a)),
});
const puedeVerIngresos = (id) => id === S.yo.id || miembro(id)?.compartir_ingresos !== false;
const fechaTxt = (f) => (f ? new Date(String(f).length === 10 ? f + 'T12:00:00' : f).toLocaleDateString('es-CL', { day: 'numeric', month: 'short' }) : '');
const fechaHora = (f) => new Date(f).toLocaleString('es-CL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
function tiempoRestante(iso) {
  if (!iso) return '';
  const ms = new Date(iso) - new Date();
  if (ms <= 0) return 'plazo vencido';
  const h = Math.round(ms / 3600000);
  return h >= 48 ? `quedan ${Math.round(h / 24)} días` : `quedan ${h} h`;
}
function defaultFecha(mes) { return mes === C.mesActual() ? C.hoyISO() : `${mes}-${String(Math.min(C.ultimoDiaDelMes(mes), 28)).padStart(2, '0')}`; }

// UF y dólar del día: se cargan una vez al día en el servidor y se guardan en la base.
// La app arranca con los últimos valores guardados en el teléfono y nunca espera al Banco Central.
function ratesGuardados() { try { return JSON.parse(localStorage.getItem('fh.rates')) || null; } catch { return null; } }
function fijarRates(r) {
  if (!r || !(Number(r.uf) > 0) || !(Number(r.usd) > 0)) return false;
  S.rates = { ...r, uf: Number(r.uf), usd: Number(r.usd) };
  if (r.fecha) S.ratesCache[r.fecha] = S.rates;
  try { localStorage.setItem('fh.rates', JSON.stringify(S.rates)); } catch { /* sin almacenamiento */ }
  return true;
}
function actualizarRates() {
  const ind = S.db?.indicadores?.[0];
  if (ind) fijarRates(ind);
  if (S.rates?.fecha === C.hoyISO()) return;
  // aún no están los del día (o la base no los tiene): se piden en segundo plano, sin bloquear
  S.store.fn('indicadores', { query: { fecha: C.hoyISO() } })
    .then((r) => { if (fijarRates(r) && S.db) render(); })
    .catch(() => {});
}
async function ratesDe(fecha) {
  if (S.ratesCache[fecha]) return S.ratesCache[fecha];
  try {
    const r = await S.store.fn('indicadores', { query: { fecha } });
    S.ratesCache[fecha] = r; return r;
  } catch { return S.rates; }
}

async function log(objeto_tipo, objeto_id, accion, detalle = null) {
  try { await S.store.insert('historial', { objeto_tipo, objeto_id: objeto_id ? String(objeto_id) : null, accion, detalle, miembro_id: S.yo.id }); }
  catch (e) { console.warn('historial', e.message); }
}
const BOT_EVENTOS = {
  costo_nuevo: ['🧾 Nuevo costo para aprobar: ', 'aprobar'], emergencia: ['🚨 Gasto de emergencia registrado: ', 'costos'],
  prestamo: ['🤝 Nueva solicitud de préstamo: ', 'prestamos'], rechazo: ['🙀 Se rechazó una propuesta: ', 'aprobar'],
  cierre: ['✅ Mes cerrado: ', 'balance'], recordatorio: ['⏰ ', 'inicio'], tope_bolsa: ['🛒 ', 'costos'],
};
function notificar(evento, detalle) {
  const b = BOT_EVENTOS[evento];
  if (b) nuggetDice(b[0] + String(detalle || '').slice(0, 300), b[1]);
  if (S.db.ajustes.notificar === false) return;
  S.store.fn('notificar', { body: { evento, detalle } }).catch(() => {});
}

async function recargar() {
  // datos y totales de ingresos en paralelo (antes iban uno tras otro)
  const [db] = await Promise.all([S.store.loadAll(), cargarTotales(S.mes).catch(() => null)]);
  S.db = db;
  S.yo = S.db.miembros.find((m) => m.id === S.session.userId && m.activo !== false);
  if (!S.yo) { const e = new Error('Acceso pendiente'); e.pendiente = true; throw e; }
}
async function cargarTotales(mes) {
  const [a, b] = await Promise.all([S.store.totales(mes), S.store.totales(C.addMes(mes, -1))]);
  S.totales[mes] = a; S.totales[C.addMes(mes, -1)] = b;
}
async function guardar(fn, okMsg) {
  if (S.busy) return;
  S.busy = true;
  const btn = $('#sheet button[type=submit]');
  const txt = btn?.innerHTML;
  if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spinner"></span>'; }
  try {
    await fn();
    await recargar();
    cerrarSheet();
    if (okMsg) toast(okMsg);
    render();
    return true;
  } catch (e) {
    toast(e.message || 'Ocurrió un error', true);
    if (btn) { btn.disabled = false; btn.innerHTML = txt; }
    return false;
  } finally { S.busy = false; }
}

function balance(mes = S.mes) {
  const cierre = S.db.cierres.find((c) => c.mes === mes);
  if (cierre) return { ...cierre.snapshot, fuente: 'cierre', cierre };
  return C.calcularMes(S.db, mes, S.rates, S.totales[mes] || {});
}

// ---------------------------------------------------------------------
//  Arranque
// ---------------------------------------------------------------------
async function boot() {
  const prod = CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY;
  try {
    S.store = prod ? new SupabaseStore(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY) : new DemoStore();
  } catch (e) {
    $('#app').innerHTML = `<div class="auth"><div class="alert bad">${I.alert}<span>No se pudo iniciar: ${esc(e.message)}</span></div></div>`;
    return;
  }
  S.store.onAuth((ev) => {
    if (ev === 'PASSWORD_RECOVERY') setTimeout(() => sheetNuevaClave(true), 300);
    if (ev === 'SIGNED_OUT') { S.session = null; vistaLogin(); }
  });
  registrarSW();
  leerHash();
  S.rates = ratesGuardados();
  S.session = await S.store.session();
  if (S.session && Sec.sesionNoRecordadaExpirada(S.session.userId)) { await S.store.logout(); S.session = null; }
  if (!S.session) return vistaLogin();
  if (Sec.tienePin(S.session.userId)) return vistaBloqueo();
  await entrar();
}

async function entrar() {
  $('#app').innerHTML = `<div class="boot">${N.gatitoAnimado()}</div>`;
  try {
    await recargar();
  } catch (e) {
    if (e.pendiente) return vistaEspera();
    $('#app').innerHTML = `<div class="auth"><div class="alert bad">${I.alert}<span>${esc(e.message)}</span></div><button class="btn" data-a="salir">Cerrar sesión</button></div>`;
    return;
  }
  actualizarRates();
  Sec.recordarPerfil({ email: S.yo.email, nombre: S.yo.nombre, color: S.yo.color });
  Sec.iniciarAutobloqueo(S.session.userId, () => vistaBloqueo());
  await procesarTacitos();
  S.store.suscribirMensajes(onMensaje);
  render();
  if (!Sec.tienePin(S.yo.id) && !Sec.pinOfrecido(S.yo.id)) setTimeout(sheetOfrecerPin, 600);
}

// Aprobación tácita: si venció el plazo y nadie rechazó, se aprueba
async function procesarTacitos() {
  let cambios = 0;
  for (const c of S.db.costos.filter((x) => x.estado === 'pendiente')) {
    const v = C.estadoVotacion(c, 'costo', S.db.votos, S.db.miembros);
    if (v.aprobable) {
      try { await S.store.update('costos', c.id, { estado: 'aprobado' }); await log('costo', c.id, v.tacito ? 'Aprobado tácitamente (plazo vencido sin rechazos)' : 'Aprobado por todos', { nombre: c.nombre }); cambios++; } catch { /* otro miembro ya lo hizo */ }
    }
  }
  for (const p of S.db.prestamos.filter((x) => x.estado === 'pendiente')) {
    const v = C.estadoVotacion(p, 'prestamo', S.db.votos, S.db.miembros);
    if (v.aprobable) {
      try { await S.store.update('prestamos', p.id, { estado: 'aprobado', mes_desembolso: C.mesActual() }); await log('prestamo', p.id, v.tacito ? 'Préstamo aprobado tácitamente' : 'Préstamo aprobado', { monto: p.monto }); cambios++; } catch { /* */ }
    }
  }
  if (cambios) await recargar();
}

// ---------------------------------------------------------------------
//  Login, PIN y bloqueo
// ---------------------------------------------------------------------
function vistaLogin(emailPref = '', modo = 'login') {
  if (modo === 'registro') return vistaRegistro();
  const perfiles = Sec.perfiles();
  const demo = S.store.modo === 'demo';
  const sel = emailPref || perfiles[0]?.email || '';
  $('#app').innerHTML = `
  ${demo ? '<div class="demo-banner">MODO DEMO · datos de ejemplo guardados solo en este navegador</div>' : ''}
  <div class="auth">
    ${N.nugget('hola', { tam: 'xl', anim: 'flotar', globo: '¡Miau! Bienvenido a NuggetApp 🐾' })}
    <h1 class="marca">Nugget<b>App</b></h1>
    <p class="sub">Las finanzas de la familia ${esc(CFG.NOMBRE_HOGAR || '')}</p>
    ${perfiles.length ? `<div class="perfiles">${perfiles.map((p) => `
      <button type="button" class="perfil ${p.email === sel ? 'sel' : ''}" data-a="elegirPerfil" data-email="${esc(p.email)}">
        <span class="av lg c${Number(p.color) || 0}">${esc((p.nombre || '?')[0])}</span><b>${esc(p.nombre)}</b><small>${esc(p.email)}</small>
      </button>`).join('')}</div>` : ''}
    <form data-form="login" class="card" autocomplete="on">
      <label class="f">Correo<input type="email" name="email" required autocomplete="username" value="${esc(sel)}" inputmode="email"></label>
      <label class="f">Contraseña<input type="password" name="password" required autocomplete="current-password" minlength="6"></label>
      <label class="check"><input type="checkbox" name="recordar" checked> Recordarme en este dispositivo</label>
      <button class="btn block" type="submit">${I.lock} Ingresar</button>
      <button class="btn ghost block" type="button" data-a="olvideClave">Olvidé mi contraseña</button>
    </form>
    <button class="btn sec block" type="button" data-a="irRegistro">${I.users} ¿Primera vez? Solicitar acceso</button>
    ${demo ? `<div class="alert info">${I.info}<span>Para probar: <b>beatriz@demo.cl</b>, <b>pablo@demo.cl</b> o <b>juan@demo.cl</b> (administrador) con la clave <b>${DEMO_PASS}</b>. También puedes crear una cuenta nueva y aprobarla entrando como Juan.</span></div>` : ''}
    <p class="muted u-center"><small>${I.shield} Conexión cifrada · datos protegidos por usuario</small></p>
  </div>`;
}

function vistaRegistro() {
  $('#app').innerHTML = `
  ${S.store.modo === 'demo' ? '<div class="demo-banner">MODO DEMO · datos de ejemplo guardados solo en este navegador</div>' : ''}
  <div class="auth">
    ${N.nugget('curioso', { tam: 'lg', anim: 'ladeo', globo: '¿Y tú quién eres? 👀' })}
    <h1>Solicitar acceso</h1>
    <p class="sub">Crea tu cuenta. El administrador del hogar debe aprobarla antes de que puedas ver los datos.</p>
    <form data-form="registro" class="card" autocomplete="on">
      <label class="f">Tu nombre<input type="text" name="nombre" required maxlength="60" autocomplete="given-name"></label>
      <label class="f">Correo<input type="email" name="email" required autocomplete="username" inputmode="email"></label>
      <label class="f">Contraseña<small>Mínimo 10 caracteres</small><input type="password" name="password" required minlength="10" autocomplete="new-password"></label>
      <label class="f">Repite la contraseña<input type="password" name="password2" required minlength="10" autocomplete="new-password"></label>
      <label class="f">Mensaje para el administrador (opcional)<textarea name="mensaje" maxlength="300" placeholder="Ej: Soy Pablo, tu hermano"></textarea></label>
      <button class="btn block" type="submit">${I.check} Crear cuenta y pedir acceso</button>
    </form>
    <button class="btn ghost block" type="button" data-a="irLogin">Ya tengo cuenta: ingresar</button>
  </div>`;
}
async function onRegistro(fd) {
  const btn = $('form[data-form=registro] button[type=submit]');
  if (fd.get('password') !== fd.get('password2')) return toast('Las contraseñas no coinciden', true);
  btn.disabled = true;
  try {
    if (!Sec.permitirIntento()) throw new Error('Demasiados intentos. Espera un minuto.');
    const datos = { nombre: fd.get('nombre').trim(), email: fd.get('email').trim(), password: fd.get('password'), mensaje: String(fd.get('mensaje') || '').trim().slice(0, 300) };
    const ses = await S.store.signUp(datos);
    if (!ses) {
      $('#app').innerHTML = `<div class="auth">${N.nugget('mira', { tam: 'lg', globo: 'Te mandé un correo 📬' })}<h1>Revisa tu correo</h1>
        <p class="sub">Te enviamos un enlace a <b>${esc(datos.email)}</b> para confirmar tu cuenta. Después vuelve aquí e ingresa: tu solicitud se enviará al administrador.</p>
        <button class="btn block" data-a="irLogin">Ir a ingresar</button></div>`;
      return;
    }
    S.session = ses;
    await entrar();
  } catch (e) { toast(e.message, true); btn.disabled = false; }
}

// Pantalla para quien tiene cuenta pero aún no es integrante aprobado
async function vistaEspera() {
  Sec.detenerAutobloqueo();
  const uidYo = S.session.userId;
  let sol = (S.db?.solicitudes || []).find((x) => x.id === uidYo);
  if (!sol) {
    // primera vez que entra: se crea la solicitud con los datos del registro
    try {
      sol = await S.store.insert('solicitudes', {
        id: uidYo, email: S.session.email, nombre: (S.session.nombre || S.session.email.split('@')[0]).slice(0, 60),
        mensaje: S.session.mensaje || null, estado: 'pendiente',
      });
      S.store.fn('acceso', { body: { accion: 'solicitar' } }).catch(() => {});
    } catch (e) {
      $('#app').innerHTML = `<div class="auth"><div class="alert bad">${I.alert}<span>No se pudo enviar tu solicitud: ${esc(e.message)}</span></div><button class="btn" data-a="salir">Cerrar sesión</button></div>`;
      return;
    }
  }
  const txt = {
    pendiente: ['Solicitud enviada', `Hola ${esc(sol.nombre)}. El administrador del hogar recibió tu solicitud y debe aprobarla. Te avisaremos por correo; mientras tanto no puedes ver los datos del hogar.`, 'info'],
    rechazada: ['Solicitud no aprobada', 'El administrador no aprobó tu acceso. Si crees que es un error, contáctalo directamente.', 'bad'],
    aprobada: ['Acceso desactivado', 'Tu acceso al hogar fue desactivado por el administrador.', 'warn'],
  }[sol.estado] || ['Acceso pendiente', '', 'info'];
  $('#app').innerHTML = `
  ${S.store.modo === 'demo' ? '<div class="demo-banner">MODO DEMO · datos de ejemplo guardados solo en este navegador</div>' : ''}
  <div class="auth">
    ${N.nugget(sol.estado === 'pendiente' ? 'pensando' : 'sofa', { tam: 'lg', anim: sol.estado === 'pendiente' ? 'respirar' : 'flotar', globo: sol.estado === 'pendiente' ? 'Nugget está revisando tu solicitud… 🧐' : '' })}
    <h1>${txt[0]}</h1>
    <div class="alert ${txt[2]}">${sol.estado === 'pendiente' ? I.clock : I.alert}<span>${txt[1]}</span></div>
    <p class="muted u-center"><small>Cuenta: ${esc(S.session.email)}</small></p>
    ${sol.estado === 'pendiente' ? `<button class="btn block" data-a="revisarAcceso">${I.check} Ya me aprobaron: revisar</button>` : ''}
    <button class="btn ghost block" data-a="salir">Cerrar sesión</button>
  </div>`;
}

async function onLogin(fd) {
  const btn = $('form[data-form=login] button[type=submit]');
  btn.disabled = true;
  try {
    if (!Sec.permitirIntento()) throw new Error('Demasiados intentos. Espera un minuto.');
    S.session = await S.store.login(fd.get('email'), fd.get('password'));
    Sec.marcarRecordar(S.session.userId, fd.get('recordar') === 'on');
    await entrar();
  } catch (e) { toast(e.message, true); btn.disabled = false; }
}

function vistaBloqueo(error = '') {
  const p = Sec.perfiles().find((x) => x.email === S.session?.email) || {};
  S.pinBuf = '';
  $('#app').innerHTML = `
  <div class="auth">
    <div class="u-mxa nugget-dormido">${N.nugget('siesta', { tam: 'lg', anim: 'respirar' })}<div class="zzz"><span>z</span><span>z</span><span>Z</span></div></div>
    <h1>Hola${p.nombre ? ', ' + esc(p.nombre) : ''}</h1>
    <p class="sub">Nugget cuidó tus cuentas mientras no estabas. Ingresa tu PIN 🐾</p>
    <div class="pin-dots" id="pin-dots">${'<i></i>'.repeat(4)}</div>
    <p class="neg u-center u-minh">${esc(error)}</p>
    <div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" data-a="pinKey" data-k="${n}">${n}</button>`).join('')}
      <button type="button" class="flat" data-a="salir">Salir</button><button type="button" data-a="pinKey" data-k="0">0</button><button type="button" class="flat" data-a="pinKey" data-k="del">Borrar</button></div>
  </div>`;
}
async function pinKey(k) {
  if (k === 'del') S.pinBuf = S.pinBuf.slice(0, -1);
  else if (S.pinBuf.length < 4) S.pinBuf += k;
  document.querySelectorAll('#pin-dots i').forEach((el, i) => el.classList.toggle('on', i < S.pinBuf.length));
  if (S.pinBuf.length === 4) {
    const ok = await Sec.verificarPin(S.session.userId, S.pinBuf);
    if (ok === true) { if (S.db) { Sec.iniciarAutobloqueo(S.session.userId, () => vistaBloqueo()); render(); } else await entrar(); }
    else if (ok === 'bloqueado') { await salir(); toast('Demasiados intentos: inicia sesión con tu contraseña', true); }
    else vistaBloqueo(`PIN incorrecto (${ok} intentos restantes)`);
  }
}
function sheetOfrecerPin() {
  Sec.marcarPinOfrecido(S.yo.id);
  abrirSheet(`${sheetHead('Desbloqueo rápido')}
  ${N.nugget('siesta', { tam: 'md', anim: 'respirar', globo: 'Yo vigilo tu cuenta 😼' })}
  <p>Crea un PIN de 4 dígitos para entrar más rápido en este dispositivo. Tu sesión queda protegida y la app se bloquea sola tras unos minutos sin uso.</p>
  <form data-form="pin">
    <label class="f">Nuevo PIN<input type="password" name="pin" inputmode="numeric" pattern="\\d{4}" maxlength="4" required autocomplete="new-password"></label>
    <label class="f">Repite el PIN<input type="password" name="pin2" inputmode="numeric" pattern="\\d{4}" maxlength="4" required autocomplete="new-password"></label>
    <button class="btn block" type="submit">Activar PIN</button>
    <button class="btn ghost block" type="button" data-a="cerrarSheet">Ahora no</button>
  </form>`);
}
function sheetNuevaClave(recuperacion = false) {
  abrirSheet(`${sheetHead(recuperacion ? 'Crea tu nueva contraseña' : 'Cambiar contraseña')}
  <form data-form="clave">
    <label class="f">Nueva contraseña<small>Mínimo 10 caracteres. Usa una frase que no uses en otro sitio.</small><input type="password" name="p1" minlength="10" required autocomplete="new-password"></label>
    <label class="f">Repítela<input type="password" name="p2" minlength="10" required autocomplete="new-password"></label>
    <button class="btn block" type="submit">Guardar</button>
  </form>`);
}
async function salir() {
  Sec.detenerAutobloqueo();
  await S.store.logout();
  S.db = null; S.session = null;
  vistaLogin();
}

// ---------------------------------------------------------------------
//  Render principal
// ---------------------------------------------------------------------
const TABS = [
  ['inicio', 'Inicio', I.home], ['ingresos', 'Ingresos', I.wallet], ['costos', 'Costos', I.receipt],
  ['chat', 'Chat', I.chat], ['aprobar', 'Aprobar', I.check], ['balance', 'Balance', I.scale],
];
function pendientesParaMi() {
  const c = S.db.costos.filter((x) => x.estado === 'pendiente' && C.autorCosto(x) !== S.yo.id
    && !C.estadoVotacion(x, 'costo', S.db.votos, S.db.miembros).aprueban.has(S.yo.id)
    && !C.estadoVotacion(x, 'costo', S.db.votos, S.db.miembros).rechazan.has(S.yo.id));
  const p = S.db.prestamos.filter((x) => x.estado === 'pendiente' && x.solicitante !== S.yo.id
    && !C.estadoVotacion(x, 'prestamo', S.db.votos, S.db.miembros).aprueban.has(S.yo.id)
    && !C.estadoVotacion(x, 'prestamo', S.db.votos, S.db.miembros).rechazan.has(S.yo.id));
  const l = misLiquidaciones();
  return c.length + p.length + l.pagar.length + l.confirmar.length + solicitudesPendientes().length;
}

function render() {
  if (!S.db) return;
  const pend = pendientesParaMi();
  const vistas = {
    inicio: vInicio, ingresos: vIngresos, costos: vCostos, chat: vChat, aprobar: vAprobar, balance: vBalance, mas: vMas,
    dashboard: vDashboard, tickets: vTickets, presupuestos: vPresupuestos, prestamos: vPrestamos, terceros: vTerceros, aportes: vAportes,
    cartola: vCartola, historial: vHistorial, config: vConfig,
  };
  const vista = vistas[S.sub || S.tab] || vInicio;
  const conMes = !['aprobar', 'mas', 'historial', 'config', 'prestamos', 'chat', 'tickets'].includes(S.sub || S.tab);
  const sinLeer = noLeidos();
  const cerrado = mesCerrado(S.mes);
  $('#app').innerHTML = `
  ${S.store.modo === 'demo' ? '<div class="demo-banner">MODO DEMO · datos de ejemplo en este navegador</div>' : ''}
  <header class="top">
    ${S.sub ? `<button class="icon-btn" data-a="volver" aria-label="Volver">${I.back}</button>` : av(S.yo.id)}
    <div class="t"><h1>${esc(TITULOS[S.sub || S.tab] || 'NuggetApp')}</h1><small>🐾 NuggetApp · ${esc(CFG.NOMBRE_HOGAR || '')}</small></div>
    <button class="icon-btn" data-a="tab" data-t="mas" aria-label="Más opciones">${I.menu}</button>
  </header>
  ${conMes ? `<div class="mes-sel">
    <button class="icon-btn flat" data-a="mes" data-d="-1" aria-label="Mes anterior">${I.left}</button>
    <b>${mesLabel(S.mes)}${cerrado ? ' <span class="chip ok">Cerrado</span>' : ''}</b>
    <button class="icon-btn flat" data-a="mes" data-d="1" aria-label="Mes siguiente">${I.right}</button></div>` : ''}
  <main id="main">${vista()}</main>
  <nav class="nav">${TABS.map(([id, txt, ico]) => `<button data-a="tab" data-t="${id}" class="${S.tab === id && !S.sub ? 'on' : ''}">${ico}<span>${txt}</span>${id === 'aprobar' && pend ? `<span class="badge">${pend}</span>` : ''}${id === 'chat' && sinLeer ? `<span class="badge">${sinLeer}</span>` : ''}</button>`).join('')}</nav>`;
  aplicarAnchos();
  if ((S.sub || S.tab) === 'chat') alAbrirChat();
  if ($('#push-estado')) pintarEstadoPush();
}
const TITULOS = {
  inicio: 'Inicio', ingresos: 'Ingresos', costos: 'Costos del hogar', chat: 'Chat familiar', aprobar: 'Aprobaciones', balance: 'Balance mensual',
  mas: 'Más opciones', dashboard: 'Indicadores del hogar', tickets: 'Sugerencias y mejoras', presupuestos: 'Presupuestos', prestamos: 'Préstamos familiares', terceros: 'Gastos por otro',
  aportes: 'Cuenta común', cartola: 'Cartola y conciliación', historial: 'Historial', config: 'Configuración',
};

// ---------------------------------------------------------------------
//  INICIO
// ---------------------------------------------------------------------
function vInicio() {
  const b = balance();
  const yo = S.yo.id;
  const net = b.nets[yo] || 0;
  const cuota = b.cuota[yo] || 0;
  const puse = (b.credito[yo] || 0);
  const ml = misLiquidaciones();
  const pend = pendientesParaMi() - ml.pagar.length - ml.confirmar.length - solicitudesPendientes().length;
  const solic = solicitudesPendientes().length;
  const hoy = new Date();
  const ultimoDia = S.mes === C.mesActual() && hoy.getDate() === C.ultimoDiaDelMes(S.mes);
  const porPagar = (b.avisos || []).filter((a) => a.tipo === 'por_pagar');
  const presu = alertasPresupuesto(b);
  return `
  <section class="card hero">
    <div class="hero-nugget">${N.nugget('mira', { tam: 'sm', anim: 'asomar', globo: N.frase(net < 0 ? 'debes' : net > 0 ? 'teDeben' : 'alDia') })}</div>
    <small class="t-hero">Hola ${esc(S.yo.nombre)} · tu aporte de ${mesLabel(S.mes).toLowerCase()}</small>
    <div class="big">${clp(cuota)}</div>
    <small>${b.totalIngresos ? `${pct((b.ingresos[yo] || 0) / b.totalIngresos)} de los ingresos del hogar` : 'Aún no hay ingresos registrados este mes'}${b.ajustePiso ? ' · ajustado por piso de equidad' : ''}</small>
    <div class="grid2 u-mt12">
      <div class="kpi"><small>Ya pusiste</small><b>${clp(puse)}</b></div>
      <div class="kpi"><small>${net < 0 ? 'Te falta aportar' : 'Te deben'}</small><b>${clp(Math.abs(net))}</b></div>
    </div>
  </section>
  ${ultimoDia && !mesCerrado(S.mes) ? `<div class="alert warn">${I.calendar}<span><b>Hoy es el último día del mes.</b> Revisa el balance y ciérralo.</span></div>` : ''}
  ${alertasSaldos()}
  ${esAdmin() && ticketsNuevos() ? `<div class="alert info tap" data-a="sub" data-t="tickets">${I.ticket}<span><b>${ticketsNuevos()}</b> sugerencia${ticketsNuevos() > 1 ? 's nuevas' : ' nueva'} para la app. Toca para revisar.</span></div>` : ''}
  ${solic ? `<div class="alert warn tap" data-a="tab" data-t="aprobar">${I.users}<span><b>${solic}</b> persona${solic > 1 ? 's piden' : ' pide'} acceso al hogar. Toca para revisar.</span></div>` : ''}
  ${pend ? `<div class="alert info tap" data-a="tab" data-t="aprobar">${I.check}<span>Tienes <b>${pend}</b> solicitud${pend > 1 ? 'es' : ''} esperando tu aprobación.</span></div>` : ''}
  ${presu.map((p) => `<div class="alert ${p.sobre ? 'bad' : 'warn'}">${I.alert}<span>Presupuesto <b>${esc(p.categoria)}</b>: ${clp(p.gasto)} de ${clp(p.monto)} (${pct(p.gasto / p.monto)}).</span></div>`).join('')}
  ${bolsasActivas().length ? `<button class="btn block u-mt12 btn-compra" data-a="registrarCompra">${I.cart} Registrar compra <small>${esc(bolsasActivas().map((c) => c.nombre).join(' · '))}</small></button>` : ''}
  ${alertasBolsas()}
  <div class="quick u-mt12">
    <button data-a="nuevoIngreso">${I.wallet}<span>Registrar ingreso</span></button>
    <button data-a="elegirCostoPago">${I.receipt}<span>Registrar pago</span></button>
    <button data-a="nuevoCosto">${I.plus}<span>Nuevo costo</span></button>
    <button data-a="nuevoTercero">${I.users}<span>Pagué por otro</span></button>
  </div>
  <div class="sec-t"><h2>Resumen del hogar</h2><span><button class="btn ghost sm" data-a="sub" data-t="dashboard">${I.chart} Indicadores</button><button class="btn ghost sm" data-a="tab" data-t="balance">Ver balance</button></span></div>
  <section class="card">
    <div class="grid2">
      <div class="kpi"><small>Costos compartidos</small><b>${clp(b.totalCostos)}</b></div>
      <div class="kpi"><small>Ingresos del hogar</small><b>${clp(b.totalIngresos)}</b></div>
    </div>
    <p class="u-mt12"><small>Aporte de cada integrante</small></p>
    <div class="stack">${activos().map((m) => `<div class="bar-fill c${m.color}" data-w="${b.totalCostos ? (b.cuota[m.id] || 0) / b.totalCostos * 100 : 0}"></div>`).join('')}</div>
    <div class="chips u-mt8">${activos().map((m) => `<span class="chip">${av(m.id, 'sm')} ${esc(m.nombre)} ${b.totalCostos ? pct((b.cuota[m.id] || 0) / b.totalCostos) : '–'}</span>`).join('')}</div>
  </section>
  ${porPagar.length ? `<div class="sec-t"><h2>Por pagar este mes</h2><span class="chip warn">${porPagar.length}</span></div>
  <section class="card list">${porPagar.slice(0, 8).map(({ costo: c }) => `
    <div class="row tap" data-a="registrarPago" data-id="${c.id}"><div class="ico">${I.receipt}</div>
      <div class="grow"><b>${esc(c.nombre)}</b><small>${esc(c.categoria)} · ${esc(C.PERIODO_TXT[c.periodicidad])}</small></div>
      <div class="end"><b>${montoCosto(c)}</b><br><small class="pos">Pagar ›</small></div></div>`).join('')}
    ${porPagar.length > 8 ? `<button class="btn ghost block" data-a="tab" data-t="costos">Ver todos</button>` : ''}</section>` : ''}
  <p class="muted u-center u-mt18"><small>UF ${C.num(S.rates?.uf)} · Dólar ${C.num(S.rates?.usd)}${S.rates?.fecha ? ` · al ${fechaTxt(S.rates.fecha)}` : ''} · ${esc(S.rates?.fuente || '')}</small></p>`;
}
function alertasSaldos() {
  const { pagar, confirmar } = misLiquidaciones();
  return pagar.map((l) => `<div class="alert bad tap" data-a="irMes" data-m="${l.mes}">${I.alert}<span>Debes transferir <b>${clp(l.monto)}</b> a ${esc(nombre(l.a))} (cierre de ${mesLabel(l.mes).toLowerCase()}). Toca para marcarlo como pagado.</span></div>`).join('')
    + confirmar.map((l) => `<div class="alert info tap" data-a="irMes" data-m="${l.mes}">${I.check}<span>${esc(nombre(l.de))} informó que te transfirió <b>${clp(l.monto)}</b>. Toca para confirmar.</span></div>`).join('');
}
const bolsasActivas = () => S.db.costos.filter((c) => C.esBolsa(c) && C.costoActivoEnMes(c, S.mes)).sort((a, b) => a.nombre.localeCompare(b.nombre));
function alertasBolsas() {
  return bolsasActivas().filter((c) => Number(c.monto) > 0).map((c) => {
    const g = C.gastadoBolsa(c, S.db.pagos, S.mes); const r = g / c.monto;
    return r >= 0.9 ? `<div class="alert ${r > 1 ? 'bad' : 'warn'} tap" data-a="verCosto" data-id="${c.id}">${I.cart}<span>Bolsa <b>${esc(c.nombre)}</b>: ${clp(g)} de ${clp(c.monto)} (${pct(r)})${r > 1 ? ' · pasó el tope' : ' · cerca del tope'}.</span></div>` : '';
  }).join('');
}
function alertasPresupuesto(b) {
  const g = C.gastoPorCategoria(b);
  return S.db.presupuestos.filter((p) => p.monto_mensual > 0 && (g[p.categoria] || 0) >= p.monto_mensual * 0.9)
    .map((p) => ({ categoria: p.categoria, monto: p.monto_mensual, gasto: g[p.categoria] || 0, sobre: (g[p.categoria] || 0) > p.monto_mensual }));
}

// ---------------------------------------------------------------------
//  INGRESOS
// ---------------------------------------------------------------------
function vIngresos() {
  const mios = S.db.ingresos.filter((i) => i.mes === S.mes && i.miembro_id === S.yo.id).sort((a, b) => b.fecha.localeCompare(a.fecha));
  const tot = S.totales[S.mes] || {};
  const total = Object.values(tot).reduce((s, v) => s + v, 0);
  const cerrado = mesCerrado(S.mes);
  return `
  <section class="card">
    <h2>Ingresos del hogar</h2>
    <p class="mid">${clp(total)}</p>
    <div class="list">${activos().map((m) => {
      const v = tot[m.id] || 0;
      return `<div class="row">${av(m.id)}<div class="grow"><b>${esc(m.nombre)}${m.id === S.yo.id ? ' (tú)' : ''}</b>
        <div class="bar"><div class="bar-fill c${m.color}" data-w="${total ? v / total * 100 : 0}"></div></div></div>
        <div class="end"><b>${total ? pct(v / total) : '–'}</b><br><small>${puedeVerIngresos(m.id) ? clp(v) : 'privado'}</small></div></div>`;
    }).join('')}</div>
  </section>
  <div class="sec-t"><h2>Mis ingresos de ${mesLabel(S.mes).toLowerCase()}</h2></div>
  <section class="card list">
    ${mios.length ? mios.map((i) => `
      <div class="row tap" data-a="verIngreso" data-id="${i.id}"><div class="ico">${I.wallet}</div>
        <div class="grow"><b>${esc(C.TIPOS_INGRESO[i.tipo] || i.tipo)}</b><small>${esc(i.descripcion || '')} · ${fechaTxt(i.fecha)}${i.comprobante ? ' · 📎' : ''}</small></div>
        <div class="end"><b>${clp(i.monto_clp)}</b>${i.moneda !== 'CLP' ? `<br><small>${C.montoTxt(i.monto_original, i.moneda)}</small>` : ''}</div></div>`).join('')
    : `<div class="empty">${N.nugget('alfombra', { tam: 'md', anim: 'ladeo' })}<p>Sin ingresos registrados este mes.<br><small>Nugget espera tu primera boleta 📸</small></p></div>`}
  </section>
  ${!cerrado ? `<button class="btn block" data-a="nuevoIngreso">${I.camera} Registrar ingreso con foto</button>` : `<div class="alert ok">${I.lock}<span>Este mes está cerrado.</span></div>`}
  ${otrosIngresosVisibles()}`;
}
function otrosIngresosVisibles() {
  const otros = S.db.ingresos.filter((i) => i.mes === S.mes && i.miembro_id !== S.yo.id);
  if (!otros.length) return '';
  return `<details class="card"><summary>Ver detalle de ingresos compartidos por otros</summary><div class="list">${otros.map((i) => `
    <div class="row">${av(i.miembro_id, 'sm')}<div class="grow"><span>${esc(C.TIPOS_INGRESO[i.tipo] || i.tipo)}</span><small>${esc(i.descripcion || '')} · ${fechaTxt(i.fecha)}</small></div><div class="end"><b>${clp(i.monto_clp)}</b></div></div>`).join('')}</div></details>`;
}

function campoArchivo(tipoIA) {
  return `<input type="hidden" name="tipo_ia" value="${tipoIA}">
  <label class="drop" id="drop">${I.camera}<b>Foto o PDF del comprobante</b><small>Toca para tomar una foto o elegir un archivo</small>
    <input type="file" name="archivo" accept="image/*,application/pdf" class="hide" data-change="archivo"></label>
  <div id="ia-zona" class="hide"><button type="button" class="btn sec block" data-a="leerIA">${I.sparkle} Leer comprobante con IA</button></div>`;
}
function selectMoneda(val = 'CLP') {
  return `<select name="moneda">${['CLP', 'UF', 'USD'].map((m) => `<option ${m === val ? 'selected' : ''}>${m}</option>`).join('')}</select>`;
}

function sheetIngreso(ing) {
  const r = ing || {};
  abrirSheet(`${sheetHead(ing ? 'Editar ingreso' : 'Registrar ingreso', 'Monto LÍQUIDO que recibiste')}
  <form data-form="ingreso">
    <input type="hidden" name="id" value="${esc(r.id || '')}">
    ${ing ? '' : campoArchivo('ingreso')}
    <label class="f">Tipo de ingreso<select name="tipo">${Object.entries(C.TIPOS_INGRESO).map(([k, v]) => `<option value="${k}" ${r.tipo === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
    <label class="f">Descripción<input type="text" name="descripcion" maxlength="200" value="${esc(r.descripcion || '')}" placeholder="Ej: Liquidación noviembre"></label>
    <div class="inline"><label class="f w30">Moneda${selectMoneda(r.moneda)}</label>
      <label class="f">Monto líquido<input type="number" name="monto" step="any" min="0" required inputmode="decimal" value="${esc(r.monto_original ?? '')}"></label></div>
    <label class="f">Fecha en que llegó<input type="date" name="fecha" required value="${esc(r.fecha || defaultFecha(S.mes))}"></label>
    <button class="btn block" type="submit">${I.check} Guardar ingreso</button>
    ${ing ? `<button class="btn bad block" type="button" data-a="borrar" data-t="ingresos" data-id="${ing.id}">Eliminar</button>` : ''}
  </form>`);
}
async function guardarIngreso(fd) {
  const fecha = fd.get('fecha');
  const mes = C.mesDeFecha(fecha);
  if (mesCerrado(mes)) throw new Error('Ese mes ya está cerrado');
  const moneda = fd.get('moneda');
  const monto = Number(fd.get('monto'));
  if (!(monto >= 0)) throw new Error('Monto inválido');
  const r = moneda === 'CLP' ? { uf: 1, usd: 1 } : await ratesDe(fecha);
  const t = C.tasa(moneda, r);
  if (!t) throw new Error('No hay valor de ' + moneda + ' para esa fecha');
  const row = {
    miembro_id: S.yo.id, mes, fecha, tipo: fd.get('tipo'), descripcion: String(fd.get('descripcion') || '').slice(0, 200),
    moneda, monto_original: monto, tasa: t, monto_clp: Math.round(monto * t),
  };
  const id = fd.get('id');
  if (id) { await S.store.update('ingresos', id, row); await log('ingreso', id, 'Ingreso editado', { monto_clp: row.monto_clp }); return; }
  row.comprobante = await subirArchivoForm();
  row.ia = S.iaUltimo || null;
  const n = await S.store.insert('ingresos', row);
  await log('ingreso', n.id, 'Ingreso registrado', { tipo: row.tipo, monto_clp: row.monto_clp });
  if (mes !== S.mes) S.mes = mes;
}

// ---------------------------------------------------------------------
//  Archivos e IA
// ---------------------------------------------------------------------
async function onArchivo(input) {
  const f = input.files?.[0];
  const drop = $('#drop');
  S.archivo = null; S.iaUltimo = null;
  if (!f) return;
  try {
    S.archivo = await Sec.prepararArchivo(f);
    drop.classList.add('ok');
    drop.innerHTML = S.archivo.blob.type.startsWith('image/')
      ? `<img class="preview" alt="Comprobante" src="${URL.createObjectURL(S.archivo.blob)}"><small>${esc(f.name)} · ${Math.round(S.archivo.blob.size / 1024)} KB</small>`
      : `${I.file}<b>${esc(f.name)}</b><small>${Math.round(S.archivo.blob.size / 1024)} KB</small>`;
    drop.appendChild(input);
    $('#ia-zona')?.classList.remove('hide');
  } catch (e) { input.value = ''; toast(e.message, true); }
}
async function leerIA() {
  if (!S.archivo) return toast('Primero adjunta el comprobante', true);
  const form = $('#sheet form');
  const tipo = form.tipo_ia.value;
  const btn = $('#ia-zona button');
  btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> Leyendo…';
  try {
    const data = await Sec.blobABase64(S.archivo.blob);
    const r = await S.store.fn('ai', { body: { tipo, media: S.archivo.blob.type, data, proveedor: S.db.ajustes.proveedor, modelo: S.db.ajustes.modelo || '' } });
    const x = r.resultado || {};
    S.iaUltimo = { ...x, proveedor: r.proveedor };
    if (tipo === 'cartola') { S.cartolaIA = x.movimientos || []; toast(`${S.cartolaIA.length} movimientos leídos`); btn.innerHTML = `${I.check} Leído`; return; }
    if (x.monto != null && form.monto) form.monto.value = x.monto;
    if (x.moneda && form.moneda) form.moneda.value = x.moneda;
    if (x.fecha && form.fecha && /^\d{4}-\d{2}-\d{2}$/.test(x.fecha)) form.fecha.value = x.fecha;
    if (x.tipo && form.tipo && C.TIPOS_INGRESO[x.tipo]) form.tipo.value = x.tipo;
    if (form.descripcion && (x.descripcion || x.emisor)) form.descripcion.value = [x.emisor, x.descripcion].filter(Boolean).join(' · ').slice(0, 200);
    if (form.nota && (x.descripcion || x.emisor)) form.nota.value = [x.emisor, x.descripcion].filter(Boolean).join(' · ').slice(0, 300);
    btn.innerHTML = `${I.check} Leído${x.confianza != null ? ` (confianza ${Math.round(x.confianza * 100)}%)` : ''} · revisa los datos`;
  } catch (e) {
    btn.disabled = false; btn.innerHTML = `${I.sparkle} Reintentar lectura con IA`;
    toast(e.message, true);
  }
}
async function subirArchivoForm() {
  if (!S.archivo) return null;
  const p = await S.store.upload(S.archivo.blob, S.archivo.ext, S.yo.id);
  S.archivo = null;
  return p;
}
async function verArchivo(path) {
  try {
    const url = await S.store.fileUrl(path);
    if (url.startsWith('data:image') || /\.(jpe?g|png|webp)(\?|$)/i.test(url.split('?')[0])) {
      abrirSheet(`${sheetHead('Comprobante')}<img class="preview u-imgfull" alt="Comprobante" src="${esc(url)}">`);
      // la URL puede contener '/' y '=' que esc() codifica: se asigna directo
      $('#sheet img').src = url;
    } else {
      const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.click();
    }
  } catch (e) { toast(e.message, true); }
}

// ---------------------------------------------------------------------
//  COSTOS
// ---------------------------------------------------------------------
// Monto a mostrar de un costo (los de monto variable se conocen al pagar)
function montoCosto(c) {
  if (C.esBolsa(c)) return Number(c.monto) > 0 ? `Bolsa · tope ${C.montoTxt(c.monto, c.moneda)}/mes` : 'Bolsa sin tope';
  if (!c.variable) return C.montoTxt(c.monto, c.moneda);
  return Number(c.monto) > 0 ? `Variable · aprox. ${C.montoTxt(c.monto, c.moneda)}` : 'Monto variable';
}
function ultimoPago(costoId) {
  return S.db.pagos.filter((p) => p.costo_id === costoId).sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)))[0];
}
function estadoChip(e) {
  return { pendiente: '<span class="chip warn">Por aprobar</span>', en_discusion: '<span class="chip bad">En discusión</span>',
    aprobado: '<span class="chip ok">Aprobado</span>', rechazado: '<span class="chip bad">Rechazado</span>', archivado: '<span class="chip">Archivado</span>' }[e] || '';
}
function vCostos() {
  const f = S.filtroCostos;
  const pagosMes = S.db.pagos.filter((p) => p.mes === S.mes);
  let lista = S.db.costos;
  if (f === 'activos') lista = lista.filter((c) => C.costoActivoEnMes(c, S.mes));
  if (f === 'pendientes') lista = lista.filter((c) => ['pendiente', 'en_discusion'].includes(c.estado));
  if (f === 'anuales') lista = lista.filter((c) => C.esProvision(c) && c.estado === 'aprobado');
  if (f === 'baja') lista = lista.filter((c) => c.estado === 'aprobado' && c.mes_fin && c.mes_fin < S.mes || ['rechazado', 'archivado'].includes(c.estado));
  const grupos = {};
  for (const c of lista) (grupos[c.categoria] ||= []).push(c);
  const totalEst = lista.filter((c) => C.costoActivoEnMes(c, S.mes)).reduce((s, c) => s + (C.esProvision(c) ? C.provisionMensual(c, S.rates) : c.periodicidad === 'unico' ? 0
    : C.esBolsa(c) ? (C.promedioBolsa(c, S.db.pagos, S.mes) || Number(c.monto) || 0)
    : (c.variable && !(Number(c.monto) > 0) ? Number(ultimoPago(c.id)?.monto_clp || 0) : C.aCLP(c.monto, c.moneda, S.rates)) * (c.periodicidad === 'semanal' ? C.semanasDelMes(S.mes) : 1)), 0);
  return `
  <div class="seg">${[['activos', 'Vigentes'], ['pendientes', 'Por aprobar'], ['anuales', 'Anuales'], ['baja', 'De baja'], ['todos', 'Todos']].map(([k, t]) => `<button class="${f === k ? 'on' : ''}" data-a="filtroCostos" data-f="${k}">${t}</button>`).join('')}</div>
  ${f === 'activos' ? `<section class="card"><div class="grid2"><div class="kpi"><small>Costo mensual estimado</small><b>${clp(totalEst)}</b></div><div class="kpi"><small>Pagado este mes</small><b>${clp(pagosMes.reduce((s, p) => s + Number(p.monto_clp), 0))}</b></div></div></section>` : ''}
  ${Object.keys(grupos).length ? Object.entries(grupos).sort().map(([cat, cs]) => `
    <div class="sec-t"><h2>${esc(cat)}</h2><small>${cs.length}</small></div>
    <section class="card list">${cs.map((c) => {
      const pagosC = pagosMes.filter((p) => p.costo_id === c.id);
      const pagado = pagosC.reduce((s, p) => s + Number(p.monto_clp), 0);
      const bolsa = C.esBolsa(c) && c.estado === 'aprobado' && C.costoActivoEnMes(c, S.mes)
        ? `<span class="chip ${Number(c.monto) > 0 && pagado > Number(c.monto) ? 'bad' : Number(c.monto) > 0 && pagado >= Number(c.monto) * 0.9 ? 'warn' : 'info'}">🛒 ${pagosC.length} compra${pagosC.length === 1 ? '' : 's'} · ${clp(pagado)}${Number(c.monto) > 0 ? ` de ${clpCorto(c.monto)}` : ''}</span>` : '';
      const semanal = c.periodicidad === 'semanal' && c.estado === 'aprobado' && C.costoActivoEnMes(c, S.mes)
        ? `<span class="chip ${pagosC.length >= C.semanasDelMes(S.mes, true) ? 'ok' : 'warn'}">${pagosC.length} de ${C.semanasDelMes(S.mes)} semanas</span>` : '';
      const vence = C.vencePagoEnMes(c, S.mes);
      return `<div class="row tap" data-a="verCosto" data-id="${c.id}">
        <div class="ico">${c.emergencia ? I.alert : I.receipt}</div>
        <div class="grow"><b>${esc(c.nombre)}</b><small>${esc(C.PERIODO_TXT[c.periodicidad])}${C.esProvision(c) ? ` · provisión ${clp(C.provisionMensual(c, S.rates))}/mes` : ''}${c.beneficiarios?.length ? ' · solo ' + c.beneficiarios.map(nombre).join(', ') : ''}</small>
          <div class="chips u-mt4">${c.variable && !C.esBolsa(c) ? '<span class="chip info">Variable</span>' : ''}${bolsa}${semanal}${c.estado !== 'aprobado' ? estadoChip(c.estado) : C.esBolsa(c) ? '' : pagado ? `<span class="chip ok">Pagado ${clp(pagado)}</span>` : vence ? '<span class="chip warn">Por pagar</span>' : ''}${c.emergencia ? '<span class="chip bad">Emergencia</span>' : ''}</div></div>
        <div class="end"><b>${montoCosto(c)}</b>${c.moneda !== 'CLP' && Number(c.monto) > 0 ? `<br><small>≈ ${clp(C.aCLP(c.monto, c.moneda, S.rates))}</small>` : ''}</div></div>`;
    }).join('')}</section>`).join('') : `<div class="empty">${N.nugget('sofa', { tam: 'md', anim: 'ladeo' })}<p>No hay costos en esta vista.<br><small>Nugget descansa, por ahora 😺</small></p></div>`}
  <button class="fab" data-a="nuevoCosto" aria-label="Nuevo costo">${I.plus}</button>`;
}

function sheetCosto(c, modo = '') {
  const r = c || { periodicidad: 'mensual', moneda: 'CLP', provisionar: true, beneficiarios: [], pagador_habitual: COMUN, mes_inicio: S.mes };
  const todos = !r.beneficiarios?.length;
  const sugerir = modo === 'sugerir';
  abrirSheet(`${sheetHead(sugerir ? 'Sugerir un cambio' : c ? 'Editar costo' : 'Nuevo costo compartido',
    sugerir ? `Propuesta de ${nombre(C.autorCosto(c))}: ajusta lo que cambiarías` : c && c.estado === 'aprobado' ? 'Los cambios requieren nueva aprobación' : 'Todos deben aprobarlo')}
  ${sugerir ? `<div class="alert info">${I.info}<span>Tu versión reemplaza la propuesta y vuelve a aprobación: los demás (incluido ${esc(nombre(C.autorCosto(c)))}) deberán aprobarla. Tú quedas como quien la propone.</span></div>` : ''}
  <form data-form="costo">
    <input type="hidden" name="id" value="${esc(r.id || '')}">
    <input type="hidden" name="modo" value="${sugerir ? 'sugerir' : ''}">
    <label class="f">Nombre<input type="text" name="nombre" maxlength="80" required value="${esc(r.nombre || '')}" placeholder="Ej: Seguro de vida"></label>
    <label class="f">Categoría<select name="categoria">${categorias().map((k) => `<option ${r.categoria === k ? 'selected' : ''}>${esc(k)}</option>`).join('')}</select></label>
    <div class="inline"><label class="f w30">Moneda${selectMoneda(r.moneda)}</label>
      <label class="f"><span id="lbl-monto">${C.esBolsa(r) ? 'Tope mensual (opcional)' : r.variable ? 'Monto estimado (opcional)' : 'Monto'}</span><input type="number" name="monto" step="any" min="0" ${r.variable || C.esBolsa(r) ? '' : 'required'} inputmode="decimal" value="${esc((r.variable || C.esBolsa(r)) && !Number(r.monto) ? '' : r.monto ?? '')}" placeholder="${C.esBolsa(r) ? 'Ej: 500000 (vacío = sin tope)' : r.variable ? 'Ej: lo que suele costar' : ''}"></label></div>
    <div id="ayuda-bolsa" class="alert info ${C.esBolsa(r) ? '' : 'hide'}">${I.info}<span><b>Bolsa de compras sueltas:</b> se aprueba una vez y después cada compra (supermercado, pan, feria…) se anota con <b>"Registrar compra"</b>, sin votar. Puede haber 0, 1 o muchas compras al mes; a fin de mes se suman y se reparten. Con tope, todos reciben aviso al llegar al 90% y al pasarlo.</span></div>
    <label class="switch-row ${C.esBolsa(r) ? 'hide' : ''}" id="sw-variable"><span><b>Monto variable</b><br><small>Se paga siempre, pero el monto cambia (luz, agua, supermercado…). El monto real se ingresa al registrar cada pago.</small></span><span class="switch"><input type="checkbox" name="variable" data-change="variable" ${r.variable ? 'checked' : ''}><span></span></span></label>
    <label class="f">¿Cada cuánto se paga?<select name="periodicidad" data-change="periodicidad">${Object.entries(C.PERIODO_TXT).map(([k, v]) => `<option value="${k}" ${r.periodicidad === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
    <div id="bloque-periodico" class="${['bolsa', 'semanal', 'mensual', 'unico'].includes(r.periodicidad) ? 'hide' : ''}">
      <label class="f">Mes en que vence<select name="mes_vencimiento">${C.MESES.map((m, i) => `<option value="${i + 1}" ${Number(r.mes_vencimiento) === i + 1 ? 'selected' : ''}>${m}</option>`).join('')}</select></label>
      <label class="check"><input type="checkbox" name="provisionar" ${r.provisionar !== false ? 'checked' : ''}> Ahorrar mes a mes (provisión) para tener el dinero listo al vencimiento</label>
    </div>
    <label class="f">¿A quién beneficia?<small>Se reparte solo entre los marcados</small></label>
    <div class="chips">${activos().map((m) => `<label class="check chip"><input type="checkbox" name="ben" value="${m.id}" ${todos || r.beneficiarios.includes(m.id) ? 'checked' : ''}> ${esc(m.nombre)}</label>`).join('')}</div>
    <label class="f">¿Quién lo paga habitualmente?<select name="pagador_habitual">${pagadorOpts(r.pagador_habitual)}</select></label>
    <label class="f">Desde el mes<input type="month" name="mes_inicio" required value="${esc(r.mes_inicio)}"></label>
    ${c ? '' : `<label class="switch-row"><span><b>Es una emergencia</b><br><small>Salud, reparaciones urgentes… Se aprueba al instante y se avisa a todos.</small></span><span class="switch"><input type="checkbox" name="emergencia"><span></span></span></label>`}
    <label class="f">Nota o justificación<textarea name="nota" maxlength="500" placeholder="Explica por qué se necesita">${esc(r.nota || '')}</textarea></label>
    ${sugerir ? `<label class="f">¿Qué cambias y por qué? (obligatorio)<textarea name="motivo" maxlength="400" required placeholder="Ej: propongo bajar el monto porque encontré un plan más barato"></textarea></label>` : ''}
    <button class="btn block" type="submit">${I.check} ${sugerir ? 'Enviar mi sugerencia a aprobación' : c ? 'Guardar y pedir aprobación' : 'Enviar a aprobación'}</button>
  </form>`);
}
// Lista legible de lo que cambió entre dos versiones de un costo
function cambiosCosto(a, b) {
  const out = [];
  const bens = (x) => (x.beneficiarios?.length ? x.beneficiarios.map(nombre).join(', ') : 'todos');
  if (a.nombre !== b.nombre) out.push(`nombre "${a.nombre}" → "${b.nombre}"`);
  if (Number(a.monto) !== Number(b.monto) || a.moneda !== b.moneda || !!a.variable !== !!b.variable) out.push(`monto ${montoCosto(a)} → ${montoCosto(b)}`);
  if (a.periodicidad !== b.periodicidad) out.push(`frecuencia ${C.PERIODO_TXT[a.periodicidad]} → ${C.PERIODO_TXT[b.periodicidad]}`);
  if (a.categoria !== b.categoria) out.push(`categoría ${a.categoria} → ${b.categoria}`);
  if (bens(a) !== bens(b)) out.push(`beneficiarios ${bens(a)} → ${bens(b)}`);
  if (a.pagador_habitual !== b.pagador_habitual) out.push(`paga ${nombre(a.pagador_habitual)} → ${nombre(b.pagador_habitual)}`);
  if (a.mes_inicio !== b.mes_inicio) out.push(`desde ${mesLabel(a.mes_inicio)} → ${mesLabel(b.mes_inicio)}`);
  if (Number(a.mes_vencimiento || 0) !== Number(b.mes_vencimiento || 0)) out.push('mes de vencimiento');
  if (!!a.provisionar !== !!b.provisionar) out.push(b.provisionar ? 'ahora con provisión' : 'sin provisión');
  if ((a.nota || '') !== (b.nota || '')) out.push('nota');
  return out;
}
function pagadorOpts(sel) {
  return [COMUN, ...activos().map((m) => m.id)].map((id) => `<option value="${id}" ${sel === id ? 'selected' : ''}>${esc(id === S.yo.id ? nombre(id) + ' (yo)' : nombre(id))}</option>`).join('');
}
async function guardarCosto(fd) {
  const id = fd.get('id');
  const bens = fd.getAll('ben');
  const per = fd.get('periodicidad');
  const emergencia = fd.get('emergencia') === 'on';
  const plazo = Number(S.db.ajustes.plazo_dias ?? 3);
  const row = {
    nombre: fd.get('nombre').trim(), categoria: fd.get('categoria'), periodicidad: per, moneda: fd.get('moneda'),
    variable: per === 'bolsa' || fd.get('variable') === 'on', monto: Number(fd.get('monto')) || 0, beneficiarios: bens.length === activos().length ? [] : bens,
    pagador_habitual: fd.get('pagador_habitual'), mes_inicio: fd.get('mes_inicio'),
    mes_vencimiento: ['bolsa', 'semanal', 'mensual', 'unico'].includes(per) ? null : Number(fd.get('mes_vencimiento')),
    provisionar: fd.get('provisionar') === 'on', nota: String(fd.get('nota') || '').slice(0, 500),
    vence_aprobacion: new Date(Date.now() + plazo * 86400000).toISOString(),
  };
  if (!bens.length) throw new Error('Marca al menos un beneficiario');
  if (!(row.monto >= 0)) throw new Error('Monto inválido');
  if (per === 'bolsa') { row.provisionar = false; row.moneda = 'CLP'; }
  if (!row.variable && !(Number(fd.get('monto')) >= 0 && fd.get('monto') !== '')) throw new Error('Ingresa el monto, o marca "Monto variable"');
  if (row.variable && C.esProvision(row) && !(row.monto > 0)) throw new Error('Para ahorrar mes a mes (provisión) indica un monto estimado');
  if (id) {
    const prev = S.db.costos.find((c) => c.id === id);
    const sugerencia = fd.get('modo') === 'sugerir';
    const cambios = cambiosCosto(prev, row);
    if (sugerencia && !cambios.length) throw new Error('No cambiaste nada: ajusta algún dato para sugerir el cambio');
    row.estado = 'pendiente'; row.ronda = (prev.ronda || 1) + 1; row.propuesto_por = S.yo.id;
    await S.store.update('costos', id, row);
    if (sugerencia) {
      const motivo = String(fd.get('motivo') || '').trim().slice(0, 400);
      await S.store.insert('votos', { objeto_tipo: 'costo', objeto_id: id, miembro_id: S.yo.id, voto: 'comenta', ronda: row.ronda,
        comentario: `Sugerí un cambio: ${cambios.join('; ')}. ${motivo}`.slice(0, 500) });
      await log('costo', id, `Sugirió un cambio a la propuesta de ${nombre(C.autorCosto(prev))}: ${cambios.join('; ')}`, { motivo });
      notificar('costo_nuevo', `${S.yo.nombre} sugirió un cambio a "${row.nombre}": ${cambios.join('; ')}. ${motivo} Necesita tu aprobación.`);
      return;
    }
    await log('costo', id, 'Costo modificado: vuelve a aprobación', { antes: { monto: prev.monto, moneda: prev.moneda }, despues: { monto: row.monto, moneda: row.moneda } });
    notificar('costo_nuevo', `${S.yo.nombre} modificó "${row.nombre}" (${montoCosto(row)}). Necesita tu aprobación.`);
    return;
  }
  row.emergencia = emergencia;
  row.estado = emergencia ? 'aprobado' : 'pendiente';
  row.creado_por = S.yo.id;
  row.ronda = 1;
  const n = await S.store.insert('costos', row);
  await log('costo', n.id, emergencia ? 'Gasto de emergencia registrado (aprobación inmediata)' : 'Costo enviado a aprobación', { nombre: row.nombre, monto: row.monto, moneda: row.moneda });
  notificar(emergencia ? 'emergencia' : 'costo_nuevo', `${S.yo.nombre} ${emergencia ? 'registró un gasto de EMERGENCIA' : 'propone un nuevo costo'}: "${row.nombre}" (${montoCosto(row)}). ${row.nota}`);
}

function sheetVerCosto(id) {
  const c = S.db.costos.find((x) => x.id === id);
  if (!c) return;
  const pagos = S.db.pagos.filter((p) => p.costo_id === id).sort((a, b) => b.fecha.localeCompare(a.fecha));
  const hist = S.db.historial.filter((h) => h.objeto_tipo === 'costo' && h.objeto_id === id);
  const fondo = C.fondoProvision(c, S.db.pagos, S.mes, S.rates);
  abrirSheet(`${sheetHead(c.nombre, `${c.categoria} · ${C.PERIODO_TXT[c.periodicidad]}`)}
  <section class="card">
    ${C.esBolsa(c) ? `<div class="grid2"><div class="kpi"><small>Comprado en ${mesLabel(S.mes).toLowerCase()}</small><b>${clp(C.gastadoBolsa(c, S.db.pagos, S.mes))}</b></div>
      <div class="kpi"><small>${Number(c.monto) > 0 ? 'Tope mensual' : 'Promedio 3 meses'}</small><b>${Number(c.monto) > 0 ? clp(c.monto) : clp(C.promedioBolsa(c, S.db.pagos, S.mes))}</b></div></div>
      ${Number(c.monto) > 0 ? `<div class="bar u-mt8"><div class="bar-fill ${C.gastadoBolsa(c, S.db.pagos, S.mes) > c.monto ? 'bad' : C.gastadoBolsa(c, S.db.pagos, S.mes) >= c.monto * 0.9 ? 'warn' : ''}" data-w="${Math.min(100, C.gastadoBolsa(c, S.db.pagos, S.mes) / c.monto * 100)}"></div></div>` : ''}`
    : `<div class="grid2"><div class="kpi"><small>Monto</small><b>${montoCosto(c)}</b></div>
      ${c.variable && !C.esProvision(c)
        ? `<div class="kpi"><small>Último pago</small><b>${ultimoPago(c.id) ? clp(ultimoPago(c.id).monto_clp) : '–'}</b></div>`
        : `<div class="kpi"><small>${C.esProvision(c) ? 'Provisión mensual' : 'En pesos hoy'}</small><b>${clp(C.esProvision(c) ? C.provisionMensual(c, S.rates) : C.aCLP(c.monto, c.moneda, S.rates))}</b></div>`}</div>`}
    ${C.esProvision(c) ? `<p class="u-mt10">Fondo ahorrado a la fecha: <b>${clp(fondo)}</b>. Vence en ${C.MESES[(c.mes_vencimiento || 1) - 1]}.</p>` : ''}
    <p><small>Beneficiarios: ${c.beneficiarios?.length ? c.beneficiarios.map(nombre).map(esc).join(', ') : 'todos'} · Paga: ${esc(nombre(c.pagador_habitual))}</small></p>
    <p><small>Vigente desde ${mesLabel(c.mes_inicio)}${c.mes_fin ? ' hasta ' + mesLabel(c.mes_fin) : ''} · ${estadoChip(c.estado)}</small></p>
    ${c.nota ? `<div class="comment">${esc(c.nota)}</div>` : ''}
  </section>
  ${c.estado === 'aprobado' && !mesCerrado(S.mes) ? (C.esBolsa(c) ? `<button class="btn block" data-a="registrarCompra" data-id="${c.id}">${I.cart} Registrar compra</button>` : `<button class="btn block" data-a="registrarPago" data-id="${c.id}">${I.camera} Registrar pago de ${mesLabel(S.mes).toLowerCase()}</button>`) : ''}
  <div class="btn-row">
    <button class="btn sec" data-a="editarCosto" data-id="${c.id}">${I.edit} Editar</button>
    ${c.estado === 'aprobado' && !c.mes_fin ? `<button class="btn sec" data-a="darBaja" data-id="${c.id}">Dar de baja</button>` : ''}
    ${['pendiente', 'en_discusion'].includes(c.estado) && c.creado_por === S.yo.id ? `<button class="btn sec" data-a="archivar" data-t="costos" data-id="${c.id}">Retirar</button>` : ''}
  </div>
  <div class="sec-t"><h2>${C.esBolsa(c) ? 'Compras' : 'Pagos'}</h2></div>
  <section class="card list">${pagos.length ? pagos.slice(0, C.esBolsa(c) ? 60 : 24).map((p) => `
    <div class="row">${av(p.pagado_por, 'sm')}<div class="grow"><span>${mesLabel(p.mes)}</span><small>${fechaTxt(p.fecha)} · ${esc(nombre(p.pagado_por))}${p.nota ? ' · ' + esc(p.nota) : ''}</small></div>
      <div class="end"><b>${clp(p.monto_clp)}</b>${p.comprobante ? `<br><button class="btn ghost sm" data-a="verArchivo" data-p="${esc(p.comprobante)}">📎 Ver</button>` : ''}${p.creado_por === S.yo.id && !mesCerrado(p.mes) ? `<button class="btn ghost sm" data-a="borrar" data-t="pagos" data-id="${p.id}">Eliminar</button>` : ''}</div></div>`).join('') : '<p class="muted">Sin pagos registrados.</p>'}</section>
  ${hist.length ? `<details class="card"><summary>Migas de pan (${hist.length})</summary>${hist.map((h) => `<div class="comment"><b>${esc(nombre(h.miembro_id))}</b> · ${fechaHora(h.creado)}<br>${esc(h.accion)}</div>`).join('')}</details>` : ''}`);
}

function sheetElegirCosto() {
  const lista = S.db.costos.filter((c) => C.costoActivoEnMes(c, S.mes));
  abrirSheet(`${sheetHead('¿Qué pagaste?', mesLabel(S.mes))}
  <section class="card list">${lista.length ? lista.sort((a, b) => a.nombre.localeCompare(b.nombre)).map((c) => `
    <div class="row tap" data-a="${C.esBolsa(c) ? 'registrarCompra' : 'registrarPago'}" data-id="${c.id}"><div class="ico">${C.esBolsa(c) ? I.cart : I.receipt}</div><div class="grow"><b>${esc(c.nombre)}</b><small>${esc(c.categoria)}</small></div><div class="end">${montoCosto(c)}</div></div>`).join('')
    : '<p class="muted">No hay costos aprobados vigentes. Crea uno primero.</p>'}</section>
  <button class="btn sec block" data-a="nuevoCosto">${I.plus} Es un costo nuevo</button>`);
}


// ----- Compras en bolsas (supermercado, pan, feria…): sin votación, cada una con su boleta -----
function sheetCompra(bolsaId) {
  if (mesCerrado(S.mes)) return toast('Este mes está cerrado', true);
  const bolsas = bolsasActivas();
  if (!bolsas.length) return toast('Primero creen una bolsa en Costos (frecuencia "Bolsa")', true);
  const sel = bolsaId || S.ultimaBolsa || bolsas[0].id;
  S.archivo = null; S.iaUltimo = null;
  abrirSheet(`${sheetHead('Registrar compra', 'Sin votación: se suma a la bolsa del mes')}
  <form data-form="compra">
    ${bolsas.length > 1 ? `<label class="f">¿A qué bolsa?<select name="costo_id">${bolsas.map((c) => `<option value="${c.id}" ${c.id === sel ? 'selected' : ''}>${esc(c.nombre)}</option>`).join('')}</select></label>`
      : `<input type="hidden" name="costo_id" value="${bolsas[0].id}"><p class="muted"><small>${I.cart} Bolsa <b>${esc(bolsas[0].nombre)}</b></small></p>`}
    ${campoArchivo('pago')}
    <label class="f">Monto (CLP)<input type="number" name="monto" min="1" step="1" required inputmode="numeric" placeholder="Total de la boleta"></label>
    <label class="f">¿Qué compraste? (opcional)<input type="text" name="nota" maxlength="300" placeholder="Ej: pan, compra grande del mes, feria"></label>
    <div class="inline"><label class="f">Fecha<input type="date" name="fecha" required value="${defaultFecha(S.mes)}"></label>
      <label class="f">¿Quién pagó?<select name="pagado_por">${pagadorOpts(S.yo.id)}</select></label></div>
    <button class="btn block" type="submit">${I.check} Guardar compra</button>
  </form>`);
}
async function guardarCompra(fd) {
  const c = S.db.costos.find((x) => x.id === fd.get('costo_id'));
  const fecha = fd.get('fecha'); const mes = C.mesDeFecha(fecha);
  if (mesCerrado(mes)) throw new Error('Ese mes ya está cerrado');
  if (!C.costoActivoEnMes(c, mes)) throw new Error(`La bolsa ${c.nombre} no está vigente en ${mesLabel(mes)}`);
  const monto = Math.round(Number(fd.get('monto')));
  if (!(monto > 0)) throw new Error('Ingresa el monto de la compra');
  const antes = C.gastadoBolsa(c, S.db.pagos, mes);
  const comprobante = await subirArchivoForm();
  const n = await S.store.insert('pagos', { costo_id: c.id, mes, fecha, moneda: 'CLP', monto_original: monto, tasa: 1, monto_clp: monto,
    pagado_por: fd.get('pagado_por'), comprobante, nota: String(fd.get('nota') || '').trim().slice(0, 300), creado_por: S.yo.id });
  S.ultimaBolsa = c.id;
  await log('costo', c.id, `Compra en ${c.nombre}: ${clp(monto)} por ${nombre(fd.get('pagado_por'))}${fd.get('nota') ? ` (${fd.get('nota')})` : ''}`, { pago: n.id });
  // aviso al cruzar el 90% o el 100% del tope
  const tope = Number(c.monto) || 0; const despues = antes + monto;
  if (tope > 0) {
    const cruza = (x) => antes < tope * x && despues >= tope * x;
    if (cruza(1)) notificar('tope_bolsa', `La bolsa ${c.nombre} pasó su tope de ${mesLabel(mes).toLowerCase()}: ${clp(despues)} de ${clp(tope)}.`);
    else if (cruza(0.9)) notificar('tope_bolsa', `La bolsa ${c.nombre} va en ${pct(despues / tope)} de su tope: ${clp(despues)} de ${clp(tope)}.`);
  }
  if (mes !== S.mes) S.mes = mes;
}

function sheetPago(costoId) {
  const c = S.db.costos.find((x) => x.id === costoId);
  if (mesCerrado(S.mes)) return toast('Este mes está cerrado', true);
  abrirSheet(`${sheetHead('Registrar pago', c.nombre)}
  <form data-form="pago">
    <input type="hidden" name="costo_id" value="${c.id}">
    ${campoArchivo('pago')}
    <div class="inline"><label class="f w30">Moneda${selectMoneda(c.moneda)}</label>
      <label class="f">Monto pagado${c.variable ? `<small>Monto variable: ingresa lo que pagaste este mes${ultimoPago(c.id) ? ` (último pago: ${clp(ultimoPago(c.id).monto_clp)})` : ''}</small>` : ''}<input type="number" name="monto" step="any" min="0" required inputmode="decimal" value="${c.variable ? '' : esc(c.monto)}" ${c.variable ? 'placeholder="Monto de la boleta"' : ''}></label></div>
    ${c.periodicidad === 'semanal' ? `<div class="alert info">${I.calendar}<span>Costo <b>semanal</b>: registra un pago por semana (llevas ${S.db.pagos.filter((p) => p.costo_id === c.id && p.mes === S.mes).length} de ${C.semanasDelMes(S.mes)} este mes). Al cierre del mes se suman todos y se ajustan en el balance.</span></div>` : ''}
    <label class="f">Fecha de pago<input type="date" name="fecha" required value="${defaultFecha(S.mes)}"></label>
    <label class="f">¿Quién pagó?<select name="pagado_por">${pagadorOpts(c.pagador_habitual === COMUN ? COMUN : S.yo.id)}</select></label>
    <label class="f">Nota<input type="text" name="nota" maxlength="300"></label>
    ${c.periodicidad !== 'unico' && !c.variable ? `<p class="muted"><small>${I.info} Si el monto cambió y adjuntas el comprobante, el costo se actualiza automáticamente y queda registrado en el historial.</small></p>` : ''}
    <button class="btn block" type="submit">${I.check} Guardar pago</button>
  </form>`);
}
async function guardarPago(fd) {
  const c = S.db.costos.find((x) => x.id === fd.get('costo_id'));
  const fecha = fd.get('fecha');
  const mes = C.mesDeFecha(fecha);
  if (mesCerrado(mes)) throw new Error('Ese mes ya está cerrado');
  const moneda = fd.get('moneda');
  const monto = Number(fd.get('monto'));
  const r = moneda === 'CLP' ? { uf: 1, usd: 1 } : await ratesDe(fecha);
  const t = C.tasa(moneda, r);
  if (!t) throw new Error('No hay valor de ' + moneda + ' para esa fecha');
  const comprobante = await subirArchivoForm();
  const row = { costo_id: c.id, mes, fecha, moneda, monto_original: monto, tasa: t, monto_clp: Math.round(monto * t),
    pagado_por: fd.get('pagado_por'), comprobante, nota: String(fd.get('nota') || '').slice(0, 300), creado_por: S.yo.id };
  const n = await S.store.insert('pagos', row);
  await log('costo', c.id, `Pago registrado: ${clp(row.monto_clp)} por ${nombre(row.pagado_por)}${comprobante ? ' (con comprobante)' : ''}`, { pago: n.id });
  // monto nuevo + comprobante = se acepta automáticamente (regla del hogar)
  if (comprobante && !c.variable && c.periodicidad !== 'unico' && moneda === c.moneda && Number(c.monto) !== monto) {
    await S.store.update('costos', c.id, { monto });
    await log('costo', c.id, `Monto actualizado automáticamente de ${C.montoTxt(c.monto, c.moneda)} a ${C.montoTxt(monto, moneda)} con comprobante`, { antes: c.monto, despues: monto, comprobante });
  }
}

// ---------------------------------------------------------------------
//  APROBACIONES
// ---------------------------------------------------------------------
function vAprobar() {
  const costos = S.db.costos.filter((c) => ['pendiente', 'en_discusion'].includes(c.estado));
  const prest = S.db.prestamos.filter((p) => ['pendiente', 'en_discusion'].includes(p.estado));
  const saldos = tarjetasSolicitudes() + alertasSaldos();
  if (!costos.length && !prest.length) return saldos || `<div class="empty">${N.nugget('panza', { tam: 'xl', anim: 'respirar' })}<p><b>Todo al día.</b><br>Nugget aprueba con la panza al aire 🐾</p></div>`;
  return `
  ${saldos}
  <p class="muted"><small>Los costos nuevos necesitan la aprobación de todos. Si nadie rechaza dentro de ${S.db.ajustes.plazo_dias ?? 3} días, se aprueban solos.</small></p>
  ${costos.map((c) => tarjetaVoto(c, 'costo')).join('')}
  ${prest.map((p) => tarjetaVoto(p, 'prestamo')).join('')}`;
}
function tarjetasSolicitudes() {
  return solicitudesPendientes().map((x) => `<section class="card">
    <div class="row u-pt0"><span class="av c7">${esc(x.nombre[0] || '?')}</span><div class="grow"><b>${esc(x.nombre)} pide acceso</b><small>${esc(x.email)} · ${fechaTxt(x.creado)}</small></div><span class="chip warn">Acceso</span></div>
    ${x.mensaje ? `<div class="comment">${esc(x.mensaje)}</div>` : ''}
    <p class="muted"><small>Si la apruebas, podrá ver los ingresos compartidos, costos y balances del hogar, y votará las aprobaciones.</small></p>
    <div class="btn-row"><button class="btn okb" data-a="aprobarAcceso" data-id="${x.id}">${I.check} Aprobar</button><button class="btn bad" data-a="rechazarAcceso" data-id="${x.id}">${I.x} Rechazar</button></div>
  </section>`).join('');
}
async function resolverAcceso(id, aprobar) {
  const x = S.db.solicitudes.find((s) => s.id === id);
  await guardar(async () => {
    if (aprobar) {
      const existente = S.db.miembros.find((m) => m.id === id);
      if (existente) await S.store.update('miembros', id, { activo: true });
      else {
        const usados = new Set(S.db.miembros.map((m) => m.color));
        const color = [0, 1, 2, 3, 4, 5, 6, 7].find((c) => !usados.has(c)) ?? 7;
        await S.store.insert('miembros', { id, nombre: x.nombre, email: x.email, color, compartir_ingresos: true, compromisos_personales: 0, activo: true, rol: 'miembro' });
      }
    }
    await S.store.update('solicitudes', id, { estado: aprobar ? 'aprobada' : 'rechazada', resuelta_por: S.yo.id, resuelta_en: new Date().toISOString() });
    await log('acceso', id, `${aprobar ? 'Aprobó' : 'Rechazó'} el acceso de ${x.nombre} (${x.email})`, null);
    S.store.fn('acceso', { body: { accion: 'resuelta', id } }).catch(() => {});
    if (aprobar) setTimeout(() => N.huellitas(14), 200);
  }, aprobar ? `${x.nombre} ya es integrante del hogar. ¡Nugget le da la bienvenida!` : 'Solicitud rechazada');
}
async function cambiarActivo(id, activo) {
  const m = S.db.miembros.find((x) => x.id === id);
  await guardar(async () => {
    await S.store.update('miembros', id, { activo });
    if (activo) {
      const sol = S.db.solicitudes.find((s) => s.id === id);
      if (sol && sol.estado !== 'aprobada') await S.store.update('solicitudes', id, { estado: 'aprobada', resuelta_por: S.yo.id, resuelta_en: new Date().toISOString() });
    }
    await log('acceso', id, `${activo ? 'Reactivó' : 'Desactivó'} el acceso de ${m.nombre}`, null);
  }, activo ? `${m.nombre} reactivado` : `${m.nombre} desactivado`);
}
function tarjetaVoto(o, tipo) {
  const v = C.estadoVotacion(o, tipo, S.db.votos, S.db.miembros);
  const soyAutor = v.autor === S.yo.id;
  const yaVote = v.aprueban.has(S.yo.id) || v.rechazan.has(S.yo.id);
  const titulo = tipo === 'costo' ? o.nombre : `Préstamo para ${nombre(o.solicitante)}`;
  const monto = tipo === 'costo' ? `${montoCosto(o)} · ${C.PERIODO_TXT[o.periodicidad]}` : `${clp(o.monto)} en ${o.cuotas} cuota${o.cuotas > 1 ? 's' : ''}`;
  return `<section class="card">
    <div class="row u-pt0">${av(v.autor)}<div class="grow"><b>${esc(titulo)}</b><small>${esc(nombre(v.autor))}${tipo === 'costo' && o.propuesto_por && o.propuesto_por !== o.creado_por ? ` sugirió cambios a la propuesta de ${esc(nombre(o.creado_por))}` : ''} · ${fechaTxt(o.creado)} · ${tiempoRestante(o.vence_aprobacion)}</small></div>${estadoChip(o.estado)}</div>
    <p class="mid">${monto}</p>
    ${tipo === 'costo' ? `<p><small>${esc(o.categoria)}${o.beneficiarios?.length ? ' · solo para ' + o.beneficiarios.map(nombre).map(esc).join(', ') : ''}</small></p>` : `<p><small>${o.tipo === 'cubrir_aporte' ? 'Para cubrir su aporte del mes' : 'Préstamo libre'} · ${o.via_liquidacion ? 'se entrega vía liquidación mensual' : 'entregado fuera del sistema'}</small></p>
      <p><small>Reparto entre prestamistas: ${Object.entries(o.reparto || {}).map(([id, f]) => `${esc(nombre(id))} ${pct(f)}`).join(' · ')}</small></p>`}
    ${(o.nota || o.motivo) ? `<div class="comment">${esc(o.nota || o.motivo)}</div>` : ''}
    <div class="chips u-my8">${v.otros.map((m) => `<span class="chip ${v.aprueban.has(m.id) ? 'ok' : v.rechazan.has(m.id) ? 'bad' : ''}">${esc(m.nombre)} ${v.aprueban.has(m.id) ? '✓' : v.rechazan.has(m.id) ? '✗' : '…'}</span>`).join('')}</div>
    ${v.comentarios.map((x) => `<div class="comment"><b>${esc(nombre(x.miembro_id))}</b>: ${esc(x.comentario)}</div>`).join('')}
    ${!soyAutor && !yaVote ? `<div class="btn-row"><button class="btn okb" data-a="votar" data-tipo="${tipo}" data-id="${o.id}" data-v="aprueba">${I.check} Aprobar</button><button class="btn bad" data-a="votar" data-tipo="${tipo}" data-id="${o.id}" data-v="rechaza">${I.x} Rechazar</button></div>` : ''}
    ${!soyAutor && yaVote ? `<button class="btn ghost block" data-a="quitarVoto" data-tipo="${tipo}" data-id="${o.id}">Cambiar mi voto</button>` : ''}
    <div class="btn-row">
      <button class="btn sec sm" data-a="votar" data-tipo="${tipo}" data-id="${o.id}" data-v="comenta">💬 Comentar</button>
      ${soyAutor && o.estado === 'en_discusion' ? `<button class="btn sec sm" data-a="reenviar" data-tipo="${tipo}" data-id="${o.id}">Reenviar</button>` : ''}
      ${tipo === 'costo' && !soyAutor ? `<button class="btn sec sm" data-a="sugerirCambio" data-id="${o.id}">${I.edit} Sugerir cambio</button>` : ''}
      ${(tipo === 'costo' ? o.creado_por === S.yo.id : soyAutor) ? `<button class="btn ghost sm" data-a="archivar" data-t="${tipo === 'costo' ? 'costos' : 'prestamos'}" data-id="${o.id}">Retirar</button>` : ''}
      ${tipo === 'prestamo' && !soyAutor ? `<button class="btn sec sm" data-a="ajustarPrestamo" data-id="${o.id}">Ajustar condiciones</button>` : ''}
    </div>
  </section>`;
}
function sheetVoto(tipo, id, voto) {
  const t = { aprueba: 'Aprobar', rechaza: 'Rechazar', comenta: 'Comentar' }[voto];
  abrirSheet(`${sheetHead(t)}
  <form data-form="voto"><input type="hidden" name="tipo" value="${tipo}"><input type="hidden" name="id" value="${id}"><input type="hidden" name="voto" value="${voto}">
    <label class="f">${voto === 'rechaza' ? 'Cuéntales por qué (obligatorio)' : 'Comentario (opcional)'}<textarea name="comentario" maxlength="500" ${voto !== 'aprueba' ? 'required' : ''}></textarea></label>
    <button class="btn block ${voto === 'rechaza' ? 'bad' : voto === 'aprueba' ? 'okb' : ''}" type="submit">${t}</button>
  </form>`);
}
async function guardarVoto(fd) {
  const tipo = fd.get('tipo'); const id = fd.get('id'); const voto = fd.get('voto');
  const tabla = tipo === 'costo' ? 'costos' : 'prestamos';
  const obj = S.db[tabla].find((x) => x.id === id);
  await S.store.insert('votos', { objeto_tipo: tipo, objeto_id: id, miembro_id: S.yo.id, voto, comentario: String(fd.get('comentario') || '').slice(0, 500) || null, ronda: obj.ronda || 1 });
  const nombreObj = tipo === 'costo' ? obj.nombre : 'préstamo de ' + nombre(obj.solicitante);
  if (voto === 'comenta') return;
  await log(tipo, id, voto === 'aprueba' ? 'Aprobó' : 'Rechazó: ' + fd.get('comentario'), null);
  if (voto === 'rechaza') {
    await S.store.update(tabla, id, { estado: 'en_discusion' });
    notificar('rechazo', `${S.yo.nombre} rechazó "${nombreObj}": ${fd.get('comentario')}`);
    return;
  }
  const db = await S.store.loadAll();
  const o2 = db[tabla].find((x) => x.id === id);
  const v = C.estadoVotacion(o2, tipo, db.votos, db.miembros);
  if (v.aprobable && o2.estado === 'pendiente') {
    await S.store.update(tabla, id, tipo === 'prestamo' ? { estado: 'aprobado', mes_desembolso: C.mesActual() } : { estado: 'aprobado' });
    await log(tipo, id, 'Aprobado por todos', null);
  }
}
async function quitarVoto(tipo, id) {
  const tabla = tipo === 'costo' ? 'costos' : 'prestamos';
  const obj = S.db[tabla].find((x) => x.id === id);
  const mios = S.db.votos.filter((v) => v.objeto_tipo === tipo && v.objeto_id === id && v.miembro_id === S.yo.id && v.voto !== 'comenta' && (v.ronda || 1) === (obj.ronda || 1));
  await guardar(async () => {
    for (const v of mios) await S.store.remove('votos', v.id);
    if (obj.estado === 'en_discusion' && mios.some((v) => v.voto === 'rechaza')) await S.store.update(tabla, id, { estado: 'pendiente' });
  }, 'Voto retirado');
}
async function reenviar(tipo, id) {
  const tabla = tipo === 'costo' ? 'costos' : 'prestamos';
  const obj = S.db[tabla].find((x) => x.id === id);
  const plazo = Number(S.db.ajustes.plazo_dias ?? 3);
  await guardar(async () => {
    await S.store.update(tabla, id, { estado: 'pendiente', ronda: (obj.ronda || 1) + 1, vence_aprobacion: new Date(Date.now() + plazo * 86400000).toISOString() });
    await log(tipo, id, 'Reenviado a una nueva ronda de aprobación', null);
    notificar(tipo === 'costo' ? 'costo_nuevo' : 'prestamo', `${S.yo.nombre} reenvió "${obj.nombre || obj.motivo}" para una nueva votación.`);
  }, 'Reenviado');
}

// ---------------------------------------------------------------------
//  BALANCE
// ---------------------------------------------------------------------
function vBalance() {
  const b = balance();
  const cerrado = b.fuente === 'cierre';
  const yo = S.yo.id;
  const parts = [...activos().map((m) => m.id), COMUN];
  const futuro = S.mes > C.mesActual();
  return `
  ${cerrado ? `<div class="alert ok">${I.lock}<span>Mes cerrado el ${fechaTxt(b.cierre.creado)} por ${esc(nombre(b.cierre.cerrado_por))} · ${b.cierre.modo === 'arrastrar' ? 'saldos arrastrados al mes siguiente' : 'liquidado con transferencias'}.</span></div>` : ''}
  ${(b.avisos || []).some((a) => a.tipo === 'sin_ingresos') ? `<div class="alert warn">${I.alert}<span>No hay ingresos registrados: el reparto se hace en partes iguales hasta que cada uno registre los suyos.</span></div>` : ''}
  <section class="card">
    <h2>1. Ingresos del mes</h2>
    <table class="tbl"><tr><th>Integrante</th><th>Ingreso</th><th>%</th></tr>
    ${activos().map((m) => `<tr><td>${esc(m.nombre)}</td><td>${puedeVerIngresos(m.id) ? clp(b.ingresos[m.id]) : 'privado'}</td><td>${b.totalIngresos ? pct((b.ingresos[m.id] || 0) / b.totalIngresos) : '–'}</td></tr>`).join('')}
    <tr><td><b>Total</b></td><td><b>${clp(b.totalIngresos)}</b></td><td></td></tr></table>
  </section>
  <section class="card">
    <h2>2. Costos compartidos: ${clp(b.totalCostos)}</h2>
    <details><summary>Ver detalle (${b.items.length})</summary><table class="tbl">${b.items.map((it) => `<tr><td>${esc(it.nombre)}${it.beneficiarios?.length ? ' <small>(' + it.beneficiarios.map(nombre).map(esc).join(', ') + ')</small>' : ''}</td><td>${clp(it.monto)}</td></tr>`).join('')}</table></details>
    ${(b.avisos || []).filter((a) => a.tipo === 'por_pagar').length ? `<p><small class="neg">${(b.avisos || []).filter((a) => a.tipo === 'por_pagar').length} costo(s) aún sin pago registrado: no entran al balance hasta que se registren.</small></p>` : ''}
  </section>
  <section class="card">
    <h2>3. ¿Cuánto le toca a cada uno?</h2>
    <p><small>${{ proporcional_piso: 'Proporcional al ingreso, con piso de equidad en la capacidad de ahorro', proporcional: 'Proporcional al ingreso', iguales: 'Partes iguales' }[b.regla]}</small></p>
    <table class="tbl"><tr><th></th><th>Proporcional</th><th>Final</th><th>Libre</th></tr>
    ${activos().map((m) => `<tr><td>${esc(m.nombre)}</td><td>${clp(b.cuotaProp[m.id])}</td><td><b>${clp(b.cuota[m.id])}</b></td><td>${puedeVerIngresos(m.id) ? clp(b.libre[m.id]) : '–'}</td></tr>`).join('')}</table>
    ${b.ajustePiso ? `<div class="alert info">${I.info}<span>Se aplicó el <b>piso de equidad</b>: con el reparto proporcional, alguien con más ingresos quedaba con menos dinero libre que otro con menos ingresos, así que se niveló.</span></div>` : ''}
  </section>
  <section class="card">
    <h2>4. Lo que cada uno ya puso</h2>
    <table class="tbl"><tr><th></th><th>Pagos y aportes</th><th>Otros*</th><th>Resultado</th></tr>
    ${parts.map((p) => `<tr><td>${esc(nombre(p))}</td><td>${clp(b.credito[p])}</td><td>${clp(b.otros[p])}</td><td class="${b.nets[p] < 0 ? 'neg' : 'pos'}"><b>${b.nets[p] < 0 ? '−' : '+'}${clp(Math.abs(b.nets[p]))}</b></td></tr>`).join('')}</table>
    <p><small>* Préstamos, cuotas, gastos hechos por otro y saldos arrastrados. Resultado positivo = le deben; negativo = debe.</small></p>
    ${b.detalleOtros?.length ? `<details><summary>Ver otros movimientos</summary>${b.detalleOtros.map((d) => `<div class="comment">${esc(d.txt || '')}${d.monto ? ' · ' + clp(d.monto) : ''}</div>`).join('')}</details>` : ''}
  </section>
  <section class="card">
    <h2>5. Transferencias para cuadrar</h2>
    ${cerrado && b.cierre.modo === 'liquidar' ? filasLiquidacion(S.mes, b.transferencias) : b.transferencias.length ? b.transferencias.map((t) => `<div class="transfer">${av(t.de, 'sm')}<span>${esc(nombre(t.de))}</span><span class="arrow">→</span>${av(t.a, 'sm')}<span>${esc(nombre(t.a))}</span><span class="m">${clp(t.monto)}</span></div>`).join('') : '<p class="pos">Todo cuadrado ✓</p>'}
    <p><small>Transferir a «${esc(nombre(COMUN))}» repone la cuenta común y el fondo de provisiones.</small></p>
    ${!cerrado && (b.nets[COMUN] || 0) < 0 ? `<div class="alert info">${I.info}<span>La cuenta común tiene más dinero del necesario este mes. Si prefieres no retirarlo, ciérralo con <b>«Arrastrar saldos»</b> y queda como saldo a favor de quienes depositaron de más.</span></div>` : ''}
  </section>
  ${!cerrado && !futuro ? `
    ${(b.nets[yo] || 0) < 0 ? `<button class="btn sec block" data-a="nuevoPrestamo" data-monto="${Math.abs(b.nets[yo])}">${I.hand} No me alcanza: pedir apoyo familiar</button>` : ''}
    <button class="btn block u-mt10" data-a="cerrarMes">${I.lock} Cerrar ${mesLabel(S.mes).toLowerCase()}</button>` : ''}`;
}
const ESTADO_LIQ = { pendiente: '<span class="chip warn">Pendiente</span>', informada: '<span class="chip info">Por confirmar</span>', confirmada: '<span class="chip ok">Pagada ✓</span>' };
function filasLiquidacion(mes, transfers) {
  const liqs = S.db.liquidaciones.filter((l) => l.mes === mes);
  if (!liqs.length) {
    return transfers.length
      ? transfers.map((t) => `<div class="transfer">${av(t.de, 'sm')}<span>${esc(nombre(t.de))}</span><span class="arrow">→</span>${av(t.a, 'sm')}<span>${esc(nombre(t.a))}</span><span class="m">${clp(t.monto)}</span></div>`).join('')
      : '<p class="pos">Todo cuadrado ✓</p>';
  }
  return liqs.map((l) => `<div class="transfer liq">
      <div class="liq-top">${av(l.de, 'sm')}<span>${esc(nombre(l.de))}</span><span class="arrow">→</span>${av(l.a, 'sm')}<span>${esc(nombre(l.a))}</span><span class="m">${clp(l.monto)}</span></div>
      <div class="liq-bot">${ESTADO_LIQ[l.estado]}
        ${l.estado === 'informada' && l.informada_en ? `<small>informada ${fechaTxt(l.informada_en)}</small>` : ''}
        ${l.estado === 'confirmada' && l.confirmada_en ? `<small>confirmada ${fechaTxt(l.confirmada_en)}</small>` : ''}
        ${l.comprobante ? `<button class="btn ghost sm" data-a="verArchivo" data-p="${esc(l.comprobante)}">📎</button>` : ''}
        ${l.estado === 'pendiente' && representa(l.de) ? `<button class="btn sm" data-a="informarPago" data-id="${l.id}">Ya transferí</button>` : ''}
        ${l.estado !== 'confirmada' && representa(l.a) ? `<button class="btn okb sm" data-a="confirmarRecibo" data-id="${l.id}">Confirmar recibido</button>` : ''}
        ${l.estado === 'informada' && representa(l.a) ? `<button class="btn ghost sm" data-a="noLlego" data-id="${l.id}">No me llegó</button>` : ''}
      </div></div>`).join('');
}
function sheetInformarPago(id) {
  const l = S.db.liquidaciones.find((x) => x.id === id);
  S.archivo = null;
  abrirSheet(`${sheetHead('Informar transferencia', `${nombre(l.de)} → ${nombre(l.a)} · ${clp(l.monto)}`)}
  <form data-form="informar"><input type="hidden" name="id" value="${l.id}">
    ${campoArchivo('pago')}
    <p class="muted"><small>${esc(nombre(l.a))} recibirá un aviso para confirmar que le llegó el dinero.</small></p>
    <button class="btn block" type="submit">${I.check} Confirmo que transferí ${clp(l.monto)}</button>
  </form>`);
}
async function guardarInformar(fd) {
  const l = S.db.liquidaciones.find((x) => x.id === fd.get('id'));
  const comprobante = await subirArchivoForm();
  await S.store.update('liquidaciones', l.id, { estado: 'informada', comprobante, informada_por: S.yo.id, informada_en: new Date().toISOString() });
  await log('liquidacion', l.id, `Informó transferencia de ${clp(l.monto)} de ${nombre(l.de)} a ${nombre(l.a)} (${mesLabel(l.mes)})`, null);
  notificar('recordatorio', `${nombre(l.de)} informó que transfirió ${clp(l.monto)} a ${nombre(l.a)} (liquidación de ${mesLabel(l.mes)}). Confírmalo en la app.`);
}
async function cambiarLiquidacion(id, estado) {
  const l = S.db.liquidaciones.find((x) => x.id === id);
  await guardar(async () => {
    const patch = estado === 'confirmada' ? { estado, confirmada_por: S.yo.id, confirmada_en: new Date().toISOString() } : { estado, informada_por: null, informada_en: null };
    await S.store.update('liquidaciones', id, patch);
    await log('liquidacion', id, estado === 'confirmada' ? `Confirmó recibir ${clp(l.monto)} de ${nombre(l.de)}` : `Indicó que no recibió ${clp(l.monto)} de ${nombre(l.de)}`, null);
    if (estado === 'pendiente') notificar('recordatorio', `${S.yo.nombre} indica que aún no le llega la transferencia de ${clp(l.monto)} (liquidación de ${mesLabel(l.mes)}). Revísala.`);
    if (estado === 'confirmada') setTimeout(() => N.huellitas(10), 200);
  }, estado === 'confirmada' ? 'Transferencia confirmada' : 'Marcada como no recibida');
}
function sheetCerrarMes() {
  const b = balance();
  const pend = (b.avisos || []).filter((a) => a.tipo === 'por_pagar').length;
  const sinIngreso = activos().filter((m) => !(b.ingresos[m.id] > 0)).map((m) => m.nombre);
  abrirSheet(`${sheetHead('Cerrar ' + mesLabel(S.mes))}
  ${pend ? `<div class="alert warn">${I.alert}<span>Hay ${pend} costo(s) sin pago registrado.</span></div>` : ''}
  ${sinIngreso.length ? `<div class="alert warn">${I.alert}<span>Sin ingresos registrados: ${esc(sinIngreso.join(', '))}.</span></div>` : ''}
  <p>Al cerrar, el balance queda congelado y ya no se pueden agregar ni modificar movimientos de este mes. <b>No se puede deshacer.</b></p>
  <form data-form="cierre">
    <label class="check"><input type="radio" name="modo" value="liquidar" checked> <span><b>Liquidar</b><br><small>Cada uno hace las transferencias sugeridas y las marca como pagadas. Habrá un recordatorio diario por correo hasta que se confirmen.</small></span></label>
    <label class="check"><input type="radio" name="modo" value="arrastrar"> <span><b>Arrastrar saldos</b><br><small>Las deudas y saldos a favor pasan al mes siguiente como crédito.</small></span></label>
    <button class="btn block" type="submit">${I.lock} Cerrar mes</button>
  </form>`);
}
async function guardarCierre(fd) {
  const b = C.calcularMes(S.db, S.mes, S.rates, S.totales[S.mes] || {});
  const snapshot = {
    mes: b.mes, ingresos: b.ingresos, totalIngresos: b.totalIngresos, items: b.items, totalCostos: b.totalCostos, regla: b.regla,
    cuota: b.cuota, cuotaProp: b.cuotaProp, libre: b.libre, ajustePiso: b.ajustePiso, credito: b.credito, otros: b.otros,
    detalleOtros: b.detalleOtros, nets: b.nets, transferencias: b.transferencias, avisos: [], rates: S.rates,
  };
  const modo = fd.get('modo');
  await S.store.insert('cierres', { mes: S.mes, modo, snapshot, cerrado_por: S.yo.id });
  if (modo === 'liquidar') {
    for (const t of b.transferencias) await S.store.insert('liquidaciones', { mes: S.mes, de: t.de, a: t.a, monto: t.monto, estado: 'pendiente' });
  }
  await log('cierre', S.mes, `Mes ${mesLabel(S.mes)} cerrado (${modo})`, { transferencias: b.transferencias.length });
  notificar('cierre', `${S.yo.nombre} cerró ${mesLabel(S.mes)} (${modo === 'liquidar' ? 'liquidar con transferencias' : 'arrastrar saldos'}). ` +
    b.transferencias.map((t) => `${nombre(t.de)} → ${nombre(t.a)}: ${clp(t.monto)}`).join('; '));
}

// ---------------------------------------------------------------------
//  MÁS
// ---------------------------------------------------------------------
function vMas() {
  const items = [
    ['dashboard', I.chart, 'Indicadores', 'Dashboard con los KPI del hogar'],
    ['tickets', I.ticket, 'Sugerencias', 'Propón cambios y mejoras a la app'],
    ['presupuestos', I.target, 'Presupuestos', 'Topes por área y provisiones anuales'],
    ['prestamos', I.hand, 'Préstamos', 'Pedir o aprobar apoyo familiar'],
    ['terceros', I.users, 'Gastos por otro', 'Lo que pagaste por otro integrante'],
    ['aportes', I.bank, 'Cuenta común', 'Depósitos a la cuenta compartida'],
    ['cartola', I.file, 'Cartola', 'Cargar y conciliar la cartola'],
    ['historial', I.clock, 'Historial', 'Registro de todo lo que pasa'],
    ['config', I.gear, 'Configuración', 'Perfil, reglas, IA, seguridad'],
  ];
  return `<div class="menu-grid u-mt8">${items.map(([id, ico, t, d]) => `<button data-a="sub" data-t="${id}">${ico}<b>${t}</b><small class="muted">${d}</small></button>`).join('')}</div>
  <section class="card firma u-mt18">${N.nugget('sol', { tam: 'md', anim: 'respirar' })}<div><b class="marca">Nugget<b>App</b></b><p class="muted"><small>Hecha con cariño (y pelos naranjos) para la familia ${esc(CFG.NOMBRE_HOGAR || '')} 🧡</small></p></div></section>
  <button class="btn sec block u-mt18" data-a="bloquear">${I.lock} Bloquear ahora</button>
  <button class="btn ghost block" data-a="salir">Cerrar sesión</button>`;
}


// ---------------------------------------------------------------------
//  DASHBOARD · indicadores del hogar
// ---------------------------------------------------------------------
const MESES_DASH = 6;
const mesesDash = () => Array.from({ length: MESES_DASH }, (_, i) => C.addMes(S.mes, i - MESES_DASH + 1));
async function cargarHistorico() {
  const faltan = mesesDash().filter((m) => !S.totales[m] && !mesCerrado(m));
  if (!faltan.length) return;
  S.cargandoDash = true;
  try { await Promise.all(faltan.map(async (m) => { S.totales[m] = await S.store.totales(m); })); }
  catch { /* se muestran los meses que haya */ }
  S.cargandoDash = false;
  if (S.sub === 'dashboard') render();
}
const pctTxt = (x) => (Number.isFinite(x) ? pct(x) : '–');
// Semáforo: ok / warn / bad según el valor y la referencia
function semaforo(valor, okHasta, warnHasta, mayorEsMejor = false) {
  if (!Number.isFinite(valor)) return '';
  if (mayorEsMejor) return valor >= okHasta ? 'ok' : valor >= warnHasta ? 'warn' : 'bad';
  return valor <= okHasta ? 'ok' : valor <= warnHasta ? 'warn' : 'bad';
}
const SEM_TXT = { ok: 'Saludable', warn: 'Atención', bad: 'Alto' };
function tarjetaKpi({ titulo, valor, detalle, ref, estado }) {
  return `<div class="kpi-card ${estado || ''}"><small>${esc(titulo)}</small><b>${valor}</b>
    ${estado ? `<span class="chip ${estado}">${SEM_TXT[estado]}</span>` : ''}
    ${detalle ? `<p><small>${detalle}</small></p>` : ''}${ref ? `<p class="ref"><small>${ref}</small></p>` : ''}</div>`;
}

// ---------- gráficos SVG (sin librerías: la CSP solo permite código propio) ----------
const clpCorto = (n) => {
  const v = Math.abs(Number(n) || 0); const sg = n < 0 ? '−' : '';
  if (v >= 1e6) return `${sg}$${(v / 1e6).toLocaleString('es-CL', { maximumFractionDigits: v >= 1e7 ? 0 : 1 })}M`;
  if (v >= 1e3) return `${sg}$${Math.round(v / 1e3).toLocaleString('es-CL')}k`;
  return `${sg}$${Math.round(v)}`;
};
// Torta (dona): partes [{nombre, valor, cls}], con espacio de 2px entre porciones y total al centro
function graficoDona(partes, centroArriba, centroAbajo) {
  const total = partes.reduce((s, p) => s + p.valor, 0);
  const R = 70; const C = 2 * Math.PI * R; const gap = partes.length > 1 ? 2.5 : 0;
  let acc = 0;
  const arcos = total > 0 ? partes.map((p) => {
    const largo = (p.valor / total) * C;
    const dash = Math.max(0, largo - gap);
    const off = -acc; acc += largo;
    return `<circle class="arc ${p.cls}" cx="100" cy="100" r="${R}" stroke-dasharray="${dash.toFixed(2)} ${(C - dash).toFixed(2)}" stroke-dashoffset="${off.toFixed(2)}" transform="rotate(-90 100 100)" data-tip="${esc(p.nombre)}: ${clp(p.valor)} (${pct(p.valor / total)})"><title>${esc(p.nombre)}: ${clp(p.valor)}</title></circle>`;
  }).join('') : `<circle class="arc vacio" cx="100" cy="100" r="${R}"/>`;
  return `<svg class="dona" viewBox="0 0 200 200" role="img" aria-label="${esc(centroAbajo)}">${arcos}
    <text x="100" y="98" class="dona-v">${esc(centroArriba)}</text><text x="100" y="120" class="dona-t">${esc(centroAbajo)}</text></svg>`;
}
function leyenda(partes, total) {
  return `<ul class="leyenda">${partes.map((p) => `<li data-tip="${esc(p.nombre)}: ${clp(p.valor)}"><i class="sw ${p.cls}"></i><span>${esc(p.nombre)}</span><b>${clp(p.valor)}</b><small>${total ? pct(p.valor / total) : '–'}</small></li>`).join('')}</ul>`;
}
// Columnas agrupadas: un eje, varias series; la cifra exacta aparece al tocar
function graficoColumnas(etiquetas, series, marcar = -1) {
  const W = 340; const H = 190; const L = 40; const B = 24; const T = 8;
  const max = Math.max(1, ...series.flatMap((s) => s.valores));
  const paso = Math.pow(10, Math.floor(Math.log10(max))); const tope = Math.ceil(max / paso) * paso;
  const y = (v) => T + (H - T - B) * (1 - v / tope);
  const grupo = (W - L - 4) / etiquetas.length; const bw = Math.min(16, (grupo - 10) / series.length - 2);
  const lineas = [0, 0.5, 1].map((f) => `<line class="grid" x1="${L}" x2="${W - 2}" y1="${y(tope * f)}" y2="${y(tope * f)}"/><text class="eje" x="${L - 5}" y="${y(tope * f) + 3}">${clpCorto(tope * f)}</text>`).join('');
  const barras = etiquetas.map((et, i) => {
    const x0 = L + i * grupo + (grupo - series.length * (bw + 2)) / 2;
    return series.map((s, k) => {
      const v = s.valores[i] || 0; const x = x0 + k * (bw + 2); const top = y(v); const h = H - B - top;
      const r = Math.min(4, h);
      const d = h <= 0 ? '' : `M${x},${H - B} V${top + r} Q${x},${top} ${x + r},${top} H${x + bw - r} Q${x + bw},${top} ${x + bw},${top + r} V${H - B} Z`;
      return d ? `<path class="col ${s.cls}" d="${d}" data-tip="${esc(et)} · ${esc(s.nombre)}: ${clp(v)}"><title>${esc(s.nombre)}: ${clp(v)}</title></path>` : '';
    }).join('') + `<rect class="hit" x="${L + i * grupo}" y="${T}" width="${grupo}" height="${H - T - B}" data-tip="${esc(et)} · ${series.map((s) => `${s.nombre}: ${clp(s.valores[i] || 0)}`).join(' · ')}"/>`
      + `<text class="eje x${i === marcar ? ' on' : ''}" x="${L + i * grupo + grupo / 2}" y="${H - 8}">${esc(et)}</text>`;
  }).join('');
  return `<svg class="cols" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(series.map((s) => s.nombre).join(' y '))} por mes">${lineas}<line class="base" x1="${L}" x2="${W - 2}" y1="${H - B}" y2="${H - B}"/>${barras}</svg>`;
}
const leyendaSimple = (series) => `<div class="chips u-mb8">${series.map((s) => `<span class="chip"><i class="sw ${s.cls}"></i> ${esc(s.nombre)}</span>`).join('')}</div>`;
const tipBox = () => '<p class="tip" aria-live="polite"><small>Toca el gráfico para ver las cifras</small></p>';

function vDashboard() {
  const b = balance();
  const meses = mesesDash();
  const hist = meses.map((m) => ({ mes: m, b: m === S.mes ? b : balance(m) }));
  const ant = hist[hist.length - 2]?.b;
  const ing = b.totalIngresos; const cos = b.totalCostos;
  const cats = C.gastoPorCategoria(b);
  const carga = ing ? cos / ing : NaN;
  const vivienda = (cats.Vivienda || 0) + (cats['Gastos comunes'] || 0);
  const pVivienda = ing ? vivienda / ing : NaN;
  const libre = ing - cos;
  const pLibre = ing ? libre / ing : NaN;
  const antOk = ant && ant.totalIngresos > 0 && ant.items.some((it) => it.tipo === 'pago');
  const varMes = antOk && ant.totalCostos ? cos / ant.totalCostos - 1 : NaN;
  const cargaAnt = antOk && ant.totalIngresos ? ant.totalCostos / ant.totalIngresos : NaN;
  const suscr = cats.Suscripciones || 0;
  const costoDe = (id) => S.db.costos.find((c) => c.id === id);
  const provs = S.db.costos.filter((c) => C.esProvision(c) && c.estado === 'aprobado' && C.costoActivoEnMes(c, S.mes));
  const fondo = provs.reduce((s, c) => s + Math.max(0, C.fondoProvision(c, S.db.pagos, S.mes, S.rates)), 0);
  const cuotaProv = provs.reduce((s, c) => s + C.provisionMensual(c, S.rates), 0);
  const pres = S.db.presupuestos.filter((p) => p.monto_mensual > 0);
  const bolsasTope = S.db.costos.filter((c) => C.esBolsa(c) && C.costoActivoEnMes(c, S.mes) && Number(c.monto) > 0);
  const porPagar = (b.avisos || []).filter((a) => a.tipo === 'por_pagar').length;
  const deudaFam = S.db.prestamos.filter((p) => p.estado === 'aprobado').reduce((s, p) => s + C.saldoPrestamo(p, C.mesActual()), 0);
  const liqPend = S.db.liquidaciones.filter((l) => l.estado !== 'confirmada').reduce((s, l) => s + Number(l.monto), 0);

  // 1) torta por categoría: 5 mayores + "Otros"
  const catOrden = Object.entries(cats).sort((a, z) => z[1] - a[1]);
  const top = catOrden.slice(0, 5).map(([n, v], i) => ({ nombre: n, valor: v, cls: `s${i + 1}` }));
  const resto = catOrden.slice(5).reduce((s, [, v]) => s + v, 0);
  const partesCat = resto > 0 ? [...top, { nombre: `Otros (${catOrden.length - 5})`, valor: resto, cls: 'sotros' }] : top;
  // 2) torta fijo / variable / ahorro anual
  const tipoCosto = { fijo: 0, variable: 0, prov: 0 };
  for (const it of b.items) {
    if (it.tipo === 'provision') tipoCosto.prov += it.monto;
    else if (costoDe(it.costo_id)?.variable) tipoCosto.variable += it.monto;
    else tipoCosto.fijo += it.monto;
  }
  const partesTipo = [
    { nombre: 'Fijos', valor: tipoCosto.fijo, cls: 's1' },
    { nombre: 'Variables', valor: tipoCosto.variable, cls: 's2' },
    { nombre: 'Ahorro anual', valor: tipoCosto.prov, cls: 's3' },
  ].filter((p) => p.valor > 0);
  // 3) top 5 costos
  const porCosto = {};
  for (const it of b.items) { const k = it.costo_id; porCosto[k] = porCosto[k] || { nombre: costoDe(k)?.nombre || it.nombre, valor: 0 }; porCosto[k].valor += it.monto; }
  const top5 = Object.values(porCosto).sort((a, z) => z.valor - a.valor).slice(0, 5);
  const maxTop = Math.max(1, ...top5.map((x) => x.valor));
  // 4) columnas 6 meses
  const etiquetas = hist.map((h) => { const n = C.MESES[Number(h.mes.slice(5)) - 1]; return n[0].toUpperCase() + n.slice(1, 3); });
  const serieCols = [
    { nombre: 'Ingresos', cls: 's1', valores: hist.map((h) => h.b.totalIngresos || 0) },
    { nombre: 'Costos compartidos', cls: 's2', valores: hist.map((h) => h.b.totalCostos || 0) },
  ];
  // 5) equidad: % de ingresos vs % de aporte por integrante
  const serieEq = [{ nombre: 'Parte de los ingresos', cls: 's1' }, { nombre: 'Parte de los costos que aporta', cls: 's2' }];
  const equidad = activos().map((m) => {
    const pi = ing ? (b.ingresos[m.id] || 0) / ing : 0;
    const pa = cos ? (b.cuota[m.id] || 0) / cos : 0;
    return `<div class="eq-row">${av(m.id, 'sm')}<div class="grow"><b>${esc(m.nombre)}</b>
      <div class="bar thin" data-tip="${esc(m.nombre)} gana el ${pct(pi)} de los ingresos del hogar"><div class="bar-fill s1" data-w="${pi * 100}"></div></div>
      <div class="bar thin" data-tip="${esc(m.nombre)} aporta el ${pct(pa)} de los costos"><div class="bar-fill s2" data-w="${pa * 100}"></div></div></div>
      <div class="end"><small>${pct(pi)} / ${pct(pa)}</small>${puedeVerIngresos(m.id) ? `<br><small>Le queda</small> <b>${clpCorto(b.libre[m.id])}</b>` : ''}</div></div>`;
  }).join('');

  const est = semaforo(carga, 0.5, 0.65);
  return `
  ${S.cargandoDash ? `<p class="muted u-center"><small><span class="spinner dark"></span> Cargando meses anteriores…</small></p>` : ''}
  ${!ing ? `<div class="alert warn">${I.alert}<span>Aún no hay ingresos registrados en ${mesLabel(S.mes).toLowerCase()}: los porcentajes sobre ingresos aparecerán cuando se registren.</span></div>` : ''}
  <section class="card hero dash-hero">
    <small class="t-hero">Carga del hogar · ${mesLabel(S.mes).toLowerCase()}</small>
    <div class="hero-fila"><div class="big">${pctTxt(carga)}</div>
      ${Number.isFinite(cargaAnt) ? `<span class="delta">${carga > cargaAnt ? '▲' : '▼'} ${pct(Math.abs(carga - cargaAnt))} pts vs mes anterior</span>` : ''}</div>
    <small>de los ingresos se va en costos compartidos: ${clp(cos)} de ${clp(ing)}</small>
    <div class="meta"><div class="bar"><div class="bar-fill blanco" data-w="${Math.min(100, (carga || 0) * 100)}"></div></div><i class="marca50" aria-hidden="true"></i></div>
    <small class="blk u-mt4">${est ? `${SEM_TXT[est]} · ` : ''}la línea marca el 50% recomendado para necesidades (regla 50/30/20)</small>
  </section>

  <div class="kpi-grid">
    ${tarjetaKpi({ titulo: 'Le queda al hogar', valor: clpCorto(libre), detalle: `${pctTxt(pLibre)} de los ingresos, para gastos personales y ahorro`, estado: semaforo(pLibre, 0.5, 0.35, true) })}
    ${tarjetaKpi({ titulo: 'Vivienda / ingresos', valor: pctTxt(pVivienda), detalle: `${clpCorto(vivienda)} · referencia: hasta 30%`, estado: semaforo(pVivienda, 0.30, 0.40) })}
    ${tarjetaKpi({ titulo: 'Costos vs mes anterior', valor: Number.isFinite(varMes) ? `${varMes > 0 ? '+' : ''}${pct(varMes)}` : '–', detalle: antOk ? `${clpCorto(ant.totalCostos)} el mes pasado` : 'Sin datos del mes anterior', estado: semaforo(varMes, 0.05, 0.15) })}
    ${tarjetaKpi({ titulo: 'Fondo para gastos anuales', valor: clpCorto(fondo), detalle: `${provs.length} gasto${provs.length === 1 ? '' : 's'} · ${clpCorto(cuotaProv)}/mes` })}
    ${tarjetaKpi({ titulo: 'Suscripciones', valor: `${clpCorto(suscr)}/mes`, detalle: `${clpCorto(suscr * 12)} al año`, estado: ing ? semaforo(suscr / ing, 0.02, 0.04) : '' })}
    ${tarjetaKpi({ titulo: 'Pendientes', valor: `${porPagar} por pagar`, detalle: [liqPend ? `${clpCorto(liqPend)} por confirmar` : '', deudaFam ? `${clpCorto(deudaFam)} en préstamos` : ''].filter(Boolean).join(' · ') || 'Sin transferencias ni préstamos pendientes', estado: porPagar || liqPend ? 'warn' : 'ok' })}
  </div>

  <section class="card chart">
    <h2>¿En qué se va el dinero?</h2><p class="muted"><small>Costos compartidos de ${mesLabel(S.mes).toLowerCase()} por categoría</small></p>
    ${partesCat.length ? `<div class="dona-wrap">${graficoDona(partesCat, clpCorto(cos), 'en costos')}${leyenda(partesCat, cos)}</div>`
      : `<div class="empty">${N.nugget('curioso', { tam: 'md', anim: 'ladeo' })}<p>Sin costos pagados este mes todavía.</p></div>`}
    ${tipBox()}
  </section>

  <section class="card chart">
    <h2>Ingresos y costos, últimos ${MESES_DASH} meses</h2>
    ${leyendaSimple(serieCols)}
    ${graficoColumnas(etiquetas, serieCols, etiquetas.length - 1)}
    <div class="carga-fila">${hist.map((h) => { const c = h.b.totalIngresos ? h.b.totalCostos / h.b.totalIngresos : NaN; return `<span class="${semaforo(c, 0.5, 0.65)}">${pctTxt(c)}</span>`; }).join('')}</div>
    <p class="muted u-center"><small>Fila de abajo: carga del hogar de cada mes (costos ÷ ingresos)</small></p>
    ${tipBox()}
  </section>

  ${partesTipo.length ? `<section class="card chart">
    <h2>Fijos, variables y ahorro anual</h2><p class="muted"><small>Fijos: mismo monto cada mes · Variables: cambian cada mes (ahí es donde más se puede ajustar) · Ahorro anual: lo que se aparta para patentes, seguros, etc.</small></p>
    <div class="dona-wrap">${graficoDona(partesTipo, pctTxt(cos ? tipoCosto.variable / cos : NaN), 'variable')}${leyenda(partesTipo, cos)}</div>
    ${tipBox()}
  </section>` : ''}

  ${top5.length ? `<section class="card chart">
    <h2>Los 5 costos más grandes</h2><p class="muted"><small>${mesLabel(S.mes)}</small></p>
    ${top5.map((x) => `<div class="hbar" data-tip="${esc(x.nombre)}: ${clp(x.valor)} (${pct(cos ? x.valor / cos : 0)} de los costos)"><span class="hbar-n">${esc(x.nombre)}</span>
      <div class="bar"><div class="bar-fill s2" data-w="${x.valor / maxTop * 100}"></div></div><b>${clpCorto(x.valor)}</b></div>`).join('')}
    ${tipBox()}
  </section>` : ''}

  ${pres.length || bolsasTope.length ? `<section class="card chart">
    <h2>Topes del mes</h2><p class="muted"><small>Bolsas de compras y presupuestos: gasto contra su tope</small></p>
    ${[...bolsasTope.map((c) => ({ n: `🛒 ${c.nombre}`, g: C.gastadoBolsa(c, S.db.pagos, S.mes), t: Number(c.monto) })),
      ...pres.map((p) => ({ n: p.categoria, g: cats[p.categoria] || 0, t: p.monto_mensual }))].map(({ n, g, t }) => { const r = g / t; const e = semaforo(r, 0.9, 1);
      return `<div class="hbar" data-tip="${esc(n)}: ${clp(g)} de ${clp(t)}"><span class="hbar-n">${esc(n)}</span>
        <div class="bar"><div class="bar-fill ${e === 'ok' ? 'st-ok' : e === 'warn' ? 'warn' : 'bad'}" data-w="${Math.min(100, r * 100)}"></div></div><b>${pct(r)}</b></div>`; }).join('')}
    <p class="muted"><small>Verde: bajo el 90% · Amarillo: cerca del tope · Rojo: sobre el tope</small></p>
    ${tipBox()}
  </section>` : ''}

  <section class="card chart">
    <h2>Equidad entre integrantes</h2><p class="muted"><small>Con la regla del hogar, quien gana más aporta más</small></p>
    ${leyendaSimple(serieEq)}
    ${equidad}
    ${tipBox()}
  </section>
  <p class="muted"><small>${I.info} Las referencias son reglas generales de finanzas personales (50/30/20, vivienda hasta 30% del ingreso), no una evaluación profesional. "Le queda al hogar" no incluye los gastos personales de cada uno.</small></p>`;
}


// ---------------------------------------------------------------------
//  TICKETS · sugerencias de cambios y mejoras a la app
// ---------------------------------------------------------------------
const TK_TIPO = { mejora: ['✨', 'Mejora'], error: ['🐞', 'Algo no funciona'], idea: ['💡', 'Idea nueva'], pregunta: ['❓', 'Pregunta'] };
const TK_ESTADO = {
  nuevo: ['Nuevo', 'warn'], revisando: ['En revisión', 'info'], planificado: ['Planificado', 'info'],
  en_progreso: ['En desarrollo', 'pri'], resuelto: ['Resuelto', 'ok'], descartado: ['Descartado', ''],
};
const tkAbierto = (t) => !['resuelto', 'descartado'].includes(t.estado);
const ticketsNuevos = () => (S.db.tickets || []).filter((t) => t.estado === 'nuevo').length;
const tkChip = (t) => `<span class="chip ${TK_ESTADO[t.estado]?.[1] || ''}">${TK_ESTADO[t.estado]?.[0] || esc(t.estado)}</span>`;
const tkApoyos = (id) => S.db.ticket_apoyos.filter((a) => a.ticket_id === id);
const tkComentarios = (id) => S.db.ticket_comentarios.filter((c) => c.ticket_id === id).sort((a, b) => String(a.creado).localeCompare(String(b.creado)));

function vTickets() {
  S.filtroTk = S.filtroTk || 'abiertos';
  const f = S.filtroTk;
  let lista = [...S.db.tickets];
  if (f === 'abiertos') lista = lista.filter(tkAbierto);
  if (f === 'cerrados') lista = lista.filter((t) => !tkAbierto(t));
  if (f === 'mios') lista = lista.filter((t) => t.creado_por === S.yo.id);
  // primero los nuevos, luego los con más apoyos, luego los más recientes
  lista.sort((a, b) => (b.estado === 'nuevo') - (a.estado === 'nuevo') || tkApoyos(b.id).length - tkApoyos(a.id).length || String(b.creado).localeCompare(String(a.creado)));
  return `
  <p class="muted"><small>¿Algo que mejorar, algo que no funciona o una idea nueva? Déjalo aquí. ${esAdmin() ? 'Tú, como administrador, decides el estado de cada uno y respondes.' : `${esc(nombre(S.db.miembros.find((m) => m.rol === 'admin')?.id))} lo revisa y te responde aquí mismo.`}</small></p>
  <div class="seg">${[['abiertos', 'Abiertos'], ['mios', 'Míos'], ['cerrados', 'Cerrados'], ['todos', 'Todos']].map(([k, t]) => `<button class="${f === k ? 'on' : ''}" data-a="filtroTk" data-f="${k}">${t}</button>`).join('')}</div>
  ${esAdmin() && S.db.tickets.some(tkAbierto) ? `<button class="btn ghost block u-mt8" data-a="copiarTickets">${I.file} Copiar los abiertos para pedírselos a Claude</button>` : ''}
  <section class="card list">${lista.length ? lista.map((t) => {
    const ap = tkApoyos(t.id).length; const co = tkComentarios(t.id).length;
    return `<div class="row tap" data-a="verTicket" data-id="${t.id}"><div class="ico">${TK_TIPO[t.tipo]?.[0] || '•'}</div>
      <div class="grow"><b>#${t.numero} · ${esc(t.titulo)}</b><small>${esc(TK_TIPO[t.tipo]?.[1] || t.tipo)} · ${esc(nombre(t.creado_por))} · ${fechaTxt(t.creado)}</small>
        <div class="chips u-mt4">${tkChip(t)}${ap ? `<span class="chip">👍 ${ap}</span>` : ''}${co ? `<span class="chip">💬 ${co}</span>` : ''}</div></div></div>`;
  }).join('') : `<div class="empty">${N.nugget('pensando', { tam: 'md', anim: 'respirar' })}<p>${f === 'abiertos' ? 'No hay sugerencias abiertas.<br><small>Nugget espera tus ideas 🐾</small>' : 'Nada por aquí.'}</p></div>`}</section>
  <button class="fab" data-a="nuevoTicket" aria-label="Nueva sugerencia">${I.plus}</button>`;
}

function sheetTicket(t) {
  const r = t || { tipo: 'mejora' };
  S.archivo = null;
  abrirSheet(`${sheetHead(t ? `Editar sugerencia #${t.numero}` : 'Nueva sugerencia', 'Cuéntalo con tus palabras, sin tecnicismos')}
  <form data-form="ticket"><input type="hidden" name="id" value="${esc(r.id || '')}">
    <label class="f">¿Qué es?<select name="tipo">${Object.entries(TK_TIPO).map(([k, [ico, txt]]) => `<option value="${k}" ${r.tipo === k ? 'selected' : ''}>${ico} ${txt}</option>`).join('')}</select></label>
    <label class="f">Título<small>Una frase corta</small><input type="text" name="titulo" minlength="3" maxlength="120" required value="${esc(r.titulo || '')}" placeholder="Ej: Que el balance muestre el año completo"></label>
    <label class="f">Descripción<small>Qué pasa o qué te gustaría, y para qué te serviría</small><textarea name="descripcion" maxlength="2000" rows="5">${esc(r.descripcion || '')}</textarea></label>
    ${t ? '' : `<label class="drop" id="drop">${I.camera}<b>Captura de pantalla (opcional)</b><small>Ayuda mucho cuando algo no funciona</small>
      <input type="file" name="archivo" accept="image/*" class="hide" data-change="archivo"></label>`}
    <button class="btn block" type="submit">${I.check} ${t ? 'Guardar cambios' : 'Enviar sugerencia'}</button>
  </form>`);
}
async function guardarTicket(fd) {
  const row = { tipo: fd.get('tipo'), titulo: String(fd.get('titulo')).trim().slice(0, 120), descripcion: String(fd.get('descripcion') || '').trim().slice(0, 2000) };
  if (row.titulo.length < 3) throw new Error('Escribe un título un poco más largo');
  const id = fd.get('id');
  if (id) { await S.store.update('tickets', id, row); await log('ticket', id, 'Editó su sugerencia', null); return; }
  row.creado_por = S.yo.id;
  row.captura = await subirArchivoForm();
  const n = await S.store.insert('tickets', row);
  await log('ticket', n.id, `Nueva sugerencia #${n.numero}: ${row.titulo}`, null);
  S.store.fn('notificar', { body: { evento: 'ticket_nuevo', ticket: n.id, detalle: `#${n.numero} ${row.titulo}` } }).catch(() => {});
  S.ticketAbierto = n.id;
}

function sheetVerTicket(id) {
  const t = S.db.tickets.find((x) => x.id === id);
  if (!t) return;
  S.ticketAbierto = id;
  const ap = tkApoyos(id); const yoApoyo = ap.some((a) => a.miembro_id === S.yo.id);
  const coms = tkComentarios(id);
  const mio = t.creado_por === S.yo.id;
  abrirSheet(`${sheetHead(`#${t.numero} · ${t.titulo}`, `${TK_TIPO[t.tipo]?.[0] || ''} ${TK_TIPO[t.tipo]?.[1] || ''} · ${nombre(t.creado_por)} · ${fechaTxt(t.creado)}`)}
  <div class="chips">${tkChip(t)}${t.actualizado && t.actualizado !== t.creado ? `<span class="chip">Actualizado ${fechaTxt(t.actualizado)}</span>` : ''}</div>
  ${t.descripcion ? `<div class="comment u-mt8 pre">${esc(t.descripcion)}</div>` : ''}
  ${t.captura ? `<button class="btn ghost sm" data-a="verArchivo" data-p="${esc(t.captura)}">📎 Ver captura</button>` : ''}
  ${t.respuesta ? `<div class="alert ok u-mt8">${I.check}<span><b>Respuesta${t.resuelto_por ? ` de ${esc(nombre(t.resuelto_por))}` : ''}:</b> ${esc(t.respuesta)}</span></div>` : ''}
  <div class="btn-row">
    ${!mio ? `<button class="btn ${yoApoyo ? 'sec' : 'ghost'} sm" data-a="apoyarTicket" data-id="${id}">👍 ${yoApoyo ? 'Me sumo (quitar)' : 'Me sumo'} · ${ap.length}</button>` : `<span class="muted"><small>👍 ${ap.length} apoyo${ap.length === 1 ? '' : 's'}</small></span>`}
    ${mio && t.estado === 'nuevo' ? `<button class="btn ghost sm" data-a="editarTicket" data-id="${id}">${I.edit} Editar</button>` : ''}
  </div>
  ${esAdmin() ? `<form data-form="ticketAdmin" class="card u-mt12"><input type="hidden" name="id" value="${id}">
    <b>Gestión (administrador)</b>
    <label class="f">Estado<select name="estado">${Object.entries(TK_ESTADO).map(([k, [txt]]) => `<option value="${k}" ${t.estado === k ? 'selected' : ''}>${txt}</option>`).join('')}</select></label>
    <label class="f">Respuesta para ${esc(nombre(t.creado_por))}<small>Se le avisa por correo y notificación</small><textarea name="respuesta" maxlength="1000" rows="3">${esc(t.respuesta || '')}</textarea></label>
    <button class="btn block" type="submit">Guardar y avisar</button></form>` : ''}
  <div class="sec-t"><h2>Conversación</h2><small>${coms.length}</small></div>
  ${coms.map((c) => `<div class="comment"><b>${esc(nombre(c.miembro_id))}</b> · <small>${fechaHora(c.creado)}</small><br><span class="pre">${esc(c.texto)}</span></div>`).join('') || '<p class="muted"><small>Aún no hay comentarios.</small></p>'}
  <form data-form="ticketComentario" class="u-mt8"><input type="hidden" name="id" value="${id}">
    <label class="f">Agregar un comentario<textarea name="texto" maxlength="1000" rows="2" required placeholder="Más detalles, una duda, o si ya funciona…"></textarea></label>
    <button class="btn sec block" type="submit">💬 Comentar</button></form>`);
}

// Texto con los tickets abiertos, listo para pegar en el chat con Claude
function textoTicketsParaClaude() {
  const abiertos = S.db.tickets.filter(tkAbierto).sort((a, b) => a.numero - b.numero);
  return `Sugerencias abiertas de NuggetApp (${abiertos.length}):\n\n` + abiertos.map((t) => {
    const coms = tkComentarios(t.id).map((c) => `   - ${nombre(c.miembro_id)}: ${c.texto}`).join('\n');
    return `#${t.numero} [${TK_TIPO[t.tipo]?.[1] || t.tipo} · ${TK_ESTADO[t.estado]?.[0]} · 👍 ${tkApoyos(t.id).length}] ${t.titulo}\n   Propuesto por ${nombre(t.creado_por)} el ${fechaTxt(t.creado)}${t.descripcion ? `\n   ${t.descripcion.replace(/\n/g, '\n   ')}` : ''}${coms ? `\n   Comentarios:\n${coms}` : ''}`;
  }).join('\n\n');
}

// ----- Presupuestos -----
function vPresupuestos() {
  const b = balance();
  const g = C.gastoPorCategoria(b);
  const provs = S.db.costos.filter((c) => C.esProvision(c) && c.estado === 'aprobado');
  return `
  <p class="muted"><small>Opcional. Define un tope mensual por área; la app te avisa al llegar al 90%.</small></p>
  <section class="card list">${S.db.presupuestos.length ? S.db.presupuestos.map((p) => {
    const x = g[p.categoria] || 0; const r = p.monto_mensual ? x / p.monto_mensual : 0;
    return `<div class="row tap" data-a="editarPresupuesto" data-id="${p.id}"><div class="grow"><b>${esc(p.categoria)}</b>
      <div class="bar"><div class="bar-fill ${r > 1 ? 'bad' : r >= 0.9 ? 'warn' : ''}" data-w="${r * 100}"></div></div><small>${clp(x)} de ${clp(p.monto_mensual)}</small></div>
      <div class="end"><b class="${r > 1 ? 'neg' : ''}">${pct(r)}</b></div></div>`;
  }).join('') : `<div class="empty">${I.target}<p>Sin presupuestos definidos.</p></div>`}</section>
  <button class="btn sec block" data-a="editarPresupuesto">${I.plus} Agregar presupuesto</button>
  <div class="sec-t"><h2>Provisiones de gastos no mensuales</h2></div>
  <p class="muted"><small>Patentes, seguros anuales, veterinario… se reparten mes a mes para que el dinero esté listo al vencer.</small></p>
  <section class="card list">${provs.length ? provs.map((c) => `
    <div class="row tap" data-a="verCosto" data-id="${c.id}"><div class="ico">${I.calendar}</div><div class="grow"><b>${esc(c.nombre)}</b><small>${montoCosto(c)} ${C.PERIODO_TXT[c.periodicidad].toLowerCase()} · vence en ${C.MESES[(c.mes_vencimiento || 1) - 1]}</small></div>
      <div class="end"><b>${clp(C.provisionMensual(c, S.rates))}</b><small>/mes</small><br><small>Fondo ${clp(C.fondoProvision(c, S.db.pagos, S.mes, S.rates))}</small></div></div>`).join('') : '<p class="muted">No hay costos anuales o periódicos con provisión.</p>'}</section>`;
}
function sheetPresupuesto(id) {
  const p = S.db.presupuestos.find((x) => x.id === id) || {};
  const usadas = S.db.presupuestos.map((x) => x.categoria);
  abrirSheet(`${sheetHead(id ? 'Editar presupuesto' : 'Nuevo presupuesto')}
  <form data-form="presupuesto"><input type="hidden" name="id" value="${esc(p.id || '')}">
    <label class="f">Área<select name="categoria" ${id ? 'disabled' : ''}>${categorias().filter((c) => c === p.categoria || !usadas.includes(c)).map((c) => `<option ${p.categoria === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
    <label class="f">Tope mensual (CLP)<input type="number" name="monto" min="0" step="1000" required inputmode="numeric" value="${esc(p.monto_mensual ?? '')}"></label>
    <button class="btn block" type="submit">Guardar</button>
    ${id ? `<button class="btn bad block" type="button" data-a="borrar" data-t="presupuestos" data-id="${id}">Eliminar</button>` : ''}
  </form>`);
}

// ----- Préstamos -----
function vPrestamos() {
  const lista = [...S.db.prestamos].sort((a, b) => String(b.creado).localeCompare(String(a.creado)));
  return `
  <p class="muted"><small>Como familia nos apoyamos: si a alguien no le alcanza para su aporte, o necesita dinero para otra cosa, lo pide aquí. Los demás aprueban y definen cómo se reparte el préstamo; las cuotas se descuentan en la liquidación mensual.</small></p>
  <button class="btn block" data-a="nuevoPrestamo">${I.hand} Solicitar préstamo</button>
  ${lista.length ? lista.map((p) => {
    const saldo = C.saldoPrestamo(p, C.mesActual());
    return `<section class="card"><div class="row u-pt0">${av(p.solicitante)}<div class="grow"><b>${esc(nombre(p.solicitante))} · ${clp(p.monto)}</b><small>${esc(p.motivo)}</small></div>${estadoChip(p.estado)}</div>
      ${p.estado === 'aprobado' ? `<p>Saldo pendiente: <b>${clp(saldo)}</b> · ${p.cuotas} cuota(s) desde ${mesLabel(C.addMes(p.mes_desembolso, 1))}</p>
        <details><summary>Calendario de cuotas</summary><table class="tbl"><tr><th>Cuota</th><th>Mes</th><th>Monto</th></tr>${C.cuotasPrestamo(p).map((c) => `<tr><td>${c.n}</td><td>${mesLabel(c.mes)}</td><td>${clp(c.monto)}</td></tr>`).join('')}</table>
        <p><small>Prestan: ${Object.entries(p.reparto || {}).map(([id, f]) => `${esc(nombre(id))} ${pct(f)}`).join(' · ')}</small></p></details>` : ''}
    </section>`;
  }).join('') : `<div class="empty">${I.hand}<p>No hay préstamos.</p></div>`}`;
}
function sheetPrestamo(montoSug) {
  abrirSheet(`${sheetHead('Solicitar préstamo familiar')}
  <form data-form="prestamo">
    <label class="f">Tipo<select name="tipo"><option value="cubrir_aporte" ${montoSug ? 'selected' : ''}>Para cubrir mi aporte del mes</option><option value="libre" ${montoSug ? '' : 'selected'}>Préstamo libre (otra necesidad)</option></select></label>
    <label class="f">Monto (CLP)<input type="number" name="monto" min="1000" step="1000" required inputmode="numeric" value="${esc(montoSug || '')}"></label>
    <label class="f">Motivo<textarea name="motivo" maxlength="300" required placeholder="Cuéntales para qué lo necesitas"></textarea></label>
    <label class="f">¿En cuántas cuotas lo devuelves?<input type="number" name="cuotas" min="1" max="36" value="1" required inputmode="numeric"></label>
    <label class="check"><input type="checkbox" name="via_liquidacion" checked> Recibir el dinero a través de la liquidación de este mes</label>
    <p class="muted"><small>Por defecto, los demás prestan en proporción a sus ingresos. Ellos pueden ajustar el reparto y las cuotas al aprobar.</small></p>
    <button class="btn block" type="submit">Enviar solicitud</button>
  </form>`);
}
async function guardarPrestamo(fd) {
  const plazo = Number(S.db.ajustes.plazo_dias ?? 3);
  const row = {
    solicitante: S.yo.id, tipo: fd.get('tipo'), motivo: fd.get('motivo').trim(), monto: Math.round(Number(fd.get('monto'))),
    cuotas: Math.min(36, Math.max(1, Number(fd.get('cuotas')))), via_liquidacion: fd.get('via_liquidacion') === 'on',
    reparto: C.repartoPorDefecto(S.yo.id, S.db.miembros, S.totales[S.mes] || {}), estado: 'pendiente', ronda: 1,
    vence_aprobacion: new Date(Date.now() + plazo * 86400000).toISOString(),
  };
  const n = await S.store.insert('prestamos', row);
  await log('prestamo', n.id, `Solicitud de préstamo por ${clp(row.monto)}`, { cuotas: row.cuotas });
  notificar('prestamo', `${S.yo.nombre} solicita un préstamo de ${clp(row.monto)} en ${row.cuotas} cuota(s): ${row.motivo}`);
  S.sub = 'prestamos';
}
function sheetAjustarPrestamo(id) {
  const p = S.db.prestamos.find((x) => x.id === id);
  abrirSheet(`${sheetHead('Ajustar condiciones', 'Cambiar condiciones reinicia la votación')}
  <form data-form="ajustePrestamo"><input type="hidden" name="id" value="${p.id}">
    <label class="f">Cuotas<input type="number" name="cuotas" min="1" max="36" value="${p.cuotas}" required></label>
    <label class="f">Reparto entre prestamistas (%)</label>
    ${Object.entries(p.reparto || {}).map(([mid, f]) => `<label class="f">${esc(nombre(mid))}<input type="number" name="r_${mid}" min="0" max="100" step="0.1" value="${Math.round(f * 1000) / 10}" required></label>`).join('')}
    <button class="btn block" type="submit">Guardar condiciones</button>
  </form>`);
}
async function guardarAjustePrestamo(fd) {
  const p = S.db.prestamos.find((x) => x.id === fd.get('id'));
  const rep = {}; let tot = 0;
  for (const mid of Object.keys(p.reparto || {})) { const v = Number(fd.get('r_' + mid)) || 0; rep[mid] = v; tot += v; }
  if (Math.abs(tot - 100) > 0.5) throw new Error('El reparto debe sumar 100% (suma ' + C.num(tot, 1) + '%)');
  for (const k of Object.keys(rep)) rep[k] = rep[k] / tot;
  await S.store.update('prestamos', p.id, { cuotas: Number(fd.get('cuotas')), reparto: rep, ronda: (p.ronda || 1) + 1, estado: 'pendiente' });
  await log('prestamo', p.id, 'Condiciones ajustadas: nueva ronda de votación', { cuotas: Number(fd.get('cuotas')), reparto: rep });
}

// ----- Gastos por otro -----
function vTerceros() {
  const lista = S.db.terceros.filter((t) => t.mes === S.mes);
  return `<p class="muted"><small>¿Pagaste algo por otro integrante? Regístralo y se le carga en el balance del mes.</small></p>
  <section class="card list">${lista.length ? lista.map((t) => `
    <div class="row">${av(t.pagador, 'sm')}<span class="arrow">→</span>${av(t.deudor, 'sm')}<div class="grow"><b>${esc(t.descripcion)}</b><small>${esc(nombre(t.pagador))} pagó por ${esc(nombre(t.deudor))} · ${fechaTxt(t.fecha)}</small></div>
      <div class="end"><b>${clp(t.monto)}</b>${t.comprobante ? `<br><button class="btn ghost sm" data-a="verArchivo" data-p="${esc(t.comprobante)}">📎</button>` : ''}${t.creado_por === S.yo.id && !mesCerrado(t.mes) ? `<br><button class="btn ghost sm" data-a="borrar" data-t="terceros" data-id="${t.id}">Eliminar</button>` : ''}</div></div>`).join('') : `<div class="empty">${I.users}<p>Nada registrado este mes.</p></div>`}</section>
  ${!mesCerrado(S.mes) ? `<button class="btn block" data-a="nuevoTercero">${I.plus} Pagué algo por otro</button>` : ''}`;
}
function sheetTercero() {
  if (mesCerrado(S.mes)) return toast('Este mes está cerrado', true);
  abrirSheet(`${sheetHead('Pagué algo por otro')}
  <form data-form="tercero">
    ${campoArchivo('pago')}
    <label class="f">¿Por quién pagaste?<select name="deudor">${activos().filter((m) => m.id !== S.yo.id).map((m) => `<option value="${m.id}">${esc(m.nombre)}</option>`).join('')}</select></label>
    <label class="f">Monto (CLP)<input type="number" name="monto" min="1" step="1" required inputmode="numeric"></label>
    <label class="f">¿Qué fue?<input type="text" name="nota" maxlength="200" required placeholder="Ej: Remedios en la farmacia"></label>
    <label class="f">Fecha<input type="date" name="fecha" required value="${defaultFecha(S.mes)}"></label>
    <button class="btn block" type="submit">Guardar</button>
  </form>`);
}
async function guardarTercero(fd) {
  const fecha = fd.get('fecha'); const mes = C.mesDeFecha(fecha);
  if (mesCerrado(mes)) throw new Error('Ese mes ya está cerrado');
  const comprobante = await subirArchivoForm();
  const row = { mes, fecha, pagador: S.yo.id, deudor: fd.get('deudor'), monto: Math.round(Number(fd.get('monto'))), descripcion: fd.get('nota').trim(), comprobante, creado_por: S.yo.id };
  const n = await S.store.insert('terceros', row);
  await log('tercero', n.id, `Pagó ${clp(row.monto)} por ${nombre(row.deudor)}: ${row.descripcion}`, null);
}

// ----- Cuenta común (aportes) -----
function vAportes() {
  const lista = S.db.aportes.filter((a) => a.mes === S.mes);
  const tot = lista.reduce((s, a) => s + Number(a.monto), 0);
  const admin = S.db.ajustes.admin_cuenta;
  return `<section class="card"><h2>${esc(nombre(COMUN))}</h2><p><small>Administra: ${esc(admin ? nombre(admin) : 'sin definir')}</small></p><p class="mid">${clp(tot)}</p><small>depositado en ${mesLabel(S.mes).toLowerCase()}</small></section>
  <section class="card list">${lista.length ? lista.map((a) => `
    <div class="row">${av(a.miembro_id, 'sm')}<div class="grow"><b>${esc(nombre(a.miembro_id))}</b><small>${fechaTxt(a.fecha)}${Number(a.monto) < 0 ? ' · retiro/reembolso' : ''}</small></div><div class="end"><b class="${Number(a.monto) < 0 ? 'neg' : ''}">${clp(a.monto)}</b>${a.creado_por === S.yo.id && !mesCerrado(a.mes) ? `<br><button class="btn ghost sm" data-a="borrar" data-t="aportes" data-id="${a.id}">Eliminar</button>` : ''}</div></div>`).join('') : `<div class="empty">${I.bank}<p>Sin depósitos este mes.</p></div>`}</section>
  ${!mesCerrado(S.mes) ? `<button class="btn block" data-a="nuevoAporte">${I.plus} Registrar depósito</button>` : ''}`;
}
function sheetAporte() {
  abrirSheet(`${sheetHead('Depósito a la cuenta común')}
  <form data-form="aporte">
    ${campoArchivo('pago')}
    <label class="f">¿Quién depositó?<select name="miembro_id">${activos().map((m) => `<option value="${m.id}" ${m.id === S.yo.id ? 'selected' : ''}>${esc(m.nombre)}</option>`).join('')}</select></label>
    <label class="f">Monto (CLP)<small>Usa un número negativo si la cuenta común le devolvió dinero a alguien</small><input type="number" name="monto" step="1" required inputmode="numeric"></label>
    <label class="f">Fecha<input type="date" name="fecha" required value="${defaultFecha(S.mes)}"></label>
    <button class="btn block" type="submit">Guardar</button>
  </form>`);
}
async function guardarAporte(fd) {
  const fecha = fd.get('fecha'); const mes = C.mesDeFecha(fecha);
  if (mesCerrado(mes)) throw new Error('Ese mes ya está cerrado');
  const comprobante = await subirArchivoForm();
  const row = { mes, fecha, miembro_id: fd.get('miembro_id'), monto: Math.round(Number(fd.get('monto'))), comprobante, creado_por: S.yo.id };
  if (!row.monto) throw new Error('Monto inválido');
  const n = await S.store.insert('aportes', row);
  await log('aporte', n.id, `Depósito de ${clp(row.monto)} de ${nombre(row.miembro_id)} a la cuenta común`, null);
}

// ----- Cartola -----
function vCartola() {
  const cart = S.db.cartolas.filter((c) => c.mes === S.mes).sort((a, b) => String(b.creado).localeCompare(String(a.creado)))[0];
  let html = `<p class="muted"><small>Sube la cartola mensual de la cuenta común (CSV, o PDF/foto leída con IA) para verificar que todo lo registrado calce con el banco.</small></p>
  <button class="btn block" data-a="nuevaCartola">${I.file} Cargar cartola de ${mesLabel(S.mes).toLowerCase()}</button>`;
  if (!cart) return html + `<div class="empty">${I.file}<p>Aún no hay cartola para este mes.</p></div>`;
  const pagos = S.db.pagos.filter((p) => p.mes === S.mes && p.pagado_por === COMUN);
  const aportes = S.db.aportes.filter((a) => a.mes === S.mes);
  const conc = C.conciliar(cart.movimientos, pagos, aportes);
  const ok = conc.filter((m) => m.match).length;
  const usadosP = new Set(conc.filter((m) => m.match).map((m) => m.match.id));
  const sinCartola = [...pagos, ...aportes].filter((x) => !usadosP.has(x.id));
  html += `<section class="card"><div class="grid2"><div class="kpi"><small>Movimientos</small><b>${conc.length}</b></div><div class="kpi"><small>Conciliados</small><b class="${ok === conc.length ? 'pos' : ''}">${ok}</b></div></div>
    <p><small>Cargada por ${esc(nombre(cart.creado_por))} · ${fechaHora(cart.creado)}</small></p></section>
  <div class="sec-t"><h2>Movimientos del banco</h2></div>
  <section class="card list">${conc.map((m) => `<div class="row"><div class="grow"><span>${esc(m.descripcion || '—')}</span><small>${fechaTxt(m.fecha)}${m.match ? ' · ✓ ' + esc(m.match.costo_id ? (S.db.costos.find((c) => c.id === m.match.costo_id)?.nombre || 'pago') : 'depósito de ' + nombre(m.match.miembro_id)) : ''}</small></div>
    <div class="end"><b class="${m.monto < 0 ? 'neg' : 'pos'}">${clp(m.monto)}</b><br>${m.match ? '<span class="chip ok">Calza</span>' : '<span class="chip warn">Sin registrar</span>'}</div></div>`).join('')}</section>
  ${sinCartola.length ? `<div class="sec-t"><h2>Registrado pero no aparece en la cartola</h2></div><section class="card list">${sinCartola.map((x) => `<div class="row"><div class="grow"><span>${esc(x.costo_id ? S.db.costos.find((c) => c.id === x.costo_id)?.nombre : 'Depósito de ' + nombre(x.miembro_id))}</span><small>${fechaTxt(x.fecha)}</small></div><div class="end"><b>${clp(x.monto_clp ?? x.monto)}</b></div></div>`).join('')}</section>` : ''}`;
  return html;
}
function sheetCartola() {
  S.cartolaIA = null;
  abrirSheet(`${sheetHead('Cargar cartola', mesLabel(S.mes))}
  <form data-form="cartola">
    <input type="hidden" name="tipo_ia" value="cartola">
    <label class="drop" id="drop">${I.file}<b>Archivo CSV, PDF o foto</b><small>CSV se procesa en tu teléfono; PDF/foto se lee con IA</small>
      <input type="file" name="archivo" accept=".csv,text/csv,image/*,application/pdf" class="hide" data-change="archivo"></label>
    <div id="ia-zona" class="hide"><button type="button" class="btn sec block" data-a="leerIA">${I.sparkle} Leer con IA</button></div>
    <button class="btn block" type="submit">Procesar y guardar</button>
  </form>`);
}
async function guardarCartola() {
  if (!S.archivo) throw new Error('Adjunta la cartola');
  let movs;
  if (S.archivo.ext === 'csv') movs = C.parseCSV(await S.archivo.blob.text());
  else if (S.cartolaIA) movs = S.cartolaIA.map((m) => ({ fecha: C.parseFechaCL(m.fecha), descripcion: String(m.descripcion || '').slice(0, 120), monto: Math.round(Number(m.monto)) })).filter((m) => m.fecha && Number.isFinite(m.monto));
  else throw new Error('Para PDF o foto, primero toca "Leer con IA"');
  if (!movs.length) throw new Error('No se encontraron movimientos en el archivo');
  const archivo = await subirArchivoForm();
  await S.store.insert('cartolas', { mes: S.mes, archivo, movimientos: movs.slice(0, 1000), creado_por: S.yo.id });
  await log('cartola', S.mes, `Cartola cargada con ${movs.length} movimientos`, null);
}

// ----- Historial -----
function vHistorial() {
  return `<section class="card list">${S.db.historial.length ? S.db.historial.map((h) => `
    <div class="row">${av(h.miembro_id, 'sm')}<div class="grow"><span>${esc(h.accion)}</span><small>${esc(nombre(h.miembro_id))} · ${fechaHora(h.creado)}</small></div></div>`).join('') : '<p class="muted">Sin registros.</p>'}</section>
  <p class="muted"><small>Este registro no se puede editar ni borrar: es la trazabilidad del hogar.</small></p>`;
}

// ----- Integrantes (solo administrador) -----
function seccionIntegrantes() {
  if (!esAdmin()) return '';
  const otrasSol = S.db.solicitudes.filter((x) => x.estado === 'rechazada');
  return `<div class="sec-t"><h2>Integrantes y accesos</h2><span class="chip pri">Administrador</span></div>
  <section class="card list">${S.db.miembros.map((m) => `
    <div class="row">${av(m.id)}<div class="grow"><b>${esc(m.nombre)}${m.id === S.yo.id ? ' (tú)' : ''}</b><small>${esc(m.email)}</small>
      <div class="chips u-mt4">${m.rol === 'admin' ? '<span class="chip pri">Admin</span>' : ''}${m.activo === false ? '<span class="chip bad">Desactivado</span>' : '<span class="chip ok">Activo</span>'}</div></div>
      <div class="end">${m.id !== S.yo.id ? (m.activo === false
        ? `<button class="btn sec sm" data-a="activarMiembro" data-id="${m.id}">Reactivar</button>`
        : `<button class="btn ghost sm" data-a="desactivarMiembro" data-id="${m.id}">Desactivar</button>`) : ''}</div></div>`).join('')}
  </section>
  ${solicitudesPendientes().length ? `<div class="alert warn tap" data-a="tab" data-t="aprobar">${I.users}<span>Hay ${solicitudesPendientes().length} solicitud(es) de acceso pendientes en la pestaña Aprobar.</span></div>` : ''}
  ${otrasSol.length ? `<details class="card"><summary>Solicitudes rechazadas (${otrasSol.length})</summary>${otrasSol.map((x) => `<div class="row"><div class="grow"><b>${esc(x.nombre)}</b><small>${esc(x.email)} · ${fechaTxt(x.resuelta_en)}</small></div><button class="btn sec sm" data-a="aprobarAcceso" data-id="${x.id}">Aprobar</button></div>`).join('')}</details>` : ''}
  <p class="muted"><small>Comparte el enlace de la app con quien quieras sumar: crea su cuenta con "Solicitar acceso" y tú la apruebas aquí. Desactivar a alguien le quita el acceso, pero conserva su historial.</small></p>`;
}

// ----- Configuración -----
function vConfig() {
  const a = S.db.ajustes; const yo = S.yo;
  return `
  ${seccionNotificaciones()}
  ${seccionIntegrantes()}
  ${seccionRecordatoriosAdmin()}
  <div class="sec-t"><h2>Mi perfil</h2></div>
  <form class="card" data-form="perfil">
    <label class="f">Nombre<input type="text" name="nombre" maxlength="60" required value="${esc(yo.nombre)}"></label>
    <label class="switch-row"><span><b>Mostrar mis ingresos a la familia</b><br><small>Si lo apagas, los demás solo verán tu porcentaje.</small></span><span class="switch"><input type="checkbox" name="compartir" ${yo.compartir_ingresos !== false ? 'checked' : ''}><span></span></span></label>
    <label class="f">Compromisos personales fijos (CLP/mes)<small>Gastos propios ineludibles (ej. crédito personal). Se usan solo para calcular el piso de equidad.</small><input type="number" name="compromisos" min="0" step="1000" inputmode="numeric" value="${esc(yo.compromisos_personales || 0)}"></label>
    <button class="btn block" type="submit">Guardar perfil</button>
  </form>
  <div class="sec-t"><h2>Seguridad</h2></div>
  <section class="card">
    <div class="switch-row"><span><b>PIN en este dispositivo</b><br><small>${Sec.tienePin(yo.id) ? 'Activado' : 'Desactivado'}</small></span>${Sec.tienePin(yo.id) ? '<button class="btn sec sm" data-a="quitarPin">Quitar</button>' : '<button class="btn sec sm" data-a="ponerPin">Activar</button>'}</div>
    <form data-form="autobloqueo" class="switch-row"><span><b>Bloqueo automático</b><br><small>Minutos sin uso</small></span><select name="min" data-change="autobloqueo">${[2, 5, 10, 30].map((m) => `<option ${Sec.minutosBloqueo() === m ? 'selected' : ''}>${m}</option>`).join('')}</select></form>
    ${S.store.modo === 'supabase' ? '<button class="btn sec block" data-a="cambiarClave">Cambiar contraseña</button>' : ''}
  </section>
  <div class="sec-t"><h2>Reglas del hogar</h2></div>
  <form class="card" data-form="reglas">
    <label class="f">Regla de reparto<select name="regla">
      <option value="proporcional_piso" ${a.regla === 'proporcional_piso' || !a.regla ? 'selected' : ''}>Proporcional al ingreso + piso de equidad</option>
      <option value="proporcional" ${a.regla === 'proporcional' ? 'selected' : ''}>Proporcional al ingreso</option>
      <option value="iguales" ${a.regla === 'iguales' ? 'selected' : ''}>Partes iguales</option></select></label>
    <label class="check"><input type="checkbox" name="compromisos" ${a.considerar_compromisos !== false ? 'checked' : ''}> Considerar compromisos personales en el piso de equidad</label>
    <label class="f">Días para aprobación tácita<small>Si nadie rechaza en este plazo, el costo se aprueba solo</small><input type="number" name="plazo" min="1" max="30" value="${esc(a.plazo_dias ?? 3)}"></label>
    <label class="f">Nombre de la cuenta común<input type="text" name="nombre_cuenta" maxlength="60" value="${esc(a.nombre_cuenta || 'Cuenta común')}"></label>
    <label class="f">Administra la cuenta común<select name="admin">${activos().map((m) => `<option value="${m.id}" ${a.admin_cuenta === m.id ? 'selected' : ''}>${esc(m.nombre)}</option>`).join('')}</select></label>
    <label class="f">Categorías de costos<small>Una por línea</small><textarea name="categorias" rows="6">${esc(categorias().join('\n'))}</textarea></label>
    <label class="switch-row"><span><b>Avisos por correo</b><br><small>Aprobaciones, emergencias, préstamos y cierres</small></span><span class="switch"><input type="checkbox" name="notificar" ${a.notificar !== false ? 'checked' : ''}><span></span></span></label>
    <label class="f">Insistir con las aprobaciones pendientes cada (horas)<small>Correo y notificación hasta que la persona vote</small><input type="number" name="recordatorio_horas" min="1" max="48" value="${esc(a.recordatorio_horas ?? 6)}"></label>
    <label class="switch-row"><span><b>Recordatorios automáticos</b><br><small>Aprobaciones cada X horas, saldos pendientes una vez al día, ingresos los días 25 y último del mes.</small></span><span class="switch"><input type="checkbox" name="recordatorios" ${a.recordatorios !== false ? 'checked' : ''}><span></span></span></label>
    <button class="btn block" type="submit">Guardar reglas</button>
  </form>
  <div class="sec-t"><h2>Inteligencia artificial</h2></div>
  <form class="card" data-form="ia">
    <label class="f">Proveedor preferido<select name="proveedor"><option value="claude" ${a.proveedor !== 'openai' ? 'selected' : ''}>Claude (Anthropic)</option><option value="openai" ${a.proveedor === 'openai' ? 'selected' : ''}>ChatGPT (OpenAI)</option></select></label>
    <label class="f">Modelo (opcional)<small>Vacío = el configurado en Netlify</small><input type="text" name="modelo" maxlength="60" pattern="[a-zA-Z0-9.\\-_:]*" value="${esc(a.modelo || '')}" placeholder="ej: claude-haiku-5-5"></label>
    <div class="alert info">${I.shield}<span>Por seguridad, la API key <b>no se escribe en la app</b>: se guarda como variable de entorno en Netlify (ANTHROPIC_API_KEY u OPENAI_API_KEY). Así ningún malware del navegador puede robarla.</span></div>
    <button class="btn block" type="submit">Guardar</button>
  </form>
  <div class="sec-t"><h2>Datos</h2></div>
  <section class="card">
    <p><small>Modo: <b>${S.store.modo === 'demo' ? 'Demo (este navegador)' : 'Supabase (nube)'}</b></small></p>
    <button class="btn sec block" data-a="exportar">Descargar respaldo (JSON)</button>
    ${S.store.modo === 'demo' ? '<button class="btn ghost block" data-a="resetDemo">Reiniciar datos de ejemplo</button>' : ''}
  </section>`;
}

// ---------------------------------------------------------------------
//  CHAT FAMILIAR (tiempo real) 💬
// ---------------------------------------------------------------------
const CONV_FAMILIA = 'familia';
const convDe = (m) => (m.para ? (m.de === S.yo.id ? m.para : m.de) : CONV_FAMILIA);
const claveLeido = (conv) => `fh.leido.${S.yo.id}.${conv}`;
function ultimoLeido(conv) { try { return localStorage.getItem(claveLeido(conv)) || ''; } catch { return ''; } }
function marcarLeido(conv) {
  const ult = S.db.mensajes.filter((m) => convDe(m) === conv).map((m) => m.creado).sort().pop();
  if (ult) try { localStorage.setItem(claveLeido(conv), ult); } catch { /* */ }
}
function noLeidos(conv = null) {
  if (!S.db?.mensajes) return 0;
  return S.db.mensajes.filter((m) => m.de !== S.yo.id && (!conv || convDe(m) === conv) && m.creado > ultimoLeido(convDe(m))).length;
}
const horaMsg = (f) => {
  const d = new Date(f); const hoy = new Date();
  return d.toDateString() === hoy.toDateString()
    ? d.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })
    : d.toLocaleString('es-CL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
};

function vChat() {
  S.conv = S.conv || CONV_FAMILIA;
  const otros = activos().filter((m) => m.id !== S.yo.id);
  if (S.conv !== CONV_FAMILIA && !otros.some((m) => m.id === S.conv)) S.conv = CONV_FAMILIA;
  const convs = [[CONV_FAMILIA, '🏠 Familia'], ...otros.map((m) => [m.id, m.nombre])];
  return `
  <div class="seg chat-convs">${convs.map(([id, t]) => {
    const n = noLeidos(id);
    return `<button class="${S.conv === id ? 'on' : ''}" data-a="conv" data-c="${id}">${esc(t)}${n ? ` <span class="badge-in">${n}</span>` : ''}</button>`;
  }).join('')}</div>
  <section class="chat-list" id="chat-list" aria-live="polite">${mensajesHTML()}</section>
  <form class="chat-input" data-form="chat" autocomplete="off">
    <input type="text" name="texto" maxlength="1000" required placeholder="${S.conv === CONV_FAMILIA ? 'Escribe a la familia…' : 'Mensaje privado a ' + esc(nombre(S.conv)) + '…'}" enterkeyhint="send">
    <button class="btn" type="submit" aria-label="Enviar">${I.send}</button>
  </form>`;
}
function mensajesHTML() {
  const lista = S.db.mensajes.filter((m) => convDe(m) === S.conv).sort((a, b) => String(a.creado).localeCompare(String(b.creado))).slice(-200);
  if (!lista.length) {
    return `<div class="empty">${N.nugget('curioso', { tam: 'md', anim: 'ladeo' })}<p>${S.conv === CONV_FAMILIA ? 'Aún no hay mensajes.<br><small>¡Saluda a la familia! Nugget está atento 👀</small>' : 'Conversación privada con ' + esc(nombre(S.conv)) + '.<br><small>Solo ustedes dos pueden leerla 🔒</small>'}</p></div>`;
  }
  let dia = '';
  return lista.map((m) => {
    const d = new Date(m.creado).toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' });
    const sep = d !== dia ? `<div class="chat-dia"><span>${esc(d)}</span></div>` : '';
    dia = d;
    if (m.bot) {
      return `${sep}<div class="msg bot"><img src="${N.FOTOS.mira}" alt="Nugget" class="msg-av">
        <div class="burbuja"><b>Nugget 🐾</b><span>${esc(m.texto)}</span>
        <small>${horaMsg(m.creado)} · vía ${esc(nombre(m.de))}${m.ref_tab ? ` · <a href="#${esc(m.ref_tab)}" class="ver">Ver</a>` : ''}</small></div></div>`;
    }
    const mio = m.de === S.yo.id;
    return `${sep}<div class="msg ${mio ? 'mio' : ''}">${mio ? '' : av(m.de, 'sm msg-av')}
      <div class="burbuja">${mio || S.conv !== CONV_FAMILIA ? '' : `<b>${esc(nombre(m.de))}</b>`}<span>${esc(m.texto)}</span>
      <small>${horaMsg(m.creado)}${mio ? ` · <button class="link-btn" data-a="borrarMsg" data-id="${m.id}">borrar</button>` : ''}</small></div></div>`;
  }).join('');
}
function alAbrirChat() {
  const l = $('#chat-list');
  if (l) l.scrollTop = l.scrollHeight;
  requestAnimationFrame(() => { const l2 = $('#chat-list'); if (l2) l2.scrollTop = l2.scrollHeight; window.scrollTo(0, document.body.scrollHeight); });
  marcarLeido(S.conv || CONV_FAMILIA);
  document.querySelector('.chat-convs button.on .badge-in')?.remove();
  const b = document.querySelector('.nav button[data-t=chat] .badge');
  if (b && !noLeidos()) b.remove();
}
function refrescarChat() {
  const enChat = (S.sub || S.tab) === 'chat';
  const input = $('form[data-form=chat] input');
  const texto = input?.value || '';
  const foco = document.activeElement === input;
  render();
  if (enChat) {
    const i2 = $('form[data-form=chat] input');
    if (i2) { i2.value = texto; if (foco) i2.focus(); }
  }
}
// Llega un mensaje nuevo por tiempo real
function onMensaje(nuevo, borrado) {
  if (!S.db) return;
  if (borrado) { S.db.mensajes = S.db.mensajes.filter((m) => m.id !== borrado.id); refrescarChat(); return; }
  if (S.db.mensajes.some((m) => m.id === nuevo.id)) return;
  S.db.mensajes.push(nuevo);
  if ($('#sheet-wrap').hidden) refrescarChat();
  if (nuevo.de !== S.yo.id && (S.sub || S.tab) !== 'chat' && !document.hidden) {
    toast(`💬 ${nuevo.bot ? 'Nugget' : nombre(nuevo.de)}: ${nuevo.texto.slice(0, 60)}`);
  }
}
async function enviarMensaje(fd) {
  const texto = String(fd.get('texto') || '').trim().slice(0, 1000);
  if (!texto) return;
  const para = S.conv === CONV_FAMILIA ? null : S.conv;
  const input = $('form[data-form=chat] input');
  if (input) input.value = '';
  try {
    const m = await S.store.insert('mensajes', { de: S.yo.id, para, texto, bot: false });
    if (!S.db.mensajes.some((x) => x.id === m.id)) S.db.mensajes.push(m);
    refrescarChat();
    $('form[data-form=chat] input')?.focus();
    S.store.fn('notificar', { body: { evento: 'chat', detalle: texto, para } }).catch(() => {});
  } catch (e) { toast(e.message, true); if (input) input.value = texto; }
}
// Avisos automáticos de Nugget en el chat familiar
function nuggetDice(texto, ref_tab = null) {
  S.store.insert('mensajes', { de: S.yo.id, para: null, texto: texto.slice(0, 1000), bot: true, ref_tab })
    .then((m) => { if (S.db && !S.db.mensajes.some((x) => x.id === m.id)) S.db.mensajes.push(m); })
    .catch(() => {});
}

// ---------------------------------------------------------------------
//  NOTIFICACIONES PUSH 🔔
// ---------------------------------------------------------------------
const esIOS = () => /iPhone|iPad|iPod/i.test(navigator.userAgent);
const esStandalone = () => window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true;
const pushSoportado = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
function registrarSW() {
  if (!('serviceWorker' in navigator) || !/^https:$|^http:$/.test(location.protocol)) return;
  if (location.protocol === 'http:' && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;
  navigator.serviceWorker.register('/sw.js').catch(() => {});
  navigator.serviceWorker.addEventListener('message', (e) => {
    if (e.data?.tipo === 'navegar') { location.hash = e.data.hash || ''; leerHash(); render(); }
  });
}
function leerHash() {
  const h = (location.hash || '').slice(1);
  if (!h) return;
  if (h.startsWith('chat')) { S.tab = 'chat'; S.sub = null; S.conv = h.startsWith('chat-') ? h.slice(5) : CONV_FAMILIA; }
  else if (['inicio', 'ingresos', 'costos', 'aprobar', 'balance'].includes(h)) { S.tab = h; S.sub = null; }
  else if (h === 'prestamos' || h === 'tickets') { S.sub = h; }
  history.replaceState(null, '', location.pathname);
}
window.addEventListener('hashchange', () => { if (S.db) { leerHash(); render(); scrollTo(0, 0); } });
function b64aBytes(b64) {
  const pad = '='.repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}
async function suscripcionActual() {
  if (!pushSoportado()) return null;
  const reg = await navigator.serviceWorker.getRegistration('/');
  return reg ? reg.pushManager.getSubscription() : null;
}
async function activarPush() {
  if (S.store.modo === 'demo') throw new Error('Las notificaciones funcionan en la app publicada, no en el modo demo');
  if (!pushSoportado()) throw new Error(esIOS() ? 'En iPhone, primero agrega NuggetApp a la pantalla de inicio y ábrela desde ahí' : 'Este navegador no permite notificaciones');
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') throw new Error('No diste permiso de notificaciones. Puedes activarlo en los ajustes del navegador o del teléfono.');
  await navigator.serviceWorker.register('/sw.js');
  const reg = await navigator.serviceWorker.ready;
  const { publicKey } = await S.store.fn('push-config');
  let sub = await reg.pushManager.getSubscription();
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64aBytes(publicKey) });
  const j = sub.toJSON();
  await S.store.upsert('push_subs', {
    miembro_id: S.yo.id, endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth,
    dispositivo: `${esIOS() ? 'iPhone/iPad' : /Android/i.test(navigator.userAgent) ? 'Android' : 'Computador'} · ${new Date().toLocaleDateString('es-CL')}`,
  }, 'endpoint');
  await log('push', null, 'Activó las notificaciones en un dispositivo', null);
}
async function desactivarPush() {
  const sub = await suscripcionActual();
  if (sub) {
    const fila = S.db.push_subs.find((x) => x.endpoint === sub.endpoint);
    await sub.unsubscribe().catch(() => {});
    if (fila) await S.store.remove('push_subs', fila.id);
  }
}
async function pintarEstadoPush() {
  const el = $('#push-estado');
  if (!el) return;
  let html;
  if (S.store.modo === 'demo') html = `<p class="muted"><small>Disponible en la app publicada (no en modo demo).</small></p>`;
  else if (esIOS() && !esStandalone()) {
    html = `<div class="alert warn">${I.info}<span><b>En iPhone primero debes instalar la app:</b><br>1. Abre NuggetApp en <b>Safari</b>.<br>2. Toca <b>Compartir</b> (cuadrado con flecha ↑).<br>3. Elige <b>"Agregar a pantalla de inicio"</b>.<br>4. Abre NuggetApp desde el ícono de Nugget y vuelve aquí.</span></div>`;
  } else if (!pushSoportado()) html = `<p class="muted"><small>Este navegador no permite notificaciones.</small></p>`;
  else {
    const sub = await suscripcionActual().catch(() => null);
    const fila = sub && S.db.push_subs.find((x) => x.endpoint === sub.endpoint);
    if (fila && Notification.permission === 'granted') {
      const p = fila.prefs || {};
      html = `<p class="pos"><b>✓ Activadas en este dispositivo</b></p>
      <label class="switch-row"><span>Mensajes del chat</span><span class="switch"><input type="checkbox" data-change="prefPush" data-k="chat" ${p.chat !== false ? 'checked' : ''}><span></span></span></label>
      <label class="switch-row"><span>Avisos y recordatorios<br><small>Aprobaciones, saldos, emergencias, cierres</small></span><span class="switch"><input type="checkbox" data-change="prefPush" data-k="avisos" ${p.avisos !== false ? 'checked' : ''}><span></span></span></label>
      <div class="btn-row"><button class="btn sec sm" data-a="probarPush">${I.bell} Enviar prueba</button><button class="btn ghost sm" data-a="desactivarPush">Desactivar</button></div>`;
    } else if (Notification.permission === 'denied') {
      html = `<div class="alert bad">${I.alert}<span>Bloqueaste las notificaciones para este sitio. Actívalas en los ajustes del navegador/teléfono y vuelve a intentar.</span></div>`;
    } else {
      html = `<p class="muted"><small>Recibe en este teléfono los mensajes del chat y los avisos importantes, aunque la app esté cerrada.</small></p>
      <button class="btn block" data-a="activarPush">${I.bell} Activar notificaciones</button>`;
    }
  }
  el.innerHTML = html;
}
function seccionNotificaciones() {
  const otros = S.db.push_subs.length;
  return `<div class="sec-t"><h2>Notificaciones en el teléfono</h2></div>
  <section class="card">${N.nugget('mira', { tam: 'sm', anim: 'ladeo', clase: 'u-mb8' })}<div id="push-estado"><p class="muted"><small>Revisando…</small></p></div>
  ${otros > 1 ? `<p class="muted"><small>Tienes notificaciones activas en ${otros} dispositivos.</small></p>` : ''}</section>`;
}
function seccionRecordatoriosAdmin() {
  if (!esAdmin()) return '';
  return `<div class="sec-t"><h2>Recordatorios</h2><span class="chip pri">Administrador</span></div>
  <section class="card">
    <p><small>Nugget insiste por correo${S.db.push_subs ? ' y notificación' : ''} a quien tenga tareas pendientes: aprobaciones cada <b>${S.db.ajustes.recordatorio_horas || 6} horas</b>, saldos una vez al día. No envía nada entre las 22:00 y las 08:00.</small></p>
    <form data-form="recordarAhora" class="inline u-mt8">
      <select name="miembro"><option value="">Todos con pendientes</option>${activos().map((m) => `<option value="${m.id}">${esc(m.nombre)}</option>`).join('')}</select>
      <button class="btn sec" type="submit">${I.bell} Recordar ahora</button>
    </form>
  </section>`;
}

// ---------------------------------------------------------------------
//  Acciones (delegación de eventos)
// ---------------------------------------------------------------------
const A = {
  cerrarSheet, salir, bloquear: () => vistaBloqueoSiPin(),
  tab: (el) => { S.tab = el.dataset.t === 'mas' ? (S.tab === 'mas' && !S.sub ? 'inicio' : 'mas') : el.dataset.t; S.sub = null; render(); scrollTo(0, 0); },
  sub: (el) => { S.sub = el.dataset.t; render(); scrollTo(0, 0); if (S.sub === 'dashboard') cargarHistorico(); },
  volver: () => { S.sub = null; render(); },
  mes: async (el) => { S.mes = C.addMes(S.mes, Number(el.dataset.d)); if (!S.totales[S.mes]) await cargarTotales(S.mes).catch(() => {}); render(); },
  elegirPerfil: (el) => vistaLogin(el.dataset.email),
  tocarNugget: (el) => N.tocar(el),
  irRegistro: () => vistaLogin('', 'registro'),
  irLogin: () => vistaLogin(),
  revisarAcceso: () => entrar(),
  aprobarAcceso: (el) => resolverAcceso(el.dataset.id, true),
  conv: (el) => { S.conv = el.dataset.c; render(); },
  borrarMsg: async (el) => {
    try { await S.store.remove('mensajes', el.dataset.id); S.db.mensajes = S.db.mensajes.filter((m) => m.id !== el.dataset.id); refrescarChat(); }
    catch (e) { toast(e.message, true); }
  },
  activarPush: async (el) => {
    el.disabled = true;
    try { await activarPush(); S.db = await S.store.loadAll(); toast('🔔 ¡Notificaciones activadas!'); await pintarEstadoPush(); }
    catch (e) { toast(e.message, true); el.disabled = false; }
  },
  desactivarPush: async () => {
    try { await desactivarPush(); S.db = await S.store.loadAll(); toast('Notificaciones desactivadas en este dispositivo'); await pintarEstadoPush(); }
    catch (e) { toast(e.message, true); }
  },
  probarPush: async () => {
    try { const r = await S.store.fn('notificar', { body: { evento: 'prueba' } }); toast(r?.push ? '📲 Prueba enviada, revisa tu teléfono' : 'No se pudo enviar (¿faltan las claves VAPID en Netlify?)', !r?.push); }
    catch (e) { toast(e.message, true); }
  },
  rechazarAcceso: (el) => { if (confirmar(el)) resolverAcceso(el.dataset.id, false); },
  desactivarMiembro: (el) => { if (confirmar(el)) cambiarActivo(el.dataset.id, false); },
  activarMiembro: (el) => cambiarActivo(el.dataset.id, true),
  olvideClave: async () => {
    const email = $('form[data-form=login] [name=email]').value;
    if (!email) return toast('Escribe tu correo primero', true);
    try { await S.store.resetPassword(email); toast('Te enviamos un correo para restablecer tu contraseña'); } catch (e) { toast(e.message, true); }
  },
  pinKey: (el) => pinKey(el.dataset.k),
  ponerPin: sheetOfrecerPin,
  quitarPin: () => { Sec.quitarPin(S.yo.id); toast('PIN eliminado'); render(); },
  cambiarClave: () => sheetNuevaClave(false),
  nuevoIngreso: () => { if (mesCerrado(S.mes)) return toast('Este mes está cerrado', true); S.archivo = null; S.iaUltimo = null; sheetIngreso(); },
  verIngreso: (el) => {
    const i = S.db.ingresos.find((x) => x.id === el.dataset.id);
    if (mesCerrado(i.mes)) return i.comprobante ? verArchivo(i.comprobante) : toast('Mes cerrado');
    sheetIngreso(i);
    if (i.comprobante) $('#sheet form').insertAdjacentHTML('beforeend', `<button type="button" class="btn ghost block" data-a="verArchivo" data-p="${esc(i.comprobante)}">📎 Ver comprobante</button>`);
  },
  leerIA, verArchivo: (el) => verArchivo(el.dataset.p),
  nuevoCosto: () => sheetCosto(),
  editarCosto: (el) => sheetCosto(S.db.costos.find((c) => c.id === el.dataset.id)),
  filtroTk: (el) => { S.filtroTk = el.dataset.f; render(); },
  nuevoTicket: () => sheetTicket(),
  verTicket: (el) => sheetVerTicket(el.dataset.id),
  editarTicket: (el) => sheetTicket(S.db.tickets.find((t) => t.id === el.dataset.id)),
  apoyarTicket: async (el) => {
    const id = el.dataset.id; const ya = tkApoyos(id).some((a) => a.miembro_id === S.yo.id);
    try {
      if (ya) await S.store.removeWhere('ticket_apoyos', { ticket_id: id, miembro_id: S.yo.id });
      else await S.store.insert('ticket_apoyos', { ticket_id: id, miembro_id: S.yo.id });
      S.db = await S.store.loadAll(); render(); sheetVerTicket(id);
    } catch (e) { toast(e.message, true); }
  },
  copiarTickets: async () => {
    const txt = textoTicketsParaClaude();
    try { await navigator.clipboard.writeText(txt); toast('Copiado: pégalo en el chat con Claude'); }
    catch { abrirSheet(`${sheetHead('Copia este texto', 'y pégalo en el chat con Claude')}<textarea class="copiable" rows="14" readonly>${esc(txt)}</textarea>`); }
  },
  sugerirCambio: (el) => sheetCosto(S.db.costos.find((c) => c.id === el.dataset.id), 'sugerir'),
  verCosto: (el) => sheetVerCosto(el.dataset.id),
  filtroCostos: (el) => { S.filtroCostos = el.dataset.f; render(); },
  elegirCostoPago: () => sheetElegirCosto(),
  registrarPago: (el) => { S.archivo = null; sheetPago(el.dataset.id); },
  registrarCompra: (el) => sheetCompra(el.dataset.id),
  darBaja: (el) => {
    const c = S.db.costos.find((x) => x.id === el.dataset.id);
    guardar(async () => {
      await S.store.update('costos', c.id, { mes_fin: S.mes });
      await log('costo', c.id, `Dado de baja desde ${mesLabel(C.addMes(S.mes, 1))}`, null);
    }, `${c.nombre} termina en ${mesLabel(S.mes)}`);
  },
  archivar: (el) => guardar(async () => {
    await S.store.update(el.dataset.t, el.dataset.id, { estado: 'archivado' });
    await log(el.dataset.t === 'costos' ? 'costo' : 'prestamo', el.dataset.id, 'Solicitud retirada por su autor', null);
  }, 'Solicitud retirada'),
  borrar: (el) => {
    if (!confirmar(el)) return;
    guardar(async () => { await S.store.remove(el.dataset.t, el.dataset.id); await log(el.dataset.t, el.dataset.id, 'Registro eliminado', null); }, 'Eliminado');
  },
  votar: (el) => sheetVoto(el.dataset.tipo, el.dataset.id, el.dataset.v),
  quitarVoto: (el) => quitarVoto(el.dataset.tipo, el.dataset.id),
  reenviar: (el) => reenviar(el.dataset.tipo, el.dataset.id),
  ajustarPrestamo: (el) => sheetAjustarPrestamo(el.dataset.id),
  cerrarMes: sheetCerrarMes,
  informarPago: (el) => sheetInformarPago(el.dataset.id),
  confirmarRecibo: (el) => cambiarLiquidacion(el.dataset.id, 'confirmada'),
  noLlego: (el) => cambiarLiquidacion(el.dataset.id, 'pendiente'),
  irMes: async (el) => { S.mes = el.dataset.m; S.tab = 'balance'; S.sub = null; if (!S.totales[S.mes]) await cargarTotales(S.mes).catch(() => {}); render(); scrollTo(0, 0); },
  nuevoPrestamo: (el) => sheetPrestamo(el.dataset.monto ? Number(el.dataset.monto) : null),
  nuevoTercero: () => { S.archivo = null; sheetTercero(); },
  nuevoAporte: () => { S.archivo = null; sheetAporte(); },
  nuevaCartola: () => { S.archivo = null; sheetCartola(); },
  editarPresupuesto: (el) => sheetPresupuesto(el.dataset.id),
  exportar: () => {
    const blob = new Blob([JSON.stringify({ exportado: new Date().toISOString(), ...S.db }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `nuggetapp-respaldo-${C.hoyISO()}.json`; a.click();
  },
  resetDemo: async () => { S.store.reset(); await salir(); location.reload(); },
};
// Confirmación en dos toques (evita diálogos bloqueantes del navegador)
function confirmar(el) {
  if (el.dataset.ok === '1') return true;
  el.dataset.ok = '1'; const t = el.textContent; el.textContent = '¿Seguro? Toca otra vez';
  setTimeout(() => { el.dataset.ok = ''; el.textContent = t; }, 3000);
  return false;
}
function vistaBloqueoSiPin() {
  if (!Sec.tienePin(S.yo.id)) return toast('Primero activa un PIN en Configuración', true);
  Sec.detenerAutobloqueo(); vistaBloqueo();
}

const FORMS = {
  login: (fd) => onLogin(fd),
  registro: (fd) => onRegistro(fd),
  pin: (fd) => {
    const p = fd.get('pin'); if (!/^\d{4}$/.test(p) || p !== fd.get('pin2')) return toast('Los PIN no coinciden o no tienen 4 dígitos', true);
    if (/^(\d)\1{3}$/.test(p) || ['1234', '4321', '0123'].includes(p)) return toast('Ese PIN es muy fácil de adivinar', true);
    Sec.crearPin(S.yo.id, p).then(() => { cerrarSheet(); toast('PIN activado'); render(); });
  },
  clave: (fd) => {
    if (fd.get('p1') !== fd.get('p2')) return toast('Las contraseñas no coinciden', true);
    S.store.updatePassword(fd.get('p1')).then(() => { cerrarSheet(); toast('Contraseña actualizada'); }).catch((e) => toast(e.message, true));
  },
  ingreso: (fd) => guardar(() => guardarIngreso(fd), 'Ingreso guardado'),
  costo: (fd) => guardar(() => guardarCosto(fd), fd.get('emergencia') === 'on' ? 'Emergencia registrada y aprobada' : fd.get('modo') === 'sugerir' ? 'Sugerencia enviada: los demás deben aprobarla' : 'Enviado a aprobación'),
  pago: (fd) => guardar(() => guardarPago(fd), 'Pago registrado'),
  compra: (fd) => guardar(() => guardarCompra(fd), 'Compra registrada'),
  voto: (fd) => guardar(() => guardarVoto(fd), 'Listo'),
  cierre: (fd) => guardar(async () => { await guardarCierre(fd); setTimeout(() => N.huellitas(), 200); }, '¡Mes cerrado! Nugget está orgulloso'),
  informar: (fd) => guardar(() => guardarInformar(fd), 'Transferencia informada'),
  prestamo: (fd) => guardar(() => guardarPrestamo(fd), 'Solicitud enviada'),
  ajustePrestamo: (fd) => guardar(() => guardarAjustePrestamo(fd), 'Condiciones actualizadas'),
  tercero: (fd) => guardar(() => guardarTercero(fd), 'Registrado'),
  aporte: (fd) => guardar(() => guardarAporte(fd), 'Depósito registrado'),
  cartola: () => guardar(() => guardarCartola(), 'Cartola procesada'),
  presupuesto: (fd) => guardar(async () => {
    const id = fd.get('id'); const monto = Math.round(Number(fd.get('monto')));
    if (id) await S.store.update('presupuestos', id, { monto_mensual: monto });
    else await S.store.insert('presupuestos', { categoria: fd.get('categoria'), monto_mensual: monto, creado_por: S.yo.id });
    await log('presupuesto', id, `Presupuesto ${fd.get('categoria') || ''}: ${clp(monto)}`, null);
  }, 'Presupuesto guardado'),
  perfil: (fd) => guardar(async () => {
    await S.store.update('miembros', S.yo.id, { nombre: fd.get('nombre').trim(), compartir_ingresos: fd.get('compartir') === 'on', compromisos_personales: Math.max(0, Math.round(Number(fd.get('compromisos')) || 0)) });
    await log('miembro', S.yo.id, 'Perfil actualizado', null);
  }, 'Perfil guardado'),
  reglas: (fd) => guardar(async () => {
    const cats = String(fd.get('categorias')).split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 40);
    const data = { ...S.db.ajustes, regla: fd.get('regla'), considerar_compromisos: fd.get('compromisos') === 'on',
      plazo_dias: Math.min(30, Math.max(1, Number(fd.get('plazo')) || 3)), nombre_cuenta: fd.get('nombre_cuenta').trim(),
      admin_cuenta: fd.get('admin'), categorias: cats, notificar: fd.get('notificar') === 'on', recordatorios: fd.get('recordatorios') === 'on',
      recordatorio_horas: Math.min(48, Math.max(1, Number(fd.get('recordatorio_horas')) || 6)) };
    await S.store.saveAjustes(data);
    await log('ajustes', null, 'Reglas del hogar actualizadas', { regla: data.regla, plazo: data.plazo_dias });
  }, 'Reglas guardadas'),
  chat: (fd) => enviarMensaje(fd),
  ticket: (fd) => { S.ticketAbierto = null; return guardar(async () => { await guardarTicket(fd); }, fd.get('id') ? 'Sugerencia actualizada' : '¡Gracias! Sugerencia enviada').then((ok) => { if (ok && S.ticketAbierto && !fd.get('id')) sheetVerTicket(S.ticketAbierto); }); },
  ticketAdmin: (fd) => guardar(async () => {
    const id = fd.get('id'); const t = S.db.tickets.find((x) => x.id === id);
    const patch = { estado: fd.get('estado'), respuesta: String(fd.get('respuesta') || '').trim().slice(0, 1000) || null };
    if (['resuelto', 'descartado'].includes(patch.estado) && tkAbierto(t)) patch.resuelto_por = S.yo.id;
    await S.store.update('tickets', id, patch);
    await log('ticket', id, `Sugerencia #${t.numero}: ${TK_ESTADO[patch.estado][0]}${patch.respuesta ? ' · ' + patch.respuesta : ''}`, null);
    if (t.creado_por !== S.yo.id) S.store.fn('notificar', { body: { evento: 'ticket_respuesta', ticket: id, detalle: `#${t.numero} ${t.titulo}: ${TK_ESTADO[patch.estado][0]}${patch.respuesta ? ` — ${patch.respuesta}` : ''}` } }).catch(() => {});
  }, 'Sugerencia actualizada').then((ok) => { if (ok) sheetVerTicket(fd.get('id')); }),
  ticketComentario: async (fd) => {
    const id = fd.get('id'); const texto = String(fd.get('texto') || '').trim().slice(0, 1000);
    if (!texto) return;
    try {
      await S.store.insert('ticket_comentarios', { ticket_id: id, miembro_id: S.yo.id, texto });
      const t = S.db.tickets.find((x) => x.id === id);
      S.store.fn('notificar', { body: { evento: 'ticket_comentario', ticket: id, detalle: `#${t.numero} ${t.titulo} — ${S.yo.nombre}: ${texto}` } }).catch(() => {});
      S.db = await S.store.loadAll(); sheetVerTicket(id);
    } catch (e) { toast(e.message, true); }
  },
  recordarAhora: async (fd) => {
    const btn = $('form[data-form=recordarAhora] button'); if (btn) btn.disabled = true;
    try {
      const r = await S.store.fn('recordatorios-ahora', { body: { miembro: fd.get('miembro') || null } });
      toast(r?.enviados ? `🐾 Nugget envió ${r.enviados} recordatorio${r.enviados === 1 ? '' : 's'}` : 'No hay tareas pendientes para recordar');
    } catch (e) { toast(e.message, true); }
    if (btn) btn.disabled = false;
  },
  ia: (fd) => guardar(async () => {
    await S.store.saveAjustes({ ...S.db.ajustes, proveedor: fd.get('proveedor'), modelo: fd.get('modelo').trim() });
    await log('ajustes', null, `Proveedor de IA: ${fd.get('proveedor')}`, null);
  }, 'Configuración de IA guardada'),
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-a]');
  if (!el || !A[el.dataset.a]) return;
  if (el.tagName === 'A') e.preventDefault();
  A[el.dataset.a](el, e);
});
// Gráficos: al tocar una porción o barra, su cifra aparece bajo el gráfico (sirve en el teléfono)
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-tip]');
  const card = el?.closest('.chart');
  if (!el || !card) return;
  const tip = card.querySelector('.tip');
  if (tip) tip.textContent = el.dataset.tip;
  card.querySelectorAll('.sel').forEach((x) => x.classList.remove('sel'));
  el.classList.add('sel');
});
document.addEventListener('submit', (e) => {
  const f = e.target.closest('form[data-form]');
  if (!f || !FORMS[f.dataset.form]) return;
  e.preventDefault();
  FORMS[f.dataset.form](new FormData(f));
});
document.addEventListener('change', (e) => {
  const k = e.target.dataset?.change;
  if (k === 'archivo') onArchivo(e.target);
  if (k === 'variable') {
    const v = e.target.checked; const inp = $('#sheet [name=monto]');
    $('#lbl-monto').textContent = v ? 'Monto estimado (opcional)' : 'Monto';
    if (inp) { inp.required = !v; inp.placeholder = v ? 'Ej: lo que suele costar' : ''; }
  }
  if (k === 'periodicidad') {
    const v = e.target.value; const bolsa = v === 'bolsa';
    $('#bloque-periodico')?.classList.toggle('hide', ['bolsa', 'semanal', 'mensual', 'unico'].includes(v));
    $('#ayuda-bolsa')?.classList.toggle('hide', !bolsa);
    $('#sw-variable')?.classList.toggle('hide', bolsa);
    const inp = $('#sheet [name=monto]'); const varOn = $('#sheet [name=variable]')?.checked;
    $('#lbl-monto').textContent = bolsa ? 'Tope mensual (opcional)' : varOn ? 'Monto estimado (opcional)' : 'Monto';
    if (inp) { inp.required = !bolsa && !varOn; inp.placeholder = bolsa ? 'Ej: 500000 (vacío = sin tope)' : varOn ? 'Ej: lo que suele costar' : ''; }
  }
  if (k === 'prefPush') (async () => {
    const sub = await suscripcionActual(); const fila = sub && S.db.push_subs.find((x) => x.endpoint === sub.endpoint);
    if (!fila) return;
    const prefs = { ...(fila.prefs || {}), [e.target.dataset.k]: e.target.checked };
    try { await S.store.update('push_subs', fila.id, { prefs }); fila.prefs = prefs; toast('Preferencia guardada'); } catch (er) { toast(er.message, true); }
  })();
  if (k === 'autobloqueo') { Sec.setMinutosBloqueo(Number(e.target.value)); Sec.iniciarAutobloqueo(S.yo.id, () => vistaBloqueo()); toast('Bloqueo automático actualizado'); }
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#sheet-wrap').hidden) cerrarSheet(); });
window.addEventListener('unhandledrejection', (e) => { toast(e.reason?.message || 'Error inesperado', true); });

boot();
