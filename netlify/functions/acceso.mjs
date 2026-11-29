// Avisos de solicitudes de acceso:
//  - accion "solicitar": quien creó su cuenta avisa a los administradores.
//  - accion "resuelta":  un administrador avisa a la persona si fue aprobada o rechazada.
// Variables: SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY, NOTIFY_FROM
import { json, rateLimit, sameOrigin, env, httpError, claveServicio, remitente } from '../lib/auth.mjs';
import { enviarPush } from '../lib/servicio.mjs';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function usuario(req) {
  const m = (req.headers.get('authorization') || '').match(/^Bearer\s+([A-Za-z0-9\-_.]+)$/);
  if (!m) throw httpError(401, 'Sesión requerida');
  const r = await fetch(`${env('SUPABASE_URL')}/auth/v1/user`, { headers: { apikey: env('SUPABASE_ANON_KEY'), authorization: `Bearer ${m[1]}` } });
  if (!r.ok) throw httpError(401, 'Sesión inválida');
  return r.json();
}
async function srv(path) {
  const r = await fetch(`${env('SUPABASE_URL')}/rest/v1/${path}`, {
    headers: claveServicio(),
  });
  if (!r.ok) throw httpError(502, 'No se pudo consultar la base de datos');
  return r.json();
}
async function correo(to, subject, cuerpo) {
  const sitio = env('URL');
  const html = `<div style="font-family:Arial,sans-serif;max-width:520px">${cuerpo}
    ${sitio ? `<p><a href="${esc(sitio)}" style="background:#ea580c;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none">Abrir NuggetApp 🐾</a></p>` : ''}
    <p style="color:#64748b;font-size:12px">Correo automático de NuggetApp 🐾</p></div>`;
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${env('RESEND_API_KEY')}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: remitente(), to, subject: `NuggetApp · ${subject}`, html }),
  });
  if (!r.ok) throw httpError(502, 'No se pudo enviar el correo');
}

export default async (req) => {
  try {
    if (req.method !== 'POST') return json(405, { error: 'Método no permitido' });
    sameOrigin(req);
    if (!env('SUPABASE_SERVICE_ROLE_KEY') || !env('RESEND_API_KEY') || !env('NOTIFY_FROM')) {
      return json(200, { ok: false, omitido: 'Correo no configurado' });
    }
    const u = await usuario(req);
    rateLimit(`acceso:${u.id}`, 10, 60 * 60 * 1000);
    const body = await req.json().catch(() => ({}));

    if (body.accion === 'solicitar') {
      const [sol] = await srv(`solicitudes_acceso?select=nombre,email,mensaje,estado&id=eq.${u.id}`);
      if (!sol || sol.estado !== 'pendiente') throw httpError(400, 'No hay una solicitud pendiente');
      const admins = await srv('miembros?select=id,email&rol=eq.admin&activo=eq.true');
      if (!admins.length) return json(200, { ok: false, omitido: 'Sin administradores' });
      await correo(admins.map((a) => a.email), 'Nueva solicitud de acceso',
        `<h2 style="color:#ea580c">Nueva solicitud de acceso</h2>
         <p><b>${esc(sol.nombre)}</b> (${esc(sol.email)}) creó una cuenta y pide entrar al hogar.</p>
         ${sol.mensaje ? `<p style="background:#f1f5f9;padding:12px;border-radius:8px">${esc(sol.mensaje)}</p>` : ''}
         <p>Ábrela en la app (pestaña <b>Aprobar</b>) para aprobarla o rechazarla. Si no reconoces a esta persona, recházala.</p>`);
      await enviarPush(admins.map((a) => a.id), { title: '🐾 Nueva solicitud de acceso', body: `${sol.nombre} (${sol.email}) pide entrar a NuggetApp`, url: '/#aprobar', tag: 'acceso' }, 'avisos').catch(() => {});
      return json(200, { ok: true });
    }

    if (body.accion === 'resuelta') {
      const [yo] = await srv(`miembros?select=rol,activo&id=eq.${u.id}`);
      if (!yo || yo.rol !== 'admin' || !yo.activo) throw httpError(403, 'Solo el administrador');
      if (!/^[0-9a-f-]{36}$/i.test(String(body.id))) throw httpError(400, 'Solicitud inválida');
      const [sol] = await srv(`solicitudes_acceso?select=nombre,email,estado&id=eq.${body.id}`);
      if (!sol || sol.estado === 'pendiente') throw httpError(400, 'La solicitud no está resuelta');
      const ok = sol.estado === 'aprobada';
      if (ok) await enviarPush([body.id], { title: '🐾 ¡Bienvenido/a a NuggetApp!', body: 'Tu acceso fue aprobado. Ya puedes entrar.', url: '/', tag: 'acceso' }, 'avisos').catch(() => {});
      await correo([sol.email], ok ? 'Tu acceso fue aprobado' : 'Tu solicitud de acceso',
        ok ? `<h2 style="color:#ea580c">¡Bienvenido/a, ${esc(sol.nombre)}!</h2><p>Tu acceso fue aprobado. Ya puedes ingresar con tu correo y contraseña.</p>`
          : `<h2 style="color:#ea580c">Hola ${esc(sol.nombre)}</h2><p>Tu solicitud de acceso no fue aprobada. Si crees que es un error, contacta al administrador.</p>`);
      return json(200, { ok: true });
    }
    throw httpError(400, 'Acción inválida');
  } catch (e) {
    return json(e.status || 500, { error: e.status ? e.message : 'Error interno' });
  }
};
