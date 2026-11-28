// =====================================================================
//  Recordatorios automáticos por correo (función programada de Netlify)
//  Corre todos los días a las 12:00 UTC (9:00 en Chile en verano, 8:00 en invierno).
//
//  - INGRESOS: el día 25 y el último día del mes, a quien no ha registrado
//    ingresos en el mes en curso.
//  - SALDOS: TODOS LOS DÍAS, mientras haya transferencias de liquidación sin pagar:
//      · a quien debe pagar (estado "pendiente")
//      · a quien debe confirmar que recibió (estado "informada")
//    Si quien paga o recibe es la cuenta común, se avisa a su administrador.
//
//  Cada persona recibe como máximo UN correo al día con todo junto.
//  Variables necesarias en Netlify:
//    SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (solo servidor), RESEND_API_KEY, NOTIFY_FROM
// =====================================================================
import { env, claveServicio } from '../lib/auth.mjs';

export const config = { schedule: '0 12 * * *' };

const TZ = 'America/Santiago';
const fmt = new Intl.NumberFormat('es-CL', { maximumFractionDigits: 0 });
const clp = (n) => '$' + fmt.format(Math.round(Number(n) || 0));
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const mesTxt = (m) => `${MESES[Number(m.slice(5)) - 1]} ${m.slice(0, 4)}`;
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function hoyChile(now = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' })
    .formatToParts(now).map((x) => [x.type, x.value]));
  const fecha = `${p.year}-${p.month}-${p.day}`;
  const ultimo = new Date(Number(p.year), Number(p.month), 0).getDate();
  return { fecha, mes: fecha.slice(0, 7), dia: Number(p.day), ultimo };
}

async function db(path, opts = {}) {
  const r = await fetch(`${env('SUPABASE_URL')}/rest/v1/${path}`, {
    ...opts,
    headers: {
      ...claveServicio(),
      'content-type': 'application/json',
      ...(opts.headers || {}),
    },
  });
  if (!r.ok) throw new Error(`Supabase ${path.split('?')[0]}: ${r.status}`);
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}

// Arma la lista de avisos por miembro (función pura: se puede probar sin red)
export function armarAvisos({ hoy, miembros, ajustes, ingresosMes, liquidaciones }) {
  const activos = miembros.filter((m) => m.activo !== false);
  const porId = Object.fromEntries(activos.map((m) => [m.id, m]));
  const admin = porId[ajustes?.admin_cuenta] ? ajustes.admin_cuenta : null;
  const nombreCuenta = ajustes?.nombre_cuenta || 'la cuenta común';
  const nombre = (id) => (id === 'comun' ? nombreCuenta : porId[id]?.nombre || '¿?');
  // la cuenta común la representa su administrador; si no hay, todos
  const responsables = (id) => (id === 'comun' ? (admin ? [admin] : activos.map((m) => m.id)) : porId[id] ? [id] : []);
  const avisos = Object.fromEntries(activos.map((m) => [m.id, []]));

  if (hoy.dia === 25 || hoy.dia === hoy.ultimo) {
    const conIngreso = new Set(ingresosMes.map((i) => i.miembro_id));
    for (const m of activos) {
      if (!conIngreso.has(m.id)) {
        avisos[m.id].push({
          tipo: 'ingreso',
          txt: hoy.dia === hoy.ultimo
            ? `Hoy se cierra ${mesTxt(hoy.mes)} y aún no registras tus ingresos del mes. Súbelos para que el reparto sea correcto.`
            : `Aún no registras tus ingresos de ${mesTxt(hoy.mes)}. Recuerda subirlos antes del cierre del mes.`,
        });
      }
    }
  }
  for (const l of liquidaciones) {
    const dias = Math.max(0, Math.floor((new Date(hoy.fecha) - new Date(String(l.creado).slice(0, 10))) / 86400000));
    if (l.estado === 'pendiente') {
      for (const r of responsables(l.de)) {
        avisos[r]?.push({ tipo: 'pagar', txt: `${l.de === 'comun' ? `Desde ${nombreCuenta}, transferir` : 'Tienes pendiente transferir'} ${clp(l.monto)} a ${nombre(l.a)} (liquidación de ${mesTxt(l.mes)}${dias ? `, hace ${dias} día${dias > 1 ? 's' : ''}` : ''}). Cuando lo hagas, márcalo con "Ya transferí".` });
      }
    } else if (l.estado === 'informada') {
      for (const r of responsables(l.a)) {
        avisos[r]?.push({ tipo: 'confirmar', txt: `${cap(nombre(l.de))} informó que transfirió ${clp(l.monto)}${l.a === 'comun' ? ` a ${nombreCuenta}` : ''} (liquidación de ${mesTxt(l.mes)}). Revisa y confírmalo en la app.` });
      }
    }
  }
  return activos.filter((m) => avisos[m.id].length).map((m) => ({ miembro: m, items: avisos[m.id] }));
}

async function enviar(miembro, items, sitio) {
  const asunto = items.some((i) => i.tipo === 'pagar') ? 'Tienes saldos pendientes'
    : items.some((i) => i.tipo === 'confirmar') ? 'Confirma una transferencia recibida'
      : 'Recuerda registrar tus ingresos';
  const html = `<div style="font-family:Arial,sans-serif;max-width:520px">
    <h2 style="color:#0f766e">Hola ${esc(miembro.nombre)}</h2>
    <ul style="padding-left:18px">${items.map((i) => `<li style="margin:8px 0">${esc(i.txt)}</li>`).join('')}</ul>
    ${sitio ? `<p><a href="${esc(sitio)}" style="background:#0f766e;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none">Abrir Finanzas Hogar</a></p>` : ''}
    <p style="color:#64748b;font-size:12px">Recordatorio automático diario. Dejará de llegar cuando todo esté al día.</p></div>`;
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${env('RESEND_API_KEY')}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: env('NOTIFY_FROM'), to: [miembro.email], subject: `Finanzas Hogar · ${asunto}`, html }),
  });
  if (!r.ok) throw new Error(`Resend ${r.status}`);
}

export default async () => {
  const faltan = ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'RESEND_API_KEY', 'NOTIFY_FROM'].filter((k) => !env(k));
  if (faltan.length) {
    console.log('Recordatorios desactivados, faltan variables:', faltan.join(', '));
    return new Response('omitido');
  }
  const hoy = hoyChile();
  const [miembros, ajustesRows, ingresosMes, liquidaciones, enviadosHoy] = await Promise.all([
    db('miembros?select=id,nombre,email,activo&activo=eq.true'),
    db('ajustes?select=data&id=eq.1'),
    db(`ingresos?select=miembro_id&mes=eq.${hoy.mes}`),
    db('liquidaciones?select=*&estado=in.(pendiente,informada)'),
    db(`recordatorios_enviados?select=miembro_id&fecha=eq.${hoy.fecha}`),
  ]);
  const ajustes = ajustesRows[0]?.data || {};
  if (ajustes.recordatorios === false) return new Response('desactivado por el hogar');

  const ya = new Set(enviadosHoy.map((x) => x.miembro_id));
  const lote = armarAvisos({ hoy, miembros, ajustes, ingresosMes, liquidaciones }).filter((x) => !ya.has(x.miembro.id));
  const sitio = env('URL');
  let enviados = 0;
  for (const { miembro, items } of lote) {
    try {
      // se registra antes de enviar: si la función se reintenta, no duplica correos
      await db('recordatorios_enviados', { method: 'POST', headers: { prefer: 'return=minimal' },
        body: JSON.stringify({ miembro_id: miembro.id, fecha: hoy.fecha, detalle: items.map((i) => i.tipo) }) });
      await enviar(miembro, items, sitio);
      enviados++;
    } catch (e) { console.error('Recordatorio a', miembro.nombre, 'falló:', e.message); }
  }
  console.log(`Recordatorios ${hoy.fecha}: ${enviados} correo(s) enviados`);
  return new Response(`ok ${enviados}`);
};
