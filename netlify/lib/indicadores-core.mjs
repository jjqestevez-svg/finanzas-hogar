// =====================================================================
//  UF y dólar observado oficiales del Banco Central de Chile (API BDE / SieteRestWS).
//  Credenciales gratuitas (si3.bcentral.cl): BCCH_TOKEN  o bien  BCCH_USER + BCCH_PASS
//  Respaldo: mindicador.cl (replica los valores del BCCh).
//  Cada consulta externa tiene un tiempo máximo, y UF y dólar se piden en paralelo.
// =====================================================================
import { env } from './auth.mjs';
import { db, servicioListo } from './servicio.mjs';

const SERIES = { uf: 'F073.UFF.PRE.Z.D', usd: 'F073.TCO.PRE.Z.D' };
const ESPERA_MS = 4000;
const iso = (d) => d.toISOString().slice(0, 10);
const restarDias = (fecha, n) => iso(new Date(new Date(fecha + 'T12:00:00Z').getTime() - n * 86400000));
export const hoyChile = (now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santiago', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);

function parseNum(v) {
  const n = Number(String(v).replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? n : null;
}
async function traer(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(ESPERA_MS) });
  if (!r.ok) return null;
  return r.json();
}

async function bcch(serie, fecha) {
  const token = env('BCCH_TOKEN'); const user = env('BCCH_USER'); const pass = env('BCCH_PASS');
  if (!token && !(user && pass)) return null;
  // el dólar no se publica fines de semana ni feriados: se busca 10 días hacia atrás
  const cred = token ? `token=${encodeURIComponent(token)}` : `user=${encodeURIComponent(user)}&pass=${encodeURIComponent(pass)}`;
  const j = await traer(`https://si3.bcentral.cl/SieteRestWS/SieteRestWS.ashx?${cred}&function=GetSeries&timeseries=${serie}&firstdate=${restarDias(fecha, 10)}&lastdate=${fecha}`);
  if (!j || j.Codigo !== 0) return null;
  const obs = (j.Series?.Obs || []).filter((o) => o.statusCode === 'OK' && parseNum(o.value));
  if (!obs.length) return null;
  const u = obs[obs.length - 1];
  const [dd, mm, yyyy] = u.indexDateString.split('-');
  return { valor: parseNum(u.value), fecha: `${yyyy}-${mm}-${dd}` };
}

async function mindicador(tipo, fecha) {
  const [y, m, d] = fecha.split('-');
  const j = await traer(`https://mindicador.cl/api/${tipo}/${d}-${m}-${y}`);
  const s = j?.serie?.[0];
  return s ? { valor: s.valor, fecha: s.fecha.slice(0, 10) } : null;
}
// Último valor publicado hasta la fecha: consulta los últimos 6 días en paralelo
async function mindicadorReciente(tipo, fecha) {
  const res = await Promise.all([0, 1, 2, 3, 4, 5].map((i) => mindicador(tipo, restarDias(fecha, i)).catch(() => null)));
  return res.find(Boolean) || null;
}

export async function consultarIndicadores(fecha) {
  let fuente = 'Banco Central de Chile';
  let [uf, usd] = await Promise.all([bcch(SERIES.uf, fecha).catch(() => null), bcch(SERIES.usd, fecha).catch(() => null)]);
  if (!uf || !usd) {
    fuente = 'mindicador.cl (respaldo, datos BCCh)';
    [uf, usd] = await Promise.all([
      uf || mindicador('uf', fecha).catch(() => null),
      usd || mindicadorReciente('dolar', fecha),
    ]);
  }
  if (!uf || !usd) return null;
  return { fecha, uf: uf.valor, usd: usd.valor, fecha_uf: uf.fecha, fecha_usd: usd.fecha, fuente };
}

// --- Guardado en la base (tabla indicadores) ---
export async function leerGuardados(fecha) {
  if (!servicioListo()) return null;
  const rows = await db(`indicadores?select=*&fecha=eq.${fecha}`).catch(() => null);
  return rows?.[0] || null;
}
export async function guardar(ind) {
  if (!servicioListo() || !ind) return;
  await db('indicadores?on_conflict=fecha', {
    method: 'POST',
    headers: { prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify(ind),
  });
}
