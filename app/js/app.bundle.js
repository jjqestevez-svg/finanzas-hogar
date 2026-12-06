(() => {
  var __defProp = Object.defineProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // app/js/core.js
  var core_exports = {};
  __export(core_exports, {
    CATEGORIAS_BASE: () => CATEGORIAS_BASE,
    COMUN: () => COMUN,
    MESES: () => MESES,
    PERIODOS: () => PERIODOS,
    PERIODO_TXT: () => PERIODO_TXT,
    TIPOS_INGRESO: () => TIPOS_INGRESO,
    aCLP: () => aCLP,
    addMes: () => addMes,
    autorCosto: () => autorCosto,
    calcularMes: () => calcularMes,
    clp: () => clp,
    conciliar: () => conciliar,
    costoActivoEnMes: () => costoActivoEnMes,
    cuotasPrestamo: () => cuotasPrestamo,
    difMeses: () => difMeses,
    esBolsa: () => esBolsa,
    esProvision: () => esProvision,
    esc: () => esc,
    estadoVotacion: () => estadoVotacion,
    fondoProvision: () => fondoProvision,
    gastadoBolsa: () => gastadoBolsa,
    gastoPorCategoria: () => gastoPorCategoria,
    hoyISO: () => hoyISO,
    mesActual: () => mesActual,
    mesDeFecha: () => mesDeFecha,
    mesLabel: () => mesLabel,
    montoTxt: () => montoTxt,
    num: () => num,
    parseCSV: () => parseCSV,
    parseFechaCL: () => parseFechaCL,
    parseMontoCL: () => parseMontoCL,
    pct: () => pct,
    promedioBolsa: () => promedioBolsa,
    provisionMensual: () => provisionMensual,
    repartir: () => repartir,
    repartoPorDefecto: () => repartoPorDefecto,
    saldoPrestamo: () => saldoPrestamo,
    semanasDelMes: () => semanasDelMes,
    tasa: () => tasa,
    transferencias: () => transferencias,
    uid: () => uid,
    ultimoDiaDelMes: () => ultimoDiaDelMes,
    vencePagoEnMes: () => vencePagoEnMes
  });
  var PERIODOS = { bolsa: 1, semanal: 1, mensual: 1, bimestral: 2, trimestral: 3, semestral: 6, anual: 12, unico: 0 };
  var PERIODO_TXT = { bolsa: "Bolsa (compras sueltas)", semanal: "Semanal", mensual: "Mensual", bimestral: "Bimestral", trimestral: "Trimestral", semestral: "Semestral", anual: "Anual", unico: "\xDAnico" };
  var TIPOS_INGRESO = {
    sueldo: "Sueldo l\xEDquido",
    honorarios: "Boleta de honorarios",
    retiro_empresa: "Retiro de empresa",
    dividendo: "Dividendos",
    arriendo: "Arriendo",
    bono: "Bono",
    variable: "Ingreso variable",
    otro: "Otro"
  };
  var CATEGORIAS_BASE = [
    "Vivienda",
    "Gastos comunes",
    "Servicios b\xE1sicos",
    "Internet y TV",
    "Supermercado",
    "Empleada dom\xE9stica",
    "Veh\xEDculos",
    "Seguros",
    "Suscripciones",
    "Gimnasio y deporte",
    "Mascotas",
    "Salud",
    "Otros"
  ];
  var MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  var COMUN = "comun";
  var nf = new Intl.NumberFormat("es-CL", { maximumFractionDigits: 0 });
  var nf2 = new Intl.NumberFormat("es-CL", { maximumFractionDigits: 2 });
  var clp = (n) => {
    const v = Math.round(Number(n) || 0);
    return (v < 0 ? "\u2212$" : "$") + nf.format(Math.abs(v));
  };
  var num = (n, d = 2) => (d ? nf2 : nf).format(Number(n) || 0);
  var pct = (x) => nf2.format(Math.round((x || 0) * 1e3) / 10) + "%";
  function montoTxt(monto, moneda) {
    if (moneda === "UF") return "UF " + num(monto, 2);
    if (moneda === "USD") return "US$" + num(monto, 2);
    return clp(monto);
  }
  function esc(s2) {
    return String(s2 ?? "").replace(/[&<>"'`=/]/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
      "`": "&#96;",
      "=": "&#61;",
      "/": "&#47;"
    })[c]);
  }
  function uid() {
    return crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
      const r = crypto.getRandomValues(new Uint8Array(1))[0] & 15;
      return (c === "x" ? r : r & 3 | 8).toString(16);
    });
  }
  var hoyISO = () => {
    const d = /* @__PURE__ */ new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  var mesActual = () => hoyISO().slice(0, 7);
  var mesDeFecha = (f) => String(f).slice(0, 7);
  function addMes(mes, n) {
    const [y, m] = mes.split("-").map(Number);
    const t = y * 12 + (m - 1) + n;
    return `${Math.floor(t / 12)}-${String(t % 12 + 1).padStart(2, "0")}`;
  }
  function difMeses(a, b) {
    const [ya, ma] = a.split("-").map(Number);
    const [yb, mb] = b.split("-").map(Number);
    return yb * 12 + mb - (ya * 12 + ma);
  }
  function mesLabel(mes) {
    const [y, m] = mes.split("-").map(Number);
    return `${MESES[m - 1][0].toUpperCase()}${MESES[m - 1].slice(1)} ${y}`;
  }
  function ultimoDiaDelMes(mes) {
    const [y, m] = mes.split("-").map(Number);
    return new Date(y, m, 0).getDate();
  }
  function tasa(moneda, rates) {
    if (moneda === "UF") return Number(rates?.uf) || 0;
    if (moneda === "USD") return Number(rates?.usd) || 0;
    return 1;
  }
  var aCLP = (monto, moneda, rates) => Math.round((Number(monto) || 0) * tasa(moneda, rates));
  function costoActivoEnMes(c, mes) {
    return c.estado === "aprobado" && mes >= c.mes_inicio && (!c.mes_fin || mes <= c.mes_fin);
  }
  var esProvision = (c) => PERIODOS[c.periodicidad] > 1 && c.provisionar !== false;
  function provisionMensual(c, rates) {
    return esProvision(c) ? Math.round(aCLP(c.monto, c.moneda, rates) / PERIODOS[c.periodicidad]) : 0;
  }
  function vencePagoEnMes(c, mes) {
    if (!costoActivoEnMes(c, mes)) return false;
    if (c.periodicidad === "bolsa") return false;
    if (c.periodicidad === "mensual" || c.periodicidad === "semanal") return true;
    if (c.periodicidad === "unico") return mes === c.mes_inicio;
    const m = Number(mes.slice(5));
    const base = c.mes_vencimiento || Number(c.mes_inicio.slice(5));
    const p = PERIODOS[c.periodicidad];
    return ((m - base) % p + p) % p === 0;
  }
  function semanasDelMes(mes, hastaHoy = false) {
    const [y, m] = mes.split("-").map(Number);
    const ult = ultimoDiaDelMes(mes);
    const hoy = hoyISO();
    const tope = hastaHoy && hoy.slice(0, 7) === mes ? Number(hoy.slice(8, 10)) : ult;
    let n = 0;
    for (let d = 1; d <= tope; d++) if (new Date(y, m - 1, d).getDay() === 1) n++;
    return n;
  }
  var esBolsa = (c) => c?.periodicidad === "bolsa";
  var gastadoBolsa = (c, pagos, mes) => pagos.filter((p) => p.costo_id === c.id && p.mes === mes).reduce((s2, p) => s2 + Number(p.monto_clp), 0);
  function promedioBolsa(c, pagos, mes) {
    const meses = [1, 2, 3].map((i) => addMes(mes, -i));
    const tot = meses.map((m) => gastadoBolsa(c, pagos, m)).filter((v) => v > 0);
    return tot.length ? Math.round(tot.reduce((s2, v) => s2 + v, 0) / tot.length) : 0;
  }
  var autorCosto = (c) => c.propuesto_por || c.creado_por;
  function estadoVotacion(objeto, tipo, votos, miembros) {
    const autor = tipo === "costo" ? autorCosto(objeto) : objeto.solicitante;
    const activos2 = miembros.filter((m) => m.activo !== false);
    const otros = activos2.filter((m) => m.id !== autor);
    const ronda = objeto.ronda || 1;
    const mis = votos.filter((v) => v.objeto_tipo === tipo && v.objeto_id === objeto.id && (v.ronda || 1) === ronda);
    const aprueban = new Set(mis.filter((v) => v.voto === "aprueba").map((v) => v.miembro_id));
    const rechazan = new Set(mis.filter((v) => v.voto === "rechaza").map((v) => v.miembro_id));
    const faltan = otros.filter((m) => !aprueban.has(m.id) && !rechazan.has(m.id));
    const vencido = objeto.vence_aprobacion && new Date(objeto.vence_aprobacion) < /* @__PURE__ */ new Date();
    const unanimidad = otros.every((m) => aprueban.has(m.id));
    return {
      autor,
      otros,
      aprueban,
      rechazan,
      faltan,
      vencido,
      aprobable: tipo === "costo" && objeto.emergencia || unanimidad || vencido && rechazan.size === 0,
      tacito: !unanimidad && vencido && rechazan.size === 0,
      comentarios: mis.filter((v) => v.comentario).sort((a, b) => String(a.creado).localeCompare(String(b.creado)))
    };
  }
  function repartir({ miembros, ingresos, items, regla, compromisos }) {
    const ids = miembros.map((m) => m.id);
    const prop = Object.fromEntries(ids.map((id) => [id, 0]));
    for (const it of items) {
      let bens = (it.beneficiarios && it.beneficiarios.length ? it.beneficiarios : ids).filter((id) => ids.includes(id));
      if (!bens.length) bens = ids;
      const totalIng = bens.reduce((s2, id) => s2 + (ingresos[id] || 0), 0);
      for (const id of bens) {
        const w = regla === "iguales" || totalIng <= 0 ? 1 / bens.length : (ingresos[id] || 0) / totalIng;
        prop[id] += it.monto * w;
      }
    }
    const final = { ...prop };
    const libre = {};
    let ajustado = false;
    if (regla === "proporcional_piso") {
      const disp = Object.fromEntries(ids.map((id) => [id, (ingresos[id] || 0) - (compromisos?.[id] || 0)]));
      const orden = [...ids].sort((a, b) => (ingresos[b] || 0) - (ingresos[a] || 0));
      const bloques = [];
      for (const id of orden) {
        bloques.push({ ids: [id], suma: disp[id] - prop[id], max: ingresos[id] || 0, min: ingresos[id] || 0 });
        while (bloques.length >= 2) {
          const b = bloques[bloques.length - 1];
          const a = bloques[bloques.length - 2];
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
    const total = Math.round(items.reduce((s2, it) => s2 + it.monto, 0));
    const dif = total - ids.reduce((s2, id) => s2 + final[id], 0);
    if (dif && ids.length) {
      const mayor = [...ids].sort((a, b) => (ingresos[b] || 0) - (ingresos[a] || 0))[0];
      final[mayor] += dif;
      libre[mayor] -= dif;
    }
    return { prop, final, libre, ajustado };
  }
  function transferencias(nets) {
    const deud = [], acre = [];
    for (const [id, v] of Object.entries(nets)) {
      const r = Math.round(v);
      if (r < -1) deud.push({ id, v: -r });
      else if (r > 1) acre.push({ id, v: r });
    }
    deud.sort((a, b) => b.v - a.v);
    acre.sort((a, b) => b.v - a.v);
    const out = [];
    let i = 0, j = 0;
    while (i < deud.length && j < acre.length) {
      const m = Math.min(deud[i].v, acre[j].v);
      if (m > 0) out.push({ de: deud[i].id, a: acre[j].id, monto: m });
      deud[i].v -= m;
      acre[j].v -= m;
      if (deud[i].v <= 1) i++;
      if (acre[j].v <= 1) j++;
    }
    return out;
  }
  function cuotasPrestamo(p) {
    const n = p.cuotas || 1;
    const base = Math.floor(p.monto / n);
    return Array.from({ length: n }, (_, k) => ({
      n: k + 1,
      mes: addMes(p.mes_desembolso, k + 1),
      monto: k === n - 1 ? p.monto - base * (n - 1) : base
    }));
  }
  function saldoPrestamo(p, mesRef) {
    if (p.estado !== "aprobado" || !p.mes_desembolso) return p.monto;
    const pagado = cuotasPrestamo(p).filter((c) => c.mes <= mesRef).reduce((s2, c) => s2 + c.monto, 0);
    return p.monto - pagado;
  }
  function repartoPorDefecto(solicitante, miembros, ingresos) {
    const otros = miembros.filter((m) => m.id !== solicitante && m.activo !== false);
    const tot = otros.reduce((s2, m) => s2 + (ingresos[m.id] || 0), 0);
    return Object.fromEntries(otros.map((m) => [m.id, tot > 0 ? (ingresos[m.id] || 0) / tot : 1 / otros.length]));
  }
  function calcularMes(db, mes, rates, ingresosTot) {
    const aj = db.ajustes || {};
    const miembros = db.miembros.filter((m) => m.activo !== false);
    const ids = miembros.map((m) => m.id);
    const ingresos = Object.fromEntries(ids.map((id) => [id, Number(ingresosTot?.[id]) || 0]));
    const totalIngresos = ids.reduce((s2, id) => s2 + ingresos[id], 0);
    const compromisos = aj.considerar_compromisos === false ? {} : Object.fromEntries(miembros.map((m) => [m.id, Number(m.compromisos_personales) || 0]));
    const participantes = [...ids, COMUN];
    const credito = Object.fromEntries(participantes.map((p) => [p, 0]));
    const otros = Object.fromEntries(participantes.map((p) => [p, 0]));
    const detalleOtros = [];
    const costosById = Object.fromEntries(db.costos.map((c) => [c.id, c]));
    const items = [];
    const pagosMes = db.pagos.filter((p) => p.mes === mes);
    for (const p of pagosMes) {
      const c = costosById[p.costo_id];
      if (!c) continue;
      const pagador = credito[p.pagado_por] !== void 0 ? p.pagado_por : COMUN;
      credito[pagador] += Number(p.monto_clp);
      if (esProvision(c)) {
        credito[COMUN] -= Number(p.monto_clp);
      } else {
        items.push({ id: p.id, costo_id: c.id, nombre: c.nombre, categoria: c.categoria, monto: Number(p.monto_clp), beneficiarios: c.beneficiarios, tipo: "pago" });
      }
    }
    for (const c of db.costos) {
      if (!costoActivoEnMes(c, mes) || !esProvision(c)) continue;
      const m = provisionMensual(c, rates);
      if (!m) continue;
      credito[COMUN] += m;
      items.push({ id: "prov-" + c.id, costo_id: c.id, nombre: c.nombre + " (provisi\xF3n)", categoria: c.categoria, monto: m, beneficiarios: c.beneficiarios, tipo: "provision" });
    }
    for (const a of db.aportes.filter((x) => x.mes === mes)) {
      if (credito[a.miembro_id] === void 0) continue;
      credito[a.miembro_id] += Number(a.monto);
      credito[COMUN] -= Number(a.monto);
    }
    for (const g of db.terceros.filter((x) => x.mes === mes)) {
      if (otros[g.pagador] === void 0 || otros[g.deudor] === void 0) continue;
      otros[g.pagador] += Number(g.monto);
      otros[g.deudor] -= Number(g.monto);
      detalleOtros.push({ tipo: "tercero", de: g.deudor, a: g.pagador, monto: Number(g.monto), txt: g.descripcion });
    }
    for (const p of db.prestamos.filter((x) => x.estado === "aprobado" && x.mes_desembolso)) {
      if (otros[p.solicitante] === void 0) continue;
      const rep2 = p.reparto || {};
      if (p.via_liquidacion && p.mes_desembolso === mes) {
        otros[p.solicitante] += Number(p.monto);
        for (const [l, f] of Object.entries(rep2)) if (otros[l] !== void 0) otros[l] -= Math.round(p.monto * f);
        detalleOtros.push({ tipo: "desembolso", a: p.solicitante, monto: Number(p.monto), txt: p.motivo, prestamo: p.id });
      }
      const cuota = cuotasPrestamo(p).find((c) => c.mes === mes);
      if (cuota) {
        otros[p.solicitante] -= cuota.monto;
        for (const [l, f] of Object.entries(rep2)) if (otros[l] !== void 0) otros[l] += Math.round(cuota.monto * f);
        detalleOtros.push({ tipo: "cuota", de: p.solicitante, monto: cuota.monto, txt: `Cuota ${cuota.n}/${p.cuotas}: ${p.motivo}`, prestamo: p.id });
      }
    }
    const cierreAnt = db.cierres.find((c) => c.mes === addMes(mes, -1));
    if (cierreAnt && cierreAnt.modo === "arrastrar") {
      for (const [p, v] of Object.entries(cierreAnt.snapshot?.nets || {})) {
        if (otros[p] !== void 0) otros[p] += Number(v);
      }
      detalleOtros.push({ tipo: "arrastre", txt: "Saldo arrastrado de " + mesLabel(cierreAnt.mes) });
    }
    const regla = aj.regla || "proporcional_piso";
    const rep = repartir({ miembros, ingresos, items, regla, compromisos });
    const totalCostos = items.reduce((s2, i) => s2 + i.monto, 0);
    const nets = {};
    for (const p of participantes) {
      nets[p] = Math.round(credito[p] - (rep.final[p] || 0) + otros[p]);
    }
    const resto = Object.values(nets).reduce((s2, v) => s2 + v, 0);
    if (resto) nets[COMUN] -= resto;
    const avisos = [];
    for (const c of db.costos) {
      if (!vencePagoEnMes(c, mes)) continue;
      const pagosC = pagosMes.filter((p) => p.costo_id === c.id).length;
      const necesarios = c.periodicidad === "semanal" ? semanasDelMes(mes, true) : 1;
      if (pagosC < necesarios) avisos.push({ tipo: "por_pagar", costo: c, pagados: pagosC, necesarios });
    }
    if (totalIngresos === 0) avisos.push({ tipo: "sin_ingresos" });
    return {
      mes,
      miembros,
      ingresos,
      totalIngresos,
      compromisos,
      items,
      totalCostos,
      regla,
      cuota: rep.final,
      cuotaProp: rep.prop,
      libre: rep.libre,
      ajustePiso: rep.ajustado,
      credito,
      otros,
      detalleOtros,
      nets,
      transferencias: transferencias(nets),
      avisos,
      fuente: "calculo"
    };
  }
  function gastoPorCategoria(balance2) {
    const out = {};
    for (const it of balance2.items) out[it.categoria] = (out[it.categoria] || 0) + it.monto;
    return out;
  }
  function fondoProvision(c, pagos, mesHasta, rates) {
    if (!esProvision(c) || c.estado !== "aprobado") return 0;
    const fin = c.mes_fin && c.mes_fin < mesHasta ? c.mes_fin : mesHasta;
    const meses = Math.max(0, difMeses(c.mes_inicio, fin) + 1);
    const acumulado = meses * provisionMensual(c, rates);
    const pagado = pagos.filter((p) => p.costo_id === c.id && p.mes <= mesHasta).reduce((s2, p) => s2 + Number(p.monto_clp), 0);
    return acumulado - pagado;
  }
  function parseMontoCL(v) {
    if (v == null) return NaN;
    let s2 = String(v).trim().replace(/\$|\s|CLP/gi, "");
    if (!s2) return NaN;
    const neg = /^\(.*\)$/.test(s2) || s2.startsWith("-");
    s2 = s2.replace(/[()\-+]/g, "");
    if (/,\d{1,2}$/.test(s2)) s2 = s2.replace(/\./g, "").replace(",", ".");
    else if (/\.\d{1,2}$/.test(s2) && (s2.match(/\./g) || []).length === 1 && !/,/.test(s2)) {
    } else s2 = s2.replace(/[.,]/g, "");
    const n = Number(s2);
    return neg ? -n : n;
  }
  function parseFechaCL(v) {
    const s2 = String(v || "").trim();
    let m = s2.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return `${m[1]}-${m[2]}-${m[3]}`;
    m = s2.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})/);
    if (m) {
      const y = m[3].length === 2 ? "20" + m[3] : m[3];
      return `${y}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
    }
    return null;
  }
  function parseCSV(texto) {
    const lineas = texto.replace(/^﻿/, "").split(/\r?\n/).filter((l) => l.trim());
    if (lineas.length < 2) return [];
    const sep = (lineas[0].match(/;/g) || []).length >= (lineas[0].match(/,/g) || []).length ? ";" : ",";
    const split = (l) => {
      const out = [];
      let cur = "";
      let q = false;
      for (const ch of l) {
        if (ch === '"') q = !q;
        else if (ch === sep && !q) {
          out.push(cur);
          cur = "";
        } else cur += ch;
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
      movs.push({ fecha, descripcion: (c[iD] || "").slice(0, 120), monto: Math.round(monto) });
    }
    return movs;
  }
  function conciliar(movs, pagos, aportes) {
    const usados = /* @__PURE__ */ new Set();
    const dias = (a, b) => Math.abs((new Date(a) - new Date(b)) / 864e5);
    return movs.map((m) => {
      const lista = m.monto < 0 ? pagos.map((p) => ({ id: "p" + p.id, fecha: p.fecha, monto: -Number(p.monto_clp), ref: p })) : aportes.map((a) => ({ id: "a" + a.id, fecha: a.fecha, monto: Number(a.monto), ref: a }));
      const hit = lista.find((x) => !usados.has(x.id) && Math.abs(x.monto - m.monto) <= Math.max(1, Math.abs(m.monto) * 5e-3) && dias(x.fecha, m.fecha) <= 7);
      if (hit) usados.add(hit.id);
      return { ...m, match: hit ? hit.ref : null };
    });
  }

  // app/js/data.js
  var TABLAS = [
    "miembros",
    "ajustes",
    "ingresos",
    "costos",
    "pagos",
    "votos",
    "prestamos",
    "terceros",
    "aportes",
    "presupuestos",
    "cartolas",
    "cierres",
    "liquidaciones",
    "solicitudes",
    "mensajes",
    "push_subs",
    "historial",
    "tickets",
    "ticket_comentarios",
    "ticket_apoyos",
    "indicadores"
  ];
  var NOMBRE_SQL = { terceros: "gastos_terceros", solicitudes: "solicitudes_acceso" };
  var sqlName = (t) => NOMBRE_SQL[t] || t;
  var SupabaseStore = class {
    constructor(url, anonKey) {
      this.modo = "supabase";
      this.sb = window.supabase.createClient(url, anonKey, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: "fh.auth" }
      });
    }
    async session() {
      const { data } = await this.sb.auth.getSession();
      const u = data.session?.user;
      return u ? { userId: u.id, email: u.email, nombre: u.user_metadata?.nombre || "", mensaje: u.user_metadata?.mensaje || "" } : null;
    }
    async token() {
      const { data } = await this.sb.auth.getSession();
      return data.session?.access_token || null;
    }
    async login(email, password) {
      const { data, error } = await this.sb.auth.signInWithPassword({ email, password });
      if (error) throw new Error(error.message === "Invalid login credentials" ? "Correo o contrase\xF1a incorrectos" : error.message);
      return { userId: data.user.id, email: data.user.email, nombre: data.user.user_metadata?.nombre || "", mensaje: data.user.user_metadata?.mensaje || "" };
    }
    // Crea la cuenta. Si Supabase exige confirmar el correo, devuelve null (sin sesión todavía).
    async signUp({ nombre: nombre2, email, password, mensaje }) {
      const { data, error } = await this.sb.auth.signUp({
        email,
        password,
        options: { data: { nombre: nombre2, mensaje }, emailRedirectTo: location.origin }
      });
      if (error) throw new Error(/registered/i.test(error.message) ? 'Ese correo ya tiene una cuenta: usa "Ingresar"' : error.message);
      const u = data.session?.user;
      return u ? { userId: u.id, email: u.email, nombre: nombre2, mensaje } : null;
    }
    async resetPassword(email) {
      const { error } = await this.sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin });
      if (error) throw new Error(error.message);
    }
    async updatePassword(password) {
      const { error } = await this.sb.auth.updateUser({ password });
      if (error) throw new Error(error.message);
    }
    async logout() {
      await this.sb.auth.signOut();
    }
    onAuth(cb) {
      this.sb.auth.onAuthStateChange((ev) => cb(ev));
    }
    async loadAll() {
      const db = {};
      await Promise.all(TABLAS.map(async (t) => {
        let q = this.sb.from(sqlName(t)).select("*");
        if (t === "historial") q = q.order("creado", { ascending: false }).limit(300);
        if (t === "mensajes") q = q.order("creado", { ascending: false }).limit(400);
        if (t === "tickets") q = q.order("creado", { ascending: false }).limit(300);
        if (t === "indicadores") q = q.order("fecha", { ascending: false }).limit(1);
        const { data, error } = await q;
        if (error) throw new Error(`${t}: ${error.message}`);
        db[t] = data || [];
      }));
      db.ajustes = db.ajustes[0]?.data || {};
      return db;
    }
    async insert(t, row) {
      const { data, error } = await this.sb.from(sqlName(t)).insert(row).select().single();
      if (error) throw new Error(error.message);
      return data;
    }
    async update(t, id, patch) {
      const { data, error } = await this.sb.from(sqlName(t)).update(patch).eq("id", id).select().single();
      if (error) throw new Error(error.message);
      return data;
    }
    async upsert(t, row, onConflict) {
      const { data, error } = await this.sb.from(sqlName(t)).upsert(row, { onConflict }).select().single();
      if (error) throw new Error(error.message);
      return data;
    }
    // Mensajes nuevos en tiempo real (la RLS decide qué ve cada uno)
    suscribirMensajes(cb) {
      if (this.canal) this.sb.removeChannel(this.canal);
      this.canal = this.sb.channel("chat-nugget").on("postgres_changes", { event: "INSERT", schema: "public", table: "mensajes" }, (p) => cb(p.new)).on("postgres_changes", { event: "DELETE", schema: "public", table: "mensajes" }, (p) => cb(null, p.old)).subscribe();
    }
    async remove(t, id) {
      const { error } = await this.sb.from(sqlName(t)).delete().eq("id", id);
      if (error) throw new Error(error.message);
    }
    // Borra por varias columnas (tablas sin id propio, como ticket_apoyos)
    async removeWhere(t, match) {
      const { error } = await this.sb.from(sqlName(t)).delete().match(match);
      if (error) throw new Error(error.message);
    }
    async saveAjustes(data) {
      const { error } = await this.sb.from("ajustes").update({ data, actualizado: (/* @__PURE__ */ new Date()).toISOString() }).eq("id", 1);
      if (error) throw new Error(error.message);
    }
    async totales(mes) {
      const { data, error } = await this.sb.rpc("ingresos_totales", { p_mes: mes });
      if (error) throw new Error(error.message);
      return Object.fromEntries((data || []).map((r) => [r.miembro_id, Number(r.total)]));
    }
    async upload(blob, ext, userId) {
      const path = `${userId}/${mesActual()}/${uid()}.${ext}`;
      const { error } = await this.sb.storage.from("comprobantes").upload(path, blob, { contentType: blob.type, upsert: false });
      if (error) throw new Error("No se pudo subir el archivo: " + error.message);
      return path;
    }
    async fileUrl(path) {
      const { data, error } = await this.sb.storage.from("comprobantes").createSignedUrl(path, 120);
      if (error) throw new Error(error.message);
      return data.signedUrl;
    }
    async fn(nombre2, { body, query } = {}) {
      const token = await this.token();
      const url = `/.netlify/functions/${nombre2}${query ? "?" + new URLSearchParams(query) : ""}`;
      const r = await fetch(url, {
        method: body ? "POST" : "GET",
        headers: { "content-type": "application/json", ...token ? { authorization: `Bearer ${token}` } : {} },
        body: body ? JSON.stringify(body) : void 0
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || `Error ${r.status}`);
      return j;
    }
  };
  var KEY = "fh.demo.db.v1";
  var DEMO_PASS = "demo1234";
  var DemoStore = class {
    constructor() {
      this.modo = "demo";
      try {
        this.db = JSON.parse(localStorage.getItem(KEY));
      } catch {
        this.db = null;
      }
      if (!this.db) {
        this.db = semilla();
        this.persist();
      }
      for (const t of TABLAS) if (t !== "ajustes" && !Array.isArray(this.db[t])) this.db[t] = [];
      if (!Array.isArray(this.db.cuentas)) this.db.cuentas = [];
      if (!this.db.miembros.some((m) => m.rol === "admin")) {
        const j = this.db.miembros.find((m) => m.email === "juan@demo.cl") || this.db.miembros[0];
        if (j) j.rol = "admin";
      }
      try {
        this.sess = JSON.parse(sessionStorage.getItem("fh.demo.sess")) || JSON.parse(localStorage.getItem("fh.demo.sess"));
      } catch {
        this.sess = null;
      }
    }
    persist() {
      try {
        localStorage.setItem(KEY, JSON.stringify(this.db));
      } catch {
        throw new Error("Almacenamiento del navegador lleno");
      }
    }
    async session() {
      return this.sess;
    }
    async token() {
      return null;
    }
    async login(email, password) {
      const e = email.toLowerCase().trim();
      const cta = this.db.cuentas.find((x) => x.email === e);
      const m = this.db.miembros.find((x) => x.email.toLowerCase() === e);
      let u = null;
      if (cta && cta.password === password) u = { userId: cta.id, email: cta.email, nombre: cta.nombre, mensaje: cta.mensaje };
      else if (!cta && m && password === DEMO_PASS) u = { userId: m.id, email: m.email };
      if (!u) throw new Error("Correo o contrase\xF1a incorrectos");
      this.sess = u;
      localStorage.setItem("fh.demo.sess", JSON.stringify(this.sess));
      return this.sess;
    }
    async signUp({ nombre: nombre2, email, password, mensaje }) {
      const e = email.toLowerCase().trim();
      if (this.db.cuentas.some((x) => x.email === e) || this.db.miembros.some((x) => x.email.toLowerCase() === e)) {
        throw new Error('Ese correo ya tiene una cuenta: usa "Ingresar"');
      }
      const cta = { id: uid(), email: e, password, nombre: nombre2, mensaje };
      this.db.cuentas.push(cta);
      this.persist();
      this.sess = { userId: cta.id, email: e, nombre: nombre2, mensaje };
      localStorage.setItem("fh.demo.sess", JSON.stringify(this.sess));
      return this.sess;
    }
    async resetPassword() {
      throw new Error("En modo demo la contrase\xF1a es " + DEMO_PASS);
    }
    async updatePassword() {
      throw new Error("No disponible en modo demo");
    }
    async logout() {
      this.sess = null;
      localStorage.removeItem("fh.demo.sess");
    }
    onAuth() {
    }
    async loadAll() {
      const c = structuredClone(this.db);
      delete c.cuentas;
      c.historial = [...c.historial].sort((a, b) => String(b.creado).localeCompare(String(a.creado))).slice(0, 300);
      return c;
    }
    async insert(t, row) {
      const r = { id: uid(), creado: (/* @__PURE__ */ new Date()).toISOString(), ...row };
      if (t === "tickets") {
        r.numero = this.db.tickets.reduce((m, x) => Math.max(m, x.numero || 0), 0) + 1;
        r.estado = "nuevo";
        r.actualizado = r.creado;
      }
      this.db[t].push(r);
      this.persist();
      return structuredClone(r);
    }
    async update(t, id, patch) {
      const r = this.db[t].find((x) => x.id === id);
      if (!r) throw new Error("Registro no encontrado");
      Object.assign(r, patch);
      this.persist();
      return structuredClone(r);
    }
    async remove(t, id) {
      this.db[t] = this.db[t].filter((x) => x.id !== id);
      this.persist();
    }
    async removeWhere(t, match) {
      this.db[t] = this.db[t].filter((x) => !Object.entries(match).every(([k, v]) => x[k] === v));
      this.persist();
    }
    async upsert(t, row, campo) {
      const ex = this.db[t].find((x) => x[campo] === row[campo]);
      return ex ? this.update(t, ex.id, row) : this.insert(t, row);
    }
    suscribirMensajes() {
    }
    async saveAjustes(data) {
      this.db.ajustes = data;
      this.persist();
    }
    async totales(mes) {
      const out = {};
      for (const i of this.db.ingresos.filter((x) => x.mes === mes)) out[i.miembro_id] = (out[i.miembro_id] || 0) + Number(i.monto_clp);
      return out;
    }
    async upload(blob) {
      if (blob.size > 7e5) return "demo:omitido";
      const data = await new Promise((res) => {
        const fr = new FileReader();
        fr.onload = () => res(fr.result);
        fr.readAsDataURL(blob);
      });
      const id = "demo:" + uid();
      try {
        localStorage.setItem("fh.file." + id, data);
      } catch {
        return "demo:omitido";
      }
      return id;
    }
    async fileUrl(path) {
      const d = localStorage.getItem("fh.file." + path);
      if (!d) throw new Error("En modo demo este archivo no se guard\xF3 (muy grande)");
      return d;
    }
    async fn(nombre2, { query } = {}) {
      if (nombre2 === "indicadores") {
        try {
          const r = await fetch(`/.netlify/functions/indicadores?${new URLSearchParams(query || {})}`);
          if (r.ok) return await r.json();
        } catch {
        }
        return { fecha: query?.fecha || hoyISO(), uf: 39650, usd: 940, fuente: "Valores de ejemplo (modo demo sin servidor)" };
      }
      if (nombre2 === "notificar" || nombre2 === "acceso") return { ok: false, omitido: "demo" };
      if (nombre2 === "push-config" || nombre2 === "recordatorios-ahora") throw new Error("Disponible solo en la app publicada en Netlify");
      throw new Error("La lectura con IA requiere la app desplegada en Netlify con Supabase");
    }
    reset() {
      localStorage.removeItem(KEY);
      Object.keys(localStorage).filter((k) => k.startsWith("fh.file.demo:")).forEach((k) => localStorage.removeItem(k));
    }
  };
  function semilla() {
    const B = uid(), P = uid(), J = uid();
    const mes = mesActual();
    const prev = addMes(mes, -1);
    const ahora = (/* @__PURE__ */ new Date()).toISOString();
    const costo = (nombre2, categoria, monto, extra = {}) => ({
      id: uid(),
      nombre: nombre2,
      categoria,
      periodicidad: "mensual",
      provisionar: true,
      mes_vencimiento: null,
      moneda: "CLP",
      monto,
      beneficiarios: [],
      pagador_habitual: "comun",
      mes_inicio: prev,
      mes_fin: null,
      variable: false,
      emergencia: false,
      estado: "aprobado",
      vence_aprobacion: null,
      nota: "",
      creado_por: J,
      creado: ahora,
      ...extra
    });
    const costos = [
      costo("Arriendo departamento", "Vivienda", 22, { moneda: "UF" }),
      costo("Gastos comunes", "Gastos comunes", 185e3),
      costo("Luz", "Servicios b\xE1sicos", 62e3, { variable: true }),
      costo("Agua", "Servicios b\xE1sicos", 28e3, { variable: true }),
      costo("Gas", "Servicios b\xE1sicos", 35e3, { variable: true }),
      costo("VTR internet y TV", "Internet y TV", 42990),
      costo("Alimentaci\xF3n", "Supermercado", 6e5, { periodicidad: "bolsa", variable: true, provisionar: false, nota: "Supermercado, feria, pan y compras chicas de comida" }),
      costo("Empleada dom\xE9stica (sueldo + cotizaciones)", "Empleada dom\xE9stica", 62e4),
      costo("Netflix", "Suscripciones", 10990),
      costo("Disney+", "Suscripciones", 9990),
      costo("HBO Max", "Suscripciones", 7990),
      costo("Paramount+", "Suscripciones", 4990),
      costo("Amazon Prime Video", "Suscripciones", 6.99, { moneda: "USD" }),
      costo("Apple TV+", "Suscripciones", 9.99, { moneda: "USD" }),
      costo("Gatos: alimento y arena", "Mascotas", 6e4),
      costo("Gimnasio Juan", "Gimnasio y deporte", 39990, { beneficiarios: [J], pagador_habitual: J }),
      costo("Seguro camioneta", "Veh\xEDculos", 1.6, { moneda: "UF" }),
      costo("Seguro auto", "Veh\xEDculos", 1.2, { moneda: "UF" }),
      costo("Seguro complementario de salud", "Seguros", 1.1, { moneda: "UF" }),
      costo("Patente camioneta", "Veh\xEDculos", 42e4, { periodicidad: "anual", mes_vencimiento: 3 }),
      costo("Patente auto", "Veh\xEDculos", 28e4, { periodicidad: "anual", mes_vencimiento: 3 }),
      costo("Vacunas y control veterinario", "Mascotas", 9e4, { periodicidad: "anual", mes_vencimiento: 6 }),
      costo("Arreglo calefont", "Vivienda", 145e3, {
        periodicidad: "unico",
        mes_inicio: mes,
        estado: "pendiente",
        vence_aprobacion: new Date(Date.now() + 2 * 864e5).toISOString(),
        creado_por: P,
        nota: "Se cort\xF3 el agua caliente, hay presupuesto del t\xE9cnico"
      })
    ];
    const id = (n) => costos.find((c) => c.nombre.startsWith(n)).id;
    const pago = (n, monto, por, dia = "05") => ({
      id: uid(),
      costo_id: id(n),
      mes,
      fecha: `${mes}-${dia}`,
      moneda: "CLP",
      monto_original: monto,
      tasa: 1,
      monto_clp: monto,
      pagado_por: por,
      comprobante: null,
      nota: "",
      creado_por: por === "comun" ? J : por,
      creado: ahora
    });
    const ing = (m, tipo, monto, desc, dia = "01") => ({
      id: uid(),
      miembro_id: m,
      mes,
      fecha: `${mes}-${dia}`,
      tipo,
      descripcion: desc,
      moneda: "CLP",
      monto_original: monto,
      tasa: 1,
      monto_clp: monto,
      comprobante: null,
      ia: null,
      creado: ahora
    });
    return {
      miembros: [
        { id: B, nombre: "Beatriz", email: "beatriz@demo.cl", color: 0, compartir_ingresos: true, compromisos_personales: 0, activo: true },
        { id: P, nombre: "Pablo", email: "pablo@demo.cl", color: 1, compartir_ingresos: true, compromisos_personales: 0, activo: true },
        { id: J, nombre: "Juan", email: "juan@demo.cl", color: 2, compartir_ingresos: false, compromisos_personales: 0, activo: true, rol: "admin" }
      ],
      ajustes: {
        regla: "proporcional_piso",
        considerar_compromisos: true,
        plazo_dias: 3,
        proveedor: "claude",
        modelo: "",
        notificar: true,
        nombre_cuenta: "Cuenta com\xFAn Mercado Pago",
        admin_cuenta: J,
        categorias: null
      },
      ingresos: [
        ing(B, "arriendo", 65e4, "Arriendo depto. La Serena"),
        ing(B, "otro", 48e4, "Pensi\xF3n"),
        ing(P, "sueldo", 185e4, "Liquidaci\xF3n de sueldo"),
        ing(J, "retiro_empresa", 22e5, "Retiro Ourland SpA"),
        ing(J, "honorarios", 6e5, "Boleta asesor\xEDa", "12")
      ],
      costos,
      pagos: [
        pago("Arriendo", Math.round(22 * 39650), "comun", "03"),
        pago("Gastos comunes", 185e3, "comun"),
        pago("Luz", 64300, P, "08"),
        pago("VTR", 42990, "comun", "10"),
        pago("Alimentaci\xF3n", 31e4, B, "02"),
        pago("Alimentaci\xF3n", 4500, P, "03"),
        pago("Alimentaci\xF3n", 41200, J, "05"),
        pago("Netflix", 10990, J, "15"),
        pago("Gimnasio", 39990, J, "02")
      ],
      votos: [],
      prestamos: [],
      terceros: [
        { id: uid(), mes, fecha: `${mes}-09`, pagador: B, deudor: J, monto: 35e3, descripcion: "Le compr\xE9 remedios a Juan en la farmacia", comprobante: null, creado_por: B, creado: ahora }
      ],
      aportes: [
        { id: uid(), mes, fecha: `${mes}-01`, miembro_id: J, monto: 9e5, comprobante: null, creado_por: J, creado: ahora },
        { id: uid(), mes, fecha: `${mes}-01`, miembro_id: P, monto: 5e5, comprobante: null, creado_por: P, creado: ahora }
      ],
      presupuestos: [
        { id: uid(), categoria: "Supermercado", monto_mensual: 55e4, creado: ahora },
        { id: uid(), categoria: "Suscripciones", monto_mensual: 5e4, creado: ahora }
      ],
      cartolas: [],
      cierres: [],
      liquidaciones: [],
      solicitudes: [],
      cuentas: [],
      mensajes: [
        { id: uid(), de: B, para: null, texto: "\xBFAlguien compr\xF3 arena para los gatos? \u{1F431}", bot: false, ref_tab: null, creado: new Date(Date.now() - 3 * 36e5).toISOString() },
        { id: uid(), de: J, para: null, texto: "Yo la compro ma\xF1ana \u{1F44D}", bot: false, ref_tab: null, creado: new Date(Date.now() - 2.5 * 36e5).toISOString() },
        { id: uid(), de: P, para: null, texto: 'Pablo propuso el costo "Arreglo calefont" por $145.000. \xA1Falta tu voto!', bot: true, ref_tab: "aprobar", creado: new Date(Date.now() - 2 * 36e5).toISOString() }
      ],
      push_subs: [],
      tickets: [
        { id: "t-1", numero: 1, creado_por: B, tipo: "mejora", titulo: "Poder adjuntar varias boletas a un pago", descripcion: "A veces el supermercado viene en dos boletas y solo puedo subir una foto.", captura: null, estado: "planificado", respuesta: "\xA1Buena idea! Lo vemos en la pr\xF3xima versi\xF3n.", resuelto_por: null, creado: new Date(Date.now() - 5 * 864e5).toISOString(), actualizado: new Date(Date.now() - 4 * 864e5).toISOString() },
        { id: "t-2", numero: 2, creado_por: P, tipo: "error", titulo: "El total de la feria no cuadra", descripcion: "En la pesta\xF1a Costos el estimado de la feria sale distinto a lo que pagamos.", captura: null, estado: "nuevo", respuesta: null, resuelto_por: null, creado: new Date(Date.now() - 8 * 36e5).toISOString(), actualizado: new Date(Date.now() - 8 * 36e5).toISOString() }
      ],
      ticket_comentarios: [
        { id: uid(), ticket_id: "t-1", miembro_id: P, texto: "Me sumo, me pasa lo mismo con la bencina.", creado: new Date(Date.now() - 4.5 * 864e5).toISOString() }
      ],
      ticket_apoyos: [{ ticket_id: "t-1", miembro_id: P }],
      indicadores: [],
      historial: [{ id: uid(), objeto_tipo: "sistema", objeto_id: null, accion: "Datos de ejemplo creados", detalle: null, miembro_id: J, creado: ahora }]
    };
  }

  // app/js/icons.js
  var s = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  var I = {
    home: s('<path d="M3 11 12 3l9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>'),
    wallet: s('<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10h18"/><circle cx="16.5" cy="15" r="1.3"/><path d="M6 6V5a2 2 0 0 1 2-2h9"/>'),
    receipt: s('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>'),
    check: s('<path d="M20 6 9 17l-5-5"/>'),
    scale: s('<path d="M12 3v18M7 21h10"/><path d="M5 7h14"/><path d="m5 7-3 7a3.5 3.5 0 0 0 6 0zM19 7l-3 7a3.5 3.5 0 0 0 6 0z"/>'),
    menu: s('<path d="M4 6h16M4 12h16M4 18h16"/>'),
    left: s('<path d="m15 18-6-6 6-6"/>'),
    right: s('<path d="m9 18 6-6-6-6"/>'),
    back: s('<path d="M19 12H5M12 19l-7-7 7-7"/>'),
    x: s('<path d="M18 6 6 18M6 6l12 12"/>'),
    plus: s('<path d="M12 5v14M5 12h14"/>'),
    users: s('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.2A5 5 0 0 1 21.5 19"/>'),
    camera: s('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),
    sparkle: s('<path d="M12 3 13.8 9 20 11l-6.2 2L12 19l-1.8-6L4 11l6.2-2z"/><path d="M19 3v4M17 5h4"/>'),
    file: s('<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 13h6M9 17h6"/>'),
    alert: s('<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>'),
    info: s('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'),
    lock: s('<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'),
    shield: s('<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>'),
    calendar: s('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
    bank: s('<path d="M3 10 12 4l9 6"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>'),
    hand: s('<path d="M7 11V6.5a1.5 1.5 0 0 1 3 0V11M10 10V5a1.5 1.5 0 0 1 3 0v5M13 10V6a1.5 1.5 0 0 1 3 0v6"/><path d="M16 9.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7h-1a6 6 0 0 1-5-2.7L3.6 15a1.5 1.5 0 0 1 2.4-1.8L7 14.5"/>'),
    target: s('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'),
    clock: s('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    gear: s('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
    chat: s('<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>'),
    bell: s('<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>'),
    send: s('<path d="M4 12 20 4l-6 16-3-7z"/><path d="m11 13 9-9"/>'),
    cart: s('<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.1a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.5L21 8H6"/>'),
    ticket: s('<path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z"/><path d="M14 6v12" stroke-dasharray="2 2"/>'),
    chart: s('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
    edit: s('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m14 6 4 4"/>')
  };

  // app/js/security.js
  var LS = {
    get(k, d = null) {
      try {
        const v = localStorage.getItem(k);
        return v == null ? d : JSON.parse(v);
      } catch {
        return d;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem(k, JSON.stringify(v));
      } catch {
      }
    },
    del(k) {
      localStorage.removeItem(k);
    }
  };
  var perfiles = () => LS.get("fh.perfiles", []).slice(0, 6);
  function recordarPerfil(p) {
    const l = perfiles().filter((x) => x.email !== p.email);
    LS.set("fh.perfiles", [p, ...l].slice(0, 6));
  }
  function marcarRecordar(userId, recordar) {
    if (recordar) LS.del("fh.norecordar." + userId);
    else {
      LS.set("fh.norecordar." + userId, true);
      sessionStorage.setItem("fh.viva", userId);
    }
  }
  function sesionNoRecordadaExpirada(userId) {
    return LS.get("fh.norecordar." + userId, false) && sessionStorage.getItem("fh.viva") !== userId;
  }
  var ITER = 21e4;
  var b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
  var unb64 = (s2) => Uint8Array.from(atob(s2), (c) => c.charCodeAt(0));
  async function derivar(pin, salt, iter = ITER) {
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(pin), "PBKDF2", false, ["deriveBits"]);
    return b64(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: iter }, key, 256));
  }
  var tienePin = (uid2) => !!LS.get("fh.pin." + uid2);
  var pinOfrecido = (uid2) => !!LS.get("fh.pinof." + uid2);
  var marcarPinOfrecido = (uid2) => LS.set("fh.pinof." + uid2, true);
  async function crearPin(uid2, pin) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    LS.set("fh.pin." + uid2, { s: b64(salt), h: await derivar(pin, salt), i: ITER, f: 0 });
  }
  function quitarPin(uid2) {
    LS.del("fh.pin." + uid2);
  }
  async function verificarPin(uid2, pin) {
    const r = LS.get("fh.pin." + uid2);
    if (!r) return false;
    const h = await derivar(pin, unb64(r.s), r.i);
    let dif = h.length ^ r.h.length;
    for (let i = 0; i < Math.min(h.length, r.h.length); i++) dif |= h.charCodeAt(i) ^ r.h.charCodeAt(i);
    if (dif === 0) {
      r.f = 0;
      LS.set("fh.pin." + uid2, r);
      return true;
    }
    r.f = (r.f || 0) + 1;
    if (r.f >= 5) {
      quitarPin(uid2);
      return "bloqueado";
    }
    LS.set("fh.pin." + uid2, r);
    return 5 - r.f;
  }
  var timer = null;
  var ultimo = Date.now();
  var ocultoDesde = null;
  var onLock = null;
  var uidActual = null;
  var minutosBloqueo = () => Number(LS.get("fh.autolock", 5)) || 5;
  var setMinutosBloqueo = (m) => LS.set("fh.autolock", m);
  var actividad = () => {
    ultimo = Date.now();
  };
  function vis() {
    if (document.hidden) ocultoDesde = Date.now();
    else if (ocultoDesde && Date.now() - ocultoDesde > minutosBloqueo() * 6e4) disparar();
  }
  function disparar() {
    if (uidActual && tienePin(uidActual) && onLock) {
      detenerAutobloqueo();
      onLock();
    }
  }
  function iniciarAutobloqueo(uid2, cb) {
    detenerAutobloqueo();
    uidActual = uid2;
    onLock = cb;
    ultimo = Date.now();
    ["pointerdown", "keydown", "scroll", "touchstart"].forEach((ev) => addEventListener(ev, actividad, { passive: true }));
    document.addEventListener("visibilitychange", vis);
    timer = setInterval(() => {
      if (Date.now() - ultimo > minutosBloqueo() * 6e4) disparar();
    }, 15e3);
  }
  function detenerAutobloqueo() {
    clearInterval(timer);
    timer = null;
    ["pointerdown", "keydown", "scroll", "touchstart"].forEach((ev) => removeEventListener(ev, actividad));
    document.removeEventListener("visibilitychange", vis);
  }
  var intentos = [];
  function permitirIntento() {
    const ahora = Date.now();
    while (intentos.length && ahora - intentos[0] > 6e4) intentos.shift();
    if (intentos.length >= 5) return false;
    intentos.push(ahora);
    return true;
  }
  var MAX_IMG = 20 * 1024 * 1024;
  var MAX_DOC = 8 * 1024 * 1024;
  async function firma(file) {
    const b = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    const hex = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
    if (hex.startsWith("25504446")) return "pdf";
    if (hex.startsWith("ffd8ff")) return "jpg";
    if (hex.startsWith("89504e47")) return "png";
    if (hex.startsWith("52494646") && hex.slice(16, 24) === "57454250") return "webp";
    if (hex.slice(8, 16) === "66747970") return "heic";
    if (hex.startsWith("47494638")) return "gif";
    return "otro";
  }
  async function recodificar(file) {
    let bmp;
    try {
      bmp = await createImageBitmap(file);
    } catch {
      throw new Error("No se pudo leer la imagen. Prueba con JPG o PNG.");
    }
    const max = 1800;
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const cv = document.createElement("canvas");
    cv.width = Math.round(bmp.width * k);
    cv.height = Math.round(bmp.height * k);
    cv.getContext("2d").drawImage(bmp, 0, 0, cv.width, cv.height);
    bmp.close?.();
    return await new Promise((res, rej) => cv.toBlob((b) => b ? res(b) : rej(new Error("No se pudo procesar la imagen")), "image/jpeg", 0.84));
  }
  async function prepararArchivo(file) {
    const nombre2 = (file.name || "").toLowerCase();
    if (nombre2.endsWith(".csv") || file.type === "text/csv") {
      if (file.size > 2 * 1024 * 1024) throw new Error("El CSV es muy grande (m\xE1x. 2 MB)");
      const texto = await file.text();
      if (/<script|<\?php|<html/i.test(texto)) throw new Error("El archivo CSV contiene contenido no permitido");
      return { blob: new Blob([texto], { type: "text/csv" }), ext: "csv" };
    }
    const f = await firma(file);
    if (f === "pdf") {
      if (file.size > MAX_DOC) throw new Error("El PDF supera 8 MB");
      return { blob: new Blob([await file.arrayBuffer()], { type: "application/pdf" }), ext: "pdf" };
    }
    if (["jpg", "png", "webp", "heic", "gif"].includes(f)) {
      if (file.size > MAX_IMG) throw new Error("La imagen supera 20 MB");
      return { blob: await recodificar(file), ext: "jpg" };
    }
    throw new Error("Formato no permitido. Usa una foto (JPG/PNG), PDF o CSV.");
  }
  function blobABase64(blob) {
    return new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onload = () => res(String(fr.result).split(",")[1]);
      fr.onerror = () => rej(new Error("No se pudo leer el archivo"));
      fr.readAsDataURL(blob);
    });
  }

  // app/js/nugget.js
  var F = (n) => `img/nugget-${n}.webp`;
  var FOTOS = {
    hola: F("hola"),
    sol: F("sol"),
    alfombra: F("alfombra"),
    curioso: F("curioso"),
    siesta: F("siesta"),
    sofa: F("sofa"),
    panza: F("panza"),
    mira: F("mira"),
    pensando: F("pensando")
  };
  var azar = (arr) => arr[Math.floor(Math.random() * arr.length)];
  var FRASES = {
    cargando: [
      "Nugget est\xE1 contando las monedas\u2026",
      "Nugget revisa las boletas con sus patitas\u2026",
      "Nugget est\xE1 despertando de la siesta\u2026",
      "Ordenando los n\xFAmeros (y los pelos naranjos)\u2026"
    ],
    toque: [
      "\xA1Miau! \u{1F43E}",
      "Prrrr\u2026 prrrr\u2026",
      "\xBFMe das un snack?",
      "Yo apruebo este presupuesto \u{1F63C}",
      "Recuerda subir tus boletas \u{1F4F8}",
      "Soy esponjoso y lo s\xE9 \u2728",
      "Cuidado con el supermercado\u2026 \u{1F41F}",
      "\xA1M\xE1s at\xFAn en el presupuesto!",
      "Nugget ve todo \u{1F440}"
    ],
    debes: ["Te falta aportar este mes. \xA1Nugget conf\xEDa en ti! \u{1F4AA}", "Uy, quedan pagos pendientes\u2026 Nugget te espera \u{1F43E}"],
    teDeben: ["\xA1Te deben plata! Nugget ya lo anot\xF3 \u{1F4DD}", "Vas adelantado este mes. \xA1Bien ah\xED! \u{1F63A}"],
    alDia: ["Todo en orden. Nugget ronronea tranquilo \u{1F638}", "Cuentas claras, gato feliz \u{1F43E}"]
  };
  function nugget(foto, { tam = "md", anim = "flotar", globo = "", alt = "Nugget, el gato de la familia", clase = "" } = {}) {
    return `<figure class="nugget n-${tam} ${clase}">
    <button type="button" class="nugget-btn a-${anim}" data-a="tocarNugget" aria-label="Acariciar a Nugget">
      <img src="${FOTOS[foto] || FOTOS.mira}" alt="${alt}" loading="lazy" decoding="async" width="480" height="480">
    </button>
    ${globo ? `<figcaption class="globo">${globo}</figcaption>` : ""}
  </figure>`;
  }
  function gatitoAnimado(texto = azar(FRASES.cargando)) {
    return `<div class="gatito-wrap" role="status">
  <svg class="gatito" viewBox="0 0 200 180" aria-hidden="true">
    <ellipse cx="100" cy="168" rx="58" ry="8" class="g-sombra"/>
    <path class="g-cola" d="M140 150 C 185 150, 190 105, 165 92" />
    <ellipse cx="100" cy="128" rx="48" ry="40" class="g-naranjo"/>
    <ellipse cx="100" cy="140" rx="28" ry="26" class="g-blanco"/>
    <ellipse cx="78" cy="162" rx="13" ry="8" class="g-blanco"/>
    <ellipse cx="122" cy="162" rx="13" ry="8" class="g-blanco"/>
    <g class="g-cabeza">
      <path class="g-oreja-i" d="M62 62 L58 22 L90 46 Z"/>
      <path class="g-oreja-d" d="M138 62 L142 22 L110 46 Z"/>
      <path d="M65 54 L63 32 L82 46 Z" class="g-rosado"/>
      <path d="M135 54 L137 32 L118 46 Z" class="g-rosado"/>
      <ellipse cx="100" cy="72" rx="46" ry="38" class="g-naranjo"/>
      <path d="M100 38 C 92 52, 90 70, 100 84 C 110 70, 108 52, 100 38 Z" class="g-blanco"/>
      <ellipse cx="100" cy="92" rx="22" ry="14" class="g-blanco"/>
      <path d="M72 50 l8 6 M128 50 l-8 6 M70 60 l9 3 M130 60 l-9 3" class="g-raya"/>
      <g class="g-ojos">
        <ellipse cx="82" cy="72" rx="8" ry="9" class="g-ojo"/>
        <ellipse cx="118" cy="72" rx="8" ry="9" class="g-ojo"/>
        <ellipse cx="84" cy="69" rx="2.6" ry="3" class="g-brillo"/>
        <ellipse cx="120" cy="69" rx="2.6" ry="3" class="g-brillo"/>
      </g>
      <path d="M95 85 h10 l-5 6 z" class="g-nariz"/>
      <path d="M100 91 q-5 6 -10 2 M100 91 q5 6 10 2" class="g-boca"/>
      <path d="M68 88 h-24 M68 93 l-22 6 M132 88 h24 M132 93 l22 6" class="g-bigote"/>
    </g>
  </svg>
  <p>${texto}</p>
</div>`;
  }
  function huellitas(n = 18) {
    const cont = document.createElement("div");
    cont.className = "huellitas";
    cont.setAttribute("aria-hidden", "true");
    for (let i = 0; i < n; i++) {
      const s2 = document.createElement("span");
      s2.textContent = Math.random() < 0.8 ? "\u{1F43E}" : "\u{1F9E1}";
      s2.style.left = Math.random() * 100 + "vw";
      s2.style.animationDelay = Math.random() * 0.9 + "s";
      s2.style.fontSize = 18 + Math.random() * 22 + "px";
      cont.appendChild(s2);
    }
    document.body.appendChild(cont);
    setTimeout(() => cont.remove(), 3600);
  }
  function tocar(btn) {
    const fig = btn.closest(".nugget");
    btn.classList.remove("a-saltito");
    void btn.offsetWidth;
    btn.classList.add("a-saltito");
    let g = fig.querySelector(".globo");
    if (!g) {
      g = document.createElement("figcaption");
      g.className = "globo";
      fig.appendChild(g);
    }
    g.textContent = azar(FRASES.toque);
    g.classList.remove("pop");
    void g.offsetWidth;
    g.classList.add("pop");
  }
  var frase = (tipo) => azar(FRASES[tipo] || FRASES.toque);

  // app/js/app.js
  var { esc: esc2, clp: clp2, pct: pct2, mesLabel: mesLabel2, COMUN: COMUN2 } = core_exports;
  var CFG = window.FH_CONFIG || {};
  var $ = (s2, r = document) => r.querySelector(s2);
  var S = {
    store: null,
    db: null,
    yo: null,
    mes: mesActual(),
    tab: "inicio",
    sub: null,
    rates: null,
    ratesCache: {},
    totales: {},
    filtroCostos: "activos",
    busy: false
  };
  function toast(msg, bad = false) {
    const t = $("#toast");
    t.textContent = (bad ? "" : "\u{1F43E} ") + msg;
    t.className = "toast" + (bad ? " bad" : "");
    t.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => {
      t.hidden = true;
    }, bad ? 5e3 : 2800);
  }
  function aplicarAnchos(root = document) {
    root.querySelectorAll("[data-w]").forEach((el) => {
      el.style.width = Math.max(0, Math.min(100, Number(el.dataset.w))) + "%";
    });
  }
  function abrirSheet(html) {
    const w = $("#sheet-wrap");
    const s2 = $("#sheet");
    s2.innerHTML = `<div class="grab"></div>${html}`;
    w.hidden = false;
    aplicarAnchos(s2);
    document.body.style.overflow = "hidden";
    const f = s2.querySelector("input:not([type=hidden]):not([type=file]):not([type=checkbox]), select, textarea");
    if (f && window.innerWidth > 700) f.focus();
  }
  function cerrarSheet() {
    $("#sheet-wrap").hidden = true;
    $("#sheet").innerHTML = "";
    document.body.style.overflow = "";
  }
  var sheetHead = (t, sub = "") => `<div class="sheet-h"><div><h2>${esc2(t)}</h2>${sub ? `<small>${esc2(sub)}</small>` : ""}</div><button class="icon-btn flat" data-a="cerrarSheet" aria-label="Cerrar">${I.x}</button></div>`;
  var miembro = (id) => S.db.miembros.find((m) => m.id === id);
  var nombre = (id) => id === COMUN2 ? S.db.ajustes.nombre_cuenta || "Cuenta com\xFAn" : miembro(id)?.nombre || "\xBF?";
  function av(id, cls = "") {
    if (id === COMUN2) return `<span class="av ccomun ${cls}" title="Cuenta com\xFAn">${I.bank}</span>`;
    const m = miembro(id);
    return `<span class="av c${m?.color ?? 7} ${cls}" title="${esc2(m?.nombre)}">${esc2((m?.nombre || "?")[0])}</span>`;
  }
  var activos = () => S.db.miembros.filter((m) => m.activo !== false);
  var categorias = () => S.db.ajustes.categorias?.length ? S.db.ajustes.categorias : CATEGORIAS_BASE;
  var mesCerrado = (mes) => S.db.cierres.some((c) => c.mes === mes);
  var esAdmin = () => S.yo?.rol === "admin";
  var solicitudesPendientes = () => esAdmin() ? S.db.solicitudes.filter((x) => x.estado === "pendiente") : [];
  var representa = (id) => id === S.yo.id || id === COMUN2 && (!S.db.ajustes.admin_cuenta || S.db.ajustes.admin_cuenta === S.yo.id);
  var misLiquidaciones = () => ({
    pagar: S.db.liquidaciones.filter((l) => l.estado === "pendiente" && representa(l.de)),
    confirmar: S.db.liquidaciones.filter((l) => l.estado === "informada" && representa(l.a))
  });
  var puedeVerIngresos = (id) => id === S.yo.id || miembro(id)?.compartir_ingresos !== false;
  var fechaTxt = (f) => f ? new Date(String(f).length === 10 ? f + "T12:00:00" : f).toLocaleDateString("es-CL", { day: "numeric", month: "short" }) : "";
  var fechaHora = (f) => new Date(f).toLocaleString("es-CL", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  function tiempoRestante(iso) {
    if (!iso) return "";
    const ms = new Date(iso) - /* @__PURE__ */ new Date();
    if (ms <= 0) return "plazo vencido";
    const h = Math.round(ms / 36e5);
    return h >= 48 ? `quedan ${Math.round(h / 24)} d\xEDas` : `quedan ${h} h`;
  }
  function defaultFecha(mes) {
    return mes === mesActual() ? hoyISO() : `${mes}-${String(Math.min(ultimoDiaDelMes(mes), 28)).padStart(2, "0")}`;
  }
  function ratesGuardados() {
    try {
      return JSON.parse(localStorage.getItem("fh.rates")) || null;
    } catch {
      return null;
    }
  }
  function fijarRates(r) {
    if (!r || !(Number(r.uf) > 0) || !(Number(r.usd) > 0)) return false;
    S.rates = { ...r, uf: Number(r.uf), usd: Number(r.usd) };
    if (r.fecha) S.ratesCache[r.fecha] = S.rates;
    try {
      localStorage.setItem("fh.rates", JSON.stringify(S.rates));
    } catch {
    }
    return true;
  }
  function actualizarRates() {
    const ind = S.db?.indicadores?.[0];
    if (ind) fijarRates(ind);
    if (S.rates?.fecha === hoyISO()) return;
    S.store.fn("indicadores", { query: { fecha: hoyISO() } }).then((r) => {
      if (fijarRates(r) && S.db) render();
    }).catch(() => {
    });
  }
  async function ratesDe(fecha) {
    if (S.ratesCache[fecha]) return S.ratesCache[fecha];
    try {
      const r = await S.store.fn("indicadores", { query: { fecha } });
      S.ratesCache[fecha] = r;
      return r;
    } catch {
      return S.rates;
    }
  }
  async function log(objeto_tipo, objeto_id, accion, detalle = null) {
    try {
      await S.store.insert("historial", { objeto_tipo, objeto_id: objeto_id ? String(objeto_id) : null, accion, detalle, miembro_id: S.yo.id });
    } catch (e) {
      console.warn("historial", e.message);
    }
  }
  var BOT_EVENTOS = {
    costo_nuevo: ["\u{1F9FE} Nuevo costo para aprobar: ", "aprobar"],
    emergencia: ["\u{1F6A8} Gasto de emergencia registrado: ", "costos"],
    prestamo: ["\u{1F91D} Nueva solicitud de pr\xE9stamo: ", "prestamos"],
    rechazo: ["\u{1F640} Se rechaz\xF3 una propuesta: ", "aprobar"],
    cierre: ["\u2705 Mes cerrado: ", "balance"],
    recordatorio: ["\u23F0 ", "inicio"],
    tope_bolsa: ["\u{1F6D2} ", "costos"]
  };
  function notificar(evento, detalle) {
    const b = BOT_EVENTOS[evento];
    if (b) nuggetDice(b[0] + String(detalle || "").slice(0, 300), b[1]);
    if (S.db.ajustes.notificar === false) return;
    S.store.fn("notificar", { body: { evento, detalle } }).catch(() => {
    });
  }
  async function recargar() {
    const [db] = await Promise.all([S.store.loadAll(), cargarTotales(S.mes).catch(() => null)]);
    S.db = db;
    S.yo = S.db.miembros.find((m) => m.id === S.session.userId && m.activo !== false);
    if (!S.yo) {
      const e = new Error("Acceso pendiente");
      e.pendiente = true;
      throw e;
    }
  }
  async function cargarTotales(mes) {
    const [a, b] = await Promise.all([S.store.totales(mes), S.store.totales(addMes(mes, -1))]);
    S.totales[mes] = a;
    S.totales[addMes(mes, -1)] = b;
  }
  async function guardar(fn, okMsg) {
    if (S.busy) return;
    S.busy = true;
    const btn = $("#sheet button[type=submit]");
    const txt = btn?.innerHTML;
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<span class="spinner"></span>';
    }
    try {
      await fn();
      await recargar();
      cerrarSheet();
      if (okMsg) toast(okMsg);
      render();
      return true;
    } catch (e) {
      toast(e.message || "Ocurri\xF3 un error", true);
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = txt;
      }
      return false;
    } finally {
      S.busy = false;
    }
  }
  function balance(mes = S.mes) {
    const cierre = S.db.cierres.find((c) => c.mes === mes);
    if (cierre) return { ...cierre.snapshot, fuente: "cierre", cierre };
    return calcularMes(S.db, mes, S.rates, S.totales[mes] || {});
  }
  async function boot() {
    const prod = CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY;
    try {
      S.store = prod ? new SupabaseStore(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY) : new DemoStore();
    } catch (e) {
      $("#app").innerHTML = `<div class="auth"><div class="alert bad">${I.alert}<span>No se pudo iniciar: ${esc2(e.message)}</span></div></div>`;
      return;
    }
    S.store.onAuth((ev) => {
      if (ev === "PASSWORD_RECOVERY") setTimeout(() => sheetNuevaClave(true), 300);
      if (ev === "SIGNED_OUT") {
        S.session = null;
        vistaLogin();
      }
    });
    registrarSW();
    leerHash();
    S.rates = ratesGuardados();
    S.session = await S.store.session();
    if (S.session && sesionNoRecordadaExpirada(S.session.userId)) {
      await S.store.logout();
      S.session = null;
    }
    if (!S.session) return vistaLogin();
    if (tienePin(S.session.userId)) return vistaBloqueo();
    await entrar();
  }
  async function entrar() {
    $("#app").innerHTML = `<div class="boot">${gatitoAnimado()}</div>`;
    try {
      await recargar();
    } catch (e) {
      if (e.pendiente) return vistaEspera();
      $("#app").innerHTML = `<div class="auth"><div class="alert bad">${I.alert}<span>${esc2(e.message)}</span></div><button class="btn" data-a="salir">Cerrar sesi\xF3n</button></div>`;
      return;
    }
    actualizarRates();
    recordarPerfil({ email: S.yo.email, nombre: S.yo.nombre, color: S.yo.color });
    iniciarAutobloqueo(S.session.userId, () => vistaBloqueo());
    await procesarTacitos();
    S.store.suscribirMensajes(onMensaje);
    render();
    if (!tienePin(S.yo.id) && !pinOfrecido(S.yo.id)) setTimeout(sheetOfrecerPin, 600);
  }
  async function procesarTacitos() {
    let cambios = 0;
    for (const c of S.db.costos.filter((x) => x.estado === "pendiente")) {
      const v = estadoVotacion(c, "costo", S.db.votos, S.db.miembros);
      if (v.aprobable) {
        try {
          await S.store.update("costos", c.id, { estado: "aprobado" });
          await log("costo", c.id, v.tacito ? "Aprobado t\xE1citamente (plazo vencido sin rechazos)" : "Aprobado por todos", { nombre: c.nombre });
          cambios++;
        } catch {
        }
      }
    }
    for (const p of S.db.prestamos.filter((x) => x.estado === "pendiente")) {
      const v = estadoVotacion(p, "prestamo", S.db.votos, S.db.miembros);
      if (v.aprobable) {
        try {
          await S.store.update("prestamos", p.id, { estado: "aprobado", mes_desembolso: mesActual() });
          await log("prestamo", p.id, v.tacito ? "Pr\xE9stamo aprobado t\xE1citamente" : "Pr\xE9stamo aprobado", { monto: p.monto });
          cambios++;
        } catch {
        }
      }
    }
    if (cambios) await recargar();
  }
  function vistaLogin(emailPref = "", modo = "login") {
    if (modo === "registro") return vistaRegistro();
    const perfiles2 = perfiles();
    const demo = S.store.modo === "demo";
    const sel = emailPref || perfiles2[0]?.email || "";
    $("#app").innerHTML = `
  ${demo ? '<div class="demo-banner">MODO DEMO \xB7 datos de ejemplo guardados solo en este navegador</div>' : ""}
  <div class="auth">
    ${nugget("hola", { tam: "xl", anim: "flotar", globo: "\xA1Miau! Bienvenido a NuggetApp \u{1F43E}" })}
    <h1 class="marca">Nugget<b>App</b></h1>
    <p class="sub">Las finanzas de la familia ${esc2(CFG.NOMBRE_HOGAR || "")}</p>
    ${perfiles2.length ? `<div class="perfiles">${perfiles2.map((p) => `
      <button type="button" class="perfil ${p.email === sel ? "sel" : ""}" data-a="elegirPerfil" data-email="${esc2(p.email)}">
        <span class="av lg c${Number(p.color) || 0}">${esc2((p.nombre || "?")[0])}</span><b>${esc2(p.nombre)}</b><small>${esc2(p.email)}</small>
      </button>`).join("")}</div>` : ""}
    <form data-form="login" class="card" autocomplete="on">
      <label class="f">Correo<input type="email" name="email" required autocomplete="username" value="${esc2(sel)}" inputmode="email"></label>
      <label class="f">Contrase\xF1a<input type="password" name="password" required autocomplete="current-password" minlength="6"></label>
      <label class="check"><input type="checkbox" name="recordar" checked> Recordarme en este dispositivo</label>
      <button class="btn block" type="submit">${I.lock} Ingresar</button>
      <button class="btn ghost block" type="button" data-a="olvideClave">Olvid\xE9 mi contrase\xF1a</button>
    </form>
    <button class="btn sec block" type="button" data-a="irRegistro">${I.users} \xBFPrimera vez? Solicitar acceso</button>
    ${demo ? `<div class="alert info">${I.info}<span>Para probar: <b>beatriz@demo.cl</b>, <b>pablo@demo.cl</b> o <b>juan@demo.cl</b> (administrador) con la clave <b>${DEMO_PASS}</b>. Tambi\xE9n puedes crear una cuenta nueva y aprobarla entrando como Juan.</span></div>` : ""}
    <p class="muted u-center"><small>${I.shield} Conexi\xF3n cifrada \xB7 datos protegidos por usuario</small></p>
  </div>`;
  }
  function vistaRegistro() {
    $("#app").innerHTML = `
  ${S.store.modo === "demo" ? '<div class="demo-banner">MODO DEMO \xB7 datos de ejemplo guardados solo en este navegador</div>' : ""}
  <div class="auth">
    ${nugget("curioso", { tam: "lg", anim: "ladeo", globo: "\xBFY t\xFA qui\xE9n eres? \u{1F440}" })}
    <h1>Solicitar acceso</h1>
    <p class="sub">Crea tu cuenta. El administrador del hogar debe aprobarla antes de que puedas ver los datos.</p>
    <form data-form="registro" class="card" autocomplete="on">
      <label class="f">Tu nombre<input type="text" name="nombre" required maxlength="60" autocomplete="given-name"></label>
      <label class="f">Correo<input type="email" name="email" required autocomplete="username" inputmode="email"></label>
      <label class="f">Contrase\xF1a<small>M\xEDnimo 10 caracteres</small><input type="password" name="password" required minlength="10" autocomplete="new-password"></label>
      <label class="f">Repite la contrase\xF1a<input type="password" name="password2" required minlength="10" autocomplete="new-password"></label>
      <label class="f">Mensaje para el administrador (opcional)<textarea name="mensaje" maxlength="300" placeholder="Ej: Soy Pablo, tu hermano"></textarea></label>
      <button class="btn block" type="submit">${I.check} Crear cuenta y pedir acceso</button>
    </form>
    <button class="btn ghost block" type="button" data-a="irLogin">Ya tengo cuenta: ingresar</button>
  </div>`;
  }
  async function onRegistro(fd) {
    const btn = $("form[data-form=registro] button[type=submit]");
    if (fd.get("password") !== fd.get("password2")) return toast("Las contrase\xF1as no coinciden", true);
    btn.disabled = true;
    try {
      if (!permitirIntento()) throw new Error("Demasiados intentos. Espera un minuto.");
      const datos = { nombre: fd.get("nombre").trim(), email: fd.get("email").trim(), password: fd.get("password"), mensaje: String(fd.get("mensaje") || "").trim().slice(0, 300) };
      const ses = await S.store.signUp(datos);
      if (!ses) {
        $("#app").innerHTML = `<div class="auth">${nugget("mira", { tam: "lg", globo: "Te mand\xE9 un correo \u{1F4EC}" })}<h1>Revisa tu correo</h1>
        <p class="sub">Te enviamos un enlace a <b>${esc2(datos.email)}</b> para confirmar tu cuenta. Despu\xE9s vuelve aqu\xED e ingresa: tu solicitud se enviar\xE1 al administrador.</p>
        <button class="btn block" data-a="irLogin">Ir a ingresar</button></div>`;
        return;
      }
      S.session = ses;
      await entrar();
    } catch (e) {
      toast(e.message, true);
      btn.disabled = false;
    }
  }
  async function vistaEspera() {
    detenerAutobloqueo();
    const uidYo = S.session.userId;
    let sol = (S.db?.solicitudes || []).find((x) => x.id === uidYo);
    if (!sol) {
      try {
        sol = await S.store.insert("solicitudes", {
          id: uidYo,
          email: S.session.email,
          nombre: (S.session.nombre || S.session.email.split("@")[0]).slice(0, 60),
          mensaje: S.session.mensaje || null,
          estado: "pendiente"
        });
        S.store.fn("acceso", { body: { accion: "solicitar" } }).catch(() => {
        });
      } catch (e) {
        $("#app").innerHTML = `<div class="auth"><div class="alert bad">${I.alert}<span>No se pudo enviar tu solicitud: ${esc2(e.message)}</span></div><button class="btn" data-a="salir">Cerrar sesi\xF3n</button></div>`;
        return;
      }
    }
    const txt = {
      pendiente: ["Solicitud enviada", `Hola ${esc2(sol.nombre)}. El administrador del hogar recibi\xF3 tu solicitud y debe aprobarla. Te avisaremos por correo; mientras tanto no puedes ver los datos del hogar.`, "info"],
      rechazada: ["Solicitud no aprobada", "El administrador no aprob\xF3 tu acceso. Si crees que es un error, cont\xE1ctalo directamente.", "bad"],
      aprobada: ["Acceso desactivado", "Tu acceso al hogar fue desactivado por el administrador.", "warn"]
    }[sol.estado] || ["Acceso pendiente", "", "info"];
    $("#app").innerHTML = `
  ${S.store.modo === "demo" ? '<div class="demo-banner">MODO DEMO \xB7 datos de ejemplo guardados solo en este navegador</div>' : ""}
  <div class="auth">
    ${nugget(sol.estado === "pendiente" ? "pensando" : "sofa", { tam: "lg", anim: sol.estado === "pendiente" ? "respirar" : "flotar", globo: sol.estado === "pendiente" ? "Nugget est\xE1 revisando tu solicitud\u2026 \u{1F9D0}" : "" })}
    <h1>${txt[0]}</h1>
    <div class="alert ${txt[2]}">${sol.estado === "pendiente" ? I.clock : I.alert}<span>${txt[1]}</span></div>
    <p class="muted u-center"><small>Cuenta: ${esc2(S.session.email)}</small></p>
    ${sol.estado === "pendiente" ? `<button class="btn block" data-a="revisarAcceso">${I.check} Ya me aprobaron: revisar</button>` : ""}
    <button class="btn ghost block" data-a="salir">Cerrar sesi\xF3n</button>
  </div>`;
  }
  async function onLogin(fd) {
    const btn = $("form[data-form=login] button[type=submit]");
    btn.disabled = true;
    try {
      if (!permitirIntento()) throw new Error("Demasiados intentos. Espera un minuto.");
      S.session = await S.store.login(fd.get("email"), fd.get("password"));
      marcarRecordar(S.session.userId, fd.get("recordar") === "on");
      await entrar();
    } catch (e) {
      toast(e.message, true);
      btn.disabled = false;
    }
  }
  function vistaBloqueo(error = "") {
    const p = perfiles().find((x) => x.email === S.session?.email) || {};
    S.pinBuf = "";
    $("#app").innerHTML = `
  <div class="auth">
    <div class="u-mxa nugget-dormido">${nugget("siesta", { tam: "lg", anim: "respirar" })}<div class="zzz"><span>z</span><span>z</span><span>Z</span></div></div>
    <h1>Hola${p.nombre ? ", " + esc2(p.nombre) : ""}</h1>
    <p class="sub">Nugget cuid\xF3 tus cuentas mientras no estabas. Ingresa tu PIN \u{1F43E}</p>
    <div class="pin-dots" id="pin-dots">${"<i></i>".repeat(4)}</div>
    <p class="neg u-center u-minh">${esc2(error)}</p>
    <div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" data-a="pinKey" data-k="${n}">${n}</button>`).join("")}
      <button type="button" class="flat" data-a="salir">Salir</button><button type="button" data-a="pinKey" data-k="0">0</button><button type="button" class="flat" data-a="pinKey" data-k="del">Borrar</button></div>
  </div>`;
  }
  async function pinKey(k) {
    if (k === "del") S.pinBuf = S.pinBuf.slice(0, -1);
    else if (S.pinBuf.length < 4) S.pinBuf += k;
    document.querySelectorAll("#pin-dots i").forEach((el, i) => el.classList.toggle("on", i < S.pinBuf.length));
    if (S.pinBuf.length === 4) {
      const ok = await verificarPin(S.session.userId, S.pinBuf);
      if (ok === true) {
        if (S.db) {
          iniciarAutobloqueo(S.session.userId, () => vistaBloqueo());
          render();
        } else await entrar();
      } else if (ok === "bloqueado") {
        await salir();
        toast("Demasiados intentos: inicia sesi\xF3n con tu contrase\xF1a", true);
      } else vistaBloqueo(`PIN incorrecto (${ok} intentos restantes)`);
    }
  }
  function sheetOfrecerPin() {
    marcarPinOfrecido(S.yo.id);
    abrirSheet(`${sheetHead("Desbloqueo r\xE1pido")}
  ${nugget("siesta", { tam: "md", anim: "respirar", globo: "Yo vigilo tu cuenta \u{1F63C}" })}
  <p>Crea un PIN de 4 d\xEDgitos para entrar m\xE1s r\xE1pido en este dispositivo. Tu sesi\xF3n queda protegida y la app se bloquea sola tras unos minutos sin uso.</p>
  <form data-form="pin">
    <label class="f">Nuevo PIN<input type="password" name="pin" inputmode="numeric" pattern="\\d{4}" maxlength="4" required autocomplete="new-password"></label>
    <label class="f">Repite el PIN<input type="password" name="pin2" inputmode="numeric" pattern="\\d{4}" maxlength="4" required autocomplete="new-password"></label>
    <button class="btn block" type="submit">Activar PIN</button>
    <button class="btn ghost block" type="button" data-a="cerrarSheet">Ahora no</button>
  </form>`);
  }
  function sheetNuevaClave(recuperacion = false) {
    abrirSheet(`${sheetHead(recuperacion ? "Crea tu nueva contrase\xF1a" : "Cambiar contrase\xF1a")}
  <form data-form="clave">
    <label class="f">Nueva contrase\xF1a<small>M\xEDnimo 10 caracteres. Usa una frase que no uses en otro sitio.</small><input type="password" name="p1" minlength="10" required autocomplete="new-password"></label>
    <label class="f">Rep\xEDtela<input type="password" name="p2" minlength="10" required autocomplete="new-password"></label>
    <button class="btn block" type="submit">Guardar</button>
  </form>`);
  }
  async function salir() {
    detenerAutobloqueo();
    await S.store.logout();
    S.db = null;
    S.session = null;
    vistaLogin();
  }
  var TABS = [
    ["inicio", "Inicio", I.home],
    ["ingresos", "Ingresos", I.wallet],
    ["costos", "Costos", I.receipt],
    ["chat", "Chat", I.chat],
    ["aprobar", "Aprobar", I.check],
    ["balance", "Balance", I.scale]
  ];
  function pendientesParaMi() {
    const c = S.db.costos.filter((x) => x.estado === "pendiente" && autorCosto(x) !== S.yo.id && !estadoVotacion(x, "costo", S.db.votos, S.db.miembros).aprueban.has(S.yo.id) && !estadoVotacion(x, "costo", S.db.votos, S.db.miembros).rechazan.has(S.yo.id));
    const p = S.db.prestamos.filter((x) => x.estado === "pendiente" && x.solicitante !== S.yo.id && !estadoVotacion(x, "prestamo", S.db.votos, S.db.miembros).aprueban.has(S.yo.id) && !estadoVotacion(x, "prestamo", S.db.votos, S.db.miembros).rechazan.has(S.yo.id));
    const l = misLiquidaciones();
    return c.length + p.length + l.pagar.length + l.confirmar.length + solicitudesPendientes().length;
  }
  function render() {
    if (!S.db) return;
    const pend = pendientesParaMi();
    const vistas = {
      inicio: vInicio,
      ingresos: vIngresos,
      costos: vCostos,
      chat: vChat,
      aprobar: vAprobar,
      balance: vBalance,
      mas: vMas,
      dashboard: vDashboard,
      tickets: vTickets,
      presupuestos: vPresupuestos,
      prestamos: vPrestamos,
      terceros: vTerceros,
      aportes: vAportes,
      cartola: vCartola,
      historial: vHistorial,
      config: vConfig
    };
    const vista = vistas[S.sub || S.tab] || vInicio;
    const conMes = !["aprobar", "mas", "historial", "config", "prestamos", "chat", "tickets"].includes(S.sub || S.tab);
    const sinLeer = noLeidos();
    const cerrado = mesCerrado(S.mes);
    $("#app").innerHTML = `
  ${S.store.modo === "demo" ? '<div class="demo-banner">MODO DEMO \xB7 datos de ejemplo en este navegador</div>' : ""}
  <header class="top">
    ${S.sub ? `<button class="icon-btn" data-a="volver" aria-label="Volver">${I.back}</button>` : av(S.yo.id)}
    <div class="t"><h1>${esc2(TITULOS[S.sub || S.tab] || "NuggetApp")}</h1><small>\u{1F43E} NuggetApp \xB7 ${esc2(CFG.NOMBRE_HOGAR || "")}</small></div>
    <button class="icon-btn" data-a="tab" data-t="mas" aria-label="M\xE1s opciones">${I.menu}</button>
  </header>
  ${conMes ? `<div class="mes-sel">
    <button class="icon-btn flat" data-a="mes" data-d="-1" aria-label="Mes anterior">${I.left}</button>
    <b>${mesLabel2(S.mes)}${cerrado ? ' <span class="chip ok">Cerrado</span>' : ""}</b>
    <button class="icon-btn flat" data-a="mes" data-d="1" aria-label="Mes siguiente">${I.right}</button></div>` : ""}
  <main id="main">${vista()}</main>
  <nav class="nav">${TABS.map(([id, txt, ico]) => `<button data-a="tab" data-t="${id}" class="${S.tab === id && !S.sub ? "on" : ""}">${ico}<span>${txt}</span>${id === "aprobar" && pend ? `<span class="badge">${pend}</span>` : ""}${id === "chat" && sinLeer ? `<span class="badge">${sinLeer}</span>` : ""}</button>`).join("")}</nav>`;
    aplicarAnchos();
    if ((S.sub || S.tab) === "chat") alAbrirChat();
    if ($("#push-estado")) pintarEstadoPush();
  }
  var TITULOS = {
    inicio: "Inicio",
    ingresos: "Ingresos",
    costos: "Costos del hogar",
    chat: "Chat familiar",
    aprobar: "Aprobaciones",
    balance: "Balance mensual",
    mas: "M\xE1s opciones",
    dashboard: "Indicadores del hogar",
    tickets: "Sugerencias y mejoras",
    presupuestos: "Presupuestos",
    prestamos: "Pr\xE9stamos familiares",
    terceros: "Gastos por otro",
    aportes: "Cuenta com\xFAn",
    cartola: "Cartola y conciliaci\xF3n",
    historial: "Historial",
    config: "Configuraci\xF3n"
  };
  function vInicio() {
    const b = balance();
    const yo = S.yo.id;
    const net = b.nets[yo] || 0;
    const cuota = b.cuota[yo] || 0;
    const puse = b.credito[yo] || 0;
    const ml = misLiquidaciones();
    const pend = pendientesParaMi() - ml.pagar.length - ml.confirmar.length - solicitudesPendientes().length;
    const solic = solicitudesPendientes().length;
    const hoy = /* @__PURE__ */ new Date();
    const ultimoDia = S.mes === mesActual() && hoy.getDate() === ultimoDiaDelMes(S.mes);
    const porPagar = (b.avisos || []).filter((a) => a.tipo === "por_pagar");
    const presu = alertasPresupuesto(b);
    return `
  <section class="card hero">
    <div class="hero-nugget">${nugget("mira", { tam: "sm", anim: "asomar", globo: frase(net < 0 ? "debes" : net > 0 ? "teDeben" : "alDia") })}</div>
    <small class="t-hero">Hola ${esc2(S.yo.nombre)} \xB7 tu aporte de ${mesLabel2(S.mes).toLowerCase()}</small>
    <div class="big">${clp2(cuota)}</div>
    <small>${b.totalIngresos ? `${pct2((b.ingresos[yo] || 0) / b.totalIngresos)} de los ingresos del hogar` : "A\xFAn no hay ingresos registrados este mes"}${b.ajustePiso ? " \xB7 ajustado por piso de equidad" : ""}</small>
    <div class="grid2 u-mt12">
      <div class="kpi"><small>Ya pusiste</small><b>${clp2(puse)}</b></div>
      <div class="kpi"><small>${net < 0 ? "Te falta aportar" : "Te deben"}</small><b>${clp2(Math.abs(net))}</b></div>
    </div>
  </section>
  ${ultimoDia && !mesCerrado(S.mes) ? `<div class="alert warn">${I.calendar}<span><b>Hoy es el \xFAltimo d\xEDa del mes.</b> Revisa el balance y ci\xE9rralo.</span></div>` : ""}
  ${alertasSaldos()}
  ${esAdmin() && ticketsNuevos() ? `<div class="alert info tap" data-a="sub" data-t="tickets">${I.ticket}<span><b>${ticketsNuevos()}</b> sugerencia${ticketsNuevos() > 1 ? "s nuevas" : " nueva"} para la app. Toca para revisar.</span></div>` : ""}
  ${solic ? `<div class="alert warn tap" data-a="tab" data-t="aprobar">${I.users}<span><b>${solic}</b> persona${solic > 1 ? "s piden" : " pide"} acceso al hogar. Toca para revisar.</span></div>` : ""}
  ${pend ? `<div class="alert info tap" data-a="tab" data-t="aprobar">${I.check}<span>Tienes <b>${pend}</b> solicitud${pend > 1 ? "es" : ""} esperando tu aprobaci\xF3n.</span></div>` : ""}
  ${presu.map((p) => `<div class="alert ${p.sobre ? "bad" : "warn"}">${I.alert}<span>Presupuesto <b>${esc2(p.categoria)}</b>: ${clp2(p.gasto)} de ${clp2(p.monto)} (${pct2(p.gasto / p.monto)}).</span></div>`).join("")}
  ${bolsasActivas().length ? `<button class="btn block u-mt12 btn-compra" data-a="registrarCompra">${I.cart} Registrar compra <small>${esc2(bolsasActivas().map((c) => c.nombre).join(" \xB7 "))}</small></button>` : ""}
  ${alertasBolsas()}
  <div class="quick u-mt12">
    <button data-a="nuevoIngreso">${I.wallet}<span>Registrar ingreso</span></button>
    <button data-a="elegirCostoPago">${I.receipt}<span>Registrar pago</span></button>
    <button data-a="nuevoCosto">${I.plus}<span>Nuevo costo</span></button>
    <button data-a="nuevoTercero">${I.users}<span>Pagu\xE9 por otro</span></button>
  </div>
  <div class="sec-t"><h2>Resumen del hogar</h2><span><button class="btn ghost sm" data-a="sub" data-t="dashboard">${I.chart} Indicadores</button><button class="btn ghost sm" data-a="tab" data-t="balance">Ver balance</button></span></div>
  <section class="card">
    <div class="grid2">
      <div class="kpi"><small>Costos compartidos</small><b>${clp2(b.totalCostos)}</b></div>
      <div class="kpi"><small>Ingresos del hogar</small><b>${clp2(b.totalIngresos)}</b></div>
    </div>
    <p class="u-mt12"><small>Aporte de cada integrante</small></p>
    <div class="stack">${activos().map((m) => `<div class="bar-fill c${m.color}" data-w="${b.totalCostos ? (b.cuota[m.id] || 0) / b.totalCostos * 100 : 0}"></div>`).join("")}</div>
    <div class="chips u-mt8">${activos().map((m) => `<span class="chip">${av(m.id, "sm")} ${esc2(m.nombre)} ${b.totalCostos ? pct2((b.cuota[m.id] || 0) / b.totalCostos) : "\u2013"}</span>`).join("")}</div>
  </section>
  ${porPagar.length ? `<div class="sec-t"><h2>Por pagar este mes</h2><span class="chip warn">${porPagar.length}</span></div>
  <section class="card list">${porPagar.slice(0, 8).map(({ costo: c }) => `
    <div class="row tap" data-a="registrarPago" data-id="${c.id}"><div class="ico">${I.receipt}</div>
      <div class="grow"><b>${esc2(c.nombre)}</b><small>${esc2(c.categoria)} \xB7 ${esc2(PERIODO_TXT[c.periodicidad])}</small></div>
      <div class="end"><b>${montoCosto(c)}</b><br><small class="pos">Pagar \u203A</small></div></div>`).join("")}
    ${porPagar.length > 8 ? `<button class="btn ghost block" data-a="tab" data-t="costos">Ver todos</button>` : ""}</section>` : ""}
  <p class="muted u-center u-mt18"><small>UF ${num(S.rates?.uf)} \xB7 D\xF3lar ${num(S.rates?.usd)}${S.rates?.fecha ? ` \xB7 al ${fechaTxt(S.rates.fecha)}` : ""} \xB7 ${esc2(S.rates?.fuente || "")}</small></p>`;
  }
  function alertasSaldos() {
    const { pagar, confirmar: confirmar2 } = misLiquidaciones();
    return pagar.map((l) => `<div class="alert bad tap" data-a="irMes" data-m="${l.mes}">${I.alert}<span>Debes transferir <b>${clp2(l.monto)}</b> a ${esc2(nombre(l.a))} (cierre de ${mesLabel2(l.mes).toLowerCase()}). Toca para marcarlo como pagado.</span></div>`).join("") + confirmar2.map((l) => `<div class="alert info tap" data-a="irMes" data-m="${l.mes}">${I.check}<span>${esc2(nombre(l.de))} inform\xF3 que te transfiri\xF3 <b>${clp2(l.monto)}</b>. Toca para confirmar.</span></div>`).join("");
  }
  var bolsasActivas = () => S.db.costos.filter((c) => esBolsa(c) && costoActivoEnMes(c, S.mes)).sort((a, b) => a.nombre.localeCompare(b.nombre));
  function alertasBolsas() {
    return bolsasActivas().filter((c) => Number(c.monto) > 0).map((c) => {
      const g = gastadoBolsa(c, S.db.pagos, S.mes);
      const r = g / c.monto;
      return r >= 0.9 ? `<div class="alert ${r > 1 ? "bad" : "warn"} tap" data-a="verCosto" data-id="${c.id}">${I.cart}<span>Bolsa <b>${esc2(c.nombre)}</b>: ${clp2(g)} de ${clp2(c.monto)} (${pct2(r)})${r > 1 ? " \xB7 pas\xF3 el tope" : " \xB7 cerca del tope"}.</span></div>` : "";
    }).join("");
  }
  function alertasPresupuesto(b) {
    const g = gastoPorCategoria(b);
    return S.db.presupuestos.filter((p) => p.monto_mensual > 0 && (g[p.categoria] || 0) >= p.monto_mensual * 0.9).map((p) => ({ categoria: p.categoria, monto: p.monto_mensual, gasto: g[p.categoria] || 0, sobre: (g[p.categoria] || 0) > p.monto_mensual }));
  }
  function vIngresos() {
    const mios = S.db.ingresos.filter((i) => i.mes === S.mes && i.miembro_id === S.yo.id).sort((a, b) => b.fecha.localeCompare(a.fecha));
    const tot = S.totales[S.mes] || {};
    const total = Object.values(tot).reduce((s2, v) => s2 + v, 0);
    const cerrado = mesCerrado(S.mes);
    return `
  <section class="card">
    <h2>Ingresos del hogar</h2>
    <p class="mid">${clp2(total)}</p>
    <div class="list">${activos().map((m) => {
      const v = tot[m.id] || 0;
      return `<div class="row">${av(m.id)}<div class="grow"><b>${esc2(m.nombre)}${m.id === S.yo.id ? " (t\xFA)" : ""}</b>
        <div class="bar"><div class="bar-fill c${m.color}" data-w="${total ? v / total * 100 : 0}"></div></div></div>
        <div class="end"><b>${total ? pct2(v / total) : "\u2013"}</b><br><small>${puedeVerIngresos(m.id) ? clp2(v) : "privado"}</small></div></div>`;
    }).join("")}</div>
  </section>
  <div class="sec-t"><h2>Mis ingresos de ${mesLabel2(S.mes).toLowerCase()}</h2></div>
  <section class="card list">
    ${mios.length ? mios.map((i) => `
      <div class="row tap" data-a="verIngreso" data-id="${i.id}"><div class="ico">${I.wallet}</div>
        <div class="grow"><b>${esc2(TIPOS_INGRESO[i.tipo] || i.tipo)}</b><small>${esc2(i.descripcion || "")} \xB7 ${fechaTxt(i.fecha)}${i.comprobante ? " \xB7 \u{1F4CE}" : ""}</small></div>
        <div class="end"><b>${clp2(i.monto_clp)}</b>${i.moneda !== "CLP" ? `<br><small>${montoTxt(i.monto_original, i.moneda)}</small>` : ""}</div></div>`).join("") : `<div class="empty">${nugget("alfombra", { tam: "md", anim: "ladeo" })}<p>Sin ingresos registrados este mes.<br><small>Nugget espera tu primera boleta \u{1F4F8}</small></p></div>`}
  </section>
  ${!cerrado ? `<button class="btn block" data-a="nuevoIngreso">${I.camera} Registrar ingreso con foto</button>` : `<div class="alert ok">${I.lock}<span>Este mes est\xE1 cerrado.</span></div>`}
  ${otrosIngresosVisibles()}`;
  }
  function otrosIngresosVisibles() {
    const otros = S.db.ingresos.filter((i) => i.mes === S.mes && i.miembro_id !== S.yo.id);
    if (!otros.length) return "";
    return `<details class="card"><summary>Ver detalle de ingresos compartidos por otros</summary><div class="list">${otros.map((i) => `
    <div class="row">${av(i.miembro_id, "sm")}<div class="grow"><span>${esc2(TIPOS_INGRESO[i.tipo] || i.tipo)}</span><small>${esc2(i.descripcion || "")} \xB7 ${fechaTxt(i.fecha)}</small></div><div class="end"><b>${clp2(i.monto_clp)}</b></div></div>`).join("")}</div></details>`;
  }
  function campoArchivo(tipoIA) {
    return `<input type="hidden" name="tipo_ia" value="${tipoIA}">
  <label class="drop" id="drop">${I.camera}<b>Foto o PDF del comprobante</b><small>Toca para tomar una foto o elegir un archivo</small>
    <input type="file" name="archivo" accept="image/*,application/pdf" class="hide" data-change="archivo"></label>
  <div id="ia-zona" class="hide"><button type="button" class="btn sec block" data-a="leerIA">${I.sparkle} Leer comprobante con IA</button></div>`;
  }
  function selectMoneda(val = "CLP") {
    return `<select name="moneda">${["CLP", "UF", "USD"].map((m) => `<option ${m === val ? "selected" : ""}>${m}</option>`).join("")}</select>`;
  }
  function sheetIngreso(ing) {
    const r = ing || {};
    abrirSheet(`${sheetHead(ing ? "Editar ingreso" : "Registrar ingreso", "Monto L\xCDQUIDO que recibiste")}
  <form data-form="ingreso">
    <input type="hidden" name="id" value="${esc2(r.id || "")}">
    ${ing ? "" : campoArchivo("ingreso")}
    <label class="f">Tipo de ingreso<select name="tipo">${Object.entries(TIPOS_INGRESO).map(([k, v]) => `<option value="${k}" ${r.tipo === k ? "selected" : ""}>${v}</option>`).join("")}</select></label>
    <label class="f">Descripci\xF3n<input type="text" name="descripcion" maxlength="200" value="${esc2(r.descripcion || "")}" placeholder="Ej: Liquidaci\xF3n noviembre"></label>
    <div class="inline"><label class="f w30">Moneda${selectMoneda(r.moneda)}</label>
      <label class="f">Monto l\xEDquido<input type="number" name="monto" step="any" min="0" required inputmode="decimal" value="${esc2(r.monto_original ?? "")}"></label></div>
    <label class="f">Fecha en que lleg\xF3<input type="date" name="fecha" required value="${esc2(r.fecha || defaultFecha(S.mes))}"></label>
    <button class="btn block" type="submit">${I.check} Guardar ingreso</button>
    ${ing ? `<button class="btn bad block" type="button" data-a="borrar" data-t="ingresos" data-id="${ing.id}">Eliminar</button>` : ""}
  </form>`);
  }
  async function guardarIngreso(fd) {
    const fecha = fd.get("fecha");
    const mes = mesDeFecha(fecha);
    if (mesCerrado(mes)) throw new Error("Ese mes ya est\xE1 cerrado");
    const moneda = fd.get("moneda");
    const monto = Number(fd.get("monto"));
    if (!(monto >= 0)) throw new Error("Monto inv\xE1lido");
    const r = moneda === "CLP" ? { uf: 1, usd: 1 } : await ratesDe(fecha);
    const t = tasa(moneda, r);
    if (!t) throw new Error("No hay valor de " + moneda + " para esa fecha");
    const row = {
      miembro_id: S.yo.id,
      mes,
      fecha,
      tipo: fd.get("tipo"),
      descripcion: String(fd.get("descripcion") || "").slice(0, 200),
      moneda,
      monto_original: monto,
      tasa: t,
      monto_clp: Math.round(monto * t)
    };
    const id = fd.get("id");
    if (id) {
      await S.store.update("ingresos", id, row);
      await log("ingreso", id, "Ingreso editado", { monto_clp: row.monto_clp });
      return;
    }
    row.comprobante = await subirArchivoForm();
    row.ia = S.iaUltimo || null;
    const n = await S.store.insert("ingresos", row);
    await log("ingreso", n.id, "Ingreso registrado", { tipo: row.tipo, monto_clp: row.monto_clp });
    if (mes !== S.mes) S.mes = mes;
  }
  async function onArchivo(input) {
    const f = input.files?.[0];
    const drop = $("#drop");
    S.archivo = null;
    S.iaUltimo = null;
    if (!f) return;
    try {
      S.archivo = await prepararArchivo(f);
      drop.classList.add("ok");
      drop.innerHTML = S.archivo.blob.type.startsWith("image/") ? `<img class="preview" alt="Comprobante" src="${URL.createObjectURL(S.archivo.blob)}"><small>${esc2(f.name)} \xB7 ${Math.round(S.archivo.blob.size / 1024)} KB</small>` : `${I.file}<b>${esc2(f.name)}</b><small>${Math.round(S.archivo.blob.size / 1024)} KB</small>`;
      drop.appendChild(input);
      $("#ia-zona")?.classList.remove("hide");
    } catch (e) {
      input.value = "";
      toast(e.message, true);
    }
  }
  async function leerIA() {
    if (!S.archivo) return toast("Primero adjunta el comprobante", true);
    const form = $("#sheet form");
    const tipo = form.tipo_ia.value;
    const btn = $("#ia-zona button");
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> Leyendo\u2026';
    try {
      const data = await blobABase64(S.archivo.blob);
      const r = await S.store.fn("ai", { body: { tipo, media: S.archivo.blob.type, data, proveedor: S.db.ajustes.proveedor, modelo: S.db.ajustes.modelo || "" } });
      const x = r.resultado || {};
      S.iaUltimo = { ...x, proveedor: r.proveedor };
      if (tipo === "cartola") {
        S.cartolaIA = x.movimientos || [];
        toast(`${S.cartolaIA.length} movimientos le\xEDdos`);
        btn.innerHTML = `${I.check} Le\xEDdo`;
        return;
      }
      if (x.monto != null && form.monto) form.monto.value = x.monto;
      if (x.moneda && form.moneda) form.moneda.value = x.moneda;
      if (x.fecha && form.fecha && /^\d{4}-\d{2}-\d{2}$/.test(x.fecha)) form.fecha.value = x.fecha;
      if (x.tipo && form.tipo && TIPOS_INGRESO[x.tipo]) form.tipo.value = x.tipo;
      if (form.descripcion && (x.descripcion || x.emisor)) form.descripcion.value = [x.emisor, x.descripcion].filter(Boolean).join(" \xB7 ").slice(0, 200);
      if (form.nota && (x.descripcion || x.emisor)) form.nota.value = [x.emisor, x.descripcion].filter(Boolean).join(" \xB7 ").slice(0, 300);
      btn.innerHTML = `${I.check} Le\xEDdo${x.confianza != null ? ` (confianza ${Math.round(x.confianza * 100)}%)` : ""} \xB7 revisa los datos`;
    } catch (e) {
      btn.disabled = false;
      btn.innerHTML = `${I.sparkle} Reintentar lectura con IA`;
      toast(e.message, true);
    }
  }
  async function subirArchivoForm() {
    if (!S.archivo) return null;
    const p = await S.store.upload(S.archivo.blob, S.archivo.ext, S.yo.id);
    S.archivo = null;
    return p;
  }
  async function verArchivo(path) {
    try {
      const url = await S.store.fileUrl(path);
      if (url.startsWith("data:image") || /\.(jpe?g|png|webp)(\?|$)/i.test(url.split("?")[0])) {
        abrirSheet(`${sheetHead("Comprobante")}<img class="preview u-imgfull" alt="Comprobante" src="${esc2(url)}">`);
        $("#sheet img").src = url;
      } else {
        const a = document.createElement("a");
        a.href = url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.click();
      }
    } catch (e) {
      toast(e.message, true);
    }
  }
  function montoCosto(c) {
    if (esBolsa(c)) return Number(c.monto) > 0 ? `Bolsa \xB7 tope ${montoTxt(c.monto, c.moneda)}/mes` : "Bolsa sin tope";
    if (!c.variable) return montoTxt(c.monto, c.moneda);
    return Number(c.monto) > 0 ? `Variable \xB7 aprox. ${montoTxt(c.monto, c.moneda)}` : "Monto variable";
  }
  function ultimoPago(costoId) {
    return S.db.pagos.filter((p) => p.costo_id === costoId).sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)))[0];
  }
  function estadoChip(e) {
    return {
      pendiente: '<span class="chip warn">Por aprobar</span>',
      en_discusion: '<span class="chip bad">En discusi\xF3n</span>',
      aprobado: '<span class="chip ok">Aprobado</span>',
      rechazado: '<span class="chip bad">Rechazado</span>',
      archivado: '<span class="chip">Archivado</span>'
    }[e] || "";
  }
  function vCostos() {
    var _a;
    const f = S.filtroCostos;
    const pagosMes = S.db.pagos.filter((p) => p.mes === S.mes);
    let lista = S.db.costos;
    if (f === "activos") lista = lista.filter((c) => costoActivoEnMes(c, S.mes));
    if (f === "pendientes") lista = lista.filter((c) => ["pendiente", "en_discusion"].includes(c.estado));
    if (f === "anuales") lista = lista.filter((c) => esProvision(c) && c.estado === "aprobado");
    if (f === "baja") lista = lista.filter((c) => c.estado === "aprobado" && c.mes_fin && c.mes_fin < S.mes || ["rechazado", "archivado"].includes(c.estado));
    const grupos = {};
    for (const c of lista) (grupos[_a = c.categoria] || (grupos[_a] = [])).push(c);
    const totalEst = lista.filter((c) => costoActivoEnMes(c, S.mes)).reduce((s2, c) => s2 + (esProvision(c) ? provisionMensual(c, S.rates) : c.periodicidad === "unico" ? 0 : esBolsa(c) ? promedioBolsa(c, S.db.pagos, S.mes) || Number(c.monto) || 0 : (c.variable && !(Number(c.monto) > 0) ? Number(ultimoPago(c.id)?.monto_clp || 0) : aCLP(c.monto, c.moneda, S.rates)) * (c.periodicidad === "semanal" ? semanasDelMes(S.mes) : 1)), 0);
    return `
  <div class="seg">${[["activos", "Vigentes"], ["pendientes", "Por aprobar"], ["anuales", "Anuales"], ["baja", "De baja"], ["todos", "Todos"]].map(([k, t]) => `<button class="${f === k ? "on" : ""}" data-a="filtroCostos" data-f="${k}">${t}</button>`).join("")}</div>
  ${f === "activos" ? `<section class="card"><div class="grid2"><div class="kpi"><small>Costo mensual estimado</small><b>${clp2(totalEst)}</b></div><div class="kpi"><small>Pagado este mes</small><b>${clp2(pagosMes.reduce((s2, p) => s2 + Number(p.monto_clp), 0))}</b></div></div></section>` : ""}
  ${Object.keys(grupos).length ? Object.entries(grupos).sort().map(([cat, cs]) => `
    <div class="sec-t"><h2>${esc2(cat)}</h2><small>${cs.length}</small></div>
    <section class="card list">${cs.map((c) => {
      const pagosC = pagosMes.filter((p) => p.costo_id === c.id);
      const pagado = pagosC.reduce((s2, p) => s2 + Number(p.monto_clp), 0);
      const bolsa = esBolsa(c) && c.estado === "aprobado" && costoActivoEnMes(c, S.mes) ? `<span class="chip ${Number(c.monto) > 0 && pagado > Number(c.monto) ? "bad" : Number(c.monto) > 0 && pagado >= Number(c.monto) * 0.9 ? "warn" : "info"}">\u{1F6D2} ${pagosC.length} compra${pagosC.length === 1 ? "" : "s"} \xB7 ${clp2(pagado)}${Number(c.monto) > 0 ? ` de ${clpCorto(c.monto)}` : ""}</span>` : "";
      const semanal = c.periodicidad === "semanal" && c.estado === "aprobado" && costoActivoEnMes(c, S.mes) ? `<span class="chip ${pagosC.length >= semanasDelMes(S.mes, true) ? "ok" : "warn"}">${pagosC.length} de ${semanasDelMes(S.mes)} semanas</span>` : "";
      const vence = vencePagoEnMes(c, S.mes);
      return `<div class="row tap" data-a="verCosto" data-id="${c.id}">
        <div class="ico">${c.emergencia ? I.alert : I.receipt}</div>
        <div class="grow"><b>${esc2(c.nombre)}</b><small>${esc2(PERIODO_TXT[c.periodicidad])}${esProvision(c) ? ` \xB7 provisi\xF3n ${clp2(provisionMensual(c, S.rates))}/mes` : ""}${c.beneficiarios?.length ? " \xB7 solo " + c.beneficiarios.map(nombre).join(", ") : ""}</small>
          <div class="chips u-mt4">${c.variable && !esBolsa(c) ? '<span class="chip info">Variable</span>' : ""}${bolsa}${semanal}${c.estado !== "aprobado" ? estadoChip(c.estado) : esBolsa(c) ? "" : pagado ? `<span class="chip ok">Pagado ${clp2(pagado)}</span>` : vence ? '<span class="chip warn">Por pagar</span>' : ""}${c.emergencia ? '<span class="chip bad">Emergencia</span>' : ""}</div></div>
        <div class="end"><b>${montoCosto(c)}</b>${c.moneda !== "CLP" && Number(c.monto) > 0 ? `<br><small>\u2248 ${clp2(aCLP(c.monto, c.moneda, S.rates))}</small>` : ""}</div></div>`;
    }).join("")}</section>`).join("") : `<div class="empty">${nugget("sofa", { tam: "md", anim: "ladeo" })}<p>No hay costos en esta vista.<br><small>Nugget descansa, por ahora \u{1F63A}</small></p></div>`}
  <button class="fab" data-a="nuevoCosto" aria-label="Nuevo costo">${I.plus}</button>`;
  }
  function sheetCosto(c, modo = "") {
    const r = c || { periodicidad: "mensual", moneda: "CLP", provisionar: true, beneficiarios: [], pagador_habitual: COMUN2, mes_inicio: S.mes };
    const todos = !r.beneficiarios?.length;
    const sugerir = modo === "sugerir";
    abrirSheet(`${sheetHead(
      sugerir ? "Sugerir un cambio" : c ? "Editar costo" : "Nuevo costo compartido",
      sugerir ? `Propuesta de ${nombre(autorCosto(c))}: ajusta lo que cambiar\xEDas` : c && c.estado === "aprobado" ? "Los cambios requieren nueva aprobaci\xF3n" : "Todos deben aprobarlo"
    )}
  ${sugerir ? `<div class="alert info">${I.info}<span>Tu versi\xF3n reemplaza la propuesta y vuelve a aprobaci\xF3n: los dem\xE1s (incluido ${esc2(nombre(autorCosto(c)))}) deber\xE1n aprobarla. T\xFA quedas como quien la propone.</span></div>` : ""}
  <form data-form="costo">
    <input type="hidden" name="id" value="${esc2(r.id || "")}">
    <input type="hidden" name="modo" value="${sugerir ? "sugerir" : ""}">
    <label class="f">Nombre<input type="text" name="nombre" maxlength="80" required value="${esc2(r.nombre || "")}" placeholder="Ej: Seguro de vida"></label>
    <label class="f">Categor\xEDa<select name="categoria">${categorias().map((k) => `<option ${r.categoria === k ? "selected" : ""}>${esc2(k)}</option>`).join("")}</select></label>
    <div class="inline"><label class="f w30">Moneda${selectMoneda(r.moneda)}</label>
      <label class="f"><span id="lbl-monto">${esBolsa(r) ? "Tope mensual (opcional)" : r.variable ? "Monto estimado (opcional)" : "Monto"}</span><input type="number" name="monto" step="any" min="0" ${r.variable || esBolsa(r) ? "" : "required"} inputmode="decimal" value="${esc2((r.variable || esBolsa(r)) && !Number(r.monto) ? "" : r.monto ?? "")}" placeholder="${esBolsa(r) ? "Ej: 500000 (vac\xEDo = sin tope)" : r.variable ? "Ej: lo que suele costar" : ""}"></label></div>
    <div id="ayuda-bolsa" class="alert info ${esBolsa(r) ? "" : "hide"}">${I.info}<span><b>Bolsa de compras sueltas:</b> se aprueba una vez y despu\xE9s cada compra (supermercado, pan, feria\u2026) se anota con <b>"Registrar compra"</b>, sin votar. Puede haber 0, 1 o muchas compras al mes; a fin de mes se suman y se reparten. Con tope, todos reciben aviso al llegar al 90% y al pasarlo.</span></div>
    <label class="switch-row ${esBolsa(r) ? "hide" : ""}" id="sw-variable"><span><b>Monto variable</b><br><small>Se paga siempre, pero el monto cambia (luz, agua, supermercado\u2026). El monto real se ingresa al registrar cada pago.</small></span><span class="switch"><input type="checkbox" name="variable" data-change="variable" ${r.variable ? "checked" : ""}><span></span></span></label>
    <label class="f">\xBFCada cu\xE1nto se paga?<select name="periodicidad" data-change="periodicidad">${Object.entries(PERIODO_TXT).map(([k, v]) => `<option value="${k}" ${r.periodicidad === k ? "selected" : ""}>${v}</option>`).join("")}</select></label>
    <div id="bloque-periodico" class="${["bolsa", "semanal", "mensual", "unico"].includes(r.periodicidad) ? "hide" : ""}">
      <label class="f">Mes en que vence<select name="mes_vencimiento">${MESES.map((m, i) => `<option value="${i + 1}" ${Number(r.mes_vencimiento) === i + 1 ? "selected" : ""}>${m}</option>`).join("")}</select></label>
      <label class="check"><input type="checkbox" name="provisionar" ${r.provisionar !== false ? "checked" : ""}> Ahorrar mes a mes (provisi\xF3n) para tener el dinero listo al vencimiento</label>
    </div>
    <label class="f">\xBFA qui\xE9n beneficia?<small>Se reparte solo entre los marcados</small></label>
    <div class="chips">${activos().map((m) => `<label class="check chip"><input type="checkbox" name="ben" value="${m.id}" ${todos || r.beneficiarios.includes(m.id) ? "checked" : ""}> ${esc2(m.nombre)}</label>`).join("")}</div>
    <label class="f">\xBFQui\xE9n lo paga habitualmente?<select name="pagador_habitual">${pagadorOpts(r.pagador_habitual)}</select></label>
    <label class="f">Desde el mes<input type="month" name="mes_inicio" required value="${esc2(r.mes_inicio)}"></label>
    ${c ? "" : `<label class="switch-row"><span><b>Es una emergencia</b><br><small>Salud, reparaciones urgentes\u2026 Se aprueba al instante y se avisa a todos.</small></span><span class="switch"><input type="checkbox" name="emergencia"><span></span></span></label>`}
    <label class="f">Nota o justificaci\xF3n<textarea name="nota" maxlength="500" placeholder="Explica por qu\xE9 se necesita">${esc2(r.nota || "")}</textarea></label>
    ${sugerir ? `<label class="f">\xBFQu\xE9 cambias y por qu\xE9? (obligatorio)<textarea name="motivo" maxlength="400" required placeholder="Ej: propongo bajar el monto porque encontr\xE9 un plan m\xE1s barato"></textarea></label>` : ""}
    <button class="btn block" type="submit">${I.check} ${sugerir ? "Enviar mi sugerencia a aprobaci\xF3n" : c ? "Guardar y pedir aprobaci\xF3n" : "Enviar a aprobaci\xF3n"}</button>
  </form>`);
  }
  function cambiosCosto(a, b) {
    const out = [];
    const bens = (x) => x.beneficiarios?.length ? x.beneficiarios.map(nombre).join(", ") : "todos";
    if (a.nombre !== b.nombre) out.push(`nombre "${a.nombre}" \u2192 "${b.nombre}"`);
    if (Number(a.monto) !== Number(b.monto) || a.moneda !== b.moneda || !!a.variable !== !!b.variable) out.push(`monto ${montoCosto(a)} \u2192 ${montoCosto(b)}`);
    if (a.periodicidad !== b.periodicidad) out.push(`frecuencia ${PERIODO_TXT[a.periodicidad]} \u2192 ${PERIODO_TXT[b.periodicidad]}`);
    if (a.categoria !== b.categoria) out.push(`categor\xEDa ${a.categoria} \u2192 ${b.categoria}`);
    if (bens(a) !== bens(b)) out.push(`beneficiarios ${bens(a)} \u2192 ${bens(b)}`);
    if (a.pagador_habitual !== b.pagador_habitual) out.push(`paga ${nombre(a.pagador_habitual)} \u2192 ${nombre(b.pagador_habitual)}`);
    if (a.mes_inicio !== b.mes_inicio) out.push(`desde ${mesLabel2(a.mes_inicio)} \u2192 ${mesLabel2(b.mes_inicio)}`);
    if (Number(a.mes_vencimiento || 0) !== Number(b.mes_vencimiento || 0)) out.push("mes de vencimiento");
    if (!!a.provisionar !== !!b.provisionar) out.push(b.provisionar ? "ahora con provisi\xF3n" : "sin provisi\xF3n");
    if ((a.nota || "") !== (b.nota || "")) out.push("nota");
    return out;
  }
  function pagadorOpts(sel) {
    return [COMUN2, ...activos().map((m) => m.id)].map((id) => `<option value="${id}" ${sel === id ? "selected" : ""}>${esc2(id === S.yo.id ? nombre(id) + " (yo)" : nombre(id))}</option>`).join("");
  }
  async function guardarCosto(fd) {
    const id = fd.get("id");
    const bens = fd.getAll("ben");
    const per = fd.get("periodicidad");
    const emergencia = fd.get("emergencia") === "on";
    const plazo = Number(S.db.ajustes.plazo_dias ?? 3);
    const row = {
      nombre: fd.get("nombre").trim(),
      categoria: fd.get("categoria"),
      periodicidad: per,
      moneda: fd.get("moneda"),
      variable: per === "bolsa" || fd.get("variable") === "on",
      monto: Number(fd.get("monto")) || 0,
      beneficiarios: bens.length === activos().length ? [] : bens,
      pagador_habitual: fd.get("pagador_habitual"),
      mes_inicio: fd.get("mes_inicio"),
      mes_vencimiento: ["bolsa", "semanal", "mensual", "unico"].includes(per) ? null : Number(fd.get("mes_vencimiento")),
      provisionar: fd.get("provisionar") === "on",
      nota: String(fd.get("nota") || "").slice(0, 500),
      vence_aprobacion: new Date(Date.now() + plazo * 864e5).toISOString()
    };
    if (!bens.length) throw new Error("Marca al menos un beneficiario");
    if (!(row.monto >= 0)) throw new Error("Monto inv\xE1lido");
    if (per === "bolsa") {
      row.provisionar = false;
      row.moneda = "CLP";
    }
    if (!row.variable && !(Number(fd.get("monto")) >= 0 && fd.get("monto") !== "")) throw new Error('Ingresa el monto, o marca "Monto variable"');
    if (row.variable && esProvision(row) && !(row.monto > 0)) throw new Error("Para ahorrar mes a mes (provisi\xF3n) indica un monto estimado");
    if (id) {
      const prev = S.db.costos.find((c) => c.id === id);
      const sugerencia = fd.get("modo") === "sugerir";
      const cambios = cambiosCosto(prev, row);
      if (sugerencia && !cambios.length) throw new Error("No cambiaste nada: ajusta alg\xFAn dato para sugerir el cambio");
      row.estado = "pendiente";
      row.ronda = (prev.ronda || 1) + 1;
      row.propuesto_por = S.yo.id;
      await S.store.update("costos", id, row);
      if (sugerencia) {
        const motivo = String(fd.get("motivo") || "").trim().slice(0, 400);
        await S.store.insert("votos", {
          objeto_tipo: "costo",
          objeto_id: id,
          miembro_id: S.yo.id,
          voto: "comenta",
          ronda: row.ronda,
          comentario: `Suger\xED un cambio: ${cambios.join("; ")}. ${motivo}`.slice(0, 500)
        });
        await log("costo", id, `Sugiri\xF3 un cambio a la propuesta de ${nombre(autorCosto(prev))}: ${cambios.join("; ")}`, { motivo });
        notificar("costo_nuevo", `${S.yo.nombre} sugiri\xF3 un cambio a "${row.nombre}": ${cambios.join("; ")}. ${motivo} Necesita tu aprobaci\xF3n.`);
        return;
      }
      await log("costo", id, "Costo modificado: vuelve a aprobaci\xF3n", { antes: { monto: prev.monto, moneda: prev.moneda }, despues: { monto: row.monto, moneda: row.moneda } });
      notificar("costo_nuevo", `${S.yo.nombre} modific\xF3 "${row.nombre}" (${montoCosto(row)}). Necesita tu aprobaci\xF3n.`);
      return;
    }
    row.emergencia = emergencia;
    row.estado = emergencia ? "aprobado" : "pendiente";
    row.creado_por = S.yo.id;
    row.ronda = 1;
    const n = await S.store.insert("costos", row);
    await log("costo", n.id, emergencia ? "Gasto de emergencia registrado (aprobaci\xF3n inmediata)" : "Costo enviado a aprobaci\xF3n", { nombre: row.nombre, monto: row.monto, moneda: row.moneda });
    notificar(emergencia ? "emergencia" : "costo_nuevo", `${S.yo.nombre} ${emergencia ? "registr\xF3 un gasto de EMERGENCIA" : "propone un nuevo costo"}: "${row.nombre}" (${montoCosto(row)}). ${row.nota}`);
  }
  function sheetVerCosto(id) {
    const c = S.db.costos.find((x) => x.id === id);
    if (!c) return;
    const pagos = S.db.pagos.filter((p) => p.costo_id === id).sort((a, b) => b.fecha.localeCompare(a.fecha));
    const hist = S.db.historial.filter((h) => h.objeto_tipo === "costo" && h.objeto_id === id);
    const fondo = fondoProvision(c, S.db.pagos, S.mes, S.rates);
    abrirSheet(`${sheetHead(c.nombre, `${c.categoria} \xB7 ${PERIODO_TXT[c.periodicidad]}`)}
  <section class="card">
    ${esBolsa(c) ? `<div class="grid2"><div class="kpi"><small>Comprado en ${mesLabel2(S.mes).toLowerCase()}</small><b>${clp2(gastadoBolsa(c, S.db.pagos, S.mes))}</b></div>
      <div class="kpi"><small>${Number(c.monto) > 0 ? "Tope mensual" : "Promedio 3 meses"}</small><b>${Number(c.monto) > 0 ? clp2(c.monto) : clp2(promedioBolsa(c, S.db.pagos, S.mes))}</b></div></div>
      ${Number(c.monto) > 0 ? `<div class="bar u-mt8"><div class="bar-fill ${gastadoBolsa(c, S.db.pagos, S.mes) > c.monto ? "bad" : gastadoBolsa(c, S.db.pagos, S.mes) >= c.monto * 0.9 ? "warn" : ""}" data-w="${Math.min(100, gastadoBolsa(c, S.db.pagos, S.mes) / c.monto * 100)}"></div></div>` : ""}` : `<div class="grid2"><div class="kpi"><small>Monto</small><b>${montoCosto(c)}</b></div>
      ${c.variable && !esProvision(c) ? `<div class="kpi"><small>\xDAltimo pago</small><b>${ultimoPago(c.id) ? clp2(ultimoPago(c.id).monto_clp) : "\u2013"}</b></div>` : `<div class="kpi"><small>${esProvision(c) ? "Provisi\xF3n mensual" : "En pesos hoy"}</small><b>${clp2(esProvision(c) ? provisionMensual(c, S.rates) : aCLP(c.monto, c.moneda, S.rates))}</b></div>`}</div>`}
    ${esProvision(c) ? `<p class="u-mt10">Fondo ahorrado a la fecha: <b>${clp2(fondo)}</b>. Vence en ${MESES[(c.mes_vencimiento || 1) - 1]}.</p>` : ""}
    <p><small>Beneficiarios: ${c.beneficiarios?.length ? c.beneficiarios.map(nombre).map(esc2).join(", ") : "todos"} \xB7 Paga: ${esc2(nombre(c.pagador_habitual))}</small></p>
    <p><small>Vigente desde ${mesLabel2(c.mes_inicio)}${c.mes_fin ? " hasta " + mesLabel2(c.mes_fin) : ""} \xB7 ${estadoChip(c.estado)}</small></p>
    ${c.nota ? `<div class="comment">${esc2(c.nota)}</div>` : ""}
  </section>
  ${c.estado === "aprobado" && !mesCerrado(S.mes) ? esBolsa(c) ? `<button class="btn block" data-a="registrarCompra" data-id="${c.id}">${I.cart} Registrar compra</button>` : `<button class="btn block" data-a="registrarPago" data-id="${c.id}">${I.camera} Registrar pago de ${mesLabel2(S.mes).toLowerCase()}</button>` : ""}
  <div class="btn-row">
    <button class="btn sec" data-a="editarCosto" data-id="${c.id}">${I.edit} Editar</button>
    ${c.estado === "aprobado" && !c.mes_fin ? `<button class="btn sec" data-a="darBaja" data-id="${c.id}">Dar de baja</button>` : ""}
    ${["pendiente", "en_discusion"].includes(c.estado) && c.creado_por === S.yo.id ? `<button class="btn sec" data-a="archivar" data-t="costos" data-id="${c.id}">Retirar</button>` : ""}
  </div>
  <div class="sec-t"><h2>${esBolsa(c) ? "Compras" : "Pagos"}</h2></div>
  <section class="card list">${pagos.length ? pagos.slice(0, esBolsa(c) ? 60 : 24).map((p) => `
    <div class="row">${av(p.pagado_por, "sm")}<div class="grow"><span>${mesLabel2(p.mes)}</span><small>${fechaTxt(p.fecha)} \xB7 ${esc2(nombre(p.pagado_por))}${p.nota ? " \xB7 " + esc2(p.nota) : ""}</small></div>
      <div class="end"><b>${clp2(p.monto_clp)}</b>${p.comprobante ? `<br><button class="btn ghost sm" data-a="verArchivo" data-p="${esc2(p.comprobante)}">\u{1F4CE} Ver</button>` : ""}${p.creado_por === S.yo.id && !mesCerrado(p.mes) ? `<button class="btn ghost sm" data-a="borrar" data-t="pagos" data-id="${p.id}">Eliminar</button>` : ""}</div></div>`).join("") : '<p class="muted">Sin pagos registrados.</p>'}</section>
  ${hist.length ? `<details class="card"><summary>Migas de pan (${hist.length})</summary>${hist.map((h) => `<div class="comment"><b>${esc2(nombre(h.miembro_id))}</b> \xB7 ${fechaHora(h.creado)}<br>${esc2(h.accion)}</div>`).join("")}</details>` : ""}`);
  }
  function sheetElegirCosto() {
    const lista = S.db.costos.filter((c) => costoActivoEnMes(c, S.mes));
    abrirSheet(`${sheetHead("\xBFQu\xE9 pagaste?", mesLabel2(S.mes))}
  <section class="card list">${lista.length ? lista.sort((a, b) => a.nombre.localeCompare(b.nombre)).map((c) => `
    <div class="row tap" data-a="${esBolsa(c) ? "registrarCompra" : "registrarPago"}" data-id="${c.id}"><div class="ico">${esBolsa(c) ? I.cart : I.receipt}</div><div class="grow"><b>${esc2(c.nombre)}</b><small>${esc2(c.categoria)}</small></div><div class="end">${montoCosto(c)}</div></div>`).join("") : '<p class="muted">No hay costos aprobados vigentes. Crea uno primero.</p>'}</section>
  <button class="btn sec block" data-a="nuevoCosto">${I.plus} Es un costo nuevo</button>`);
  }
  function sheetCompra(bolsaId) {
    if (mesCerrado(S.mes)) return toast("Este mes est\xE1 cerrado", true);
    const bolsas = bolsasActivas();
    if (!bolsas.length) return toast('Primero creen una bolsa en Costos (frecuencia "Bolsa")', true);
    const sel = bolsaId || S.ultimaBolsa || bolsas[0].id;
    S.archivo = null;
    S.iaUltimo = null;
    abrirSheet(`${sheetHead("Registrar compra", "Sin votaci\xF3n: se suma a la bolsa del mes")}
  <form data-form="compra">
    ${bolsas.length > 1 ? `<label class="f">\xBFA qu\xE9 bolsa?<select name="costo_id">${bolsas.map((c) => `<option value="${c.id}" ${c.id === sel ? "selected" : ""}>${esc2(c.nombre)}</option>`).join("")}</select></label>` : `<input type="hidden" name="costo_id" value="${bolsas[0].id}"><p class="muted"><small>${I.cart} Bolsa <b>${esc2(bolsas[0].nombre)}</b></small></p>`}
    ${campoArchivo("pago")}
    <label class="f">Monto (CLP)<input type="number" name="monto" min="1" step="1" required inputmode="numeric" placeholder="Total de la boleta"></label>
    <label class="f">\xBFQu\xE9 compraste? (opcional)<input type="text" name="nota" maxlength="300" placeholder="Ej: pan, compra grande del mes, feria"></label>
    <div class="inline"><label class="f">Fecha<input type="date" name="fecha" required value="${defaultFecha(S.mes)}"></label>
      <label class="f">\xBFQui\xE9n pag\xF3?<select name="pagado_por">${pagadorOpts(S.yo.id)}</select></label></div>
    <button class="btn block" type="submit">${I.check} Guardar compra</button>
  </form>`);
  }
  async function guardarCompra(fd) {
    const c = S.db.costos.find((x) => x.id === fd.get("costo_id"));
    const fecha = fd.get("fecha");
    const mes = mesDeFecha(fecha);
    if (mesCerrado(mes)) throw new Error("Ese mes ya est\xE1 cerrado");
    if (!costoActivoEnMes(c, mes)) throw new Error(`La bolsa ${c.nombre} no est\xE1 vigente en ${mesLabel2(mes)}`);
    const monto = Math.round(Number(fd.get("monto")));
    if (!(monto > 0)) throw new Error("Ingresa el monto de la compra");
    const antes = gastadoBolsa(c, S.db.pagos, mes);
    const comprobante = await subirArchivoForm();
    const n = await S.store.insert("pagos", {
      costo_id: c.id,
      mes,
      fecha,
      moneda: "CLP",
      monto_original: monto,
      tasa: 1,
      monto_clp: monto,
      pagado_por: fd.get("pagado_por"),
      comprobante,
      nota: String(fd.get("nota") || "").trim().slice(0, 300),
      creado_por: S.yo.id
    });
    S.ultimaBolsa = c.id;
    await log("costo", c.id, `Compra en ${c.nombre}: ${clp2(monto)} por ${nombre(fd.get("pagado_por"))}${fd.get("nota") ? ` (${fd.get("nota")})` : ""}`, { pago: n.id });
    const tope = Number(c.monto) || 0;
    const despues = antes + monto;
    if (tope > 0) {
      const cruza = (x) => antes < tope * x && despues >= tope * x;
      if (cruza(1)) notificar("tope_bolsa", `La bolsa ${c.nombre} pas\xF3 su tope de ${mesLabel2(mes).toLowerCase()}: ${clp2(despues)} de ${clp2(tope)}.`);
      else if (cruza(0.9)) notificar("tope_bolsa", `La bolsa ${c.nombre} va en ${pct2(despues / tope)} de su tope: ${clp2(despues)} de ${clp2(tope)}.`);
    }
    if (mes !== S.mes) S.mes = mes;
  }
  function sheetPago(costoId) {
    const c = S.db.costos.find((x) => x.id === costoId);
    if (mesCerrado(S.mes)) return toast("Este mes est\xE1 cerrado", true);
    abrirSheet(`${sheetHead("Registrar pago", c.nombre)}
  <form data-form="pago">
    <input type="hidden" name="costo_id" value="${c.id}">
    ${campoArchivo("pago")}
    <div class="inline"><label class="f w30">Moneda${selectMoneda(c.moneda)}</label>
      <label class="f">Monto pagado${c.variable ? `<small>Monto variable: ingresa lo que pagaste este mes${ultimoPago(c.id) ? ` (\xFAltimo pago: ${clp2(ultimoPago(c.id).monto_clp)})` : ""}</small>` : ""}<input type="number" name="monto" step="any" min="0" required inputmode="decimal" value="${c.variable ? "" : esc2(c.monto)}" ${c.variable ? 'placeholder="Monto de la boleta"' : ""}></label></div>
    ${c.periodicidad === "semanal" ? `<div class="alert info">${I.calendar}<span>Costo <b>semanal</b>: registra un pago por semana (llevas ${S.db.pagos.filter((p) => p.costo_id === c.id && p.mes === S.mes).length} de ${semanasDelMes(S.mes)} este mes). Al cierre del mes se suman todos y se ajustan en el balance.</span></div>` : ""}
    <label class="f">Fecha de pago<input type="date" name="fecha" required value="${defaultFecha(S.mes)}"></label>
    <label class="f">\xBFQui\xE9n pag\xF3?<select name="pagado_por">${pagadorOpts(c.pagador_habitual === COMUN2 ? COMUN2 : S.yo.id)}</select></label>
    <label class="f">Nota<input type="text" name="nota" maxlength="300"></label>
    ${c.periodicidad !== "unico" && !c.variable ? `<p class="muted"><small>${I.info} Si el monto cambi\xF3 y adjuntas el comprobante, el costo se actualiza autom\xE1ticamente y queda registrado en el historial.</small></p>` : ""}
    <button class="btn block" type="submit">${I.check} Guardar pago</button>
  </form>`);
  }
  async function guardarPago(fd) {
    const c = S.db.costos.find((x) => x.id === fd.get("costo_id"));
    const fecha = fd.get("fecha");
    const mes = mesDeFecha(fecha);
    if (mesCerrado(mes)) throw new Error("Ese mes ya est\xE1 cerrado");
    const moneda = fd.get("moneda");
    const monto = Number(fd.get("monto"));
    const r = moneda === "CLP" ? { uf: 1, usd: 1 } : await ratesDe(fecha);
    const t = tasa(moneda, r);
    if (!t) throw new Error("No hay valor de " + moneda + " para esa fecha");
    const comprobante = await subirArchivoForm();
    const row = {
      costo_id: c.id,
      mes,
      fecha,
      moneda,
      monto_original: monto,
      tasa: t,
      monto_clp: Math.round(monto * t),
      pagado_por: fd.get("pagado_por"),
      comprobante,
      nota: String(fd.get("nota") || "").slice(0, 300),
      creado_por: S.yo.id
    };
    const n = await S.store.insert("pagos", row);
    await log("costo", c.id, `Pago registrado: ${clp2(row.monto_clp)} por ${nombre(row.pagado_por)}${comprobante ? " (con comprobante)" : ""}`, { pago: n.id });
    if (comprobante && !c.variable && c.periodicidad !== "unico" && moneda === c.moneda && Number(c.monto) !== monto) {
      await S.store.update("costos", c.id, { monto });
      await log("costo", c.id, `Monto actualizado autom\xE1ticamente de ${montoTxt(c.monto, c.moneda)} a ${montoTxt(monto, moneda)} con comprobante`, { antes: c.monto, despues: monto, comprobante });
    }
  }
  function vAprobar() {
    const costos = S.db.costos.filter((c) => ["pendiente", "en_discusion"].includes(c.estado));
    const prest = S.db.prestamos.filter((p) => ["pendiente", "en_discusion"].includes(p.estado));
    const saldos = tarjetasSolicitudes() + alertasSaldos();
    if (!costos.length && !prest.length) return saldos || `<div class="empty">${nugget("panza", { tam: "xl", anim: "respirar" })}<p><b>Todo al d\xEDa.</b><br>Nugget aprueba con la panza al aire \u{1F43E}</p></div>`;
    return `
  ${saldos}
  <p class="muted"><small>Los costos nuevos necesitan la aprobaci\xF3n de todos. Si nadie rechaza dentro de ${S.db.ajustes.plazo_dias ?? 3} d\xEDas, se aprueban solos.</small></p>
  ${costos.map((c) => tarjetaVoto(c, "costo")).join("")}
  ${prest.map((p) => tarjetaVoto(p, "prestamo")).join("")}`;
  }
  function tarjetasSolicitudes() {
    return solicitudesPendientes().map((x) => `<section class="card">
    <div class="row u-pt0"><span class="av c7">${esc2(x.nombre[0] || "?")}</span><div class="grow"><b>${esc2(x.nombre)} pide acceso</b><small>${esc2(x.email)} \xB7 ${fechaTxt(x.creado)}</small></div><span class="chip warn">Acceso</span></div>
    ${x.mensaje ? `<div class="comment">${esc2(x.mensaje)}</div>` : ""}
    <p class="muted"><small>Si la apruebas, podr\xE1 ver los ingresos compartidos, costos y balances del hogar, y votar\xE1 las aprobaciones.</small></p>
    <div class="btn-row"><button class="btn okb" data-a="aprobarAcceso" data-id="${x.id}">${I.check} Aprobar</button><button class="btn bad" data-a="rechazarAcceso" data-id="${x.id}">${I.x} Rechazar</button></div>
  </section>`).join("");
  }
  async function resolverAcceso(id, aprobar) {
    const x = S.db.solicitudes.find((s2) => s2.id === id);
    await guardar(async () => {
      if (aprobar) {
        const existente = S.db.miembros.find((m) => m.id === id);
        if (existente) await S.store.update("miembros", id, { activo: true });
        else {
          const usados = new Set(S.db.miembros.map((m) => m.color));
          const color = [0, 1, 2, 3, 4, 5, 6, 7].find((c) => !usados.has(c)) ?? 7;
          await S.store.insert("miembros", { id, nombre: x.nombre, email: x.email, color, compartir_ingresos: true, compromisos_personales: 0, activo: true, rol: "miembro" });
        }
      }
      await S.store.update("solicitudes", id, { estado: aprobar ? "aprobada" : "rechazada", resuelta_por: S.yo.id, resuelta_en: (/* @__PURE__ */ new Date()).toISOString() });
      await log("acceso", id, `${aprobar ? "Aprob\xF3" : "Rechaz\xF3"} el acceso de ${x.nombre} (${x.email})`, null);
      S.store.fn("acceso", { body: { accion: "resuelta", id } }).catch(() => {
      });
      if (aprobar) setTimeout(() => huellitas(14), 200);
    }, aprobar ? `${x.nombre} ya es integrante del hogar. \xA1Nugget le da la bienvenida!` : "Solicitud rechazada");
  }
  async function cambiarActivo(id, activo) {
    const m = S.db.miembros.find((x) => x.id === id);
    await guardar(async () => {
      await S.store.update("miembros", id, { activo });
      if (activo) {
        const sol = S.db.solicitudes.find((s2) => s2.id === id);
        if (sol && sol.estado !== "aprobada") await S.store.update("solicitudes", id, { estado: "aprobada", resuelta_por: S.yo.id, resuelta_en: (/* @__PURE__ */ new Date()).toISOString() });
      }
      await log("acceso", id, `${activo ? "Reactiv\xF3" : "Desactiv\xF3"} el acceso de ${m.nombre}`, null);
    }, activo ? `${m.nombre} reactivado` : `${m.nombre} desactivado`);
  }
  function tarjetaVoto(o, tipo) {
    const v = estadoVotacion(o, tipo, S.db.votos, S.db.miembros);
    const soyAutor = v.autor === S.yo.id;
    const yaVote = v.aprueban.has(S.yo.id) || v.rechazan.has(S.yo.id);
    const titulo = tipo === "costo" ? o.nombre : `Pr\xE9stamo para ${nombre(o.solicitante)}`;
    const monto = tipo === "costo" ? `${montoCosto(o)} \xB7 ${PERIODO_TXT[o.periodicidad]}` : `${clp2(o.monto)} en ${o.cuotas} cuota${o.cuotas > 1 ? "s" : ""}`;
    return `<section class="card">
    <div class="row u-pt0">${av(v.autor)}<div class="grow"><b>${esc2(titulo)}</b><small>${esc2(nombre(v.autor))}${tipo === "costo" && o.propuesto_por && o.propuesto_por !== o.creado_por ? ` sugiri\xF3 cambios a la propuesta de ${esc2(nombre(o.creado_por))}` : ""} \xB7 ${fechaTxt(o.creado)} \xB7 ${tiempoRestante(o.vence_aprobacion)}</small></div>${estadoChip(o.estado)}</div>
    <p class="mid">${monto}</p>
    ${tipo === "costo" ? `<p><small>${esc2(o.categoria)}${o.beneficiarios?.length ? " \xB7 solo para " + o.beneficiarios.map(nombre).map(esc2).join(", ") : ""}</small></p>` : `<p><small>${o.tipo === "cubrir_aporte" ? "Para cubrir su aporte del mes" : "Pr\xE9stamo libre"} \xB7 ${o.via_liquidacion ? "se entrega v\xEDa liquidaci\xF3n mensual" : "entregado fuera del sistema"}</small></p>
      <p><small>Reparto entre prestamistas: ${Object.entries(o.reparto || {}).map(([id, f]) => `${esc2(nombre(id))} ${pct2(f)}`).join(" \xB7 ")}</small></p>`}
    ${o.nota || o.motivo ? `<div class="comment">${esc2(o.nota || o.motivo)}</div>` : ""}
    <div class="chips u-my8">${v.otros.map((m) => `<span class="chip ${v.aprueban.has(m.id) ? "ok" : v.rechazan.has(m.id) ? "bad" : ""}">${esc2(m.nombre)} ${v.aprueban.has(m.id) ? "\u2713" : v.rechazan.has(m.id) ? "\u2717" : "\u2026"}</span>`).join("")}</div>
    ${v.comentarios.map((x) => `<div class="comment"><b>${esc2(nombre(x.miembro_id))}</b>: ${esc2(x.comentario)}</div>`).join("")}
    ${!soyAutor && !yaVote ? `<div class="btn-row"><button class="btn okb" data-a="votar" data-tipo="${tipo}" data-id="${o.id}" data-v="aprueba">${I.check} Aprobar</button><button class="btn bad" data-a="votar" data-tipo="${tipo}" data-id="${o.id}" data-v="rechaza">${I.x} Rechazar</button></div>` : ""}
    ${!soyAutor && yaVote ? `<button class="btn ghost block" data-a="quitarVoto" data-tipo="${tipo}" data-id="${o.id}">Cambiar mi voto</button>` : ""}
    <div class="btn-row">
      <button class="btn sec sm" data-a="votar" data-tipo="${tipo}" data-id="${o.id}" data-v="comenta">\u{1F4AC} Comentar</button>
      ${soyAutor && o.estado === "en_discusion" ? `<button class="btn sec sm" data-a="reenviar" data-tipo="${tipo}" data-id="${o.id}">Reenviar</button>` : ""}
      ${tipo === "costo" && !soyAutor ? `<button class="btn sec sm" data-a="sugerirCambio" data-id="${o.id}">${I.edit} Sugerir cambio</button>` : ""}
      ${(tipo === "costo" ? o.creado_por === S.yo.id : soyAutor) ? `<button class="btn ghost sm" data-a="archivar" data-t="${tipo === "costo" ? "costos" : "prestamos"}" data-id="${o.id}">Retirar</button>` : ""}
      ${tipo === "prestamo" && !soyAutor ? `<button class="btn sec sm" data-a="ajustarPrestamo" data-id="${o.id}">Ajustar condiciones</button>` : ""}
    </div>
  </section>`;
  }
  function sheetVoto(tipo, id, voto) {
    const t = { aprueba: "Aprobar", rechaza: "Rechazar", comenta: "Comentar" }[voto];
    abrirSheet(`${sheetHead(t)}
  <form data-form="voto"><input type="hidden" name="tipo" value="${tipo}"><input type="hidden" name="id" value="${id}"><input type="hidden" name="voto" value="${voto}">
    <label class="f">${voto === "rechaza" ? "Cu\xE9ntales por qu\xE9 (obligatorio)" : "Comentario (opcional)"}<textarea name="comentario" maxlength="500" ${voto !== "aprueba" ? "required" : ""}></textarea></label>
    <button class="btn block ${voto === "rechaza" ? "bad" : voto === "aprueba" ? "okb" : ""}" type="submit">${t}</button>
  </form>`);
  }
  async function guardarVoto(fd) {
    const tipo = fd.get("tipo");
    const id = fd.get("id");
    const voto = fd.get("voto");
    const tabla = tipo === "costo" ? "costos" : "prestamos";
    const obj = S.db[tabla].find((x) => x.id === id);
    await S.store.insert("votos", { objeto_tipo: tipo, objeto_id: id, miembro_id: S.yo.id, voto, comentario: String(fd.get("comentario") || "").slice(0, 500) || null, ronda: obj.ronda || 1 });
    const nombreObj = tipo === "costo" ? obj.nombre : "pr\xE9stamo de " + nombre(obj.solicitante);
    if (voto === "comenta") return;
    await log(tipo, id, voto === "aprueba" ? "Aprob\xF3" : "Rechaz\xF3: " + fd.get("comentario"), null);
    if (voto === "rechaza") {
      await S.store.update(tabla, id, { estado: "en_discusion" });
      notificar("rechazo", `${S.yo.nombre} rechaz\xF3 "${nombreObj}": ${fd.get("comentario")}`);
      return;
    }
    const db = await S.store.loadAll();
    const o2 = db[tabla].find((x) => x.id === id);
    const v = estadoVotacion(o2, tipo, db.votos, db.miembros);
    if (v.aprobable && o2.estado === "pendiente") {
      await S.store.update(tabla, id, tipo === "prestamo" ? { estado: "aprobado", mes_desembolso: mesActual() } : { estado: "aprobado" });
      await log(tipo, id, "Aprobado por todos", null);
    }
  }
  async function quitarVoto(tipo, id) {
    const tabla = tipo === "costo" ? "costos" : "prestamos";
    const obj = S.db[tabla].find((x) => x.id === id);
    const mios = S.db.votos.filter((v) => v.objeto_tipo === tipo && v.objeto_id === id && v.miembro_id === S.yo.id && v.voto !== "comenta" && (v.ronda || 1) === (obj.ronda || 1));
    await guardar(async () => {
      for (const v of mios) await S.store.remove("votos", v.id);
      if (obj.estado === "en_discusion" && mios.some((v) => v.voto === "rechaza")) await S.store.update(tabla, id, { estado: "pendiente" });
    }, "Voto retirado");
  }
  async function reenviar(tipo, id) {
    const tabla = tipo === "costo" ? "costos" : "prestamos";
    const obj = S.db[tabla].find((x) => x.id === id);
    const plazo = Number(S.db.ajustes.plazo_dias ?? 3);
    await guardar(async () => {
      await S.store.update(tabla, id, { estado: "pendiente", ronda: (obj.ronda || 1) + 1, vence_aprobacion: new Date(Date.now() + plazo * 864e5).toISOString() });
      await log(tipo, id, "Reenviado a una nueva ronda de aprobaci\xF3n", null);
      notificar(tipo === "costo" ? "costo_nuevo" : "prestamo", `${S.yo.nombre} reenvi\xF3 "${obj.nombre || obj.motivo}" para una nueva votaci\xF3n.`);
    }, "Reenviado");
  }
  function vBalance() {
    const b = balance();
    const cerrado = b.fuente === "cierre";
    const yo = S.yo.id;
    const parts = [...activos().map((m) => m.id), COMUN2];
    const futuro = S.mes > mesActual();
    return `
  ${cerrado ? `<div class="alert ok">${I.lock}<span>Mes cerrado el ${fechaTxt(b.cierre.creado)} por ${esc2(nombre(b.cierre.cerrado_por))} \xB7 ${b.cierre.modo === "arrastrar" ? "saldos arrastrados al mes siguiente" : "liquidado con transferencias"}.</span></div>` : ""}
  ${(b.avisos || []).some((a) => a.tipo === "sin_ingresos") ? `<div class="alert warn">${I.alert}<span>No hay ingresos registrados: el reparto se hace en partes iguales hasta que cada uno registre los suyos.</span></div>` : ""}
  <section class="card">
    <h2>1. Ingresos del mes</h2>
    <table class="tbl"><tr><th>Integrante</th><th>Ingreso</th><th>%</th></tr>
    ${activos().map((m) => `<tr><td>${esc2(m.nombre)}</td><td>${puedeVerIngresos(m.id) ? clp2(b.ingresos[m.id]) : "privado"}</td><td>${b.totalIngresos ? pct2((b.ingresos[m.id] || 0) / b.totalIngresos) : "\u2013"}</td></tr>`).join("")}
    <tr><td><b>Total</b></td><td><b>${clp2(b.totalIngresos)}</b></td><td></td></tr></table>
  </section>
  <section class="card">
    <h2>2. Costos compartidos: ${clp2(b.totalCostos)}</h2>
    <details><summary>Ver detalle (${b.items.length})</summary><table class="tbl">${b.items.map((it) => `<tr><td>${esc2(it.nombre)}${it.beneficiarios?.length ? " <small>(" + it.beneficiarios.map(nombre).map(esc2).join(", ") + ")</small>" : ""}</td><td>${clp2(it.monto)}</td></tr>`).join("")}</table></details>
    ${(b.avisos || []).filter((a) => a.tipo === "por_pagar").length ? `<p><small class="neg">${(b.avisos || []).filter((a) => a.tipo === "por_pagar").length} costo(s) a\xFAn sin pago registrado: no entran al balance hasta que se registren.</small></p>` : ""}
  </section>
  <section class="card">
    <h2>3. \xBFCu\xE1nto le toca a cada uno?</h2>
    <p><small>${{ proporcional_piso: "Proporcional al ingreso, con piso de equidad en la capacidad de ahorro", proporcional: "Proporcional al ingreso", iguales: "Partes iguales" }[b.regla]}</small></p>
    <table class="tbl"><tr><th></th><th>Proporcional</th><th>Final</th><th>Libre</th></tr>
    ${activos().map((m) => `<tr><td>${esc2(m.nombre)}</td><td>${clp2(b.cuotaProp[m.id])}</td><td><b>${clp2(b.cuota[m.id])}</b></td><td>${puedeVerIngresos(m.id) ? clp2(b.libre[m.id]) : "\u2013"}</td></tr>`).join("")}</table>
    ${b.ajustePiso ? `<div class="alert info">${I.info}<span>Se aplic\xF3 el <b>piso de equidad</b>: con el reparto proporcional, alguien con m\xE1s ingresos quedaba con menos dinero libre que otro con menos ingresos, as\xED que se nivel\xF3.</span></div>` : ""}
  </section>
  <section class="card">
    <h2>4. Lo que cada uno ya puso</h2>
    <table class="tbl"><tr><th></th><th>Pagos y aportes</th><th>Otros*</th><th>Resultado</th></tr>
    ${parts.map((p) => `<tr><td>${esc2(nombre(p))}</td><td>${clp2(b.credito[p])}</td><td>${clp2(b.otros[p])}</td><td class="${b.nets[p] < 0 ? "neg" : "pos"}"><b>${b.nets[p] < 0 ? "\u2212" : "+"}${clp2(Math.abs(b.nets[p]))}</b></td></tr>`).join("")}</table>
    <p><small>* Pr\xE9stamos, cuotas, gastos hechos por otro y saldos arrastrados. Resultado positivo = le deben; negativo = debe.</small></p>
    ${b.detalleOtros?.length ? `<details><summary>Ver otros movimientos</summary>${b.detalleOtros.map((d) => `<div class="comment">${esc2(d.txt || "")}${d.monto ? " \xB7 " + clp2(d.monto) : ""}</div>`).join("")}</details>` : ""}
  </section>
  <section class="card">
    <h2>5. Transferencias para cuadrar</h2>
    ${cerrado && b.cierre.modo === "liquidar" ? filasLiquidacion(S.mes, b.transferencias) : b.transferencias.length ? b.transferencias.map((t) => `<div class="transfer">${av(t.de, "sm")}<span>${esc2(nombre(t.de))}</span><span class="arrow">\u2192</span>${av(t.a, "sm")}<span>${esc2(nombre(t.a))}</span><span class="m">${clp2(t.monto)}</span></div>`).join("") : '<p class="pos">Todo cuadrado \u2713</p>'}
    <p><small>Transferir a \xAB${esc2(nombre(COMUN2))}\xBB repone la cuenta com\xFAn y el fondo de provisiones.</small></p>
    ${!cerrado && (b.nets[COMUN2] || 0) < 0 ? `<div class="alert info">${I.info}<span>La cuenta com\xFAn tiene m\xE1s dinero del necesario este mes. Si prefieres no retirarlo, ci\xE9rralo con <b>\xABArrastrar saldos\xBB</b> y queda como saldo a favor de quienes depositaron de m\xE1s.</span></div>` : ""}
  </section>
  ${!cerrado && !futuro ? `
    ${(b.nets[yo] || 0) < 0 ? `<button class="btn sec block" data-a="nuevoPrestamo" data-monto="${Math.abs(b.nets[yo])}">${I.hand} No me alcanza: pedir apoyo familiar</button>` : ""}
    <button class="btn block u-mt10" data-a="cerrarMes">${I.lock} Cerrar ${mesLabel2(S.mes).toLowerCase()}</button>` : ""}`;
  }
  var ESTADO_LIQ = { pendiente: '<span class="chip warn">Pendiente</span>', informada: '<span class="chip info">Por confirmar</span>', confirmada: '<span class="chip ok">Pagada \u2713</span>' };
  function filasLiquidacion(mes, transfers) {
    const liqs = S.db.liquidaciones.filter((l) => l.mes === mes);
    if (!liqs.length) {
      return transfers.length ? transfers.map((t) => `<div class="transfer">${av(t.de, "sm")}<span>${esc2(nombre(t.de))}</span><span class="arrow">\u2192</span>${av(t.a, "sm")}<span>${esc2(nombre(t.a))}</span><span class="m">${clp2(t.monto)}</span></div>`).join("") : '<p class="pos">Todo cuadrado \u2713</p>';
    }
    return liqs.map((l) => `<div class="transfer liq">
      <div class="liq-top">${av(l.de, "sm")}<span>${esc2(nombre(l.de))}</span><span class="arrow">\u2192</span>${av(l.a, "sm")}<span>${esc2(nombre(l.a))}</span><span class="m">${clp2(l.monto)}</span></div>
      <div class="liq-bot">${ESTADO_LIQ[l.estado]}
        ${l.estado === "informada" && l.informada_en ? `<small>informada ${fechaTxt(l.informada_en)}</small>` : ""}
        ${l.estado === "confirmada" && l.confirmada_en ? `<small>confirmada ${fechaTxt(l.confirmada_en)}</small>` : ""}
        ${l.comprobante ? `<button class="btn ghost sm" data-a="verArchivo" data-p="${esc2(l.comprobante)}">\u{1F4CE}</button>` : ""}
        ${l.estado === "pendiente" && representa(l.de) ? `<button class="btn sm" data-a="informarPago" data-id="${l.id}">Ya transfer\xED</button>` : ""}
        ${l.estado !== "confirmada" && representa(l.a) ? `<button class="btn okb sm" data-a="confirmarRecibo" data-id="${l.id}">Confirmar recibido</button>` : ""}
        ${l.estado === "informada" && representa(l.a) ? `<button class="btn ghost sm" data-a="noLlego" data-id="${l.id}">No me lleg\xF3</button>` : ""}
      </div></div>`).join("");
  }
  function sheetInformarPago(id) {
    const l = S.db.liquidaciones.find((x) => x.id === id);
    S.archivo = null;
    abrirSheet(`${sheetHead("Informar transferencia", `${nombre(l.de)} \u2192 ${nombre(l.a)} \xB7 ${clp2(l.monto)}`)}
  <form data-form="informar"><input type="hidden" name="id" value="${l.id}">
    ${campoArchivo("pago")}
    <p class="muted"><small>${esc2(nombre(l.a))} recibir\xE1 un aviso para confirmar que le lleg\xF3 el dinero.</small></p>
    <button class="btn block" type="submit">${I.check} Confirmo que transfer\xED ${clp2(l.monto)}</button>
  </form>`);
  }
  async function guardarInformar(fd) {
    const l = S.db.liquidaciones.find((x) => x.id === fd.get("id"));
    const comprobante = await subirArchivoForm();
    await S.store.update("liquidaciones", l.id, { estado: "informada", comprobante, informada_por: S.yo.id, informada_en: (/* @__PURE__ */ new Date()).toISOString() });
    await log("liquidacion", l.id, `Inform\xF3 transferencia de ${clp2(l.monto)} de ${nombre(l.de)} a ${nombre(l.a)} (${mesLabel2(l.mes)})`, null);
    notificar("recordatorio", `${nombre(l.de)} inform\xF3 que transfiri\xF3 ${clp2(l.monto)} a ${nombre(l.a)} (liquidaci\xF3n de ${mesLabel2(l.mes)}). Conf\xEDrmalo en la app.`);
  }
  async function cambiarLiquidacion(id, estado) {
    const l = S.db.liquidaciones.find((x) => x.id === id);
    await guardar(async () => {
      const patch = estado === "confirmada" ? { estado, confirmada_por: S.yo.id, confirmada_en: (/* @__PURE__ */ new Date()).toISOString() } : { estado, informada_por: null, informada_en: null };
      await S.store.update("liquidaciones", id, patch);
      await log("liquidacion", id, estado === "confirmada" ? `Confirm\xF3 recibir ${clp2(l.monto)} de ${nombre(l.de)}` : `Indic\xF3 que no recibi\xF3 ${clp2(l.monto)} de ${nombre(l.de)}`, null);
      if (estado === "pendiente") notificar("recordatorio", `${S.yo.nombre} indica que a\xFAn no le llega la transferencia de ${clp2(l.monto)} (liquidaci\xF3n de ${mesLabel2(l.mes)}). Rev\xEDsala.`);
      if (estado === "confirmada") setTimeout(() => huellitas(10), 200);
    }, estado === "confirmada" ? "Transferencia confirmada" : "Marcada como no recibida");
  }
  function sheetCerrarMes() {
    const b = balance();
    const pend = (b.avisos || []).filter((a) => a.tipo === "por_pagar").length;
    const sinIngreso = activos().filter((m) => !(b.ingresos[m.id] > 0)).map((m) => m.nombre);
    abrirSheet(`${sheetHead("Cerrar " + mesLabel2(S.mes))}
  ${pend ? `<div class="alert warn">${I.alert}<span>Hay ${pend} costo(s) sin pago registrado.</span></div>` : ""}
  ${sinIngreso.length ? `<div class="alert warn">${I.alert}<span>Sin ingresos registrados: ${esc2(sinIngreso.join(", "))}.</span></div>` : ""}
  <p>Al cerrar, el balance queda congelado y ya no se pueden agregar ni modificar movimientos de este mes. <b>No se puede deshacer.</b></p>
  <form data-form="cierre">
    <label class="check"><input type="radio" name="modo" value="liquidar" checked> <span><b>Liquidar</b><br><small>Cada uno hace las transferencias sugeridas y las marca como pagadas. Habr\xE1 un recordatorio diario por correo hasta que se confirmen.</small></span></label>
    <label class="check"><input type="radio" name="modo" value="arrastrar"> <span><b>Arrastrar saldos</b><br><small>Las deudas y saldos a favor pasan al mes siguiente como cr\xE9dito.</small></span></label>
    <button class="btn block" type="submit">${I.lock} Cerrar mes</button>
  </form>`);
  }
  async function guardarCierre(fd) {
    const b = calcularMes(S.db, S.mes, S.rates, S.totales[S.mes] || {});
    const snapshot = {
      mes: b.mes,
      ingresos: b.ingresos,
      totalIngresos: b.totalIngresos,
      items: b.items,
      totalCostos: b.totalCostos,
      regla: b.regla,
      cuota: b.cuota,
      cuotaProp: b.cuotaProp,
      libre: b.libre,
      ajustePiso: b.ajustePiso,
      credito: b.credito,
      otros: b.otros,
      detalleOtros: b.detalleOtros,
      nets: b.nets,
      transferencias: b.transferencias,
      avisos: [],
      rates: S.rates
    };
    const modo = fd.get("modo");
    await S.store.insert("cierres", { mes: S.mes, modo, snapshot, cerrado_por: S.yo.id });
    if (modo === "liquidar") {
      for (const t of b.transferencias) await S.store.insert("liquidaciones", { mes: S.mes, de: t.de, a: t.a, monto: t.monto, estado: "pendiente" });
    }
    await log("cierre", S.mes, `Mes ${mesLabel2(S.mes)} cerrado (${modo})`, { transferencias: b.transferencias.length });
    notificar("cierre", `${S.yo.nombre} cerr\xF3 ${mesLabel2(S.mes)} (${modo === "liquidar" ? "liquidar con transferencias" : "arrastrar saldos"}). ` + b.transferencias.map((t) => `${nombre(t.de)} \u2192 ${nombre(t.a)}: ${clp2(t.monto)}`).join("; "));
  }
  function vMas() {
    const items = [
      ["dashboard", I.chart, "Indicadores", "Dashboard con los KPI del hogar"],
      ["tickets", I.ticket, "Sugerencias", "Prop\xF3n cambios y mejoras a la app"],
      ["presupuestos", I.target, "Presupuestos", "Topes por \xE1rea y provisiones anuales"],
      ["prestamos", I.hand, "Pr\xE9stamos", "Pedir o aprobar apoyo familiar"],
      ["terceros", I.users, "Gastos por otro", "Lo que pagaste por otro integrante"],
      ["aportes", I.bank, "Cuenta com\xFAn", "Dep\xF3sitos a la cuenta compartida"],
      ["cartola", I.file, "Cartola", "Cargar y conciliar la cartola"],
      ["historial", I.clock, "Historial", "Registro de todo lo que pasa"],
      ["config", I.gear, "Configuraci\xF3n", "Perfil, reglas, IA, seguridad"]
    ];
    return `<div class="menu-grid u-mt8">${items.map(([id, ico, t, d]) => `<button data-a="sub" data-t="${id}">${ico}<b>${t}</b><small class="muted">${d}</small></button>`).join("")}</div>
  <section class="card firma u-mt18">${nugget("sol", { tam: "md", anim: "respirar" })}<div><b class="marca">Nugget<b>App</b></b><p class="muted"><small>Hecha con cari\xF1o (y pelos naranjos) para la familia ${esc2(CFG.NOMBRE_HOGAR || "")} \u{1F9E1}</small></p></div></section>
  <button class="btn sec block u-mt18" data-a="bloquear">${I.lock} Bloquear ahora</button>
  <button class="btn ghost block" data-a="salir">Cerrar sesi\xF3n</button>`;
  }
  var MESES_DASH = 6;
  var mesesDash = () => Array.from({ length: MESES_DASH }, (_, i) => addMes(S.mes, i - MESES_DASH + 1));
  async function cargarHistorico() {
    const faltan = mesesDash().filter((m) => !S.totales[m] && !mesCerrado(m));
    if (!faltan.length) return;
    S.cargandoDash = true;
    try {
      await Promise.all(faltan.map(async (m) => {
        S.totales[m] = await S.store.totales(m);
      }));
    } catch {
    }
    S.cargandoDash = false;
    if (S.sub === "dashboard") render();
  }
  var pctTxt = (x) => Number.isFinite(x) ? pct2(x) : "\u2013";
  function semaforo(valor, okHasta, warnHasta, mayorEsMejor = false) {
    if (!Number.isFinite(valor)) return "";
    if (mayorEsMejor) return valor >= okHasta ? "ok" : valor >= warnHasta ? "warn" : "bad";
    return valor <= okHasta ? "ok" : valor <= warnHasta ? "warn" : "bad";
  }
  var SEM_TXT = { ok: "Saludable", warn: "Atenci\xF3n", bad: "Alto" };
  function tarjetaKpi({ titulo, valor, detalle, ref, estado }) {
    return `<div class="kpi-card ${estado || ""}"><small>${esc2(titulo)}</small><b>${valor}</b>
    ${estado ? `<span class="chip ${estado}">${SEM_TXT[estado]}</span>` : ""}
    ${detalle ? `<p><small>${detalle}</small></p>` : ""}${ref ? `<p class="ref"><small>${ref}</small></p>` : ""}</div>`;
  }
  var clpCorto = (n) => {
    const v = Math.abs(Number(n) || 0);
    const sg = n < 0 ? "\u2212" : "";
    if (v >= 1e6) return `${sg}$${(v / 1e6).toLocaleString("es-CL", { maximumFractionDigits: v >= 1e7 ? 0 : 1 })}M`;
    if (v >= 1e3) return `${sg}$${Math.round(v / 1e3).toLocaleString("es-CL")}k`;
    return `${sg}$${Math.round(v)}`;
  };
  function graficoDona(partes, centroArriba, centroAbajo) {
    const total = partes.reduce((s2, p) => s2 + p.valor, 0);
    const R = 70;
    const C = 2 * Math.PI * R;
    const gap = partes.length > 1 ? 2.5 : 0;
    let acc = 0;
    const arcos = total > 0 ? partes.map((p) => {
      const largo = p.valor / total * C;
      const dash = Math.max(0, largo - gap);
      const off = -acc;
      acc += largo;
      return `<circle class="arc ${p.cls}" cx="100" cy="100" r="${R}" stroke-dasharray="${dash.toFixed(2)} ${(C - dash).toFixed(2)}" stroke-dashoffset="${off.toFixed(2)}" transform="rotate(-90 100 100)" data-tip="${esc2(p.nombre)}: ${clp2(p.valor)} (${pct2(p.valor / total)})"><title>${esc2(p.nombre)}: ${clp2(p.valor)}</title></circle>`;
    }).join("") : `<circle class="arc vacio" cx="100" cy="100" r="${R}"/>`;
    return `<svg class="dona" viewBox="0 0 200 200" role="img" aria-label="${esc2(centroAbajo)}">${arcos}
    <text x="100" y="98" class="dona-v">${esc2(centroArriba)}</text><text x="100" y="120" class="dona-t">${esc2(centroAbajo)}</text></svg>`;
  }
  function leyenda(partes, total) {
    return `<ul class="leyenda">${partes.map((p) => `<li data-tip="${esc2(p.nombre)}: ${clp2(p.valor)}"><i class="sw ${p.cls}"></i><span>${esc2(p.nombre)}</span><b>${clp2(p.valor)}</b><small>${total ? pct2(p.valor / total) : "\u2013"}</small></li>`).join("")}</ul>`;
  }
  function graficoColumnas(etiquetas, series, marcar = -1) {
    const W = 340;
    const H = 190;
    const L = 40;
    const B = 24;
    const T = 8;
    const max = Math.max(1, ...series.flatMap((s2) => s2.valores));
    const paso = Math.pow(10, Math.floor(Math.log10(max)));
    const tope = Math.ceil(max / paso) * paso;
    const y = (v) => T + (H - T - B) * (1 - v / tope);
    const grupo = (W - L - 4) / etiquetas.length;
    const bw = Math.min(16, (grupo - 10) / series.length - 2);
    const lineas = [0, 0.5, 1].map((f) => `<line class="grid" x1="${L}" x2="${W - 2}" y1="${y(tope * f)}" y2="${y(tope * f)}"/><text class="eje" x="${L - 5}" y="${y(tope * f) + 3}">${clpCorto(tope * f)}</text>`).join("");
    const barras = etiquetas.map((et, i) => {
      const x0 = L + i * grupo + (grupo - series.length * (bw + 2)) / 2;
      return series.map((s2, k) => {
        const v = s2.valores[i] || 0;
        const x = x0 + k * (bw + 2);
        const top = y(v);
        const h = H - B - top;
        const r = Math.min(4, h);
        const d = h <= 0 ? "" : `M${x},${H - B} V${top + r} Q${x},${top} ${x + r},${top} H${x + bw - r} Q${x + bw},${top} ${x + bw},${top + r} V${H - B} Z`;
        return d ? `<path class="col ${s2.cls}" d="${d}" data-tip="${esc2(et)} \xB7 ${esc2(s2.nombre)}: ${clp2(v)}"><title>${esc2(s2.nombre)}: ${clp2(v)}</title></path>` : "";
      }).join("") + `<rect class="hit" x="${L + i * grupo}" y="${T}" width="${grupo}" height="${H - T - B}" data-tip="${esc2(et)} \xB7 ${series.map((s2) => `${s2.nombre}: ${clp2(s2.valores[i] || 0)}`).join(" \xB7 ")}"/><text class="eje x${i === marcar ? " on" : ""}" x="${L + i * grupo + grupo / 2}" y="${H - 8}">${esc2(et)}</text>`;
    }).join("");
    return `<svg class="cols" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc2(series.map((s2) => s2.nombre).join(" y "))} por mes">${lineas}<line class="base" x1="${L}" x2="${W - 2}" y1="${H - B}" y2="${H - B}"/>${barras}</svg>`;
  }
  var leyendaSimple = (series) => `<div class="chips u-mb8">${series.map((s2) => `<span class="chip"><i class="sw ${s2.cls}"></i> ${esc2(s2.nombre)}</span>`).join("")}</div>`;
  var tipBox = () => '<p class="tip" aria-live="polite"><small>Toca el gr\xE1fico para ver las cifras</small></p>';
  function vDashboard() {
    const b = balance();
    const meses = mesesDash();
    const hist = meses.map((m) => ({ mes: m, b: m === S.mes ? b : balance(m) }));
    const ant = hist[hist.length - 2]?.b;
    const ing = b.totalIngresos;
    const cos = b.totalCostos;
    const cats = gastoPorCategoria(b);
    const carga = ing ? cos / ing : NaN;
    const vivienda = (cats.Vivienda || 0) + (cats["Gastos comunes"] || 0);
    const pVivienda = ing ? vivienda / ing : NaN;
    const libre = ing - cos;
    const pLibre = ing ? libre / ing : NaN;
    const antOk = ant && ant.totalIngresos > 0 && ant.items.some((it) => it.tipo === "pago");
    const varMes = antOk && ant.totalCostos ? cos / ant.totalCostos - 1 : NaN;
    const cargaAnt = antOk && ant.totalIngresos ? ant.totalCostos / ant.totalIngresos : NaN;
    const suscr = cats.Suscripciones || 0;
    const costoDe = (id) => S.db.costos.find((c) => c.id === id);
    const provs = S.db.costos.filter((c) => esProvision(c) && c.estado === "aprobado" && costoActivoEnMes(c, S.mes));
    const fondo = provs.reduce((s2, c) => s2 + Math.max(0, fondoProvision(c, S.db.pagos, S.mes, S.rates)), 0);
    const cuotaProv = provs.reduce((s2, c) => s2 + provisionMensual(c, S.rates), 0);
    const pres = S.db.presupuestos.filter((p) => p.monto_mensual > 0);
    const bolsasTope = S.db.costos.filter((c) => esBolsa(c) && costoActivoEnMes(c, S.mes) && Number(c.monto) > 0);
    const porPagar = (b.avisos || []).filter((a) => a.tipo === "por_pagar").length;
    const deudaFam = S.db.prestamos.filter((p) => p.estado === "aprobado").reduce((s2, p) => s2 + saldoPrestamo(p, mesActual()), 0);
    const liqPend = S.db.liquidaciones.filter((l) => l.estado !== "confirmada").reduce((s2, l) => s2 + Number(l.monto), 0);
    const catOrden = Object.entries(cats).sort((a, z) => z[1] - a[1]);
    const top = catOrden.slice(0, 5).map(([n, v], i) => ({ nombre: n, valor: v, cls: `s${i + 1}` }));
    const resto = catOrden.slice(5).reduce((s2, [, v]) => s2 + v, 0);
    const partesCat = resto > 0 ? [...top, { nombre: `Otros (${catOrden.length - 5})`, valor: resto, cls: "sotros" }] : top;
    const tipoCosto = { fijo: 0, variable: 0, prov: 0 };
    for (const it of b.items) {
      if (it.tipo === "provision") tipoCosto.prov += it.monto;
      else if (costoDe(it.costo_id)?.variable) tipoCosto.variable += it.monto;
      else tipoCosto.fijo += it.monto;
    }
    const partesTipo = [
      { nombre: "Fijos", valor: tipoCosto.fijo, cls: "s1" },
      { nombre: "Variables", valor: tipoCosto.variable, cls: "s2" },
      { nombre: "Ahorro anual", valor: tipoCosto.prov, cls: "s3" }
    ].filter((p) => p.valor > 0);
    const porCosto = {};
    for (const it of b.items) {
      const k = it.costo_id;
      porCosto[k] = porCosto[k] || { nombre: costoDe(k)?.nombre || it.nombre, valor: 0 };
      porCosto[k].valor += it.monto;
    }
    const top5 = Object.values(porCosto).sort((a, z) => z.valor - a.valor).slice(0, 5);
    const maxTop = Math.max(1, ...top5.map((x) => x.valor));
    const etiquetas = hist.map((h) => {
      const n = MESES[Number(h.mes.slice(5)) - 1];
      return n[0].toUpperCase() + n.slice(1, 3);
    });
    const serieCols = [
      { nombre: "Ingresos", cls: "s1", valores: hist.map((h) => h.b.totalIngresos || 0) },
      { nombre: "Costos compartidos", cls: "s2", valores: hist.map((h) => h.b.totalCostos || 0) }
    ];
    const serieEq = [{ nombre: "Parte de los ingresos", cls: "s1" }, { nombre: "Parte de los costos que aporta", cls: "s2" }];
    const equidad = activos().map((m) => {
      const pi = ing ? (b.ingresos[m.id] || 0) / ing : 0;
      const pa = cos ? (b.cuota[m.id] || 0) / cos : 0;
      return `<div class="eq-row">${av(m.id, "sm")}<div class="grow"><b>${esc2(m.nombre)}</b>
      <div class="bar thin" data-tip="${esc2(m.nombre)} gana el ${pct2(pi)} de los ingresos del hogar"><div class="bar-fill s1" data-w="${pi * 100}"></div></div>
      <div class="bar thin" data-tip="${esc2(m.nombre)} aporta el ${pct2(pa)} de los costos"><div class="bar-fill s2" data-w="${pa * 100}"></div></div></div>
      <div class="end"><small>${pct2(pi)} / ${pct2(pa)}</small>${puedeVerIngresos(m.id) ? `<br><small>Le queda</small> <b>${clpCorto(b.libre[m.id])}</b>` : ""}</div></div>`;
    }).join("");
    const est = semaforo(carga, 0.5, 0.65);
    return `
  ${S.cargandoDash ? `<p class="muted u-center"><small><span class="spinner dark"></span> Cargando meses anteriores\u2026</small></p>` : ""}
  ${!ing ? `<div class="alert warn">${I.alert}<span>A\xFAn no hay ingresos registrados en ${mesLabel2(S.mes).toLowerCase()}: los porcentajes sobre ingresos aparecer\xE1n cuando se registren.</span></div>` : ""}
  <section class="card hero dash-hero">
    <small class="t-hero">Carga del hogar \xB7 ${mesLabel2(S.mes).toLowerCase()}</small>
    <div class="hero-fila"><div class="big">${pctTxt(carga)}</div>
      ${Number.isFinite(cargaAnt) ? `<span class="delta">${carga > cargaAnt ? "\u25B2" : "\u25BC"} ${pct2(Math.abs(carga - cargaAnt))} pts vs mes anterior</span>` : ""}</div>
    <small>de los ingresos se va en costos compartidos: ${clp2(cos)} de ${clp2(ing)}</small>
    <div class="meta"><div class="bar"><div class="bar-fill blanco" data-w="${Math.min(100, (carga || 0) * 100)}"></div></div><i class="marca50" aria-hidden="true"></i></div>
    <small class="blk u-mt4">${est ? `${SEM_TXT[est]} \xB7 ` : ""}la l\xEDnea marca el 50% recomendado para necesidades (regla 50/30/20)</small>
  </section>

  <div class="kpi-grid">
    ${tarjetaKpi({ titulo: "Le queda al hogar", valor: clpCorto(libre), detalle: `${pctTxt(pLibre)} de los ingresos, para gastos personales y ahorro`, estado: semaforo(pLibre, 0.5, 0.35, true) })}
    ${tarjetaKpi({ titulo: "Vivienda / ingresos", valor: pctTxt(pVivienda), detalle: `${clpCorto(vivienda)} \xB7 referencia: hasta 30%`, estado: semaforo(pVivienda, 0.3, 0.4) })}
    ${tarjetaKpi({ titulo: "Costos vs mes anterior", valor: Number.isFinite(varMes) ? `${varMes > 0 ? "+" : ""}${pct2(varMes)}` : "\u2013", detalle: antOk ? `${clpCorto(ant.totalCostos)} el mes pasado` : "Sin datos del mes anterior", estado: semaforo(varMes, 0.05, 0.15) })}
    ${tarjetaKpi({ titulo: "Fondo para gastos anuales", valor: clpCorto(fondo), detalle: `${provs.length} gasto${provs.length === 1 ? "" : "s"} \xB7 ${clpCorto(cuotaProv)}/mes` })}
    ${tarjetaKpi({ titulo: "Suscripciones", valor: `${clpCorto(suscr)}/mes`, detalle: `${clpCorto(suscr * 12)} al a\xF1o`, estado: ing ? semaforo(suscr / ing, 0.02, 0.04) : "" })}
    ${tarjetaKpi({ titulo: "Pendientes", valor: `${porPagar} por pagar`, detalle: [liqPend ? `${clpCorto(liqPend)} por confirmar` : "", deudaFam ? `${clpCorto(deudaFam)} en pr\xE9stamos` : ""].filter(Boolean).join(" \xB7 ") || "Sin transferencias ni pr\xE9stamos pendientes", estado: porPagar || liqPend ? "warn" : "ok" })}
  </div>

  <section class="card chart">
    <h2>\xBFEn qu\xE9 se va el dinero?</h2><p class="muted"><small>Costos compartidos de ${mesLabel2(S.mes).toLowerCase()} por categor\xEDa</small></p>
    ${partesCat.length ? `<div class="dona-wrap">${graficoDona(partesCat, clpCorto(cos), "en costos")}${leyenda(partesCat, cos)}</div>` : `<div class="empty">${nugget("curioso", { tam: "md", anim: "ladeo" })}<p>Sin costos pagados este mes todav\xEDa.</p></div>`}
    ${tipBox()}
  </section>

  <section class="card chart">
    <h2>Ingresos y costos, \xFAltimos ${MESES_DASH} meses</h2>
    ${leyendaSimple(serieCols)}
    ${graficoColumnas(etiquetas, serieCols, etiquetas.length - 1)}
    <div class="carga-fila">${hist.map((h) => {
      const c = h.b.totalIngresos ? h.b.totalCostos / h.b.totalIngresos : NaN;
      return `<span class="${semaforo(c, 0.5, 0.65)}">${pctTxt(c)}</span>`;
    }).join("")}</div>
    <p class="muted u-center"><small>Fila de abajo: carga del hogar de cada mes (costos \xF7 ingresos)</small></p>
    ${tipBox()}
  </section>

  ${partesTipo.length ? `<section class="card chart">
    <h2>Fijos, variables y ahorro anual</h2><p class="muted"><small>Fijos: mismo monto cada mes \xB7 Variables: cambian cada mes (ah\xED es donde m\xE1s se puede ajustar) \xB7 Ahorro anual: lo que se aparta para patentes, seguros, etc.</small></p>
    <div class="dona-wrap">${graficoDona(partesTipo, pctTxt(cos ? tipoCosto.variable / cos : NaN), "variable")}${leyenda(partesTipo, cos)}</div>
    ${tipBox()}
  </section>` : ""}

  ${top5.length ? `<section class="card chart">
    <h2>Los 5 costos m\xE1s grandes</h2><p class="muted"><small>${mesLabel2(S.mes)}</small></p>
    ${top5.map((x) => `<div class="hbar" data-tip="${esc2(x.nombre)}: ${clp2(x.valor)} (${pct2(cos ? x.valor / cos : 0)} de los costos)"><span class="hbar-n">${esc2(x.nombre)}</span>
      <div class="bar"><div class="bar-fill s2" data-w="${x.valor / maxTop * 100}"></div></div><b>${clpCorto(x.valor)}</b></div>`).join("")}
    ${tipBox()}
  </section>` : ""}

  ${pres.length || bolsasTope.length ? `<section class="card chart">
    <h2>Topes del mes</h2><p class="muted"><small>Bolsas de compras y presupuestos: gasto contra su tope</small></p>
    ${[
      ...bolsasTope.map((c) => ({ n: `\u{1F6D2} ${c.nombre}`, g: gastadoBolsa(c, S.db.pagos, S.mes), t: Number(c.monto) })),
      ...pres.map((p) => ({ n: p.categoria, g: cats[p.categoria] || 0, t: p.monto_mensual }))
    ].map(({ n, g, t }) => {
      const r = g / t;
      const e = semaforo(r, 0.9, 1);
      return `<div class="hbar" data-tip="${esc2(n)}: ${clp2(g)} de ${clp2(t)}"><span class="hbar-n">${esc2(n)}</span>
        <div class="bar"><div class="bar-fill ${e === "ok" ? "st-ok" : e === "warn" ? "warn" : "bad"}" data-w="${Math.min(100, r * 100)}"></div></div><b>${pct2(r)}</b></div>`;
    }).join("")}
    <p class="muted"><small>Verde: bajo el 90% \xB7 Amarillo: cerca del tope \xB7 Rojo: sobre el tope</small></p>
    ${tipBox()}
  </section>` : ""}

  <section class="card chart">
    <h2>Equidad entre integrantes</h2><p class="muted"><small>Con la regla del hogar, quien gana m\xE1s aporta m\xE1s</small></p>
    ${leyendaSimple(serieEq)}
    ${equidad}
    ${tipBox()}
  </section>
  <p class="muted"><small>${I.info} Las referencias son reglas generales de finanzas personales (50/30/20, vivienda hasta 30% del ingreso), no una evaluaci\xF3n profesional. "Le queda al hogar" no incluye los gastos personales de cada uno.</small></p>`;
  }
  var TK_TIPO = { mejora: ["\u2728", "Mejora"], error: ["\u{1F41E}", "Algo no funciona"], idea: ["\u{1F4A1}", "Idea nueva"], pregunta: ["\u2753", "Pregunta"] };
  var TK_ESTADO = {
    nuevo: ["Nuevo", "warn"],
    revisando: ["En revisi\xF3n", "info"],
    planificado: ["Planificado", "info"],
    en_progreso: ["En desarrollo", "pri"],
    resuelto: ["Resuelto", "ok"],
    descartado: ["Descartado", ""]
  };
  var tkAbierto = (t) => !["resuelto", "descartado"].includes(t.estado);
  var ticketsNuevos = () => (S.db.tickets || []).filter((t) => t.estado === "nuevo").length;
  var tkChip = (t) => `<span class="chip ${TK_ESTADO[t.estado]?.[1] || ""}">${TK_ESTADO[t.estado]?.[0] || esc2(t.estado)}</span>`;
  var tkApoyos = (id) => S.db.ticket_apoyos.filter((a) => a.ticket_id === id);
  var tkComentarios = (id) => S.db.ticket_comentarios.filter((c) => c.ticket_id === id).sort((a, b) => String(a.creado).localeCompare(String(b.creado)));
  function vTickets() {
    S.filtroTk = S.filtroTk || "abiertos";
    const f = S.filtroTk;
    let lista = [...S.db.tickets];
    if (f === "abiertos") lista = lista.filter(tkAbierto);
    if (f === "cerrados") lista = lista.filter((t) => !tkAbierto(t));
    if (f === "mios") lista = lista.filter((t) => t.creado_por === S.yo.id);
    lista.sort((a, b) => (b.estado === "nuevo") - (a.estado === "nuevo") || tkApoyos(b.id).length - tkApoyos(a.id).length || String(b.creado).localeCompare(String(a.creado)));
    return `
  <p class="muted"><small>\xBFAlgo que mejorar, algo que no funciona o una idea nueva? D\xE9jalo aqu\xED. ${esAdmin() ? "T\xFA, como administrador, decides el estado de cada uno y respondes." : `${esc2(nombre(S.db.miembros.find((m) => m.rol === "admin")?.id))} lo revisa y te responde aqu\xED mismo.`}</small></p>
  <div class="seg">${[["abiertos", "Abiertos"], ["mios", "M\xEDos"], ["cerrados", "Cerrados"], ["todos", "Todos"]].map(([k, t]) => `<button class="${f === k ? "on" : ""}" data-a="filtroTk" data-f="${k}">${t}</button>`).join("")}</div>
  ${esAdmin() && S.db.tickets.some(tkAbierto) ? `<button class="btn ghost block u-mt8" data-a="copiarTickets">${I.file} Copiar los abiertos para ped\xEDrselos a Claude</button>` : ""}
  <section class="card list">${lista.length ? lista.map((t) => {
      const ap = tkApoyos(t.id).length;
      const co = tkComentarios(t.id).length;
      return `<div class="row tap" data-a="verTicket" data-id="${t.id}"><div class="ico">${TK_TIPO[t.tipo]?.[0] || "\u2022"}</div>
      <div class="grow"><b>#${t.numero} \xB7 ${esc2(t.titulo)}</b><small>${esc2(TK_TIPO[t.tipo]?.[1] || t.tipo)} \xB7 ${esc2(nombre(t.creado_por))} \xB7 ${fechaTxt(t.creado)}</small>
        <div class="chips u-mt4">${tkChip(t)}${ap ? `<span class="chip">\u{1F44D} ${ap}</span>` : ""}${co ? `<span class="chip">\u{1F4AC} ${co}</span>` : ""}</div></div></div>`;
    }).join("") : `<div class="empty">${nugget("pensando", { tam: "md", anim: "respirar" })}<p>${f === "abiertos" ? "No hay sugerencias abiertas.<br><small>Nugget espera tus ideas \u{1F43E}</small>" : "Nada por aqu\xED."}</p></div>`}</section>
  <button class="fab" data-a="nuevoTicket" aria-label="Nueva sugerencia">${I.plus}</button>`;
  }
  function sheetTicket(t) {
    const r = t || { tipo: "mejora" };
    S.archivo = null;
    abrirSheet(`${sheetHead(t ? `Editar sugerencia #${t.numero}` : "Nueva sugerencia", "Cu\xE9ntalo con tus palabras, sin tecnicismos")}
  <form data-form="ticket"><input type="hidden" name="id" value="${esc2(r.id || "")}">
    <label class="f">\xBFQu\xE9 es?<select name="tipo">${Object.entries(TK_TIPO).map(([k, [ico, txt]]) => `<option value="${k}" ${r.tipo === k ? "selected" : ""}>${ico} ${txt}</option>`).join("")}</select></label>
    <label class="f">T\xEDtulo<small>Una frase corta</small><input type="text" name="titulo" minlength="3" maxlength="120" required value="${esc2(r.titulo || "")}" placeholder="Ej: Que el balance muestre el a\xF1o completo"></label>
    <label class="f">Descripci\xF3n<small>Qu\xE9 pasa o qu\xE9 te gustar\xEDa, y para qu\xE9 te servir\xEDa</small><textarea name="descripcion" maxlength="2000" rows="5">${esc2(r.descripcion || "")}</textarea></label>
    ${t ? "" : `<label class="drop" id="drop">${I.camera}<b>Captura de pantalla (opcional)</b><small>Ayuda mucho cuando algo no funciona</small>
      <input type="file" name="archivo" accept="image/*" class="hide" data-change="archivo"></label>`}
    <button class="btn block" type="submit">${I.check} ${t ? "Guardar cambios" : "Enviar sugerencia"}</button>
  </form>`);
  }
  async function guardarTicket(fd) {
    const row = { tipo: fd.get("tipo"), titulo: String(fd.get("titulo")).trim().slice(0, 120), descripcion: String(fd.get("descripcion") || "").trim().slice(0, 2e3) };
    if (row.titulo.length < 3) throw new Error("Escribe un t\xEDtulo un poco m\xE1s largo");
    const id = fd.get("id");
    if (id) {
      await S.store.update("tickets", id, row);
      await log("ticket", id, "Edit\xF3 su sugerencia", null);
      return;
    }
    row.creado_por = S.yo.id;
    row.captura = await subirArchivoForm();
    const n = await S.store.insert("tickets", row);
    await log("ticket", n.id, `Nueva sugerencia #${n.numero}: ${row.titulo}`, null);
    S.store.fn("notificar", { body: { evento: "ticket_nuevo", ticket: n.id, detalle: `#${n.numero} ${row.titulo}` } }).catch(() => {
    });
    S.ticketAbierto = n.id;
  }
  function sheetVerTicket(id) {
    const t = S.db.tickets.find((x) => x.id === id);
    if (!t) return;
    S.ticketAbierto = id;
    const ap = tkApoyos(id);
    const yoApoyo = ap.some((a) => a.miembro_id === S.yo.id);
    const coms = tkComentarios(id);
    const mio = t.creado_por === S.yo.id;
    abrirSheet(`${sheetHead(`#${t.numero} \xB7 ${t.titulo}`, `${TK_TIPO[t.tipo]?.[0] || ""} ${TK_TIPO[t.tipo]?.[1] || ""} \xB7 ${nombre(t.creado_por)} \xB7 ${fechaTxt(t.creado)}`)}
  <div class="chips">${tkChip(t)}${t.actualizado && t.actualizado !== t.creado ? `<span class="chip">Actualizado ${fechaTxt(t.actualizado)}</span>` : ""}</div>
  ${t.descripcion ? `<div class="comment u-mt8 pre">${esc2(t.descripcion)}</div>` : ""}
  ${t.captura ? `<button class="btn ghost sm" data-a="verArchivo" data-p="${esc2(t.captura)}">\u{1F4CE} Ver captura</button>` : ""}
  ${t.respuesta ? `<div class="alert ok u-mt8">${I.check}<span><b>Respuesta${t.resuelto_por ? ` de ${esc2(nombre(t.resuelto_por))}` : ""}:</b> ${esc2(t.respuesta)}</span></div>` : ""}
  <div class="btn-row">
    ${!mio ? `<button class="btn ${yoApoyo ? "sec" : "ghost"} sm" data-a="apoyarTicket" data-id="${id}">\u{1F44D} ${yoApoyo ? "Me sumo (quitar)" : "Me sumo"} \xB7 ${ap.length}</button>` : `<span class="muted"><small>\u{1F44D} ${ap.length} apoyo${ap.length === 1 ? "" : "s"}</small></span>`}
    ${mio && t.estado === "nuevo" ? `<button class="btn ghost sm" data-a="editarTicket" data-id="${id}">${I.edit} Editar</button>` : ""}
  </div>
  ${esAdmin() ? `<form data-form="ticketAdmin" class="card u-mt12"><input type="hidden" name="id" value="${id}">
    <b>Gesti\xF3n (administrador)</b>
    <label class="f">Estado<select name="estado">${Object.entries(TK_ESTADO).map(([k, [txt]]) => `<option value="${k}" ${t.estado === k ? "selected" : ""}>${txt}</option>`).join("")}</select></label>
    <label class="f">Respuesta para ${esc2(nombre(t.creado_por))}<small>Se le avisa por correo y notificaci\xF3n</small><textarea name="respuesta" maxlength="1000" rows="3">${esc2(t.respuesta || "")}</textarea></label>
    <button class="btn block" type="submit">Guardar y avisar</button></form>` : ""}
  <div class="sec-t"><h2>Conversaci\xF3n</h2><small>${coms.length}</small></div>
  ${coms.map((c) => `<div class="comment"><b>${esc2(nombre(c.miembro_id))}</b> \xB7 <small>${fechaHora(c.creado)}</small><br><span class="pre">${esc2(c.texto)}</span></div>`).join("") || '<p class="muted"><small>A\xFAn no hay comentarios.</small></p>'}
  <form data-form="ticketComentario" class="u-mt8"><input type="hidden" name="id" value="${id}">
    <label class="f">Agregar un comentario<textarea name="texto" maxlength="1000" rows="2" required placeholder="M\xE1s detalles, una duda, o si ya funciona\u2026"></textarea></label>
    <button class="btn sec block" type="submit">\u{1F4AC} Comentar</button></form>`);
  }
  function textoTicketsParaClaude() {
    const abiertos = S.db.tickets.filter(tkAbierto).sort((a, b) => a.numero - b.numero);
    return `Sugerencias abiertas de NuggetApp (${abiertos.length}):

` + abiertos.map((t) => {
      const coms = tkComentarios(t.id).map((c) => `   - ${nombre(c.miembro_id)}: ${c.texto}`).join("\n");
      return `#${t.numero} [${TK_TIPO[t.tipo]?.[1] || t.tipo} \xB7 ${TK_ESTADO[t.estado]?.[0]} \xB7 \u{1F44D} ${tkApoyos(t.id).length}] ${t.titulo}
   Propuesto por ${nombre(t.creado_por)} el ${fechaTxt(t.creado)}${t.descripcion ? `
   ${t.descripcion.replace(/\n/g, "\n   ")}` : ""}${coms ? `
   Comentarios:
${coms}` : ""}`;
    }).join("\n\n");
  }
  function vPresupuestos() {
    const b = balance();
    const g = gastoPorCategoria(b);
    const provs = S.db.costos.filter((c) => esProvision(c) && c.estado === "aprobado");
    return `
  <p class="muted"><small>Opcional. Define un tope mensual por \xE1rea; la app te avisa al llegar al 90%.</small></p>
  <section class="card list">${S.db.presupuestos.length ? S.db.presupuestos.map((p) => {
      const x = g[p.categoria] || 0;
      const r = p.monto_mensual ? x / p.monto_mensual : 0;
      return `<div class="row tap" data-a="editarPresupuesto" data-id="${p.id}"><div class="grow"><b>${esc2(p.categoria)}</b>
      <div class="bar"><div class="bar-fill ${r > 1 ? "bad" : r >= 0.9 ? "warn" : ""}" data-w="${r * 100}"></div></div><small>${clp2(x)} de ${clp2(p.monto_mensual)}</small></div>
      <div class="end"><b class="${r > 1 ? "neg" : ""}">${pct2(r)}</b></div></div>`;
    }).join("") : `<div class="empty">${I.target}<p>Sin presupuestos definidos.</p></div>`}</section>
  <button class="btn sec block" data-a="editarPresupuesto">${I.plus} Agregar presupuesto</button>
  <div class="sec-t"><h2>Provisiones de gastos no mensuales</h2></div>
  <p class="muted"><small>Patentes, seguros anuales, veterinario\u2026 se reparten mes a mes para que el dinero est\xE9 listo al vencer.</small></p>
  <section class="card list">${provs.length ? provs.map((c) => `
    <div class="row tap" data-a="verCosto" data-id="${c.id}"><div class="ico">${I.calendar}</div><div class="grow"><b>${esc2(c.nombre)}</b><small>${montoCosto(c)} ${PERIODO_TXT[c.periodicidad].toLowerCase()} \xB7 vence en ${MESES[(c.mes_vencimiento || 1) - 1]}</small></div>
      <div class="end"><b>${clp2(provisionMensual(c, S.rates))}</b><small>/mes</small><br><small>Fondo ${clp2(fondoProvision(c, S.db.pagos, S.mes, S.rates))}</small></div></div>`).join("") : '<p class="muted">No hay costos anuales o peri\xF3dicos con provisi\xF3n.</p>'}</section>`;
  }
  function sheetPresupuesto(id) {
    const p = S.db.presupuestos.find((x) => x.id === id) || {};
    const usadas = S.db.presupuestos.map((x) => x.categoria);
    abrirSheet(`${sheetHead(id ? "Editar presupuesto" : "Nuevo presupuesto")}
  <form data-form="presupuesto"><input type="hidden" name="id" value="${esc2(p.id || "")}">
    <label class="f">\xC1rea<select name="categoria" ${id ? "disabled" : ""}>${categorias().filter((c) => c === p.categoria || !usadas.includes(c)).map((c) => `<option ${p.categoria === c ? "selected" : ""}>${esc2(c)}</option>`).join("")}</select></label>
    <label class="f">Tope mensual (CLP)<input type="number" name="monto" min="0" step="1000" required inputmode="numeric" value="${esc2(p.monto_mensual ?? "")}"></label>
    <button class="btn block" type="submit">Guardar</button>
    ${id ? `<button class="btn bad block" type="button" data-a="borrar" data-t="presupuestos" data-id="${id}">Eliminar</button>` : ""}
  </form>`);
  }
  function vPrestamos() {
    const lista = [...S.db.prestamos].sort((a, b) => String(b.creado).localeCompare(String(a.creado)));
    return `
  <p class="muted"><small>Como familia nos apoyamos: si a alguien no le alcanza para su aporte, o necesita dinero para otra cosa, lo pide aqu\xED. Los dem\xE1s aprueban y definen c\xF3mo se reparte el pr\xE9stamo; las cuotas se descuentan en la liquidaci\xF3n mensual.</small></p>
  <button class="btn block" data-a="nuevoPrestamo">${I.hand} Solicitar pr\xE9stamo</button>
  ${lista.length ? lista.map((p) => {
      const saldo = saldoPrestamo(p, mesActual());
      return `<section class="card"><div class="row u-pt0">${av(p.solicitante)}<div class="grow"><b>${esc2(nombre(p.solicitante))} \xB7 ${clp2(p.monto)}</b><small>${esc2(p.motivo)}</small></div>${estadoChip(p.estado)}</div>
      ${p.estado === "aprobado" ? `<p>Saldo pendiente: <b>${clp2(saldo)}</b> \xB7 ${p.cuotas} cuota(s) desde ${mesLabel2(addMes(p.mes_desembolso, 1))}</p>
        <details><summary>Calendario de cuotas</summary><table class="tbl"><tr><th>Cuota</th><th>Mes</th><th>Monto</th></tr>${cuotasPrestamo(p).map((c) => `<tr><td>${c.n}</td><td>${mesLabel2(c.mes)}</td><td>${clp2(c.monto)}</td></tr>`).join("")}</table>
        <p><small>Prestan: ${Object.entries(p.reparto || {}).map(([id, f]) => `${esc2(nombre(id))} ${pct2(f)}`).join(" \xB7 ")}</small></p></details>` : ""}
    </section>`;
    }).join("") : `<div class="empty">${I.hand}<p>No hay pr\xE9stamos.</p></div>`}`;
  }
  function sheetPrestamo(montoSug) {
    abrirSheet(`${sheetHead("Solicitar pr\xE9stamo familiar")}
  <form data-form="prestamo">
    <label class="f">Tipo<select name="tipo"><option value="cubrir_aporte" ${montoSug ? "selected" : ""}>Para cubrir mi aporte del mes</option><option value="libre" ${montoSug ? "" : "selected"}>Pr\xE9stamo libre (otra necesidad)</option></select></label>
    <label class="f">Monto (CLP)<input type="number" name="monto" min="1000" step="1000" required inputmode="numeric" value="${esc2(montoSug || "")}"></label>
    <label class="f">Motivo<textarea name="motivo" maxlength="300" required placeholder="Cu\xE9ntales para qu\xE9 lo necesitas"></textarea></label>
    <label class="f">\xBFEn cu\xE1ntas cuotas lo devuelves?<input type="number" name="cuotas" min="1" max="36" value="1" required inputmode="numeric"></label>
    <label class="check"><input type="checkbox" name="via_liquidacion" checked> Recibir el dinero a trav\xE9s de la liquidaci\xF3n de este mes</label>
    <p class="muted"><small>Por defecto, los dem\xE1s prestan en proporci\xF3n a sus ingresos. Ellos pueden ajustar el reparto y las cuotas al aprobar.</small></p>
    <button class="btn block" type="submit">Enviar solicitud</button>
  </form>`);
  }
  async function guardarPrestamo(fd) {
    const plazo = Number(S.db.ajustes.plazo_dias ?? 3);
    const row = {
      solicitante: S.yo.id,
      tipo: fd.get("tipo"),
      motivo: fd.get("motivo").trim(),
      monto: Math.round(Number(fd.get("monto"))),
      cuotas: Math.min(36, Math.max(1, Number(fd.get("cuotas")))),
      via_liquidacion: fd.get("via_liquidacion") === "on",
      reparto: repartoPorDefecto(S.yo.id, S.db.miembros, S.totales[S.mes] || {}),
      estado: "pendiente",
      ronda: 1,
      vence_aprobacion: new Date(Date.now() + plazo * 864e5).toISOString()
    };
    const n = await S.store.insert("prestamos", row);
    await log("prestamo", n.id, `Solicitud de pr\xE9stamo por ${clp2(row.monto)}`, { cuotas: row.cuotas });
    notificar("prestamo", `${S.yo.nombre} solicita un pr\xE9stamo de ${clp2(row.monto)} en ${row.cuotas} cuota(s): ${row.motivo}`);
    S.sub = "prestamos";
  }
  function sheetAjustarPrestamo(id) {
    const p = S.db.prestamos.find((x) => x.id === id);
    abrirSheet(`${sheetHead("Ajustar condiciones", "Cambiar condiciones reinicia la votaci\xF3n")}
  <form data-form="ajustePrestamo"><input type="hidden" name="id" value="${p.id}">
    <label class="f">Cuotas<input type="number" name="cuotas" min="1" max="36" value="${p.cuotas}" required></label>
    <label class="f">Reparto entre prestamistas (%)</label>
    ${Object.entries(p.reparto || {}).map(([mid, f]) => `<label class="f">${esc2(nombre(mid))}<input type="number" name="r_${mid}" min="0" max="100" step="0.1" value="${Math.round(f * 1e3) / 10}" required></label>`).join("")}
    <button class="btn block" type="submit">Guardar condiciones</button>
  </form>`);
  }
  async function guardarAjustePrestamo(fd) {
    const p = S.db.prestamos.find((x) => x.id === fd.get("id"));
    const rep = {};
    let tot = 0;
    for (const mid of Object.keys(p.reparto || {})) {
      const v = Number(fd.get("r_" + mid)) || 0;
      rep[mid] = v;
      tot += v;
    }
    if (Math.abs(tot - 100) > 0.5) throw new Error("El reparto debe sumar 100% (suma " + num(tot, 1) + "%)");
    for (const k of Object.keys(rep)) rep[k] = rep[k] / tot;
    await S.store.update("prestamos", p.id, { cuotas: Number(fd.get("cuotas")), reparto: rep, ronda: (p.ronda || 1) + 1, estado: "pendiente" });
    await log("prestamo", p.id, "Condiciones ajustadas: nueva ronda de votaci\xF3n", { cuotas: Number(fd.get("cuotas")), reparto: rep });
  }
  function vTerceros() {
    const lista = S.db.terceros.filter((t) => t.mes === S.mes);
    return `<p class="muted"><small>\xBFPagaste algo por otro integrante? Reg\xEDstralo y se le carga en el balance del mes.</small></p>
  <section class="card list">${lista.length ? lista.map((t) => `
    <div class="row">${av(t.pagador, "sm")}<span class="arrow">\u2192</span>${av(t.deudor, "sm")}<div class="grow"><b>${esc2(t.descripcion)}</b><small>${esc2(nombre(t.pagador))} pag\xF3 por ${esc2(nombre(t.deudor))} \xB7 ${fechaTxt(t.fecha)}</small></div>
      <div class="end"><b>${clp2(t.monto)}</b>${t.comprobante ? `<br><button class="btn ghost sm" data-a="verArchivo" data-p="${esc2(t.comprobante)}">\u{1F4CE}</button>` : ""}${t.creado_por === S.yo.id && !mesCerrado(t.mes) ? `<br><button class="btn ghost sm" data-a="borrar" data-t="terceros" data-id="${t.id}">Eliminar</button>` : ""}</div></div>`).join("") : `<div class="empty">${I.users}<p>Nada registrado este mes.</p></div>`}</section>
  ${!mesCerrado(S.mes) ? `<button class="btn block" data-a="nuevoTercero">${I.plus} Pagu\xE9 algo por otro</button>` : ""}`;
  }
  function sheetTercero() {
    if (mesCerrado(S.mes)) return toast("Este mes est\xE1 cerrado", true);
    abrirSheet(`${sheetHead("Pagu\xE9 algo por otro")}
  <form data-form="tercero">
    ${campoArchivo("pago")}
    <label class="f">\xBFPor qui\xE9n pagaste?<select name="deudor">${activos().filter((m) => m.id !== S.yo.id).map((m) => `<option value="${m.id}">${esc2(m.nombre)}</option>`).join("")}</select></label>
    <label class="f">Monto (CLP)<input type="number" name="monto" min="1" step="1" required inputmode="numeric"></label>
    <label class="f">\xBFQu\xE9 fue?<input type="text" name="nota" maxlength="200" required placeholder="Ej: Remedios en la farmacia"></label>
    <label class="f">Fecha<input type="date" name="fecha" required value="${defaultFecha(S.mes)}"></label>
    <button class="btn block" type="submit">Guardar</button>
  </form>`);
  }
  async function guardarTercero(fd) {
    const fecha = fd.get("fecha");
    const mes = mesDeFecha(fecha);
    if (mesCerrado(mes)) throw new Error("Ese mes ya est\xE1 cerrado");
    const comprobante = await subirArchivoForm();
    const row = { mes, fecha, pagador: S.yo.id, deudor: fd.get("deudor"), monto: Math.round(Number(fd.get("monto"))), descripcion: fd.get("nota").trim(), comprobante, creado_por: S.yo.id };
    const n = await S.store.insert("terceros", row);
    await log("tercero", n.id, `Pag\xF3 ${clp2(row.monto)} por ${nombre(row.deudor)}: ${row.descripcion}`, null);
  }
  function vAportes() {
    const lista = S.db.aportes.filter((a) => a.mes === S.mes);
    const tot = lista.reduce((s2, a) => s2 + Number(a.monto), 0);
    const admin = S.db.ajustes.admin_cuenta;
    return `<section class="card"><h2>${esc2(nombre(COMUN2))}</h2><p><small>Administra: ${esc2(admin ? nombre(admin) : "sin definir")}</small></p><p class="mid">${clp2(tot)}</p><small>depositado en ${mesLabel2(S.mes).toLowerCase()}</small></section>
  <section class="card list">${lista.length ? lista.map((a) => `
    <div class="row">${av(a.miembro_id, "sm")}<div class="grow"><b>${esc2(nombre(a.miembro_id))}</b><small>${fechaTxt(a.fecha)}${Number(a.monto) < 0 ? " \xB7 retiro/reembolso" : ""}</small></div><div class="end"><b class="${Number(a.monto) < 0 ? "neg" : ""}">${clp2(a.monto)}</b>${a.creado_por === S.yo.id && !mesCerrado(a.mes) ? `<br><button class="btn ghost sm" data-a="borrar" data-t="aportes" data-id="${a.id}">Eliminar</button>` : ""}</div></div>`).join("") : `<div class="empty">${I.bank}<p>Sin dep\xF3sitos este mes.</p></div>`}</section>
  ${!mesCerrado(S.mes) ? `<button class="btn block" data-a="nuevoAporte">${I.plus} Registrar dep\xF3sito</button>` : ""}`;
  }
  function sheetAporte() {
    abrirSheet(`${sheetHead("Dep\xF3sito a la cuenta com\xFAn")}
  <form data-form="aporte">
    ${campoArchivo("pago")}
    <label class="f">\xBFQui\xE9n deposit\xF3?<select name="miembro_id">${activos().map((m) => `<option value="${m.id}" ${m.id === S.yo.id ? "selected" : ""}>${esc2(m.nombre)}</option>`).join("")}</select></label>
    <label class="f">Monto (CLP)<small>Usa un n\xFAmero negativo si la cuenta com\xFAn le devolvi\xF3 dinero a alguien</small><input type="number" name="monto" step="1" required inputmode="numeric"></label>
    <label class="f">Fecha<input type="date" name="fecha" required value="${defaultFecha(S.mes)}"></label>
    <button class="btn block" type="submit">Guardar</button>
  </form>`);
  }
  async function guardarAporte(fd) {
    const fecha = fd.get("fecha");
    const mes = mesDeFecha(fecha);
    if (mesCerrado(mes)) throw new Error("Ese mes ya est\xE1 cerrado");
    const comprobante = await subirArchivoForm();
    const row = { mes, fecha, miembro_id: fd.get("miembro_id"), monto: Math.round(Number(fd.get("monto"))), comprobante, creado_por: S.yo.id };
    if (!row.monto) throw new Error("Monto inv\xE1lido");
    const n = await S.store.insert("aportes", row);
    await log("aporte", n.id, `Dep\xF3sito de ${clp2(row.monto)} de ${nombre(row.miembro_id)} a la cuenta com\xFAn`, null);
  }
  function vCartola() {
    const cart = S.db.cartolas.filter((c) => c.mes === S.mes).sort((a, b) => String(b.creado).localeCompare(String(a.creado)))[0];
    let html = `<p class="muted"><small>Sube la cartola mensual de la cuenta com\xFAn (CSV, o PDF/foto le\xEDda con IA) para verificar que todo lo registrado calce con el banco.</small></p>
  <button class="btn block" data-a="nuevaCartola">${I.file} Cargar cartola de ${mesLabel2(S.mes).toLowerCase()}</button>`;
    if (!cart) return html + `<div class="empty">${I.file}<p>A\xFAn no hay cartola para este mes.</p></div>`;
    const pagos = S.db.pagos.filter((p) => p.mes === S.mes && p.pagado_por === COMUN2);
    const aportes = S.db.aportes.filter((a) => a.mes === S.mes);
    const conc = conciliar(cart.movimientos, pagos, aportes);
    const ok = conc.filter((m) => m.match).length;
    const usadosP = new Set(conc.filter((m) => m.match).map((m) => m.match.id));
    const sinCartola = [...pagos, ...aportes].filter((x) => !usadosP.has(x.id));
    html += `<section class="card"><div class="grid2"><div class="kpi"><small>Movimientos</small><b>${conc.length}</b></div><div class="kpi"><small>Conciliados</small><b class="${ok === conc.length ? "pos" : ""}">${ok}</b></div></div>
    <p><small>Cargada por ${esc2(nombre(cart.creado_por))} \xB7 ${fechaHora(cart.creado)}</small></p></section>
  <div class="sec-t"><h2>Movimientos del banco</h2></div>
  <section class="card list">${conc.map((m) => `<div class="row"><div class="grow"><span>${esc2(m.descripcion || "\u2014")}</span><small>${fechaTxt(m.fecha)}${m.match ? " \xB7 \u2713 " + esc2(m.match.costo_id ? S.db.costos.find((c) => c.id === m.match.costo_id)?.nombre || "pago" : "dep\xF3sito de " + nombre(m.match.miembro_id)) : ""}</small></div>
    <div class="end"><b class="${m.monto < 0 ? "neg" : "pos"}">${clp2(m.monto)}</b><br>${m.match ? '<span class="chip ok">Calza</span>' : '<span class="chip warn">Sin registrar</span>'}</div></div>`).join("")}</section>
  ${sinCartola.length ? `<div class="sec-t"><h2>Registrado pero no aparece en la cartola</h2></div><section class="card list">${sinCartola.map((x) => `<div class="row"><div class="grow"><span>${esc2(x.costo_id ? S.db.costos.find((c) => c.id === x.costo_id)?.nombre : "Dep\xF3sito de " + nombre(x.miembro_id))}</span><small>${fechaTxt(x.fecha)}</small></div><div class="end"><b>${clp2(x.monto_clp ?? x.monto)}</b></div></div>`).join("")}</section>` : ""}`;
    return html;
  }
  function sheetCartola() {
    S.cartolaIA = null;
    abrirSheet(`${sheetHead("Cargar cartola", mesLabel2(S.mes))}
  <form data-form="cartola">
    <input type="hidden" name="tipo_ia" value="cartola">
    <label class="drop" id="drop">${I.file}<b>Archivo CSV, PDF o foto</b><small>CSV se procesa en tu tel\xE9fono; PDF/foto se lee con IA</small>
      <input type="file" name="archivo" accept=".csv,text/csv,image/*,application/pdf" class="hide" data-change="archivo"></label>
    <div id="ia-zona" class="hide"><button type="button" class="btn sec block" data-a="leerIA">${I.sparkle} Leer con IA</button></div>
    <button class="btn block" type="submit">Procesar y guardar</button>
  </form>`);
  }
  async function guardarCartola() {
    if (!S.archivo) throw new Error("Adjunta la cartola");
    let movs;
    if (S.archivo.ext === "csv") movs = parseCSV(await S.archivo.blob.text());
    else if (S.cartolaIA) movs = S.cartolaIA.map((m) => ({ fecha: parseFechaCL(m.fecha), descripcion: String(m.descripcion || "").slice(0, 120), monto: Math.round(Number(m.monto)) })).filter((m) => m.fecha && Number.isFinite(m.monto));
    else throw new Error('Para PDF o foto, primero toca "Leer con IA"');
    if (!movs.length) throw new Error("No se encontraron movimientos en el archivo");
    const archivo = await subirArchivoForm();
    await S.store.insert("cartolas", { mes: S.mes, archivo, movimientos: movs.slice(0, 1e3), creado_por: S.yo.id });
    await log("cartola", S.mes, `Cartola cargada con ${movs.length} movimientos`, null);
  }
  function vHistorial() {
    return `<section class="card list">${S.db.historial.length ? S.db.historial.map((h) => `
    <div class="row">${av(h.miembro_id, "sm")}<div class="grow"><span>${esc2(h.accion)}</span><small>${esc2(nombre(h.miembro_id))} \xB7 ${fechaHora(h.creado)}</small></div></div>`).join("") : '<p class="muted">Sin registros.</p>'}</section>
  <p class="muted"><small>Este registro no se puede editar ni borrar: es la trazabilidad del hogar.</small></p>`;
  }
  function seccionIntegrantes() {
    if (!esAdmin()) return "";
    const otrasSol = S.db.solicitudes.filter((x) => x.estado === "rechazada");
    return `<div class="sec-t"><h2>Integrantes y accesos</h2><span class="chip pri">Administrador</span></div>
  <section class="card list">${S.db.miembros.map((m) => `
    <div class="row">${av(m.id)}<div class="grow"><b>${esc2(m.nombre)}${m.id === S.yo.id ? " (t\xFA)" : ""}</b><small>${esc2(m.email)}</small>
      <div class="chips u-mt4">${m.rol === "admin" ? '<span class="chip pri">Admin</span>' : ""}${m.activo === false ? '<span class="chip bad">Desactivado</span>' : '<span class="chip ok">Activo</span>'}</div></div>
      <div class="end">${m.id !== S.yo.id ? m.activo === false ? `<button class="btn sec sm" data-a="activarMiembro" data-id="${m.id}">Reactivar</button>` : `<button class="btn ghost sm" data-a="desactivarMiembro" data-id="${m.id}">Desactivar</button>` : ""}</div></div>`).join("")}
  </section>
  ${solicitudesPendientes().length ? `<div class="alert warn tap" data-a="tab" data-t="aprobar">${I.users}<span>Hay ${solicitudesPendientes().length} solicitud(es) de acceso pendientes en la pesta\xF1a Aprobar.</span></div>` : ""}
  ${otrasSol.length ? `<details class="card"><summary>Solicitudes rechazadas (${otrasSol.length})</summary>${otrasSol.map((x) => `<div class="row"><div class="grow"><b>${esc2(x.nombre)}</b><small>${esc2(x.email)} \xB7 ${fechaTxt(x.resuelta_en)}</small></div><button class="btn sec sm" data-a="aprobarAcceso" data-id="${x.id}">Aprobar</button></div>`).join("")}</details>` : ""}
  <p class="muted"><small>Comparte el enlace de la app con quien quieras sumar: crea su cuenta con "Solicitar acceso" y t\xFA la apruebas aqu\xED. Desactivar a alguien le quita el acceso, pero conserva su historial.</small></p>`;
  }
  function vConfig() {
    const a = S.db.ajustes;
    const yo = S.yo;
    return `
  ${seccionNotificaciones()}
  ${seccionIntegrantes()}
  ${seccionRecordatoriosAdmin()}
  <div class="sec-t"><h2>Mi perfil</h2></div>
  <form class="card" data-form="perfil">
    <label class="f">Nombre<input type="text" name="nombre" maxlength="60" required value="${esc2(yo.nombre)}"></label>
    <label class="switch-row"><span><b>Mostrar mis ingresos a la familia</b><br><small>Si lo apagas, los dem\xE1s solo ver\xE1n tu porcentaje.</small></span><span class="switch"><input type="checkbox" name="compartir" ${yo.compartir_ingresos !== false ? "checked" : ""}><span></span></span></label>
    <label class="f">Compromisos personales fijos (CLP/mes)<small>Gastos propios ineludibles (ej. cr\xE9dito personal). Se usan solo para calcular el piso de equidad.</small><input type="number" name="compromisos" min="0" step="1000" inputmode="numeric" value="${esc2(yo.compromisos_personales || 0)}"></label>
    <button class="btn block" type="submit">Guardar perfil</button>
  </form>
  <div class="sec-t"><h2>Seguridad</h2></div>
  <section class="card">
    <div class="switch-row"><span><b>PIN en este dispositivo</b><br><small>${tienePin(yo.id) ? "Activado" : "Desactivado"}</small></span>${tienePin(yo.id) ? '<button class="btn sec sm" data-a="quitarPin">Quitar</button>' : '<button class="btn sec sm" data-a="ponerPin">Activar</button>'}</div>
    <form data-form="autobloqueo" class="switch-row"><span><b>Bloqueo autom\xE1tico</b><br><small>Minutos sin uso</small></span><select name="min" data-change="autobloqueo">${[2, 5, 10, 30].map((m) => `<option ${minutosBloqueo() === m ? "selected" : ""}>${m}</option>`).join("")}</select></form>
    ${S.store.modo === "supabase" ? '<button class="btn sec block" data-a="cambiarClave">Cambiar contrase\xF1a</button>' : ""}
  </section>
  <div class="sec-t"><h2>Reglas del hogar</h2></div>
  <form class="card" data-form="reglas">
    <label class="f">Regla de reparto<select name="regla">
      <option value="proporcional_piso" ${a.regla === "proporcional_piso" || !a.regla ? "selected" : ""}>Proporcional al ingreso + piso de equidad</option>
      <option value="proporcional" ${a.regla === "proporcional" ? "selected" : ""}>Proporcional al ingreso</option>
      <option value="iguales" ${a.regla === "iguales" ? "selected" : ""}>Partes iguales</option></select></label>
    <label class="check"><input type="checkbox" name="compromisos" ${a.considerar_compromisos !== false ? "checked" : ""}> Considerar compromisos personales en el piso de equidad</label>
    <label class="f">D\xEDas para aprobaci\xF3n t\xE1cita<small>Si nadie rechaza en este plazo, el costo se aprueba solo</small><input type="number" name="plazo" min="1" max="30" value="${esc2(a.plazo_dias ?? 3)}"></label>
    <label class="f">Nombre de la cuenta com\xFAn<input type="text" name="nombre_cuenta" maxlength="60" value="${esc2(a.nombre_cuenta || "Cuenta com\xFAn")}"></label>
    <label class="f">Administra la cuenta com\xFAn<select name="admin">${activos().map((m) => `<option value="${m.id}" ${a.admin_cuenta === m.id ? "selected" : ""}>${esc2(m.nombre)}</option>`).join("")}</select></label>
    <label class="f">Categor\xEDas de costos<small>Una por l\xEDnea</small><textarea name="categorias" rows="6">${esc2(categorias().join("\n"))}</textarea></label>
    <label class="switch-row"><span><b>Avisos por correo</b><br><small>Aprobaciones, emergencias, pr\xE9stamos y cierres</small></span><span class="switch"><input type="checkbox" name="notificar" ${a.notificar !== false ? "checked" : ""}><span></span></span></label>
    <label class="f">Insistir con las aprobaciones pendientes cada (horas)<small>Correo y notificaci\xF3n hasta que la persona vote</small><input type="number" name="recordatorio_horas" min="1" max="48" value="${esc2(a.recordatorio_horas ?? 6)}"></label>
    <label class="switch-row"><span><b>Recordatorios autom\xE1ticos</b><br><small>Aprobaciones cada X horas, saldos pendientes una vez al d\xEDa, ingresos los d\xEDas 25 y \xFAltimo del mes.</small></span><span class="switch"><input type="checkbox" name="recordatorios" ${a.recordatorios !== false ? "checked" : ""}><span></span></span></label>
    <button class="btn block" type="submit">Guardar reglas</button>
  </form>
  <div class="sec-t"><h2>Inteligencia artificial</h2></div>
  <form class="card" data-form="ia">
    <label class="f">Proveedor preferido<select name="proveedor"><option value="claude" ${a.proveedor !== "openai" ? "selected" : ""}>Claude (Anthropic)</option><option value="openai" ${a.proveedor === "openai" ? "selected" : ""}>ChatGPT (OpenAI)</option></select></label>
    <label class="f">Modelo (opcional)<small>Vac\xEDo = el configurado en Netlify</small><input type="text" name="modelo" maxlength="60" pattern="[a-zA-Z0-9.\\-_:]*" value="${esc2(a.modelo || "")}" placeholder="ej: claude-haiku-5-5"></label>
    <div class="alert info">${I.shield}<span>Por seguridad, la API key <b>no se escribe en la app</b>: se guarda como variable de entorno en Netlify (ANTHROPIC_API_KEY u OPENAI_API_KEY). As\xED ning\xFAn malware del navegador puede robarla.</span></div>
    <button class="btn block" type="submit">Guardar</button>
  </form>
  <div class="sec-t"><h2>Datos</h2></div>
  <section class="card">
    <p><small>Modo: <b>${S.store.modo === "demo" ? "Demo (este navegador)" : "Supabase (nube)"}</b></small></p>
    <button class="btn sec block" data-a="exportar">Descargar respaldo (JSON)</button>
    ${S.store.modo === "demo" ? '<button class="btn ghost block" data-a="resetDemo">Reiniciar datos de ejemplo</button>' : ""}
  </section>`;
  }
  var CONV_FAMILIA = "familia";
  var convDe = (m) => m.para ? m.de === S.yo.id ? m.para : m.de : CONV_FAMILIA;
  var claveLeido = (conv) => `fh.leido.${S.yo.id}.${conv}`;
  function ultimoLeido(conv) {
    try {
      return localStorage.getItem(claveLeido(conv)) || "";
    } catch {
      return "";
    }
  }
  function marcarLeido(conv) {
    const ult = S.db.mensajes.filter((m) => convDe(m) === conv).map((m) => m.creado).sort().pop();
    if (ult) try {
      localStorage.setItem(claveLeido(conv), ult);
    } catch {
    }
  }
  function noLeidos(conv = null) {
    if (!S.db?.mensajes) return 0;
    return S.db.mensajes.filter((m) => m.de !== S.yo.id && (!conv || convDe(m) === conv) && m.creado > ultimoLeido(convDe(m))).length;
  }
  var horaMsg = (f) => {
    const d = new Date(f);
    const hoy = /* @__PURE__ */ new Date();
    return d.toDateString() === hoy.toDateString() ? d.toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" }) : d.toLocaleString("es-CL", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  };
  function vChat() {
    S.conv = S.conv || CONV_FAMILIA;
    const otros = activos().filter((m) => m.id !== S.yo.id);
    if (S.conv !== CONV_FAMILIA && !otros.some((m) => m.id === S.conv)) S.conv = CONV_FAMILIA;
    const convs = [[CONV_FAMILIA, "\u{1F3E0} Familia"], ...otros.map((m) => [m.id, m.nombre])];
    return `
  <div class="seg chat-convs">${convs.map(([id, t]) => {
      const n = noLeidos(id);
      return `<button class="${S.conv === id ? "on" : ""}" data-a="conv" data-c="${id}">${esc2(t)}${n ? ` <span class="badge-in">${n}</span>` : ""}</button>`;
    }).join("")}</div>
  <section class="chat-list" id="chat-list" aria-live="polite">${mensajesHTML()}</section>
  <form class="chat-input" data-form="chat" autocomplete="off">
    <input type="text" name="texto" maxlength="1000" required placeholder="${S.conv === CONV_FAMILIA ? "Escribe a la familia\u2026" : "Mensaje privado a " + esc2(nombre(S.conv)) + "\u2026"}" enterkeyhint="send">
    <button class="btn" type="submit" aria-label="Enviar">${I.send}</button>
  </form>`;
  }
  function mensajesHTML() {
    const lista = S.db.mensajes.filter((m) => convDe(m) === S.conv).sort((a, b) => String(a.creado).localeCompare(String(b.creado))).slice(-200);
    if (!lista.length) {
      return `<div class="empty">${nugget("curioso", { tam: "md", anim: "ladeo" })}<p>${S.conv === CONV_FAMILIA ? "A\xFAn no hay mensajes.<br><small>\xA1Saluda a la familia! Nugget est\xE1 atento \u{1F440}</small>" : "Conversaci\xF3n privada con " + esc2(nombre(S.conv)) + ".<br><small>Solo ustedes dos pueden leerla \u{1F512}</small>"}</p></div>`;
    }
    let dia = "";
    return lista.map((m) => {
      const d = new Date(m.creado).toLocaleDateString("es-CL", { weekday: "long", day: "numeric", month: "long" });
      const sep = d !== dia ? `<div class="chat-dia"><span>${esc2(d)}</span></div>` : "";
      dia = d;
      if (m.bot) {
        return `${sep}<div class="msg bot"><img src="${FOTOS.mira}" alt="Nugget" class="msg-av">
        <div class="burbuja"><b>Nugget \u{1F43E}</b><span>${esc2(m.texto)}</span>
        <small>${horaMsg(m.creado)} \xB7 v\xEDa ${esc2(nombre(m.de))}${m.ref_tab ? ` \xB7 <a href="#${esc2(m.ref_tab)}" class="ver">Ver</a>` : ""}</small></div></div>`;
      }
      const mio = m.de === S.yo.id;
      return `${sep}<div class="msg ${mio ? "mio" : ""}">${mio ? "" : av(m.de, "sm msg-av")}
      <div class="burbuja">${mio || S.conv !== CONV_FAMILIA ? "" : `<b>${esc2(nombre(m.de))}</b>`}<span>${esc2(m.texto)}</span>
      <small>${horaMsg(m.creado)}${mio ? ` \xB7 <button class="link-btn" data-a="borrarMsg" data-id="${m.id}">borrar</button>` : ""}</small></div></div>`;
    }).join("");
  }
  function alAbrirChat() {
    const l = $("#chat-list");
    if (l) l.scrollTop = l.scrollHeight;
    requestAnimationFrame(() => {
      const l2 = $("#chat-list");
      if (l2) l2.scrollTop = l2.scrollHeight;
      window.scrollTo(0, document.body.scrollHeight);
    });
    marcarLeido(S.conv || CONV_FAMILIA);
    document.querySelector(".chat-convs button.on .badge-in")?.remove();
    const b = document.querySelector(".nav button[data-t=chat] .badge");
    if (b && !noLeidos()) b.remove();
  }
  function refrescarChat() {
    const enChat = (S.sub || S.tab) === "chat";
    const input = $("form[data-form=chat] input");
    const texto = input?.value || "";
    const foco = document.activeElement === input;
    render();
    if (enChat) {
      const i2 = $("form[data-form=chat] input");
      if (i2) {
        i2.value = texto;
        if (foco) i2.focus();
      }
    }
  }
  function onMensaje(nuevo, borrado) {
    if (!S.db) return;
    if (borrado) {
      S.db.mensajes = S.db.mensajes.filter((m) => m.id !== borrado.id);
      refrescarChat();
      return;
    }
    if (S.db.mensajes.some((m) => m.id === nuevo.id)) return;
    S.db.mensajes.push(nuevo);
    if ($("#sheet-wrap").hidden) refrescarChat();
    if (nuevo.de !== S.yo.id && (S.sub || S.tab) !== "chat" && !document.hidden) {
      toast(`\u{1F4AC} ${nuevo.bot ? "Nugget" : nombre(nuevo.de)}: ${nuevo.texto.slice(0, 60)}`);
    }
  }
  async function enviarMensaje(fd) {
    const texto = String(fd.get("texto") || "").trim().slice(0, 1e3);
    if (!texto) return;
    const para = S.conv === CONV_FAMILIA ? null : S.conv;
    const input = $("form[data-form=chat] input");
    if (input) input.value = "";
    try {
      const m = await S.store.insert("mensajes", { de: S.yo.id, para, texto, bot: false });
      if (!S.db.mensajes.some((x) => x.id === m.id)) S.db.mensajes.push(m);
      refrescarChat();
      $("form[data-form=chat] input")?.focus();
      S.store.fn("notificar", { body: { evento: "chat", detalle: texto, para } }).catch(() => {
      });
    } catch (e) {
      toast(e.message, true);
      if (input) input.value = texto;
    }
  }
  function nuggetDice(texto, ref_tab = null) {
    S.store.insert("mensajes", { de: S.yo.id, para: null, texto: texto.slice(0, 1e3), bot: true, ref_tab }).then((m) => {
      if (S.db && !S.db.mensajes.some((x) => x.id === m.id)) S.db.mensajes.push(m);
    }).catch(() => {
    });
  }
  var esIOS = () => /iPhone|iPad|iPod/i.test(navigator.userAgent);
  var esStandalone = () => window.matchMedia?.("(display-mode: standalone)").matches || navigator.standalone === true;
  var pushSoportado = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  function registrarSW() {
    if (!("serviceWorker" in navigator) || !/^https:$|^http:$/.test(location.protocol)) return;
    if (location.protocol === "http:" && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
    });
    navigator.serviceWorker.addEventListener("message", (e) => {
      if (e.data?.tipo === "navegar") {
        location.hash = e.data.hash || "";
        leerHash();
        render();
      }
    });
  }
  function leerHash() {
    const h = (location.hash || "").slice(1);
    if (!h) return;
    if (h.startsWith("chat")) {
      S.tab = "chat";
      S.sub = null;
      S.conv = h.startsWith("chat-") ? h.slice(5) : CONV_FAMILIA;
    } else if (["inicio", "ingresos", "costos", "aprobar", "balance"].includes(h)) {
      S.tab = h;
      S.sub = null;
    } else if (h === "prestamos" || h === "tickets") {
      S.sub = h;
    }
    history.replaceState(null, "", location.pathname);
  }
  window.addEventListener("hashchange", () => {
    if (S.db) {
      leerHash();
      render();
      scrollTo(0, 0);
    }
  });
  function b64aBytes(b642) {
    const pad = "=".repeat((4 - b642.length % 4) % 4);
    const raw = atob((b642 + pad).replace(/-/g, "+").replace(/_/g, "/"));
    return Uint8Array.from(raw, (c) => c.charCodeAt(0));
  }
  async function suscripcionActual() {
    if (!pushSoportado()) return null;
    const reg = await navigator.serviceWorker.getRegistration("/");
    return reg ? reg.pushManager.getSubscription() : null;
  }
  async function activarPush() {
    if (S.store.modo === "demo") throw new Error("Las notificaciones funcionan en la app publicada, no en el modo demo");
    if (!pushSoportado()) throw new Error(esIOS() ? "En iPhone, primero agrega NuggetApp a la pantalla de inicio y \xE1brela desde ah\xED" : "Este navegador no permite notificaciones");
    const perm = await Notification.requestPermission();
    if (perm !== "granted") throw new Error("No diste permiso de notificaciones. Puedes activarlo en los ajustes del navegador o del tel\xE9fono.");
    await navigator.serviceWorker.register("/sw.js");
    const reg = await navigator.serviceWorker.ready;
    const { publicKey } = await S.store.fn("push-config");
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64aBytes(publicKey) });
    const j = sub.toJSON();
    await S.store.upsert("push_subs", {
      miembro_id: S.yo.id,
      endpoint: j.endpoint,
      p256dh: j.keys.p256dh,
      auth: j.keys.auth,
      dispositivo: `${esIOS() ? "iPhone/iPad" : /Android/i.test(navigator.userAgent) ? "Android" : "Computador"} \xB7 ${(/* @__PURE__ */ new Date()).toLocaleDateString("es-CL")}`
    }, "endpoint");
    await log("push", null, "Activ\xF3 las notificaciones en un dispositivo", null);
  }
  async function desactivarPush() {
    const sub = await suscripcionActual();
    if (sub) {
      const fila = S.db.push_subs.find((x) => x.endpoint === sub.endpoint);
      await sub.unsubscribe().catch(() => {
      });
      if (fila) await S.store.remove("push_subs", fila.id);
    }
  }
  async function pintarEstadoPush() {
    const el = $("#push-estado");
    if (!el) return;
    let html;
    if (S.store.modo === "demo") html = `<p class="muted"><small>Disponible en la app publicada (no en modo demo).</small></p>`;
    else if (esIOS() && !esStandalone()) {
      html = `<div class="alert warn">${I.info}<span><b>En iPhone primero debes instalar la app:</b><br>1. Abre NuggetApp en <b>Safari</b>.<br>2. Toca <b>Compartir</b> (cuadrado con flecha \u2191).<br>3. Elige <b>"Agregar a pantalla de inicio"</b>.<br>4. Abre NuggetApp desde el \xEDcono de Nugget y vuelve aqu\xED.</span></div>`;
    } else if (!pushSoportado()) html = `<p class="muted"><small>Este navegador no permite notificaciones.</small></p>`;
    else {
      const sub = await suscripcionActual().catch(() => null);
      const fila = sub && S.db.push_subs.find((x) => x.endpoint === sub.endpoint);
      if (fila && Notification.permission === "granted") {
        const p = fila.prefs || {};
        html = `<p class="pos"><b>\u2713 Activadas en este dispositivo</b></p>
      <label class="switch-row"><span>Mensajes del chat</span><span class="switch"><input type="checkbox" data-change="prefPush" data-k="chat" ${p.chat !== false ? "checked" : ""}><span></span></span></label>
      <label class="switch-row"><span>Avisos y recordatorios<br><small>Aprobaciones, saldos, emergencias, cierres</small></span><span class="switch"><input type="checkbox" data-change="prefPush" data-k="avisos" ${p.avisos !== false ? "checked" : ""}><span></span></span></label>
      <div class="btn-row"><button class="btn sec sm" data-a="probarPush">${I.bell} Enviar prueba</button><button class="btn ghost sm" data-a="desactivarPush">Desactivar</button></div>`;
      } else if (Notification.permission === "denied") {
        html = `<div class="alert bad">${I.alert}<span>Bloqueaste las notificaciones para este sitio. Act\xEDvalas en los ajustes del navegador/tel\xE9fono y vuelve a intentar.</span></div>`;
      } else {
        html = `<p class="muted"><small>Recibe en este tel\xE9fono los mensajes del chat y los avisos importantes, aunque la app est\xE9 cerrada.</small></p>
      <button class="btn block" data-a="activarPush">${I.bell} Activar notificaciones</button>`;
      }
    }
    el.innerHTML = html;
  }
  function seccionNotificaciones() {
    const otros = S.db.push_subs.length;
    return `<div class="sec-t"><h2>Notificaciones en el tel\xE9fono</h2></div>
  <section class="card">${nugget("mira", { tam: "sm", anim: "ladeo", clase: "u-mb8" })}<div id="push-estado"><p class="muted"><small>Revisando\u2026</small></p></div>
  ${otros > 1 ? `<p class="muted"><small>Tienes notificaciones activas en ${otros} dispositivos.</small></p>` : ""}</section>`;
  }
  function seccionRecordatoriosAdmin() {
    if (!esAdmin()) return "";
    return `<div class="sec-t"><h2>Recordatorios</h2><span class="chip pri">Administrador</span></div>
  <section class="card">
    <p><small>Nugget insiste por correo${S.db.push_subs ? " y notificaci\xF3n" : ""} a quien tenga tareas pendientes: aprobaciones cada <b>${S.db.ajustes.recordatorio_horas || 6} horas</b>, saldos una vez al d\xEDa. No env\xEDa nada entre las 22:00 y las 08:00.</small></p>
    <form data-form="recordarAhora" class="inline u-mt8">
      <select name="miembro"><option value="">Todos con pendientes</option>${activos().map((m) => `<option value="${m.id}">${esc2(m.nombre)}</option>`).join("")}</select>
      <button class="btn sec" type="submit">${I.bell} Recordar ahora</button>
    </form>
  </section>`;
  }
  var A = {
    cerrarSheet,
    salir,
    bloquear: () => vistaBloqueoSiPin(),
    tab: (el) => {
      S.tab = el.dataset.t === "mas" ? S.tab === "mas" && !S.sub ? "inicio" : "mas" : el.dataset.t;
      S.sub = null;
      render();
      scrollTo(0, 0);
    },
    sub: (el) => {
      S.sub = el.dataset.t;
      render();
      scrollTo(0, 0);
      if (S.sub === "dashboard") cargarHistorico();
    },
    volver: () => {
      S.sub = null;
      render();
    },
    mes: async (el) => {
      S.mes = addMes(S.mes, Number(el.dataset.d));
      if (!S.totales[S.mes]) await cargarTotales(S.mes).catch(() => {
      });
      render();
    },
    elegirPerfil: (el) => vistaLogin(el.dataset.email),
    tocarNugget: (el) => tocar(el),
    irRegistro: () => vistaLogin("", "registro"),
    irLogin: () => vistaLogin(),
    revisarAcceso: () => entrar(),
    aprobarAcceso: (el) => resolverAcceso(el.dataset.id, true),
    conv: (el) => {
      S.conv = el.dataset.c;
      render();
    },
    borrarMsg: async (el) => {
      try {
        await S.store.remove("mensajes", el.dataset.id);
        S.db.mensajes = S.db.mensajes.filter((m) => m.id !== el.dataset.id);
        refrescarChat();
      } catch (e) {
        toast(e.message, true);
      }
    },
    activarPush: async (el) => {
      el.disabled = true;
      try {
        await activarPush();
        S.db = await S.store.loadAll();
        toast("\u{1F514} \xA1Notificaciones activadas!");
        await pintarEstadoPush();
      } catch (e) {
        toast(e.message, true);
        el.disabled = false;
      }
    },
    desactivarPush: async () => {
      try {
        await desactivarPush();
        S.db = await S.store.loadAll();
        toast("Notificaciones desactivadas en este dispositivo");
        await pintarEstadoPush();
      } catch (e) {
        toast(e.message, true);
      }
    },
    probarPush: async () => {
      try {
        const r = await S.store.fn("notificar", { body: { evento: "prueba" } });
        toast(r?.push ? "\u{1F4F2} Prueba enviada, revisa tu tel\xE9fono" : "No se pudo enviar (\xBFfaltan las claves VAPID en Netlify?)", !r?.push);
      } catch (e) {
        toast(e.message, true);
      }
    },
    rechazarAcceso: (el) => {
      if (confirmar(el)) resolverAcceso(el.dataset.id, false);
    },
    desactivarMiembro: (el) => {
      if (confirmar(el)) cambiarActivo(el.dataset.id, false);
    },
    activarMiembro: (el) => cambiarActivo(el.dataset.id, true),
    olvideClave: async () => {
      const email = $("form[data-form=login] [name=email]").value;
      if (!email) return toast("Escribe tu correo primero", true);
      try {
        await S.store.resetPassword(email);
        toast("Te enviamos un correo para restablecer tu contrase\xF1a");
      } catch (e) {
        toast(e.message, true);
      }
    },
    pinKey: (el) => pinKey(el.dataset.k),
    ponerPin: sheetOfrecerPin,
    quitarPin: () => {
      quitarPin(S.yo.id);
      toast("PIN eliminado");
      render();
    },
    cambiarClave: () => sheetNuevaClave(false),
    nuevoIngreso: () => {
      if (mesCerrado(S.mes)) return toast("Este mes est\xE1 cerrado", true);
      S.archivo = null;
      S.iaUltimo = null;
      sheetIngreso();
    },
    verIngreso: (el) => {
      const i = S.db.ingresos.find((x) => x.id === el.dataset.id);
      if (mesCerrado(i.mes)) return i.comprobante ? verArchivo(i.comprobante) : toast("Mes cerrado");
      sheetIngreso(i);
      if (i.comprobante) $("#sheet form").insertAdjacentHTML("beforeend", `<button type="button" class="btn ghost block" data-a="verArchivo" data-p="${esc2(i.comprobante)}">\u{1F4CE} Ver comprobante</button>`);
    },
    leerIA,
    verArchivo: (el) => verArchivo(el.dataset.p),
    nuevoCosto: () => sheetCosto(),
    editarCosto: (el) => sheetCosto(S.db.costos.find((c) => c.id === el.dataset.id)),
    filtroTk: (el) => {
      S.filtroTk = el.dataset.f;
      render();
    },
    nuevoTicket: () => sheetTicket(),
    verTicket: (el) => sheetVerTicket(el.dataset.id),
    editarTicket: (el) => sheetTicket(S.db.tickets.find((t) => t.id === el.dataset.id)),
    apoyarTicket: async (el) => {
      const id = el.dataset.id;
      const ya = tkApoyos(id).some((a) => a.miembro_id === S.yo.id);
      try {
        if (ya) await S.store.removeWhere("ticket_apoyos", { ticket_id: id, miembro_id: S.yo.id });
        else await S.store.insert("ticket_apoyos", { ticket_id: id, miembro_id: S.yo.id });
        S.db = await S.store.loadAll();
        render();
        sheetVerTicket(id);
      } catch (e) {
        toast(e.message, true);
      }
    },
    copiarTickets: async () => {
      const txt = textoTicketsParaClaude();
      try {
        await navigator.clipboard.writeText(txt);
        toast("Copiado: p\xE9galo en el chat con Claude");
      } catch {
        abrirSheet(`${sheetHead("Copia este texto", "y p\xE9galo en el chat con Claude")}<textarea class="copiable" rows="14" readonly>${esc2(txt)}</textarea>`);
      }
    },
    sugerirCambio: (el) => sheetCosto(S.db.costos.find((c) => c.id === el.dataset.id), "sugerir"),
    verCosto: (el) => sheetVerCosto(el.dataset.id),
    filtroCostos: (el) => {
      S.filtroCostos = el.dataset.f;
      render();
    },
    elegirCostoPago: () => sheetElegirCosto(),
    registrarPago: (el) => {
      S.archivo = null;
      sheetPago(el.dataset.id);
    },
    registrarCompra: (el) => sheetCompra(el.dataset.id),
    darBaja: (el) => {
      const c = S.db.costos.find((x) => x.id === el.dataset.id);
      guardar(async () => {
        await S.store.update("costos", c.id, { mes_fin: S.mes });
        await log("costo", c.id, `Dado de baja desde ${mesLabel2(addMes(S.mes, 1))}`, null);
      }, `${c.nombre} termina en ${mesLabel2(S.mes)}`);
    },
    archivar: (el) => guardar(async () => {
      await S.store.update(el.dataset.t, el.dataset.id, { estado: "archivado" });
      await log(el.dataset.t === "costos" ? "costo" : "prestamo", el.dataset.id, "Solicitud retirada por su autor", null);
    }, "Solicitud retirada"),
    borrar: (el) => {
      if (!confirmar(el)) return;
      guardar(async () => {
        await S.store.remove(el.dataset.t, el.dataset.id);
        await log(el.dataset.t, el.dataset.id, "Registro eliminado", null);
      }, "Eliminado");
    },
    votar: (el) => sheetVoto(el.dataset.tipo, el.dataset.id, el.dataset.v),
    quitarVoto: (el) => quitarVoto(el.dataset.tipo, el.dataset.id),
    reenviar: (el) => reenviar(el.dataset.tipo, el.dataset.id),
    ajustarPrestamo: (el) => sheetAjustarPrestamo(el.dataset.id),
    cerrarMes: sheetCerrarMes,
    informarPago: (el) => sheetInformarPago(el.dataset.id),
    confirmarRecibo: (el) => cambiarLiquidacion(el.dataset.id, "confirmada"),
    noLlego: (el) => cambiarLiquidacion(el.dataset.id, "pendiente"),
    irMes: async (el) => {
      S.mes = el.dataset.m;
      S.tab = "balance";
      S.sub = null;
      if (!S.totales[S.mes]) await cargarTotales(S.mes).catch(() => {
      });
      render();
      scrollTo(0, 0);
    },
    nuevoPrestamo: (el) => sheetPrestamo(el.dataset.monto ? Number(el.dataset.monto) : null),
    nuevoTercero: () => {
      S.archivo = null;
      sheetTercero();
    },
    nuevoAporte: () => {
      S.archivo = null;
      sheetAporte();
    },
    nuevaCartola: () => {
      S.archivo = null;
      sheetCartola();
    },
    editarPresupuesto: (el) => sheetPresupuesto(el.dataset.id),
    exportar: () => {
      const blob = new Blob([JSON.stringify({ exportado: (/* @__PURE__ */ new Date()).toISOString(), ...S.db }, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `nuggetapp-respaldo-${hoyISO()}.json`;
      a.click();
    },
    resetDemo: async () => {
      S.store.reset();
      await salir();
      location.reload();
    }
  };
  function confirmar(el) {
    if (el.dataset.ok === "1") return true;
    el.dataset.ok = "1";
    const t = el.textContent;
    el.textContent = "\xBFSeguro? Toca otra vez";
    setTimeout(() => {
      el.dataset.ok = "";
      el.textContent = t;
    }, 3e3);
    return false;
  }
  function vistaBloqueoSiPin() {
    if (!tienePin(S.yo.id)) return toast("Primero activa un PIN en Configuraci\xF3n", true);
    detenerAutobloqueo();
    vistaBloqueo();
  }
  var FORMS = {
    login: (fd) => onLogin(fd),
    registro: (fd) => onRegistro(fd),
    pin: (fd) => {
      const p = fd.get("pin");
      if (!/^\d{4}$/.test(p) || p !== fd.get("pin2")) return toast("Los PIN no coinciden o no tienen 4 d\xEDgitos", true);
      if (/^(\d)\1{3}$/.test(p) || ["1234", "4321", "0123"].includes(p)) return toast("Ese PIN es muy f\xE1cil de adivinar", true);
      crearPin(S.yo.id, p).then(() => {
        cerrarSheet();
        toast("PIN activado");
        render();
      });
    },
    clave: (fd) => {
      if (fd.get("p1") !== fd.get("p2")) return toast("Las contrase\xF1as no coinciden", true);
      S.store.updatePassword(fd.get("p1")).then(() => {
        cerrarSheet();
        toast("Contrase\xF1a actualizada");
      }).catch((e) => toast(e.message, true));
    },
    ingreso: (fd) => guardar(() => guardarIngreso(fd), "Ingreso guardado"),
    costo: (fd) => guardar(() => guardarCosto(fd), fd.get("emergencia") === "on" ? "Emergencia registrada y aprobada" : fd.get("modo") === "sugerir" ? "Sugerencia enviada: los dem\xE1s deben aprobarla" : "Enviado a aprobaci\xF3n"),
    pago: (fd) => guardar(() => guardarPago(fd), "Pago registrado"),
    compra: (fd) => guardar(() => guardarCompra(fd), "Compra registrada"),
    voto: (fd) => guardar(() => guardarVoto(fd), "Listo"),
    cierre: (fd) => guardar(async () => {
      await guardarCierre(fd);
      setTimeout(() => huellitas(), 200);
    }, "\xA1Mes cerrado! Nugget est\xE1 orgulloso"),
    informar: (fd) => guardar(() => guardarInformar(fd), "Transferencia informada"),
    prestamo: (fd) => guardar(() => guardarPrestamo(fd), "Solicitud enviada"),
    ajustePrestamo: (fd) => guardar(() => guardarAjustePrestamo(fd), "Condiciones actualizadas"),
    tercero: (fd) => guardar(() => guardarTercero(fd), "Registrado"),
    aporte: (fd) => guardar(() => guardarAporte(fd), "Dep\xF3sito registrado"),
    cartola: () => guardar(() => guardarCartola(), "Cartola procesada"),
    presupuesto: (fd) => guardar(async () => {
      const id = fd.get("id");
      const monto = Math.round(Number(fd.get("monto")));
      if (id) await S.store.update("presupuestos", id, { monto_mensual: monto });
      else await S.store.insert("presupuestos", { categoria: fd.get("categoria"), monto_mensual: monto, creado_por: S.yo.id });
      await log("presupuesto", id, `Presupuesto ${fd.get("categoria") || ""}: ${clp2(monto)}`, null);
    }, "Presupuesto guardado"),
    perfil: (fd) => guardar(async () => {
      await S.store.update("miembros", S.yo.id, { nombre: fd.get("nombre").trim(), compartir_ingresos: fd.get("compartir") === "on", compromisos_personales: Math.max(0, Math.round(Number(fd.get("compromisos")) || 0)) });
      await log("miembro", S.yo.id, "Perfil actualizado", null);
    }, "Perfil guardado"),
    reglas: (fd) => guardar(async () => {
      const cats = String(fd.get("categorias")).split("\n").map((s2) => s2.trim()).filter(Boolean).slice(0, 40);
      const data = {
        ...S.db.ajustes,
        regla: fd.get("regla"),
        considerar_compromisos: fd.get("compromisos") === "on",
        plazo_dias: Math.min(30, Math.max(1, Number(fd.get("plazo")) || 3)),
        nombre_cuenta: fd.get("nombre_cuenta").trim(),
        admin_cuenta: fd.get("admin"),
        categorias: cats,
        notificar: fd.get("notificar") === "on",
        recordatorios: fd.get("recordatorios") === "on",
        recordatorio_horas: Math.min(48, Math.max(1, Number(fd.get("recordatorio_horas")) || 6))
      };
      await S.store.saveAjustes(data);
      await log("ajustes", null, "Reglas del hogar actualizadas", { regla: data.regla, plazo: data.plazo_dias });
    }, "Reglas guardadas"),
    chat: (fd) => enviarMensaje(fd),
    ticket: (fd) => {
      S.ticketAbierto = null;
      return guardar(async () => {
        await guardarTicket(fd);
      }, fd.get("id") ? "Sugerencia actualizada" : "\xA1Gracias! Sugerencia enviada").then((ok) => {
        if (ok && S.ticketAbierto && !fd.get("id")) sheetVerTicket(S.ticketAbierto);
      });
    },
    ticketAdmin: (fd) => guardar(async () => {
      const id = fd.get("id");
      const t = S.db.tickets.find((x) => x.id === id);
      const patch = { estado: fd.get("estado"), respuesta: String(fd.get("respuesta") || "").trim().slice(0, 1e3) || null };
      if (["resuelto", "descartado"].includes(patch.estado) && tkAbierto(t)) patch.resuelto_por = S.yo.id;
      await S.store.update("tickets", id, patch);
      await log("ticket", id, `Sugerencia #${t.numero}: ${TK_ESTADO[patch.estado][0]}${patch.respuesta ? " \xB7 " + patch.respuesta : ""}`, null);
      if (t.creado_por !== S.yo.id) S.store.fn("notificar", { body: { evento: "ticket_respuesta", ticket: id, detalle: `#${t.numero} ${t.titulo}: ${TK_ESTADO[patch.estado][0]}${patch.respuesta ? ` \u2014 ${patch.respuesta}` : ""}` } }).catch(() => {
      });
    }, "Sugerencia actualizada").then((ok) => {
      if (ok) sheetVerTicket(fd.get("id"));
    }),
    ticketComentario: async (fd) => {
      const id = fd.get("id");
      const texto = String(fd.get("texto") || "").trim().slice(0, 1e3);
      if (!texto) return;
      try {
        await S.store.insert("ticket_comentarios", { ticket_id: id, miembro_id: S.yo.id, texto });
        const t = S.db.tickets.find((x) => x.id === id);
        S.store.fn("notificar", { body: { evento: "ticket_comentario", ticket: id, detalle: `#${t.numero} ${t.titulo} \u2014 ${S.yo.nombre}: ${texto}` } }).catch(() => {
        });
        S.db = await S.store.loadAll();
        sheetVerTicket(id);
      } catch (e) {
        toast(e.message, true);
      }
    },
    recordarAhora: async (fd) => {
      const btn = $("form[data-form=recordarAhora] button");
      if (btn) btn.disabled = true;
      try {
        const r = await S.store.fn("recordatorios-ahora", { body: { miembro: fd.get("miembro") || null } });
        toast(r?.enviados ? `\u{1F43E} Nugget envi\xF3 ${r.enviados} recordatorio${r.enviados === 1 ? "" : "s"}` : "No hay tareas pendientes para recordar");
      } catch (e) {
        toast(e.message, true);
      }
      if (btn) btn.disabled = false;
    },
    ia: (fd) => guardar(async () => {
      await S.store.saveAjustes({ ...S.db.ajustes, proveedor: fd.get("proveedor"), modelo: fd.get("modelo").trim() });
      await log("ajustes", null, `Proveedor de IA: ${fd.get("proveedor")}`, null);
    }, "Configuraci\xF3n de IA guardada")
  };
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-a]");
    if (!el || !A[el.dataset.a]) return;
    if (el.tagName === "A") e.preventDefault();
    A[el.dataset.a](el, e);
  });
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-tip]");
    const card = el?.closest(".chart");
    if (!el || !card) return;
    const tip = card.querySelector(".tip");
    if (tip) tip.textContent = el.dataset.tip;
    card.querySelectorAll(".sel").forEach((x) => x.classList.remove("sel"));
    el.classList.add("sel");
  });
  document.addEventListener("submit", (e) => {
    const f = e.target.closest("form[data-form]");
    if (!f || !FORMS[f.dataset.form]) return;
    e.preventDefault();
    FORMS[f.dataset.form](new FormData(f));
  });
  document.addEventListener("change", (e) => {
    const k = e.target.dataset?.change;
    if (k === "archivo") onArchivo(e.target);
    if (k === "variable") {
      const v = e.target.checked;
      const inp = $("#sheet [name=monto]");
      $("#lbl-monto").textContent = v ? "Monto estimado (opcional)" : "Monto";
      if (inp) {
        inp.required = !v;
        inp.placeholder = v ? "Ej: lo que suele costar" : "";
      }
    }
    if (k === "periodicidad") {
      const v = e.target.value;
      const bolsa = v === "bolsa";
      $("#bloque-periodico")?.classList.toggle("hide", ["bolsa", "semanal", "mensual", "unico"].includes(v));
      $("#ayuda-bolsa")?.classList.toggle("hide", !bolsa);
      $("#sw-variable")?.classList.toggle("hide", bolsa);
      const inp = $("#sheet [name=monto]");
      const varOn = $("#sheet [name=variable]")?.checked;
      $("#lbl-monto").textContent = bolsa ? "Tope mensual (opcional)" : varOn ? "Monto estimado (opcional)" : "Monto";
      if (inp) {
        inp.required = !bolsa && !varOn;
        inp.placeholder = bolsa ? "Ej: 500000 (vac\xEDo = sin tope)" : varOn ? "Ej: lo que suele costar" : "";
      }
    }
    if (k === "prefPush") (async () => {
      const sub = await suscripcionActual();
      const fila = sub && S.db.push_subs.find((x) => x.endpoint === sub.endpoint);
      if (!fila) return;
      const prefs = { ...fila.prefs || {}, [e.target.dataset.k]: e.target.checked };
      try {
        await S.store.update("push_subs", fila.id, { prefs });
        fila.prefs = prefs;
        toast("Preferencia guardada");
      } catch (er) {
        toast(er.message, true);
      }
    })();
    if (k === "autobloqueo") {
      setMinutosBloqueo(Number(e.target.value));
      iniciarAutobloqueo(S.yo.id, () => vistaBloqueo());
      toast("Bloqueo autom\xE1tico actualizado");
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !$("#sheet-wrap").hidden) cerrarSheet();
  });
  window.addEventListener("unhandledrejection", (e) => {
    toast(e.reason?.message || "Error inesperado", true);
  });
  boot();
})();
