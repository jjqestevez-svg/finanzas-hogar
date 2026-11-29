// Avisos a los demás integrantes:
//  - Eventos (costo nuevo, emergencia, préstamo, rechazo, cierre…): correo + notificación push
//  - Chat: solo notificación push (al grupo o al destinatario del mensaje privado)
//  - Prueba: notificación push de prueba al propio usuario
// Variables: RESEND_API_KEY, NOTIFY_FROM (correo) · VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, SUPABASE_SERVICE_ROLE_KEY (push)
import { json, requireMember, rateLimit, sameOrigin, httpError } from '../lib/auth.mjs';
import { enviarCorreo, enviarPush, pushListo, esc } from '../lib/servicio.mjs';

const EVENTOS = {
  costo_nuevo: ['Nuevo costo esperando tu aprobación', '/#aprobar'],
  emergencia: ['Se registró un gasto de emergencia', '/#costos'],
  prestamo: ['Solicitud de préstamo familiar', '/#aprobar'],
  rechazo: ['Una solicitud fue rechazada y quedó en discusión', '/#aprobar'],
  cierre: ['Se cerró el balance del mes', '/#balance'],
  recordatorio: ['Recordatorio de NuggetApp', '/'],
};

export default async (req) => {
  try {
    if (req.method !== 'POST') return json(405, { error: 'Método no permitido' });
    sameOrigin(req);
    const { yo, miembros } = await requireMember(req);
    const body = await req.json().catch(() => null);
    if (!body) throw httpError(400, 'Solicitud inválida');
    const detalle = String(body.detalle || '').slice(0, 600);

    // --- Notificación de prueba a mí mismo ---
    if (body.evento === 'prueba') {
      rateLimit(`prueba:${yo.id}`, 10, 60 * 60 * 1000);
      if (!pushListo()) throw httpError(503, 'Faltan las claves VAPID en Netlify');
      const n = await enviarPush([yo.id], { title: '🐾 ¡Miau! Notificaciones activadas', body: `Hola ${yo.nombre}, así te avisará Nugget cuando pase algo en NuggetApp.`, url: '/', tag: 'prueba' }, 'avisos');
      return json(200, { ok: true, push: n });
    }

    // --- Mensaje de chat: solo push ---
    if (body.evento === 'chat') {
      rateLimit(`chat:${yo.id}`, 300, 60 * 60 * 1000);
      const para = body.para && miembros.some((m) => m.id === body.para) ? body.para : null;
      const dest = para ? [para] : miembros.filter((m) => m.id !== yo.id).map((m) => m.id);
      const n = await enviarPush(dest, {
        title: para ? `💬 ${yo.nombre} (privado)` : `💬 ${yo.nombre} en la familia`,
        body: detalle || 'Nuevo mensaje', url: para ? `/#chat-${yo.id}` : '/#chat', tag: para ? `chat-${yo.id}` : 'chat-familia',
      }, 'chat');
      return json(200, { ok: true, push: n });
    }

    // --- Eventos: correo + push ---
    if (!EVENTOS[body.evento]) throw httpError(400, 'Evento inválido');
    rateLimit(`mail:${yo.id}`, 30, 60 * 60 * 1000);
    const [titulo, url] = EVENTOS[body.evento];
    const otros = miembros.filter((m) => m.id !== yo.id);
    let correo = false; let push = 0;
    try {
      correo = await enviarCorreo(otros.map((m) => m.email), titulo,
        `<h2 style="color:#ea580c">${esc(titulo)}</h2>
         <p><b>${esc(yo.nombre)}</b> escribió:</p>
         <p style="background:#fff7ed;padding:12px;border-radius:8px">${esc(detalle)}</p>`);
    } catch (e) { console.error('correo', e.message); }
    try {
      push = await enviarPush(otros.map((m) => m.id), { title: `🐾 ${titulo}`, body: detalle, url, tag: body.evento }, 'avisos');
    } catch (e) { console.error('push', e.message); }
    return json(200, { ok: true, correo, push });
  } catch (e) {
    return json(e.status || 500, { error: e.status ? e.message : 'Error interno' });
  }
};
