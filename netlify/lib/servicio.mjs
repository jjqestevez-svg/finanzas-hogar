// =====================================================================
//  Utilidades del servidor que usan la clave secreta de Supabase:
//  consultas sin usuario conectado, correos (Resend) y notificaciones push.
// =====================================================================
import webpush from 'web-push';
import { env, claveServicio, remitente } from './auth.mjs';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// --- Supabase REST con la service key ---
export async function db(path, opts = {}) {
  const r = await fetch(`${env('SUPABASE_URL')}/rest/v1/${path}`, {
    ...opts,
    headers: { ...claveServicio(), 'content-type': 'application/json', ...(opts.headers || {}) },
  });
  if (!r.ok) throw new Error(`Supabase ${path.split('?')[0]}: ${r.status}`);
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}
export const servicioListo = () => !!(env('SUPABASE_URL') && env('SUPABASE_SERVICE_ROLE_KEY'));

// --- Correo (Resend) ---
export const correoListo = () => !!(env('RESEND_API_KEY') && env('NOTIFY_FROM'));
export async function enviarCorreo(to, asunto, cuerpoHtml) {
  if (!correoListo() || !to.length) return false;
  const sitio = env('URL');
  const html = `<div style="font-family:Arial,sans-serif;max-width:520px">${cuerpoHtml}
    ${sitio ? `<p><a href="${esc(sitio)}" style="background:#ea580c;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none">Abrir NuggetApp 🐾</a></p>` : ''}
    <p style="color:#64748b;font-size:12px">Correo automático de NuggetApp 🐾 No respondas a este mensaje.</p></div>`;
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${env('RESEND_API_KEY')}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: remitente(), to, subject: `NuggetApp · ${asunto}`, html }),
  });
  if (!r.ok) throw new Error(`Resend ${r.status}`);
  return true;
}

// --- Notificaciones push (Web Push con claves VAPID) ---
export const pushListo = () => !!(env('VAPID_PUBLIC_KEY') && env('VAPID_PRIVATE_KEY') && servicioListo());
let vapidOk = false;
function vapid() {
  if (!vapidOk) {
    webpush.setVapidDetails(env('VAPID_SUBJECT', 'mailto:avisos@hogar.vortylix.cl'), env('VAPID_PUBLIC_KEY'), env('VAPID_PRIVATE_KEY'));
    vapidOk = true;
  }
}
/**
 * Envía una notificación a todos los dispositivos de los miembros indicados.
 * @param {string[]} miembroIds
 * @param {{title:string, body:string, url?:string, tag?:string}} payload
 * @param {'chat'|'avisos'} categoria  respeta las preferencias de cada dispositivo
 */
export async function enviarPush(miembroIds, payload, categoria = 'avisos', deps = {}) {
  if (!miembroIds.length || (!pushListo() && !deps.subs)) return 0;
  const ids = [...new Set(miembroIds)].filter((x) => /^[0-9a-f-]{36}$/i.test(x));
  if (!ids.length) return 0;
  const subs = deps.subs || await db(`push_subs?select=id,endpoint,p256dh,auth,prefs&miembro_id=in.(${ids.join(',')})`);
  const enviar = deps.send || ((s, data) => { vapid(); return webpush.sendNotification(s, data, { TTL: 6 * 3600, urgency: 'high' }); });
  const data = JSON.stringify({ title: payload.title.slice(0, 80), body: payload.body.slice(0, 240), url: payload.url || '/', tag: payload.tag || categoria });
  let ok = 0;
  await Promise.all(subs.map(async (s) => {
    if (s.prefs && s.prefs[categoria] === false) return;
    try {
      await enviar({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, data);
      ok++;
    } catch (e) {
      // 404/410: el teléfono anuló la suscripción -> se borra
      if ((e.statusCode === 404 || e.statusCode === 410) && !deps.subs) {
        await db(`push_subs?id=eq.${s.id}`, { method: 'DELETE' }).catch(() => {});
      } else console.error('push', e.statusCode || e.message);
    }
  }));
  return ok;
}
