// =====================================================================
//  Capa de datos: misma interfaz para Supabase (producción) y Demo (local)
// =====================================================================
import { uid, mesActual, addMes, hoyISO } from './core.js';

export const TABLAS = ['miembros', 'ajustes', 'ingresos', 'costos', 'pagos', 'votos', 'prestamos',
  'terceros', 'aportes', 'presupuestos', 'cartolas', 'cierres', 'liquidaciones', 'solicitudes', 'mensajes', 'push_subs', 'historial',
  'tickets', 'ticket_comentarios', 'ticket_apoyos', 'indicadores'];
const NOMBRE_SQL = { terceros: 'gastos_terceros', solicitudes: 'solicitudes_acceso' };
const sqlName = (t) => NOMBRE_SQL[t] || t;

// ---------------------------------------------------------------------
//  SUPABASE
// ---------------------------------------------------------------------
export class SupabaseStore {
  constructor(url, anonKey) {
    this.modo = 'supabase';
    // eslint-disable-next-line no-undef
    this.sb = window.supabase.createClient(url, anonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: 'fh.auth' },
    });
  }
  async session() {
    const { data } = await this.sb.auth.getSession();
    const u = data.session?.user;
    return u ? { userId: u.id, email: u.email, nombre: u.user_metadata?.nombre || '', mensaje: u.user_metadata?.mensaje || '' } : null;
  }
  async token() {
    const { data } = await this.sb.auth.getSession();
    return data.session?.access_token || null;
  }
  async login(email, password) {
    const { data, error } = await this.sb.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message === 'Invalid login credentials' ? 'Correo o contraseña incorrectos' : error.message);
    return { userId: data.user.id, email: data.user.email, nombre: data.user.user_metadata?.nombre || '', mensaje: data.user.user_metadata?.mensaje || '' };
  }
  // Crea la cuenta. Si Supabase exige confirmar el correo, devuelve null (sin sesión todavía).
  async signUp({ nombre, email, password, mensaje }) {
    const { data, error } = await this.sb.auth.signUp({
      email, password, options: { data: { nombre, mensaje }, emailRedirectTo: location.origin },
    });
    if (error) throw new Error(/registered/i.test(error.message) ? 'Ese correo ya tiene una cuenta: usa "Ingresar"' : error.message);
    const u = data.session?.user;
    return u ? { userId: u.id, email: u.email, nombre, mensaje } : null;
  }
  async resetPassword(email) {
    const { error } = await this.sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin });
    if (error) throw new Error(error.message);
  }
  async updatePassword(password) {
    const { error } = await this.sb.auth.updateUser({ password });
    if (error) throw new Error(error.message);
  }
  async logout() { await this.sb.auth.signOut(); }
  onAuth(cb) { this.sb.auth.onAuthStateChange((ev) => cb(ev)); }

  async loadAll() {
    const db = {};
    await Promise.all(TABLAS.map(async (t) => {
      let q = this.sb.from(sqlName(t)).select('*');
      if (t === 'historial') q = q.order('creado', { ascending: false }).limit(300);
      if (t === 'mensajes') q = q.order('creado', { ascending: false }).limit(400);
      if (t === 'tickets') q = q.order('creado', { ascending: false }).limit(300);
      if (t === 'indicadores') q = q.order('fecha', { ascending: false }).limit(1);
      const { data, error } = await q;
      if (error) throw new Error(`${t}: ${error.message}`);
      db[t] = data || [];
    }));
    db.ajustes = db.ajustes[0]?.data || {};
    return db;
  }
  async insert(t, row) {
    const { data, error } = await this.sb.from(sqlName(t)).insert(row).select().single();
    if (error) throw new Error(error.message);
    return data;
  }
  async update(t, id, patch) {
    const { data, error } = await this.sb.from(sqlName(t)).update(patch).eq('id', id).select().single();
    if (error) throw new Error(error.message);
    return data;
  }
  async upsert(t, row, onConflict) {
    const { data, error } = await this.sb.from(sqlName(t)).upsert(row, { onConflict }).select().single();
    if (error) throw new Error(error.message);
    return data;
  }
  // Mensajes nuevos en tiempo real (la RLS decide qué ve cada uno)
  suscribirMensajes(cb) {
    if (this.canal) this.sb.removeChannel(this.canal);
    this.canal = this.sb.channel('chat-nugget')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'mensajes' }, (p) => cb(p.new))
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'mensajes' }, (p) => cb(null, p.old))
      .subscribe();
  }
  async remove(t, id) {
    const { error } = await this.sb.from(sqlName(t)).delete().eq('id', id);
    if (error) throw new Error(error.message);
  }
  // Borra por varias columnas (tablas sin id propio, como ticket_apoyos)
  async removeWhere(t, match) {
    const { error } = await this.sb.from(sqlName(t)).delete().match(match);
    if (error) throw new Error(error.message);
  }
  async saveAjustes(data) {
    const { error } = await this.sb.from('ajustes').update({ data, actualizado: new Date().toISOString() }).eq('id', 1);
    if (error) throw new Error(error.message);
  }
  async totales(mes) {
    const { data, error } = await this.sb.rpc('ingresos_totales', { p_mes: mes });
    if (error) throw new Error(error.message);
    return Object.fromEntries((data || []).map((r) => [r.miembro_id, Number(r.total)]));
  }
  async upload(blob, ext, userId) {
    const path = `${userId}/${mesActual()}/${uid()}.${ext}`;
    const { error } = await this.sb.storage.from('comprobantes').upload(path, blob, { contentType: blob.type, upsert: false });
    if (error) throw new Error('No se pudo subir el archivo: ' + error.message);
    return path;
  }
  async fileUrl(path) {
    const { data, error } = await this.sb.storage.from('comprobantes').createSignedUrl(path, 120);
    if (error) throw new Error(error.message);
    return data.signedUrl;
  }
  async fn(nombre, { body, query } = {}) {
    const token = await this.token();
    const url = `/.netlify/functions/${nombre}${query ? '?' + new URLSearchParams(query) : ''}`;
    const r = await fetch(url, {
      method: body ? 'POST' : 'GET',
      headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || `Error ${r.status}`);
    return j;
  }
}

// ---------------------------------------------------------------------
//  DEMO (todo en este navegador, para probar sin servidor)
// ---------------------------------------------------------------------
const KEY = 'fh.demo.db.v1';
export const DEMO_PASS = 'demo1234';

export class DemoStore {
  constructor() {
    this.modo = 'demo';
    try { this.db = JSON.parse(localStorage.getItem(KEY)); } catch { this.db = null; }
    if (!this.db) { this.db = semilla(); this.persist(); }
    for (const t of TABLAS) if (t !== 'ajustes' && !Array.isArray(this.db[t])) this.db[t] = [];
    if (!Array.isArray(this.db.cuentas)) this.db.cuentas = [];
    if (!this.db.miembros.some((m) => m.rol === 'admin')) {
      const j = this.db.miembros.find((m) => m.email === 'juan@demo.cl') || this.db.miembros[0];
      if (j) j.rol = 'admin';
    }
    try { this.sess = JSON.parse(sessionStorage.getItem('fh.demo.sess')) || JSON.parse(localStorage.getItem('fh.demo.sess')); } catch { this.sess = null; }
  }
  persist() {
    try { localStorage.setItem(KEY, JSON.stringify(this.db)); }
    catch { throw new Error('Almacenamiento del navegador lleno'); }
  }
  async session() { return this.sess; }
  async token() { return null; }
  async login(email, password) {
    const e = email.toLowerCase().trim();
    const cta = this.db.cuentas.find((x) => x.email === e);
    const m = this.db.miembros.find((x) => x.email.toLowerCase() === e);
    let u = null;
    if (cta && cta.password === password) u = { userId: cta.id, email: cta.email, nombre: cta.nombre, mensaje: cta.mensaje };
    else if (!cta && m && password === DEMO_PASS) u = { userId: m.id, email: m.email };
    if (!u) throw new Error('Correo o contraseña incorrectos');
    this.sess = u;
    localStorage.setItem('fh.demo.sess', JSON.stringify(this.sess));
    return this.sess;
  }
  async signUp({ nombre, email, password, mensaje }) {
    const e = email.toLowerCase().trim();
    if (this.db.cuentas.some((x) => x.email === e) || this.db.miembros.some((x) => x.email.toLowerCase() === e)) {
      throw new Error('Ese correo ya tiene una cuenta: usa "Ingresar"');
    }
    const cta = { id: uid(), email: e, password, nombre, mensaje };
    this.db.cuentas.push(cta); this.persist();
    this.sess = { userId: cta.id, email: e, nombre, mensaje };
    localStorage.setItem('fh.demo.sess', JSON.stringify(this.sess));
    return this.sess;
  }
  async resetPassword() { throw new Error('En modo demo la contraseña es ' + DEMO_PASS); }
  async updatePassword() { throw new Error('No disponible en modo demo'); }
  async logout() { this.sess = null; localStorage.removeItem('fh.demo.sess'); }
  onAuth() {}
  async loadAll() {
    const c = structuredClone(this.db);
    delete c.cuentas;
    c.historial = [...c.historial].sort((a, b) => String(b.creado).localeCompare(String(a.creado))).slice(0, 300);
    return c;
  }
  async insert(t, row) {
    const r = { id: uid(), creado: new Date().toISOString(), ...row };
    if (t === 'tickets') { r.numero = this.db.tickets.reduce((m, x) => Math.max(m, x.numero || 0), 0) + 1; r.estado = 'nuevo'; r.actualizado = r.creado; }
    this.db[t].push(r); this.persist();
    return structuredClone(r);
  }
  async update(t, id, patch) {
    const r = this.db[t].find((x) => x.id === id);
    if (!r) throw new Error('Registro no encontrado');
    Object.assign(r, patch); this.persist();
    return structuredClone(r);
  }
  async remove(t, id) { this.db[t] = this.db[t].filter((x) => x.id !== id); this.persist(); }
  async removeWhere(t, match) { this.db[t] = this.db[t].filter((x) => !Object.entries(match).every(([k, v]) => x[k] === v)); this.persist(); }
  async upsert(t, row, campo) {
    const ex = this.db[t].find((x) => x[campo] === row[campo]);
    return ex ? this.update(t, ex.id, row) : this.insert(t, row);
  }
  suscribirMensajes() { /* en modo demo no hay tiempo real */ }
  async saveAjustes(data) { this.db.ajustes = data; this.persist(); }
  async totales(mes) {
    const out = {};
    for (const i of this.db.ingresos.filter((x) => x.mes === mes)) out[i.miembro_id] = (out[i.miembro_id] || 0) + Number(i.monto_clp);
    return out;
  }
  async upload(blob) {
    if (blob.size > 700_000) return 'demo:omitido';
    const data = await new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(blob); });
    const id = 'demo:' + uid();
    try { localStorage.setItem('fh.file.' + id, data); } catch { return 'demo:omitido'; }
    return id;
  }
  async fileUrl(path) {
    const d = localStorage.getItem('fh.file.' + path);
    if (!d) throw new Error('En modo demo este archivo no se guardó (muy grande)');
    return d;
  }
  async fn(nombre, { query } = {}) {
    if (nombre === 'indicadores') {
      // intenta la función real (si la app está en Netlify); si no, valores de ejemplo
      try {
        const r = await fetch(`/.netlify/functions/indicadores?${new URLSearchParams(query || {})}`);
        if (r.ok) return await r.json();
      } catch { /* sin servidor */ }
      return { fecha: query?.fecha || hoyISO(), uf: 39650, usd: 940, fuente: 'Valores de ejemplo (modo demo sin servidor)' };
    }
    if (nombre === 'notificar' || nombre === 'acceso') return { ok: false, omitido: 'demo' };
    if (nombre === 'push-config' || nombre === 'recordatorios-ahora') throw new Error('Disponible solo en la app publicada en Netlify');
    throw new Error('La lectura con IA requiere la app desplegada en Netlify con Supabase');
  }
  reset() { localStorage.removeItem(KEY); Object.keys(localStorage).filter((k) => k.startsWith('fh.file.demo:')).forEach((k) => localStorage.removeItem(k)); }
}

function semilla() {
  const B = uid(), P = uid(), J = uid();
  const mes = mesActual();
  const prev = addMes(mes, -1);
  const ahora = new Date().toISOString();
  const costo = (nombre, categoria, monto, extra = {}) => ({
    id: uid(), nombre, categoria, periodicidad: 'mensual', provisionar: true, mes_vencimiento: null,
    moneda: 'CLP', monto, beneficiarios: [], pagador_habitual: 'comun', mes_inicio: prev, mes_fin: null,
    variable: false, emergencia: false, estado: 'aprobado', vence_aprobacion: null, nota: '', creado_por: J, creado: ahora, ...extra,
  });
  const costos = [
    costo('Arriendo departamento', 'Vivienda', 22, { moneda: 'UF' }),
    costo('Gastos comunes', 'Gastos comunes', 185000),
    costo('Luz', 'Servicios básicos', 62000, { variable: true }),
    costo('Agua', 'Servicios básicos', 28000, { variable: true }),
    costo('Gas', 'Servicios básicos', 35000, { variable: true }),
    costo('VTR internet y TV', 'Internet y TV', 42990),
    costo('Supermercado', 'Supermercado', 520000, { variable: true }),
    costo('Empleada doméstica (sueldo + cotizaciones)', 'Empleada doméstica', 620000),
    costo('Netflix', 'Suscripciones', 10990),
    costo('Disney+', 'Suscripciones', 9990),
    costo('HBO Max', 'Suscripciones', 7990),
    costo('Paramount+', 'Suscripciones', 4990),
    costo('Amazon Prime Video', 'Suscripciones', 6.99, { moneda: 'USD' }),
    costo('Apple TV+', 'Suscripciones', 9.99, { moneda: 'USD' }),
    costo('Gatos: alimento y arena', 'Mascotas', 60000),
    costo('Feria y verdulería', 'Supermercado', 45000, { periodicidad: 'semanal', variable: true, pagador_habitual: B }),
    costo('Gimnasio Juan', 'Gimnasio y deporte', 39990, { beneficiarios: [J], pagador_habitual: J }),
    costo('Seguro camioneta', 'Vehículos', 1.6, { moneda: 'UF' }),
    costo('Seguro auto', 'Vehículos', 1.2, { moneda: 'UF' }),
    costo('Seguro complementario de salud', 'Seguros', 1.1, { moneda: 'UF' }),
    costo('Patente camioneta', 'Vehículos', 420000, { periodicidad: 'anual', mes_vencimiento: 3 }),
    costo('Patente auto', 'Vehículos', 280000, { periodicidad: 'anual', mes_vencimiento: 3 }),
    costo('Vacunas y control veterinario', 'Mascotas', 90000, { periodicidad: 'anual', mes_vencimiento: 6 }),
    costo('Arreglo calefont', 'Vivienda', 145000, { periodicidad: 'unico', mes_inicio: mes, estado: 'pendiente',
      vence_aprobacion: new Date(Date.now() + 2 * 86400000).toISOString(), creado_por: P, nota: 'Se cortó el agua caliente, hay presupuesto del técnico' }),
  ];
  const id = (n) => costos.find((c) => c.nombre.startsWith(n)).id;
  const pago = (n, monto, por, dia = '05') => ({
    id: uid(), costo_id: id(n), mes, fecha: `${mes}-${dia}`, moneda: 'CLP', monto_original: monto, tasa: 1,
    monto_clp: monto, pagado_por: por, comprobante: null, nota: '', creado_por: por === 'comun' ? J : por, creado: ahora,
  });
  const ing = (m, tipo, monto, desc, dia = '01') => ({
    id: uid(), miembro_id: m, mes, fecha: `${mes}-${dia}`, tipo, descripcion: desc, moneda: 'CLP',
    monto_original: monto, tasa: 1, monto_clp: monto, comprobante: null, ia: null, creado: ahora,
  });
  return {
    miembros: [
      { id: B, nombre: 'Beatriz', email: 'beatriz@demo.cl', color: 0, compartir_ingresos: true, compromisos_personales: 0, activo: true },
      { id: P, nombre: 'Pablo', email: 'pablo@demo.cl', color: 1, compartir_ingresos: true, compromisos_personales: 0, activo: true },
      { id: J, nombre: 'Juan', email: 'juan@demo.cl', color: 2, compartir_ingresos: false, compromisos_personales: 0, activo: true, rol: 'admin' },
    ],
    ajustes: {
      regla: 'proporcional_piso', considerar_compromisos: true, plazo_dias: 3, proveedor: 'claude', modelo: '',
      notificar: true, nombre_cuenta: 'Cuenta común Mercado Pago', admin_cuenta: J, categorias: null,
    },
    ingresos: [
      ing(B, 'arriendo', 650000, 'Arriendo depto. La Serena'),
      ing(B, 'otro', 480000, 'Pensión'),
      ing(P, 'sueldo', 1850000, 'Liquidación de sueldo'),
      ing(J, 'retiro_empresa', 2200000, 'Retiro Ourland SpA'),
      ing(J, 'honorarios', 600000, 'Boleta asesoría', '12'),
    ],
    costos,
    pagos: [
      pago('Arriendo', Math.round(22 * 39650), 'comun', '03'),
      pago('Gastos comunes', 185000, 'comun'),
      pago('Luz', 64300, P, '08'),
      pago('VTR', 42990, 'comun', '10'),
      pago('Supermercado', 310000, B, '12'),
      pago('Netflix', 10990, J, '15'),
      pago('Gimnasio', 39990, J, '02'),
      pago('Feria', 41200, B, '02'),
      pago('Feria', 47800, B, '09'),
    ],
    votos: [],
    prestamos: [],
    terceros: [
      { id: uid(), mes, fecha: `${mes}-09`, pagador: B, deudor: J, monto: 35000, descripcion: 'Le compré remedios a Juan en la farmacia', comprobante: null, creado_por: B, creado: ahora },
    ],
    aportes: [
      { id: uid(), mes, fecha: `${mes}-01`, miembro_id: J, monto: 900000, comprobante: null, creado_por: J, creado: ahora },
      { id: uid(), mes, fecha: `${mes}-01`, miembro_id: P, monto: 500000, comprobante: null, creado_por: P, creado: ahora },
    ],
    presupuestos: [
      { id: uid(), categoria: 'Supermercado', monto_mensual: 550000, creado: ahora },
      { id: uid(), categoria: 'Suscripciones', monto_mensual: 50000, creado: ahora },
    ],
    cartolas: [],
    cierres: [],
    liquidaciones: [],
    solicitudes: [],
    cuentas: [],
    mensajes: [
      { id: uid(), de: B, para: null, texto: '¿Alguien compró arena para los gatos? 🐱', bot: false, ref_tab: null, creado: new Date(Date.now() - 3 * 3600e3).toISOString() },
      { id: uid(), de: J, para: null, texto: 'Yo la compro mañana 👍', bot: false, ref_tab: null, creado: new Date(Date.now() - 2.5 * 3600e3).toISOString() },
      { id: uid(), de: P, para: null, texto: 'Pablo propuso el costo "Arreglo calefont" por $145.000. ¡Falta tu voto!', bot: true, ref_tab: 'aprobar', creado: new Date(Date.now() - 2 * 3600e3).toISOString() },
    ],
    push_subs: [],
    tickets: [
      { id: 't-1', numero: 1, creado_por: B, tipo: 'mejora', titulo: 'Poder adjuntar varias boletas a un pago', descripcion: 'A veces el supermercado viene en dos boletas y solo puedo subir una foto.', captura: null, estado: 'planificado', respuesta: '¡Buena idea! Lo vemos en la próxima versión.', resuelto_por: null, creado: new Date(Date.now() - 5 * 86400e3).toISOString(), actualizado: new Date(Date.now() - 4 * 86400e3).toISOString() },
      { id: 't-2', numero: 2, creado_por: P, tipo: 'error', titulo: 'El total de la feria no cuadra', descripcion: 'En la pestaña Costos el estimado de la feria sale distinto a lo que pagamos.', captura: null, estado: 'nuevo', respuesta: null, resuelto_por: null, creado: new Date(Date.now() - 8 * 3600e3).toISOString(), actualizado: new Date(Date.now() - 8 * 3600e3).toISOString() },
    ],
    ticket_comentarios: [
      { id: uid(), ticket_id: 't-1', miembro_id: P, texto: 'Me sumo, me pasa lo mismo con la bencina.', creado: new Date(Date.now() - 4.5 * 86400e3).toISOString() },
    ],
    ticket_apoyos: [{ ticket_id: 't-1', miembro_id: P }],
    indicadores: [],
    historial: [{ id: uid(), objeto_tipo: 'sistema', objeto_id: null, accion: 'Datos de ejemplo creados', detalle: null, miembro_id: J, creado: ahora }],
  };
}
