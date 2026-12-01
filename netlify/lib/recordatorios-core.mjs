// =====================================================================
//  Lógica de recordatorios (la usan la función programada y el botón manual)
//
//  Tipos y frecuencia con que se insiste:
//   - aprobar   : costos/préstamos que la persona aún no vota -> cada N horas (ajustes.recordatorio_horas, por defecto 6)
//   - acceso    : (solo administradores) solicitudes de acceso pendientes -> cada N horas
//   - pagar     : transferencias de liquidación pendientes de pago -> cada 24 h
//   - confirmar : transferencias informadas que hay que confirmar -> cada 24 h
//   - ingreso   : días 25 y último del mes, si no ha registrado ingresos -> 1 vez al día
//  Horario de silencio: entre 22:00 y 08:00 (hora de Chile) no se envía nada.
// =====================================================================
import { db, enviarCorreo, enviarPush, esc } from './servicio.mjs';

const TZ = 'America/Santiago';
const fmt = new Intl.NumberFormat('es-CL', { maximumFractionDigits: 0 });
const clp = (n) => '$' + fmt.format(Math.round(Number(n) || 0));
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const mesTxt = (m) => `${MESES[Number(m.slice(5)) - 1]} ${m.slice(0, 4)}`;
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export function ahoraChile(now = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23',
  }).formatToParts(now).map((x) => [x.type, x.value]));
  const fecha = `${p.year}-${p.month}-${p.day}`;
  return { fecha, mes: fecha.slice(0, 7), dia: Number(p.day), hora: Number(p.hour), ultimo: new Date(Number(p.year), Number(p.month), 0).getDate(), now };
}

function hace(iso, now) {
  const h = Math.max(0, Math.floor((now - new Date(iso)) / 3600000));
  if (h < 1) return 'hace un rato';
  if (h < 48) return `hace ${h} hora${h > 1 ? 's' : ''}`;
  return `hace ${Math.floor(h / 24)} días`;
}

/** Arma lo pendiente de cada miembro (pura: se prueba sin red). */
export function armarPendientes({ hoy, miembros, ajustes, costos, prestamos, votos, solicitudes, liquidaciones, ingresosMes }) {
  const activos = miembros.filter((m) => m.activo !== false);
  const porId = Object.fromEntries(activos.map((m) => [m.id, m]));
  const admin = porId[ajustes?.admin_cuenta] ? ajustes.admin_cuenta : null;
  const nombreCuenta = ajustes?.nombre_cuenta || 'la cuenta común';
  const nombre = (id) => (id === 'comun' ? nombreCuenta : porId[id]?.nombre || '¿?');
  const responsables = (id) => (id === 'comun' ? (admin ? [admin] : activos.map((m) => m.id)) : porId[id] ? [id] : []);
  const out = Object.fromEntries(activos.map((m) => [m.id, []]));
  const yaVoto = (tipo, o, mid) => votos.some((v) => v.objeto_tipo === tipo && v.objeto_id === o.id && v.miembro_id === mid
    && (v.ronda || 1) === (o.ronda || 1) && (v.voto === 'aprueba' || v.voto === 'rechaza'));

  for (const c of costos.filter((x) => x.estado === 'pendiente')) {
    for (const m of activos) {
      if (m.id === (c.propuesto_por || c.creado_por) || yaVoto('costo', c, m.id)) continue;
      out[m.id].push({ tipo: 'aprobar', url: '/#aprobar', txt: `${nombre(c.propuesto_por || c.creado_por)} propuso el costo "${c.nombre}" ${hace(c.creado, hoy.now)} y espera tu aprobación.` });
    }
  }
  for (const p of prestamos.filter((x) => x.estado === 'pendiente')) {
    for (const m of activos) {
      if (m.id === p.solicitante || yaVoto('prestamo', p, m.id)) continue;
      out[m.id].push({ tipo: 'aprobar', url: '/#aprobar', txt: `${nombre(p.solicitante)} pidió un préstamo de ${clp(p.monto)} ${hace(p.creado, hoy.now)} y espera tu respuesta.` });
    }
  }
  for (const s of solicitudes.filter((x) => x.estado === 'pendiente')) {
    for (const m of activos.filter((x) => x.rol === 'admin')) {
      out[m.id].push({ tipo: 'acceso', url: '/#aprobar', txt: `${s.nombre} (${s.email}) pidió acceso a NuggetApp ${hace(s.creado, hoy.now)}.` });
    }
  }
  for (const l of liquidaciones) {
    if (l.estado === 'pendiente') {
      for (const r of responsables(l.de)) out[r]?.push({ tipo: 'pagar', url: '/#balance', txt: `${l.de === 'comun' ? `Desde ${nombreCuenta}, transferir` : 'Tienes pendiente transferir'} ${clp(l.monto)} a ${nombre(l.a)} (cierre de ${mesTxt(l.mes)}). Cuando lo hagas, márcalo con "Ya transferí".` });
    } else if (l.estado === 'informada') {
      for (const r of responsables(l.a)) out[r]?.push({ tipo: 'confirmar', url: '/#balance', txt: `${cap(nombre(l.de))} informó que transfirió ${clp(l.monto)} (cierre de ${mesTxt(l.mes)}). Revisa y confírmalo.` });
    }
  }
  if (hoy.dia === 25 || hoy.dia === hoy.ultimo) {
    const con = new Set(ingresosMes.map((i) => i.miembro_id));
    for (const m of activos) {
      if (!con.has(m.id)) out[m.id].push({ tipo: 'ingreso', url: '/#ingresos', txt: hoy.dia === hoy.ultimo ? `Hoy se cierra ${mesTxt(hoy.mes)} y aún no registras tus ingresos.` : `Aún no registras tus ingresos de ${mesTxt(hoy.mes)}.` });
    }
  }
  return activos.map((m) => ({ miembro: m, items: out[m.id] })).filter((x) => x.items.length);
}

/** Decide a quién toca insistirle ahora, según cuándo fue el último aviso de cada tipo. */
export function filtrarVencidos(pendientes, log, { horas, now, forzar }) {
  const intervalo = { aprobar: horas, acceso: horas, pagar: 24, confirmar: 24, ingreso: 20 };
  return pendientes.map(({ miembro, items }) => {
    if (forzar) return { miembro, items, tipos: [...new Set(items.map((i) => i.tipo))] };
    const tipos = [...new Set(items.map((i) => i.tipo))].filter((t) => {
      const ult = log.filter((l) => l.miembro_id === miembro.id && l.tipo === t).map((l) => new Date(l.creado)).sort((a, b) => b - a)[0];
      return !ult || (now - ult) >= (intervalo[t] * 3600000 - 5 * 60000);
    });
    return { miembro, items, tipos };
  }).filter((x) => x.tipos.length);
}

function asunto(items) {
  const n = items.length;
  if (items.some((i) => i.tipo === 'aprobar' || i.tipo === 'acceso')) return `🐾 Tienes ${n} tarea${n > 1 ? 's' : ''} pendiente${n > 1 ? 's' : ''} por aprobar`;
  if (items.some((i) => i.tipo === 'pagar')) return 'Tienes saldos pendientes';
  if (items.some((i) => i.tipo === 'confirmar')) return 'Confirma una transferencia recibida';
  return 'Recuerda registrar tus ingresos';
}

/**
 * Ejecuta el ciclo: lee datos, decide, envía correo + push y deja registro.
 * @param {{forzar?:boolean, soloMiembro?:string}} opciones
 */
export async function ejecutarRecordatorios({ forzar = false, soloMiembro = null } = {}) {
  const hoy = ahoraChile();
  if (!forzar && (hoy.hora < 8 || hoy.hora >= 22)) return { enviados: 0, motivo: 'horario de silencio' };

  const desde = new Date(Date.now() - 3 * 86400000).toISOString();
  const [miembros, aj, costos, prestamos, votos, solicitudes, liquidaciones, ingresosMes, log] = await Promise.all([
    db('miembros?select=id,nombre,email,activo,rol&activo=eq.true'),
    db('ajustes?select=data&id=eq.1'),
    db('costos?select=id,nombre,creado_por,propuesto_por,ronda,estado,creado&estado=eq.pendiente'),
    db('prestamos?select=id,solicitante,monto,ronda,estado,creado&estado=eq.pendiente'),
    db('votos?select=objeto_tipo,objeto_id,miembro_id,voto,ronda'),
    db('solicitudes_acceso?select=id,nombre,email,estado,creado&estado=eq.pendiente'),
    db('liquidaciones?select=*&estado=in.(pendiente,informada)'),
    db(`ingresos?select=miembro_id&mes=eq.${hoy.mes}`),
    db(`recordatorios_log?select=miembro_id,tipo,creado&creado=gte.${encodeURIComponent(desde)}`),
  ]);
  const ajustes = aj[0]?.data || {};
  if (!forzar && ajustes.recordatorios === false) return { enviados: 0, motivo: 'desactivado por el hogar' };
  const horas = Math.min(48, Math.max(1, Number(ajustes.recordatorio_horas) || 6));

  let lote = filtrarVencidos(
    armarPendientes({ hoy, miembros, ajustes, costos, prestamos, votos, solicitudes, liquidaciones, ingresosMes }),
    log, { horas, now: hoy.now, forzar },
  );
  if (soloMiembro) lote = lote.filter((x) => x.miembro.id === soloMiembro);

  const resultado = [];
  for (const { miembro, items, tipos } of lote) {
    // se registra antes de enviar: si la función se reintenta, no duplica avisos
    await db('recordatorios_log', {
      method: 'POST', headers: { prefer: 'return=minimal' },
      body: JSON.stringify(tipos.map((tipo) => ({ miembro_id: miembro.id, tipo, detalle: { forzado: forzar } }))),
    });
    const asu = asunto(items);
    let correo = false; let push = 0;
    try {
      correo = await enviarCorreo([miembro.email], asu,
        `<h2 style="color:#ea580c">Hola ${esc(miembro.nombre)} 🐾</h2>
         <p>Nugget vino a recordarte lo que tienes pendiente en NuggetApp:</p>
         <ul style="padding-left:18px">${items.map((i) => `<li style="margin:8px 0">${esc(i.txt)}</li>`).join('')}</ul>
         <p style="color:#64748b">Te seguiremos avisando hasta que esté resuelto. ¡Gracias por tu ayuda!</p>`);
    } catch (e) { console.error('correo', miembro.nombre, e.message); }
    try {
      push = await enviarPush([miembro.id], {
        title: `🐾 ${asu.replace(/^🐾 /, '')}`, body: items[0].txt + (items.length > 1 ? ` (y ${items.length - 1} más)` : ''),
        url: items[0].url, tag: 'recordatorio',
      }, 'avisos');
    } catch (e) { console.error('push', miembro.nombre, e.message); }
    resultado.push({ nombre: miembro.nombre, pendientes: items.length, correo, push });
  }
  return { enviados: resultado.length, detalle: resultado };
}
