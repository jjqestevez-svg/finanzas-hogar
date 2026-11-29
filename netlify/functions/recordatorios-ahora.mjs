// Botón del administrador: "Enviar recordatorios ahora".
// Ignora el horario de silencio y la frecuencia, para probar o empujar tareas atrasadas.
import { json, requireMember, rateLimit, sameOrigin, httpError } from '../lib/auth.mjs';
import { servicioListo } from '../lib/servicio.mjs';
import { ejecutarRecordatorios } from '../lib/recordatorios-core.mjs';

export default async (req) => {
  try {
    if (req.method !== 'POST') return json(405, { error: 'Método no permitido' });
    sameOrigin(req);
    const { yo, miembros } = await requireMember(req);
    if (yo.rol !== 'admin') throw httpError(403, 'Solo el administrador puede enviar recordatorios manuales');
    rateLimit(`recordar:${yo.id}`, 10, 60 * 60 * 1000);
    if (!servicioListo()) throw httpError(503, 'Falta SUPABASE_SERVICE_ROLE_KEY en Netlify');
    const body = await req.json().catch(() => ({}));
    const solo = body.miembro && miembros.some((m) => m.id === body.miembro) ? body.miembro : null;
    const r = await ejecutarRecordatorios({ forzar: true, soloMiembro: solo });
    return json(200, { ok: true, ...r });
  } catch (e) {
    return json(e.status || 500, { error: e.status ? e.message : 'Error interno' });
  }
};
