// Contenido del juego (edificios, dilemas, leyes...). Se lee de src/data en español
// y se traduce a la forma interna compacta que usa la lógica (la misma de la versión 9).

export const C = {
  B: {}, STAGES: [], EV: [], LATER: {}, DIFFS: {}, GUIDE: [], REG: {}, CYCLE: [],
  LAWS: [], ACH: [], ADV: {}, PH: {}, PROFILE: {}, FXL: {}, PET: null, cargado: false
};

// Nombres de los efectos en los archivos de datos → claves internas.
export const EFECTOS = {
  oro: 't', alimento: 'f', habitantes: 'p', animo: 'h', igualdad: 'e', confianza: 'c', ambiente: 'a',
  deuda: 'd', campesinos: 'sc', artesanos: 'sa', elite: 'se', inflacion: 'i', impuestoElite: 'txe', tierra: 'ti'
};
export const ARCHIVOS = ['aprendiz', 'problemas', 'habitantes', 'proceso', 'necesidades', 'opositores', 'voces', 'rumbo', 'edificios', 'trabajo', 'plaza', 'suelos', 'materiales', 'minerales', 'tarjetas', 'mejoras', 'placas', 'obras_decisiones', 'almanaque', 'mundo_vivo', 'visitantes', 'entre_polis', 'lugares_memoria', 'maravillas', 'comision', 'etapas', 'imagenes_dilemas', 'dilemas', 'consecuencias', 'dificultades', 'guia',
  'regimenes', 'leyes', 'logros', 'personajes', 'filosofias', 'textos', 'pobladores', 'clima', 'desgaste', 'obras', 'cobertura', 'economia', 'indicadores', 'grupos', 'ejercito', 'fuerza', 'movimientos', 'acta', 'sucesos', 'figuras', 'marcas', 'desastres', 'conflicto', 'vecinos', 'victorias', 'barrios', 'cultura', 'memoria', 'epocas', 'tecnologia', 'megaproyectos', 'rio', 'ritmo', 'historia', 'ciclos', 'amenazas', 'calles', 'cine', 'guerra', 'cultivos', 'biomas', 'avances', 'industria', 'civismo', 'rasgos', 'familias', 'vecindad', 'huellas', 'territorios', 'exterior'];

function efectos(obj, donde) {
  const fx = {};
  for (const [k, v] of Object.entries(obj || {})) {
    if (!EFECTOS[k]) throw new Error(`Efecto desconocido "${k}" en ${donde}`);
    fx[EFECTOS[k]] = v;
  }
  return fx;
}
const sinVacios = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));

function opcion(o, donde) {
  return sinVacios({
    l: o.texto, fx: efectos(o.efectos, donde), f: o.filosofia || null, why: o.porque,
    later: o.despues ? (o.despues.probabilidad === undefined ? [o.despues.anios, o.despues.id] : [o.despues.anios, o.despues.id, o.despues.probabilidad]) : undefined,
    laterA: o.despuesA ? [o.despuesA.anios, o.despuesA.id, o.despuesA.probabilidad ?? 1] : undefined, // decisiones comunes que vuelven: solo en acuarela
    vista: o.vista, vistaA: o.vistaMapa, promesa: o.promesa, ex: o.aQuien, fuerza: o.fuerza, huella: o.huella, colonos: o.colonos,
    riesgo: o.riesgo ? { p: o.riesgo.probabilidad, t: o.riesgo.texto, fx: efectos(o.riesgo.efectos, `${donde} (riesgo)`) } : undefined
  });
}

// Recibe un objeto { edificios, etapas, dilemas, ... } con el contenido de cada archivo JSON.
export function usarContenido(d) {
  C.B = Object.fromEntries(Object.entries(d.edificios).map(([k, b]) => [k, sinVacios({
    e: b.icono, n: b.nombre, a: b.articulo, cost: b.costo, up: b.mantenimiento, st: b.etapa, ok: b.terrenos,
    hmin: b.alturaMinima, river: b.juntoAlRio, jc: b.empleosCampesinos, ja: b.empleosArtesanos, fee: b.tasas,
    water: b.agua, energy: b.energia, d: b.descripcion, anios: b.aniosDeObra, es: b.especial, cul: b.cultura, tam: b.casillas, ep: b.epocas, ef: b.efectos, dura: b.dura
  })]));
  C.STAGES = d.etapas.map(s => sinVacios({ n: s.nombre, req: s.requisito, lesson: s.leccion }));
  C.EV = d.dilemas.map(e => sinVacios({
    id: e.id, st: e.etapa, e: e.icono, title: e.titulo, text: e.texto, cond: e.condicion, hito: e.hito, bueno: e.tipo === 'bueno' || undefined,
    opts: e.opciones.map((o, i) => opcion(o, `dilema ${e.id}, opción ${i + 1}`))
  }));
  C.LATER = Object.fromEntries(Object.entries(d.consecuencias).map(([k, l]) => [k, sinVacios({
    e: l.icono, title: l.titulo, text: l.texto, fx: efectos(l.efectos, `consecuencia ${k}`), why: l.porque, vista: l.vista, bueno: l.tipo === 'bueno' || undefined
  })]));
  C.DIFFS = Object.fromEntries(Object.entries(d.dificultades).map(([k, x]) => [k, {
    n: x.nombre, d: x.descripcion, gold: x.oroInicial, good: x.multiplicadorBueno, bad: x.multiplicadorMalo, badSR: x.multiplicadorMaloSinRachas, rachaB: x.rachaParaBueno, probB: x.probBueno, sat: x.animoBase,
    polis: x.aniosPolis, elec: x.confianzaElecciones, evp: x.probabilidadDilema, exp: x.exigenciaAnual, reward: x.recompensaGuia
  }]));
  C.APRENDIZ = d.aprendiz; // ayuda para principiantes (0.190.0)
  C.GUIDE = d.guia.map(g => ({ t: g.texto, cond: g.condicion }));
  C.CYCLE = d.regimenes.ciclo;
  C.REG = Object.fromEntries(Object.entries(d.regimenes.formas).map(([k, r]) => [k, {
    n: r.nombre, t: r.cargo, sede: r.sede, rect: r.recta, cor: r.seCorrompeEn, cyc: r.revolucionHacia, col: r.color, d: r.descripcion, m: r.modificadores, m3: r.ajustesFase3, v: r.ventaja, riesgo: r.riesgo
  }]));
  C.LAWS = d.leyes.map(l => sinVacios({ id: l.id, n: l.nombre, d: l.descripcion, st: l.etapa, no: l.prohibidaEn }));
  C.ACH = d.logros.map(a => ({ id: a.id, n: a.nombre, d: a.descripcion }));
  C.ADV = Object.fromEntries(Object.entries(d.personajes).map(([k, a]) => [k, {
    n: a.nombre, r: a.rol, k: EFECTOS[a.efecto], sat: a.clase, pro: a.aFavor, con: a.enContra, mood: a.animo, temas: a.temas
  }]));
  C.PH = Object.fromEntries(Object.entries(d.filosofias).map(([k, p]) => [k, { n: p.nombre, a: p.autor }]));
  C.PROFILE = Object.fromEntries(Object.entries(d.filosofias).map(([k, p]) => [k, p.perfil]));
  C.FXL = Object.fromEntries(Object.entries(d.textos.efectos).map(([k, v]) => [EFECTOS[k], v]));
  const p = d.textos.peticion;
  C.PET = { e: p.icono, title: p.titulo, text: p.texto, ks: p.edificios, plazo: p.plazo, prob: p.probabilidad,
    opts: p.opciones.map((o, i) => opcion(o, `petición, opción ${i + 1}`)) };
  // Revisión: toda consecuencia anunciada debe existir y toda filosofía debe ser conocida.
  for (const e of [...C.EV, C.PET]) for (const o of e.opts) {
    if (o.later && !C.LATER[o.later[1]]) throw new Error(`La consecuencia "${o.later[1]}" no existe en consecuencias.json`);
    if (o.f && !C.PH[o.f]) throw new Error(`Filosofía desconocida "${o.f}" en "${e.title}"`);
  }
  C.POB = d.pobladores;
  C.CLIMA = d.clima;
  C.DESGASTE = d.desgaste;
  C.OBRAS = d.obras;
  C.COB = d.cobertura;
  C.ECO = d.economia;
  C.IND = d.indicadores;
  C.VOCES = d.voces || null; // voces del pueblo: lo que preocupa a cada poblador
  C.RUMBO = d.rumbo || null; // rumbo del gobierno: tendencia de cada régimen y freno por vigilancia
  C.GRUPOS = d.grupos;
  C.EJERCITO = d.ejercito;
  C.FUERZA = d.fuerza;
  C.ACTA = d.acta;
  C.MARCAS = d.marcas;
  C.DESASTRES = d.desastres;
  C.CONF = d.conflicto;
  C.VECINOS = d.vecinos;
  C.VICTORIAS = d.victorias;
  C.BARRIOS = d.barrios;
  C.CULTURA = d.cultura;
  C.MEMORIA = d.memoria;
  C.EPOCAS = d.epocas;
  C.TEC = d.tecnologia;
  C.MEGA = d.megaproyectos;
  C.RIO = d.rio;
  C.RITMO = d.ritmo;
  C.HIST = d.historia;
  C.CICLOS = d.ciclos;
  C.AMENAZAS = d.amenazas;
  C.CALLES = d.calles;
  C.CINE = d.cine;
  C.GUERRA = d.guerra;
  C.CULTIVOS = d.cultivos;
  C.TRABAJO = d.trabajo || null; // fase 17: trabajadores
  C.PLAZA = d.plaza || null; // fase 17: la plaza por niveles
  C.HAB = d.habitantes || null; // habitantes con vida propia
  C.PROBLEMAS = d.problemas ? { ...d.problemas, problemas: Object.fromEntries(Object.entries(d.problemas.problemas).map(([k, p]) => [k, { ...p, opciones: p.opciones.map(o => ({ ...o, fx: efectos(o.efectos, `problema ${k}`) })) }])) } : null; // lo que se ve tiene razón de existir
  C.PROCESO = d.proceso || null; // el proceso de construir: requisitos y consulta
  C.TARJETAS = d.tarjetas ? { ...d.tarjetas, tarjetas: d.tarjetas.tarjetas.map(t => ({ ...t, opciones: t.opciones.map(o => ({ ...o, fx: efectos(o.efectos, `tarjeta ${t.id}`) })) })) } : null; // tarjetas rápidas
  C.OBRADEC = d.obras_decisiones ? { ...d.obras_decisiones, obras: Object.fromEntries(Object.entries(d.obras_decisiones.obras).map(([b, o]) => [b, { ...o, opciones: o.opciones.map(p => ({ ...p, fx: efectos(p.efectos, `obra ${b}`) })) }])) } : null; // decisiones por edificio
  C.MUNDO = d.mundo_vivo ? { ...d.mundo_vivo, hechos: d.mundo_vivo.hechos.map(h => ({ ...h, efectos: efectos(h.efectos, `mundo ${h.id}`), conTrato: h.conTrato ? efectos(h.conTrato, `mundo ${h.id}`) : null })) } : null; // mundo vivo
  C.VISIT = d.visitantes ? { ...d.visitantes, visitantes: d.visitantes.visitantes.map(v => ({ ...v, efectos: efectos(v.efectos, `visitante ${v.id}`) })) } : null; // visitantes extranjeros
  C.ENTRE = d.entre_polis ? { ...d.entre_polis, eventos: d.entre_polis.eventos.map(e => e.opciones ? { ...e, opciones: e.opciones.map(o => ({ ...o, efectos: efectos(o.efectos, `petición ${e.id}`) })) } : ({ ...e, mediar: { ...e.mediar, efectos: efectos(e.mediar.efectos, `entre ${e.id}`) }, ventajaA: efectos(e.ventajaA, `entre ${e.id}`), ventajaB: efectos(e.ventajaB, `entre ${e.id}`) })) } : null; // entre las polis
  C.LUGMEM = d.lugares_memoria ? { ...d.lugares_memoria, lugares: d.lugares_memoria.lugares.map(l => ({ ...l, efectos: efectos(l.efectos, `lugar ${l.id}`) })) } : null; // lugares de memoria
  C.COMISION = d.comision ? { ...d.comision, acciones: Object.fromEntries(Object.entries(d.comision.acciones).map(([k, a]) => [k, { ...a, efectos: efectos(a.efectos, `comisión ${k}`) }])), final: Object.fromEntries(Object.entries(d.comision.final).map(([k, a]) => [k, { ...a, efectos: efectos(a.efectos, `comisión final ${k}`) }])) } : null; // comisión de la verdad
  C.MARAV = d.maravillas ? { ...d.maravillas, maravillas: d.maravillas.maravillas.map(m => ({ ...m, efectos: efectos(m.efectos, `maravilla ${m.id}`) })) } : null; // maravillas
  C.OPO = d.opositores || null; // opositores por época
  C.NEC = d.necesidades || null; // nivel de vida de cada casa (idea de Anno)
  C.ALM = d.almanaque || null; // almanaque «Mientras tanto»
  C.PLACAS = d.placas || null; // placas de los edificios por época
  C.IMAGENES = d.imagenes_dilemas || { dilemas: {} }; // foto del mapa por decisión (elegida a mano)
  C.MEJ = d.mejoras || null; // mejorar edificios por nivel
  C.MIN = d.minerales || null; // fase 17: el subsuelo
  C.MAT = d.materiales || null; // fase 17: madera, piedra y metal
  C.SUELOS = d.suelos || null; // fase 17, paso 3: la vocación del suelo
  C.BIOMAS = d.biomas;
  C.AVANCES = d.avances;
  C.INDUSTRIA = d.industria;
  C.CIV = d.civismo;
  C.RASGOS = d.rasgos;
  C.FAMILIAS = d.familias;
  C.VECINDAD = d.vecindad;
  C.HUELLAS = d.huellas;
  C.TERR = d.territorios;
  C.EXT = d.exterior;
  C.LEYES_NUEVAS = d.civismo ? d.civismo.leyes.map(l => ({ ...l, n: l.nombre, d: l.pro, st: l.etapa, nueva: true })) : [];
  C.FIG = d.figuras;
  C.FIG_FX = d.figuras ? Object.fromEntries(Object.entries(d.figuras.figuras).map(([k, f]) => [k, f.misiones.map((m, i) => efectos(m.premio, `misión ${i + 1} de ${k}`))])) : {};
  C.SUCESOS = d.sucesos && { ...d.sucesos, sucesos: Object.fromEntries(Object.entries(d.sucesos.sucesos).map(([k, q]) => [k, { ...q, fx: efectos(q.efectos, `suceso ${k}`) }])) };
  C.MOV = d.movimientos && { ...d.movimientos, movimientos: Object.fromEntries(Object.entries(d.movimientos.movimientos).map(([k, m]) => [k, {
    ...m, ops: Object.fromEntries(Object.entries(m.opciones).map(([a, o]) => [a, opcion(o, `movimiento ${k}, ${a}`)])), costo: efectos(m.movilizado.costoIgnorar, `movimiento ${k}`)
  }])) };
  C.cargado = true;
  return C;
}
