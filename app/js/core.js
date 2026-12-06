// =====================================================================
//  Núcleo: utilidades y TODA la lógica de cálculo (funciones puras).
// =====================================================================

export const PERIODOS = { bolsa: 1, semanal: 1, mensual: 1, bimestral: 2, trimestral: 3, semestral: 6, anual: 12, unico: 0 };
export const PERIODO_TXT = { bolsa: 'Bolsa (compras sueltas)', semanal: 'Semanal', mensual: 'Mensual', bimestral: 'Bimestral', trimestral: 'Trimestral', semestral: 'Semestral', anual: 'Anual', unico: 'Único' };
export const TIPOS_INGRESO = {
  sueldo: 'Sueldo líquido', honorarios: 'Boleta de honorarios', retiro_empresa: 'Retiro de empresa',
  dividendo: 'Dividendos', arriendo: 'Arriendo', bono: 'Bono', variable: 'Ingreso variable', otro: 'Otro',
};
export const CATEGORIAS_BASE = [
  'Vivienda', 'Gastos comunes', 'Servicios básicos', 'Internet y TV', 'Supermercado',
  'Empleada doméstica', 'Vehículos', 'Seguros', 'Suscripciones', 'Gimnasio y deporte',
  'Mascotas', 'Salud', 'Otros',
];
export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const COMUN = 'comun';

// ---------- formato ----------
const nf = new Intl.NumberFormat('es-CL', { maximumFractionDigits: 0 });
const nf2 = new Intl.NumberFormat('es-CL', { maximumFractionDigits: 2 });
export const clp = (n) => { const v = Math.round(Number(n) || 0); return (v < 0 ? '−$' : '$') + nf.format(Math.abs(v)); };
export const num = (n, d = 2) => (d ? nf2 : nf).format(Number(n) || 0);
export const pct = (x) => nf2.format(Math.round((x || 0) * 1000) / 10) + '%';
export function montoTxt(monto, moneda) {
  if (moneda === 'UF') return 'UF ' + num(monto, 2);
  if (moneda === 'USD') return 'US$' + num(monto, 2);
  return clp(monto);
}

export function esc(s) {
  return String(s ?? '').replace(/[&<>"'`=/]/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;', '=': '&#61;', '/': '&#47;',
  }[c]));
}

export function uid() {
  return crypto.randomUUID ? crypto.randomUUID()
    : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (crypto.getRandomValues(new Uint8Array(1))[0] & 15);
      return (c === 'x' ? r : (r & 3) | 8).toString(16);
    });
}

// ---------- fechas ----------
export const hoyISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
export const mesActual = () => hoyISO().slice(0, 7);
export const mesDeFecha = (f) => String(f).slice(0, 7);
export function addMes(mes, n) {
  const [y, m] = mes.split('-').map(Number);
  const t = y * 12 + (m - 1) + n;
  return `${Math.floor(t / 12)}-${String((t % 12) + 1).padStart(2, '0')}`;
}
export function difMeses(a, b) { // b - a
  const [ya, ma] = a.split('-').map(Number);
  const [yb, mb] = b.split('-').map(Number);
  return (yb * 12 + mb) - (ya * 12 + ma);
}
export function mesLabel(mes) {
  const [y, m] = mes.split('-').map(Number);
  return `${MESES[m - 1][0].toUpperCase()}${MESES[m - 1].slice(1)} ${y}`;
}
export function ultimoDiaDelMes(mes) {
  const [y, m] = mes.split('-').map(Number);
  return new Date(y, m, 0).getDate();
}

// ---------- monedas ----------
export function tasa(moneda, rates) {
  if (moneda === 'UF') return Number(rates?.uf) || 0;
  if (moneda === 'USD') return Number(rates?.usd) || 0;
  return 1;
}
export const aCLP = (monto, moneda, rates) => Math.round((Number(monto) || 0) * tasa(moneda, rates));

// ---------- costos ----------
export function costoActivoEnMes(c, mes) {
  return c.estado === 'aprobado' && mes >= c.mes_inicio && (!c.mes_fin || mes <= c.mes_fin);
}
export const esProvision = (c) => PERIODOS[c.periodicidad] > 1 && c.provisionar !== false;
export function provisionMensual(c, rates) {
  return esProvision(c) ? Math.round(aCLP(c.monto, c.moneda, rates) / PERIODOS[c.periodicidad]) : 0;
}
// ¿Corresponde pagar este costo en el mes? (para avisos "por pagar")
export function vencePagoEnMes(c, mes) {
  if (!costoActivoEnMes(c, mes)) return false;
  if (c.periodicidad === 'bolsa') return false; // compras sueltas: 0, 1 o muchas al mes, nunca "por pagar"
  if (c.periodicidad === 'mensual' || c.periodicidad === 'semanal') return true;
  if (c.periodicidad === 'unico') return mes === c.mes_inicio;
  const m = Number(mes.slice(5));
  const base = c.mes_vencimiento || Number(c.mes_inicio.slice(5));
  const p = PERIODOS[c.periodicidad];
  return ((m - base) % p + p) % p === 0;
}

// ---------- costos semanales ----------
// Semanas de un mes = lunes que caen en él (cada semana cuenta en el mes en que empieza): 4 o 5.
// Si hastaHoy y es el mes en curso, solo las semanas ya iniciadas.
export function semanasDelMes(mes, hastaHoy = false) {
  const [y, m] = mes.split('-').map(Number);
  const ult = ultimoDiaDelMes(mes);
  const hoy = hoyISO();
  const tope = hastaHoy && hoy.slice(0, 7) === mes ? Number(hoy.slice(8, 10)) : ult;
  let n = 0;
  for (let d = 1; d <= tope; d++) if (new Date(y, m - 1, d).getDay() === 1) n++;
  return n;
}

// ---------- bolsas (compras sueltas: supermercado, pan, farmacia…) ----------
export const esBolsa = (c) => c?.periodicidad === 'bolsa';
export const gastadoBolsa = (c, pagos, mes) => pagos.filter((p) => p.costo_id === c.id && p.mes === mes).reduce((s, p) => s + Number(p.monto_clp), 0);
// Promedio de los últimos 3 meses con compras (para el estimado mensual)
export function promedioBolsa(c, pagos, mes) {
  const meses = [1, 2, 3].map((i) => addMes(mes, -i));
  const tot = meses.map((m) => gastadoBolsa(c, pagos, m)).filter((v) => v > 0);
  return tot.length ? Math.round(tot.reduce((s, v) => s + v, 0) / tot.length) : 0;
}

// ---------- aprobaciones ----------
// Autor de la ronda vigente: quien hizo la última propuesta (o sugerencia de cambio)
export const autorCosto = (c) => c.propuesto_por || c.creado_por;
export function estadoVotacion(objeto, tipo, votos, miembros) {
  const autor = tipo === 'costo' ? autorCosto(objeto) : objeto.solicitante;
  const activos = miembros.filter((m) => m.activo !== false);
  const otros = activos.filter((m) => m.id !== autor);
  const ronda = objeto.ronda || 1;
  const mis = votos.filter((v) => v.objeto_tipo === tipo && v.objeto_id === objeto.id && (v.ronda || 1) === ronda);
  const aprueban = new Set(mis.filter((v) => v.voto === 'aprueba').map((v) => v.miembro_id));
  const rechazan = new Set(mis.filter((v) => v.voto === 'rechaza').map((v) => v.miembro_id));
  const faltan = otros.filter((m) => !aprueban.has(m.id) && !rechazan.has(m.id));
  const vencido = objeto.vence_aprobacion && new Date(objeto.vence_aprobacion) < new Date();
  const unanimidad = otros.every((m) => aprueban.has(m.id));
  return {
    autor, otros, aprueban, rechazan, faltan, vencido,
    aprobable: (tipo === 'costo' && objeto.emergencia) || unanimidad || (vencido && rechazan.size === 0),
    tacito: !unanimidad && vencido && rechazan.size === 0,
    comentarios: mis.filter((v) => v.comentario).sort((a, b) => String(a.creado).localeCompare(String(b.creado))),
  };
}

// ---------- reparto ----------
// Proporcional al ingreso + piso de equidad en la capacidad de ahorro:
// quien gana más nunca termina con MENOS dinero libre que quien gana menos.
// Si eso ocurre, se nivela el dinero libre entre ellos (algoritmo PAV).
export function repartir({ miembros, ingresos, items, regla, compromisos }) {
  const ids = miembros.map((m) => m.id);
  const prop = Object.fromEntries(ids.map((id) => [id, 0]));
  for (const it of items) {
    let bens = (it.beneficiarios && it.beneficiarios.length ? it.beneficiarios : ids).filter((id) => ids.includes(id));
    if (!bens.length) bens = ids;
    const totalIng = bens.reduce((s, id) => s + (ingresos[id] || 0), 0);
    for (const id of bens) {
      const w = regla === 'iguales' || totalIng <= 0 ? 1 / bens.length : (ingresos[id] || 0) / totalIng;
      prop[id] += it.monto * w;
    }
  }
  const final = { ...prop };
  const libre = {};
  let ajustado = false;
  if (regla === 'proporcional_piso') {
    const disp = Object.fromEntries(ids.map((id) => [id, (ingresos[id] || 0) - (compromisos?.[id] || 0)]));
    const orden = [...ids].sort((a, b) => (ingresos[b] || 0) - (ingresos[a] || 0));
    const bloques = [];
    for (const id of orden) {
      bloques.push({ ids: [id], suma: disp[id] - prop[id], max: ingresos[id] || 0, min: ingresos[id] || 0 });
      while (bloques.length >= 2) {
        const b = bloques[bloques.length - 1];
        const a = bloques[bloques.length - 2];
        // empates de ingreso no se fuerzan
        const violacion = b.suma / b.ids.length > a.suma / a.ids.length + 0.5 && a.max > b.min;
        if (!violacion) break;
        bloques.splice(-2, 2, { ids: [...a.ids, ...b.ids], suma: a.suma + b.suma, max: a.max, min: b.min });
        ajustado = true;
      }
    }
    for (const b of bloques) {
      const media = b.suma / b.ids.length;
      for (const id of b.ids) final[id] = disp[id] - media;
    }
  }
  for (const id of ids) {
    final[id] = Math.round(final[id]);
    prop[id] = Math.round(prop[id]);
    libre[id] = Math.round((ingresos[id] || 0) - (compromisos?.[id] || 0) - final[id]);
  }
  // corrige redondeo para que la suma calce exacto
  const total = Math.round(items.reduce((s, it) => s + it.monto, 0));
  const dif = total - ids.reduce((s, id) => s + final[id], 0);
  if (dif && ids.length) {
    const mayor = [...ids].sort((a, b) => (ingresos[b] || 0) - (ingresos[a] || 0))[0];
    final[mayor] += dif; libre[mayor] -= dif;
  }
  return { prop, final, libre, ajustado };
}

// ---------- transferencias mínimas ----------
export function transferencias(nets) {
  const deud = [], acre = [];
  for (const [id, v] of Object.entries(nets)) {
    const r = Math.round(v);
    if (r < -1) deud.push({ id, v: -r });
    else if (r > 1) acre.push({ id, v: r });
  }
  deud.sort((a, b) => b.v - a.v); acre.sort((a, b) => b.v - a.v);
  const out = [];
  let i = 0, j = 0;
  while (i < deud.length && j < acre.length) {
    const m = Math.min(deud[i].v, acre[j].v);
    if (m > 0) out.push({ de: deud[i].id, a: acre[j].id, monto: m });
    deud[i].v -= m; acre[j].v -= m;
    if (deud[i].v <= 1) i++;
    if (acre[j].v <= 1) j++;
  }
  return out;
}

// ---------- préstamos ----------
export function cuotasPrestamo(p) {
  const n = p.cuotas || 1;
  const base = Math.floor(p.monto / n);
  return Array.from({ length: n }, (_, k) => ({
    n: k + 1,
    mes: addMes(p.mes_desembolso, k + 1),
    monto: k === n - 1 ? p.monto - base * (n - 1) : base,
  }));
}
export function saldoPrestamo(p, mesRef) {
  if (p.estado !== 'aprobado' || !p.mes_desembolso) return p.monto;
  const pagado = cuotasPrestamo(p).filter((c) => c.mes <= mesRef).reduce((s, c) => s + c.monto, 0);
  return p.monto - pagado;
}
export function repartoPorDefecto(solicitante, miembros, ingresos) {
  const otros = miembros.filter((m) => m.id !== solicitante && m.activo !== false);
  const tot = otros.reduce((s, m) => s + (ingresos[m.id] || 0), 0);
  return Object.fromEntries(otros.map((m) => [m.id, tot > 0 ? (ingresos[m.id] || 0) / tot : 1 / otros.length]));
}

// ---------- balance mensual completo ----------
export function calcularMes(db, mes, rates, ingresosTot) {
  const aj = db.ajustes || {};
  const miembros = db.miembros.filter((m) => m.activo !== false);
  const ids = miembros.map((m) => m.id);
  const ingresos = Object.fromEntries(ids.map((id) => [id, Number(ingresosTot?.[id]) || 0]));
  const totalIngresos = ids.reduce((s, id) => s + ingresos[id], 0);
  const compromisos = aj.considerar_compromisos === false ? {}
    : Object.fromEntries(miembros.map((m) => [m.id, Number(m.compromisos_personales) || 0]));

  const participantes = [...ids, COMUN];
  const credito = Object.fromEntries(participantes.map((p) => [p, 0]));
  const otros = Object.fromEntries(participantes.map((p) => [p, 0])); // préstamos, gastos por otro, saldo anterior
  const detalleOtros = [];

  const costosById = Object.fromEntries(db.costos.map((c) => [c.id, c]));
  const items = [];
  const pagosMes = db.pagos.filter((p) => p.mes === mes);

  // 1) pagos del mes
  for (const p of pagosMes) {
    const c = costosById[p.costo_id];
    if (!c) continue;
    const pagador = credito[p.pagado_por] !== undefined ? p.pagado_por : COMUN;
    credito[pagador] += Number(p.monto_clp);
    if (esProvision(c)) {
      credito[COMUN] -= Number(p.monto_clp); // se paga con el fondo de provisiones
    } else {
      items.push({ id: p.id, costo_id: c.id, nombre: c.nombre, categoria: c.categoria, monto: Number(p.monto_clp), beneficiarios: c.beneficiarios, tipo: 'pago' });
    }
  }
  // 2) provisiones (gastos anuales/semestrales repartidos mes a mes)
  for (const c of db.costos) {
    if (!costoActivoEnMes(c, mes) || !esProvision(c)) continue;
    const m = provisionMensual(c, rates);
    if (!m) continue;
    credito[COMUN] += m;
    items.push({ id: 'prov-' + c.id, costo_id: c.id, nombre: c.nombre + ' (provisión)', categoria: c.categoria, monto: m, beneficiarios: c.beneficiarios, tipo: 'provision' });
  }
  // 3) aportes a la cuenta común
  for (const a of db.aportes.filter((x) => x.mes === mes)) {
    if (credito[a.miembro_id] === undefined) continue;
    credito[a.miembro_id] += Number(a.monto);
    credito[COMUN] -= Number(a.monto);
  }
  // 4) gastos que alguien hizo por otro
  for (const g of db.terceros.filter((x) => x.mes === mes)) {
    if (otros[g.pagador] === undefined || otros[g.deudor] === undefined) continue;
    otros[g.pagador] += Number(g.monto);
    otros[g.deudor] -= Number(g.monto);
    detalleOtros.push({ tipo: 'tercero', de: g.deudor, a: g.pagador, monto: Number(g.monto), txt: g.descripcion });
  }
  // 5) préstamos: desembolso y cuotas
  for (const p of db.prestamos.filter((x) => x.estado === 'aprobado' && x.mes_desembolso)) {
    if (otros[p.solicitante] === undefined) continue;
    const rep = p.reparto || {};
    if (p.via_liquidacion && p.mes_desembolso === mes) {
      otros[p.solicitante] += Number(p.monto);
      for (const [l, f] of Object.entries(rep)) if (otros[l] !== undefined) otros[l] -= Math.round(p.monto * f);
      detalleOtros.push({ tipo: 'desembolso', a: p.solicitante, monto: Number(p.monto), txt: p.motivo, prestamo: p.id });
    }
    const cuota = cuotasPrestamo(p).find((c) => c.mes === mes);
    if (cuota) {
      otros[p.solicitante] -= cuota.monto;
      for (const [l, f] of Object.entries(rep)) if (otros[l] !== undefined) otros[l] += Math.round(cuota.monto * f);
      detalleOtros.push({ tipo: 'cuota', de: p.solicitante, monto: cuota.monto, txt: `Cuota ${cuota.n}/${p.cuotas}: ${p.motivo}`, prestamo: p.id });
    }
  }
  // 6) saldo arrastrado del mes anterior
  const cierreAnt = db.cierres.find((c) => c.mes === addMes(mes, -1));
  if (cierreAnt && cierreAnt.modo === 'arrastrar') {
    for (const [p, v] of Object.entries(cierreAnt.snapshot?.nets || {})) {
      if (otros[p] !== undefined) otros[p] += Number(v);
    }
    detalleOtros.push({ tipo: 'arrastre', txt: 'Saldo arrastrado de ' + mesLabel(cierreAnt.mes) });
  }

  const regla = aj.regla || 'proporcional_piso';
  const rep = repartir({ miembros, ingresos, items, regla, compromisos });
  const totalCostos = items.reduce((s, i) => s + i.monto, 0);

  const nets = {};
  for (const p of participantes) {
    nets[p] = Math.round(credito[p] - (rep.final[p] || 0) + otros[p]);
  }
  // cuadre de redondeos (suma debe ser 0)
  const resto = Object.values(nets).reduce((s, v) => s + v, 0);
  if (resto) nets[COMUN] -= resto;

  // avisos
  const avisos = [];
  for (const c of db.costos) {
    if (!vencePagoEnMes(c, mes)) continue;
    const pagosC = pagosMes.filter((p) => p.costo_id === c.id).length;
    // semanal: debe haber un pago por cada semana ya iniciada del mes
    const necesarios = c.periodicidad === 'semanal' ? semanasDelMes(mes, true) : 1;
    if (pagosC < necesarios) avisos.push({ tipo: 'por_pagar', costo: c, pagados: pagosC, necesarios });
  }
  if (totalIngresos === 0) avisos.push({ tipo: 'sin_ingresos' });

  return {
    mes, miembros, ingresos, totalIngresos, compromisos, items, totalCostos, regla,
    cuota: rep.final, cuotaProp: rep.prop, libre: rep.libre, ajustePiso: rep.ajustado,
    credito, otros, detalleOtros, nets, transferencias: transferencias(nets), avisos,
    fuente: 'calculo',
  };
}

// Gasto por categoría del mes (para presupuestos)
export function gastoPorCategoria(balance) {
  const out = {};
  for (const it of balance.items) out[it.categoria] = (out[it.categoria] || 0) + it.monto;
  return out;
}

// Fondo acumulado de una provisión hasta el mes indicado
export function fondoProvision(c, pagos, mesHasta, rates) {
  if (!esProvision(c) || c.estado !== 'aprobado') return 0;
  const fin = c.mes_fin && c.mes_fin < mesHasta ? c.mes_fin : mesHasta;
  const meses = Math.max(0, difMeses(c.mes_inicio, fin) + 1);
  const acumulado = meses * provisionMensual(c, rates);
  const pagado = pagos.filter((p) => p.costo_id === c.id && p.mes <= mesHasta).reduce((s, p) => s + Number(p.monto_clp), 0);
  return acumulado - pagado;
}

// ---------- cartola (CSV) ----------
export function parseMontoCL(v) {
  if (v == null) return NaN;
  let s = String(v).trim().replace(/\$|\s|CLP/gi, '');
  if (!s) return NaN;
  const neg = /^\(.*\)$/.test(s) || s.startsWith('-');
  s = s.replace(/[()\-+]/g, '');
  if (/,\d{1,2}$/.test(s)) s = s.replace(/\./g, '').replace(',', '.');
  else if (/\.\d{1,2}$/.test(s) && (s.match(/\./g) || []).length === 1 && !/,/.test(s)) { /* decimal con punto */ }
  else s = s.replace(/[.,]/g, '');
  const n = Number(s);
  return neg ? -n : n;
}
export function parseFechaCL(v) {
  const s = String(v || '').trim();
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  m = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})/);
  if (m) {
    const y = m[3].length === 2 ? '20' + m[3] : m[3];
    return `${y}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  }
  return null;
}
export function parseCSV(texto) {
  const lineas = texto.replace(/^﻿/, '').split(/\r?\n/).filter((l) => l.trim());
  if (lineas.length < 2) return [];
  const sep = (lineas[0].match(/;/g) || []).length >= (lineas[0].match(/,/g) || []).length ? ';' : ',';
  const split = (l) => {
    const out = []; let cur = ''; let q = false;
    for (const ch of l) {
      if (ch === '"') q = !q;
      else if (ch === sep && !q) { out.push(cur); cur = ''; }
      else cur += ch;
    }
    out.push(cur);
    return out.map((x) => x.trim());
  };
  const head = split(lineas[0]).map((h) => h.toLowerCase());
  const idx = (re) => head.findIndex((h) => re.test(h));
  const iF = idx(/fecha|date/);
  const iD = idx(/descrip|detalle|concepto|glosa|transaction_type|tipo/);
  let iM = idx(/net_amount|monto|importe|amount|valor/);
  const iCargo = idx(/cargo|d[eé]bito|egreso/);
  const iAbono = idx(/abono|cr[eé]dito|ingreso/);
  const movs = [];
  for (const l of lineas.slice(1)) {
    const c = split(l);
    let monto = iM >= 0 ? parseMontoCL(c[iM]) : NaN;
    if (Number.isNaN(monto) && (iCargo >= 0 || iAbono >= 0)) {
      const cargo = parseMontoCL(c[iCargo]) || 0;
      const abono = parseMontoCL(c[iAbono]) || 0;
      monto = abono - Math.abs(cargo);
    }
    const fecha = parseFechaCL(c[iF]);
    if (!fecha || Number.isNaN(monto)) continue;
    movs.push({ fecha, descripcion: (c[iD] || '').slice(0, 120), monto: Math.round(monto) });
  }
  return movs;
}
export function conciliar(movs, pagos, aportes) {
  const usados = new Set();
  const dias = (a, b) => Math.abs((new Date(a) - new Date(b)) / 86400000);
  return movs.map((m) => {
    const lista = m.monto < 0
      ? pagos.map((p) => ({ id: 'p' + p.id, fecha: p.fecha, monto: -Number(p.monto_clp), ref: p }))
      : aportes.map((a) => ({ id: 'a' + a.id, fecha: a.fecha, monto: Number(a.monto), ref: a }));
    const hit = lista.find((x) => !usados.has(x.id)
      && Math.abs(x.monto - m.monto) <= Math.max(1, Math.abs(m.monto) * 0.005)
      && dias(x.fecha, m.fecha) <= 7);
    if (hit) usados.add(hit.id);
    return { ...m, match: hit ? hit.ref : null };
  });
}
