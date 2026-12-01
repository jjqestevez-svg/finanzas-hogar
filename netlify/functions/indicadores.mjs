// UF y dólar de una fecha. Primero busca lo guardado en la base (lo carga cada mañana
// la función programada indicadores-diario); si no está, lo consulta y lo guarda.
import { json } from '../lib/auth.mjs';
import { consultarIndicadores, leerGuardados, guardar, hoyChile } from '../lib/indicadores-core.mjs';

const cache = new Map();

export default async (req) => {
  try {
    const u = new URL(req.url);
    const hoy = hoyChile();
    let fecha = u.searchParams.get('fecha') || hoy;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return json(400, { error: 'Fecha inválida' });
    if (fecha > hoy) fecha = hoy;
    const cab = { 'cache-control': 'public, max-age=3600' };
    if (cache.has(fecha)) return json(200, cache.get(fecha), cab);

    let out = await leerGuardados(fecha);
    if (!out) {
      out = await consultarIndicadores(fecha);
      if (!out) return json(502, { error: 'No fue posible obtener los indicadores' });
      await guardar(out).catch((e) => console.error('guardar indicadores', e.message));
    }
    cache.set(fecha, out);
    return json(200, out, cab);
  } catch {
    return json(500, { error: 'Error interno' });
  }
};
