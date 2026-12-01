// Función programada: carga la UF y el dólar del día UNA vez cada mañana y los
// guarda en la base. Así la app no consulta al Banco Central cada vez que alguien entra.
// 11:07 UTC = 08:07 en Chile en verano (07:07 en invierno); reintenta a las 15:07 UTC por si falló.
import { consultarIndicadores, leerGuardados, guardar, hoyChile } from '../lib/indicadores-core.mjs';

export const config = { schedule: '7 11,15 * * *' };

export default async () => {
  const fecha = hoyChile();
  if (await leerGuardados(fecha)) return new Response(`ya estaban ${fecha}`);
  const ind = await consultarIndicadores(fecha);
  if (!ind) { console.error('Indicadores: no se pudieron obtener', fecha); return new Response('sin datos', { status: 502 }); }
  await guardar(ind);
  console.log(`Indicadores ${fecha}: UF ${ind.uf} · USD ${ind.usd} (${ind.fuente})`);
  return new Response('ok');
};
