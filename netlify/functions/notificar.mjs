// Envío de correos a los demás miembros (aprobaciones, emergencias, préstamos, cierres).
// Usa Resend (https://resend.com). Variables: RESEND_API_KEY, NOTIFY_FROM
// Ej.: NOTIFY_FROM="Finanzas Hogar <hogar@tudominio.cl>"
import { json, requireMember, rateLimit, sameOrigin, env, httpError } from '../lib/auth.mjs';

const EVENTOS = {
  costo_nuevo: 'Nuevo costo esperando tu aprobación',
  emergencia: 'Se registró un gasto de emergencia',
  prestamo: 'Solicitud de préstamo familiar',
  rechazo: 'Una solicitud fue rechazada y quedó en discusión',
  cierre: 'Se cerró el balance del mes',
  recordatorio: 'Recordatorio de Finanzas Hogar',
};

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export default async (req) => {
  try {
    if (req.method !== 'POST') return json(405, { error: 'Método no permitido' });
    sameOrigin(req);
    const { yo, miembros } = await requireMember(req);
    rateLimit(`mail:${yo.id}`, 30, 60 * 60 * 1000);

    const key = env('RESEND_API_KEY');
    const from = env('NOTIFY_FROM');
    if (!key || !from) return json(200, { ok: false, omitido: 'Correo no configurado' });

    const body = await req.json().catch(() => null);
    if (!body || !EVENTOS[body.evento]) throw httpError(400, 'Evento inválido');
    const detalle = String(body.detalle || '').slice(0, 600);
    const destinatarios = miembros.filter((m) => m.id !== yo.id).map((m) => m.email);
    if (!destinatarios.length) return json(200, { ok: true, enviados: 0 });

    const sitio = env('URL');
    const html = `<div style="font-family:Arial,sans-serif;max-width:520px">
      <h2 style="color:#0f766e">${esc(EVENTOS[body.evento])}</h2>
      <p><b>${esc(yo.nombre)}</b> escribió:</p>
      <p style="background:#f1f5f9;padding:12px;border-radius:8px">${esc(detalle)}</p>
      ${sitio ? `<p><a href="${esc(sitio)}">Abrir Finanzas Hogar</a></p>` : ''}
      <p style="color:#64748b;font-size:12px">Correo automático. No respondas a este mensaje.</p></div>`;

    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from, to: destinatarios, subject: `Finanzas Hogar · ${EVENTOS[body.evento]}`, html }),
    });
    if (!r.ok) throw httpError(502, 'No se pudo enviar el correo');
    return json(200, { ok: true, enviados: destinatarios.length });
  } catch (e) {
    return json(e.status || 500, { error: e.status ? e.message : 'Error interno' });
  }
};
