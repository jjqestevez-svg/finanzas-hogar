// =====================================================================
//  Seguridad en el dispositivo: PIN, autobloqueo, perfiles recordados,
//  validación de archivos y límite de intentos.
// =====================================================================

const LS = {
  get(k, d = null) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* lleno */ } },
  del(k) { localStorage.removeItem(k); },
};

// ---------- perfiles recordados (solo nombre y correo, nunca contraseñas) ----------
export const perfiles = () => LS.get('fh.perfiles', []).slice(0, 6);
export function recordarPerfil(p) {
  const l = perfiles().filter((x) => x.email !== p.email);
  LS.set('fh.perfiles', [p, ...l].slice(0, 6));
}

// ---------- "recordarme" ----------
export function marcarRecordar(userId, recordar) {
  if (recordar) LS.del('fh.norecordar.' + userId);
  else { LS.set('fh.norecordar.' + userId, true); sessionStorage.setItem('fh.viva', userId); }
}
export function sesionNoRecordadaExpirada(userId) {
  return LS.get('fh.norecordar.' + userId, false) && sessionStorage.getItem('fh.viva') !== userId;
}

// ---------- PIN (PBKDF2-SHA256, 210.000 iteraciones, sal aleatoria) ----------
const ITER = 210000;
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
async function derivar(pin, salt, iter = ITER) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']);
  return b64(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, key, 256));
}
export const tienePin = (uid) => !!LS.get('fh.pin.' + uid);
export const pinOfrecido = (uid) => !!LS.get('fh.pinof.' + uid);
export const marcarPinOfrecido = (uid) => LS.set('fh.pinof.' + uid, true);
export async function crearPin(uid, pin) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  LS.set('fh.pin.' + uid, { s: b64(salt), h: await derivar(pin, salt), i: ITER, f: 0 });
}
export function quitarPin(uid) { LS.del('fh.pin.' + uid); }
export async function verificarPin(uid, pin) {
  const r = LS.get('fh.pin.' + uid);
  if (!r) return false;
  const h = await derivar(pin, unb64(r.s), r.i);
  // comparación en tiempo constante
  let dif = h.length ^ r.h.length;
  for (let i = 0; i < Math.min(h.length, r.h.length); i++) dif |= h.charCodeAt(i) ^ r.h.charCodeAt(i);
  if (dif === 0) { r.f = 0; LS.set('fh.pin.' + uid, r); return true; }
  r.f = (r.f || 0) + 1;
  if (r.f >= 5) { quitarPin(uid); return 'bloqueado'; }
  LS.set('fh.pin.' + uid, r);
  return 5 - r.f;
}

// ---------- autobloqueo por inactividad ----------
let timer = null; let ultimo = Date.now(); let ocultoDesde = null; let onLock = null; let uidActual = null;
export const minutosBloqueo = () => Number(LS.get('fh.autolock', 5)) || 5;
export const setMinutosBloqueo = (m) => LS.set('fh.autolock', m);
const actividad = () => { ultimo = Date.now(); };
function vis() {
  if (document.hidden) ocultoDesde = Date.now();
  else if (ocultoDesde && Date.now() - ocultoDesde > minutosBloqueo() * 60000) disparar();
}
function disparar() { if (uidActual && tienePin(uidActual) && onLock) { detenerAutobloqueo(); onLock(); } }
export function iniciarAutobloqueo(uid, cb) {
  detenerAutobloqueo();
  uidActual = uid; onLock = cb; ultimo = Date.now();
  ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach((ev) => addEventListener(ev, actividad, { passive: true }));
  document.addEventListener('visibilitychange', vis);
  timer = setInterval(() => { if (Date.now() - ultimo > minutosBloqueo() * 60000) disparar(); }, 15000);
}
export function detenerAutobloqueo() {
  clearInterval(timer); timer = null;
  ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach((ev) => removeEventListener(ev, actividad));
  document.removeEventListener('visibilitychange', vis);
}

// ---------- límite de intentos de login (en el dispositivo) ----------
const intentos = [];
export function permitirIntento() {
  const ahora = Date.now();
  while (intentos.length && ahora - intentos[0] > 60000) intentos.shift();
  if (intentos.length >= 5) return false;
  intentos.push(ahora); return true;
}

// ---------- archivos: validación por tipo, tamaño y "firma" real ----------
const MAX_IMG = 20 * 1024 * 1024;
const MAX_DOC = 8 * 1024 * 1024;
async function firma(file) {
  const b = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const hex = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  if (hex.startsWith('25504446')) return 'pdf';
  if (hex.startsWith('ffd8ff')) return 'jpg';
  if (hex.startsWith('89504e47')) return 'png';
  if (hex.startsWith('52494646') && hex.slice(16, 24) === '57454250') return 'webp';
  if (hex.slice(8, 16) === '66747970') return 'heic';
  if (hex.startsWith('47494638')) return 'gif';
  return 'otro';
}
// Las imágenes se re-codifican en el teléfono: se eliminan metadatos (GPS, etc.)
// y cualquier contenido incrustado, y se reduce el peso.
async function recodificar(file) {
  let bmp;
  try { bmp = await createImageBitmap(file); } catch { throw new Error('No se pudo leer la imagen. Prueba con JPG o PNG.'); }
  const max = 1800;
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const cv = document.createElement('canvas');
  cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
  cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
  bmp.close?.();
  return await new Promise((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error('No se pudo procesar la imagen'))), 'image/jpeg', 0.84));
}
export async function prepararArchivo(file) {
  const nombre = (file.name || '').toLowerCase();
  if (nombre.endsWith('.csv') || file.type === 'text/csv') {
    if (file.size > 2 * 1024 * 1024) throw new Error('El CSV es muy grande (máx. 2 MB)');
    const texto = await file.text();
    if (/<script|<\?php|<html/i.test(texto)) throw new Error('El archivo CSV contiene contenido no permitido');
    return { blob: new Blob([texto], { type: 'text/csv' }), ext: 'csv' };
  }
  const f = await firma(file);
  if (f === 'pdf') {
    if (file.size > MAX_DOC) throw new Error('El PDF supera 8 MB');
    return { blob: new Blob([await file.arrayBuffer()], { type: 'application/pdf' }), ext: 'pdf' };
  }
  if (['jpg', 'png', 'webp', 'heic', 'gif'].includes(f)) {
    if (file.size > MAX_IMG) throw new Error('La imagen supera 20 MB');
    return { blob: await recodificar(file), ext: 'jpg' };
  }
  throw new Error('Formato no permitido. Usa una foto (JPG/PNG), PDF o CSV.');
}
export function blobABase64(blob) {
  return new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onload = () => res(String(fr.result).split(',')[1]);
    fr.onerror = () => rej(new Error('No se pudo leer el archivo'));
    fr.readAsDataURL(blob);
  });
}
