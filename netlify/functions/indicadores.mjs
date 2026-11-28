// UF y dólar observado oficiales del Banco Central de Chile (API BDE / SieteRestWS).
// Credenciales (gratuitas, se obtienen registrándose en si3.bcentral.cl):
//   BCCH_TOKEN  o bien  BCCH_USER + BCCH_PASS
// Respaldo si no hay credenciales: mindicador.cl (replica los valores del BCCh).
import { json, env } from '../lib/auth.mjs';

const SERIES = { uf: 'F073.UFF.PRE.Z.D', usd: 'F073.TCO.PRE.Z.D' };
const cache = new Map();

const iso = (d) => d.toISOString().slice(0, 10);
function parseNum(v) {
  const n = Number(String(v).replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? n : null;
}

async function bcch(serie, fecha) {
  const token = env('BCCH_TOKEN');
  const user = env('BCCH_USER');
  const pass = env('BCCH_PASS');
  if (!token && !(user && pass)) return null;
  // El dólar no se publica fines de semana/feriados: buscamos 10 días hacia atrás
  const hasta = new Date(fecha + 'T12:00:00Z');
  const desde = new Date(hasta.getTime() - 10 * 86400000);
  const cred = token
    ? `token=${encodeURIComponent(token)}`
    : `user=${encodeURIComponent(user)}&pass=${encodeURIComponent(pass)}`;
  const url = `https://si3.bcentral.cl/SieteRestWS/SieteRestWS.ashx?${cred}&function=GetSeries&timeseries=${serie}&firstdate=${iso(desde)}&lastdate=${iso(hasta)}`;
  const r = await fetch(url);
  if (!r.ok) return null;
  const j = await r.json();
  if (j.Codigo !== 0) return null;
  const obs = (j.Series?.Obs || []).filter((o) => o.statusCode === 'OK' && parseNum(o.value));
  if (!obs.length) return null;
  const u = obs[obs.length - 1];
  const [dd, mm, yyyy] = u.indexDateString.split('-');
  return { valor: parseNum(u.value), fecha: `${yyyy}-${mm}-${dd}` };
}

async function mindicador(tipo, fecha) {
  const [y, m, d] = fecha.split('-');
  const r = await fetch(`https://mindicador.cl/api/${tipo}/${d}-${m}-${y}`);
  if (!r.ok) return null;
  const j = await r.json();
  const s = j.serie?.[0];
  return s ? { valor: s.valor, fecha: s.fecha.slice(0, 10) } : null;
}

export default async (req) => {
  try {
    const u = new URL(req.url);
    let fecha = u.searchParams.get('fecha') || iso(new Date());
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return json(400, { error: 'Fecha inválida' });
    if (fecha > iso(new Date())) fecha = iso(new Date());
    if (cache.has(fecha)) return json(200, cache.get(fecha), { 'cache-control': 'public, max-age=3600' });

    let fuente = 'Banco Central de Chile';
    let uf = await bcch(SERIES.uf, fecha).catch(() => null);
    let usd = await bcch(SERIES.usd, fecha).catch(() => null);
    if (!uf || !usd) {
      fuente = 'mindicador.cl (respaldo, datos BCCh)';
      uf = uf || (await mindicador('uf', fecha).catch(() => null));
      usd = usd || (await mindicador('dolar', fecha).catch(() => null));
      if (!usd) {
        // dólar de fin de semana: retrocede hasta 5 días
        for (let i = 1; i <= 5 && !usd; i++) {
          const f = iso(new Date(new Date(fecha + 'T12:00:00Z').getTime() - i * 86400000));
          usd = await mindicador('dolar', f).catch(() => null);
        }
      }
    }
    if (!uf || !usd) return json(502, { error: 'No fue posible obtener los indicadores' });
    const out = { fecha, uf: uf.valor, usd: usd.valor, fecha_uf: uf.fecha, fecha_usd: usd.fecha, fuente };
    cache.set(fecha, out);
    return json(200, out, { 'cache-control': 'public, max-age=3600' });
  } catch {
    return json(500, { error: 'Error interno' });
  }
};
