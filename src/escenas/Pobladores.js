// Pobladores animados y luz del día. Cada figura tiene casa y trabajo reales (src/core/pobladores.js).
// Rutina: en la mañana va al trabajo (los niños a la escuela), en la tarde pasa por la plaza,
// en la noche vuelve a casa y se encienden las ventanas. Con "reducir movimiento" todo queda quieto de día.
// Fase 9: caminan por una rejilla de medias casillas (centros, bordes y esquinas) y prefieren las calles; doblan
// las esquinas en curva; se quedan más tiempo quietos y con sentido: corrillos en la plaza, vendedores en el
// mercado y niños jugando en ronda.
import { iniciarHabitantes, planearPobladores, ropaModerna, plaza as plazaDe, listaCalles, callesActivas, claveBorde, esquina, esquinaAgua, lutoVisible, busquedaVisible, epidemiaVisible, movilizados, problemaActivo, vocesActivas, inseguridad, epocaHistorica } from '../core/index.js';
import { TAM_GENTE, hornearGente, PASOS12, hornearAcciones, ACCIONES, GESTOS, ritmo, hornearCargas, CARGAS_ESPALDA } from '../arte/gente.js';
import { enPotencia } from '../arte/fresco.js';
import { mezclar } from './Efectos.js';
import { caminos } from '../arte/terreno.js';
import { P } from '../arte/iso.js';
import { reducirMovimiento } from './pantalla.js';

// Oficios que se hacen a golpes (con pausa entre uno y otro) y velocidad de los que van seguidos (ciclos por segundo).
const TRABAJO = new Set(['sembrar', 'cosechar', 'picar', 'martillar', 'aserrar', 'barrer', 'vender', 'cargar', 'machete', 'lavar', 'gallinas', 'trompo']);
const LENTO = { rezar: .35, leer: .25, tocar: .9, lustrar: 1, saltar: 1.4, regar: .7, ordenar: 1.6, tender: .12 };
// Acciones que van y vuelven (ida y vuelta, sin saltar del último cuadro al primero).
const VAIVEN = new Set(['tender', 'tocar']);
// Quien se sienta a tomar tinto o a leer el periódico casi no se mueve: un sorbo o una página cada tantos segundos.
const PAUSADO = { tinto: [7, .25], periodico: [9, .3] };
// Cuánto se queda cada quien en su lugar (segundos: mínimo y lo que puede sumar al azar).
const ESPERA = { trabajo: [12, 10], plaza: [12, 14], juego: [9, 7], luto: [30, 25], busqueda: [30, 25], enfermo: [30, 25], protesta: [30, 25], desempleo: [30, 25], fila: [30, 25], lustrar: [30, 25], serenata: [30, 25], retreta: [30, 25], oyente: [18, 12], misa: [18, 10], mercadeo: [18, 10], agua: [10, 8], tinto: [20, 12], lavar: [18, 8], tender: [10, 6], gallinas: [9, 6], periodico: [22, 12], trompo: [10, 6], lleva: [.2, .5], futbol: [.3, 1], paseo: [.6, 1.2], tertulia: [15, 10], faroles: [14, 8], pila: [6, 4], alero: [12, 14], recoger: [3, 2], entrega: [4, 3], banca: [18, 16], comprar: [3, 3], cliente: [3, 3], tienda: [14, 10], domino: [25, 20], mirarJuego: [12, 10], tejo: [20, 15], recostado: [20, 15], pozo: [7, 4], alberca: [14, 8], huerta: [12, 8], sombra: [14, 10], columpio: [10, 8], balancin: [10, 8] };
// Lo que hace cada quien según el lugar al que llegó (además de los oficios del edificio).
const HACE = { busqueda: 'foto', desempleo: 'sentado', fila: 'esperar', lustrar: 'lustrar', agua: 'balde', misa: 'rezar', serenata: 'tocar', retreta: 'tocar', tinto: 'tinto', lavar: 'lavar', tender: 'tender', gallinas: 'gallinas', periodico: 'periodico', trompo: 'trompo', pila: 'balde', domino: 'jugarMesa', recostado: 'recostado', tejo: 'tejo', pozo: 'sacarAgua', alberca: 'restregar', huerta: 'huerta' };
const SOCIAL = new Set(['plaza', 'contento', 'tertulia', 'faroles', 'tienda', 'sombra', 'mirarJuego']);
// Obras con alero donde la gente se resguarda de la lluvia.
const SIN_ALERO = new Set(['cultivo', 'cafetal', 'parque', 'mina', 'cantera', 'fundacion', 'cementerio', 'cancha', 'estadio', 'acueducto']);
const DURACION_DIA = 180; // segundos que dura un día completo
const TAMANO = TAM_GENTE; // tamaño de las figuras frente a las casas (gente.js)
const smooth = t => t * t * (3 - 2 * t);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export class Pobladores {
  constructor(scene) {
    this.scene = scene;
    this.H = hornearGente(ropaModerna(scene.S)); // fase 8: pobladores al fresco (solo la ropa de la época)
    if (!scene.textures.exists('personas')) {
      const tx = scene.textures.addCanvas('personas', enPotencia(this.H.canvas)); // lados potencia de dos: sin temblor al moverse
      for (const [k, m] of Object.entries(this.H.marcos)) tx.add(k, 0, m.x, m.y, m.w, m.h);
    }
    // Cargas que la gente lleva al caminar (leña, racimo, tablas, canasto…).
    this.C = hornearCargas();
    if (!scene.textures.exists('cargas')) { const t = scene.textures.addCanvas('cargas', this.C.canvas); for (const [k, m] of Object.entries(this.C.marcos)) t.add(k, 0, m.x, m.y, m.w, m.h); }
    this.figuras = [];
    this.reloj = .3; // 0 medianoche · .25 amanecer · .5 mediodía · .75 atardecer
    this.luces = [];
    const cam = scene.cameras.main;
    this.noche = scene.add.rectangle(0, 0, 1, 1, 0x101A34, 0).setOrigin(0).setDepth(40000);
    this.cam = cam;
    this.planear();
  }

  // Hoja de acciones de oficio (sembrar, picar, vender…): se hornea con la ropa de la época y se refresca si cambia.
  ponerAcciones() {
    try { // si algo falla (poca memoria), el juego sigue sin las acciones de oficio
      const A = hornearAcciones(!!this.ropa), tx = this.scene.textures;
      if (!tx.exists('acciones')) { const t = tx.addCanvas('acciones', A.canvas); for (const [k, m] of Object.entries(A.marcos)) t.add(k, 0, m.x, m.y, m.w, m.h); }
      else if (this.accModa !== !!this.ropa) tx.get('acciones').refresh();
      this.accModa = !!this.ropa; this.A = A;
    } catch (e) { this.A = null; console.warn('Acciones de oficio desactivadas:', e); }
  }
  // Qué hace quien espera en su lugar, según el edificio (o el corrillo, o el juego). Devuelve el nombre de la acción.
  accionDe(f) {
    if (!this.A) return null;
    const p = f.p, tipo = p.tipo, tiene = k => ACCIONES[tipo] && ACCIONES[tipo][k];
    const b = f.destino === 'trabajo' && p.trabajo !== null ? this.scene.S.map[p.trabajo].b : null;
    if (f.destino === 'luto' && tiene('rezar')) return 'rezar'; // velorio: cabeza baja y manos juntas
    if (f.destino === 'enfermo' && tiene('rezar')) return 'rezar';
    if (f.destino === 'protesta' && tiene('saludo')) return 'protesta'; // brazo en alto, despacio
    // Voces del pueblo: los problemas se ven en la gente.
    if (f.destino === 'banca') return f.accionMigas ? 'migas' : tiene('sentarse') ? 'sentarse' : null; // en la banca: descansa o les echa migas a las palomas
    const PROB = HACE[f.destino];
    if (PROB && tiene(PROB)) return PROB;
    // Conversar (pedido de Juan): de pie y tranquilos, con un gesto breve cada tantos segundos, y solo si hay alguien al lado.
    if ((SOCIAL.has(f.destino) || f.mira) && GESTOS[tipo] && this.vecino(f)) return 'social';
    const u = Math.floor((this.t * .13 + p.semilla * 9)) % 12; // cambia de tarea cada rato
    // En la ganadería se ordeña de mañana y se desyerba el potrero el resto del día.
    const por = { cultivo: ['sembrar', 'cosechar', 'cosechar'], cafetal: ['cosechar', 'cosechar', 'cargar'], mina: ['picar'], cantera: ['picar'], taller: ['martillar', 'martillar', 'cargar'], molino: ['martillar', 'cargar'], aserradero: ['aserrar', 'cargar'], mercado: ['vender'], puerto: ['cargar'], escuela: ['leer'], biblioteca: ['leer'], iglesia: ['rezar'], universidad: ['leer'], banco: ['leer'] }[b];
    if (por) { const L = por.filter(tiene); if (L.length) return L[u % L.length]; }
    if (tipo === 'campesina' && b === null && f.destino === 'trabajo') return 'barrer';
    // En las demás obras (hospital, cabildo, recaudo…) cada quien con algo en las manos: la élite lee, la campesina
    // barre la entrada y los hombres cargan.
    if (b && f.destino === 'trabajo') { const k = { elite: 'leer', campesina: 'barrer', artesano: 'cargar', campesino: 'cargar' }[tipo]; if (k && tiene(k)) return k; }
    return null;
  }
  // Cuadro del gesto de quien conversa: casi siempre en reposo; cada 5 a 11 segundos un gesto breve (asentir, la mano
  // a la barbilla, señalar, abrir las manos) que va y vuelve. Quien da la espalda escucha (cuadro de espaldas, quieto).
  gestoDe(f) {
    if (f.frente === 0) return null;
    if (f.gesto && this.t > f.gesto.t0 + f.gesto.dur) f.gesto = null;
    if (!f.gesto) {
      if (f.proxGesto === undefined) f.proxGesto = this.t + 1.5 + f.p.semilla * 6;
      if (this.t < f.proxGesto) return null;
      f.proxGesto = this.t + 3 + Math.random() * 4;
      const L = GESTOS[f.p.tipo].filter(k => k !== 'saludo' && k !== 'sombrero');
      f.gesto = { k: L[Math.floor(Math.random() * L.length)], t0: this.t, dur: 1.4 + Math.random() * .9 };
    }
    return this.claveGesto(f);
  }
  claveGesto(f) {
    const g = f.gesto, u = (this.t - g.t0) / g.dur, sec = [0, 1, 2, 2, 2, 2, 1, 0], n = sec[Math.max(0, Math.min(sec.length - 1, Math.floor(u * sec.length)))];
    return `${f.p.tipo}_${f.p.vi}_${g.k}_${n}`;
  }
  // La persona más cercana a menos de media casilla (se revisa cada segundo); quien conversa la mira.
  vecino(f) {
    if (f._vecT === undefined || this.t - f._vecT >= 1) {
      f._vecT = this.t; f._vec = null; let d0 = .55;
      for (const o of this.figuras) { if (o === f || o.oculto) continue; const d = Math.hypot(o.r - f.r, o.c - f.c); if (d < d0) { d0 = d; f._vec = o; } }
    }
    if (f._vec && !f.mira) this.mirar(f, f._vec); // en el corrillo se sigue mirando al centro del grupo
    return f._vec;
  }

  // Vuelve a repartir casas y trabajos (tras construir, demoler o terminar el año).
  planear() {
    const { S, T } = this.scene; iniciarHabitantes(S); const plan = planearPobladores(S); // cada figura es un habitante del padrón
    this.ropa = ropaModerna(S) ? 'M' : ''; // fase 5: desde la época del ladrillo, ropa moderna
    if (this.H.mod !== !!this.ropa) { hornearGente(!!this.ropa); if (this.scene.textures.exists('personas')) this.scene.textures.get('personas').refresh(); } // cambió la época: se repinta la ropa
    this.ponerAcciones();
    this.puentes = new Set(caminos(T, S.map).puentes.map(([, j]) => j));
    this.rejilla();
    while (this.figuras.length > plan.length) { const f = this.figuras.pop(); f.img.destroy(); if (f.som) f.som.destroy(); if (f.cargaImg) f.cargaImg.destroy(); if (f.marca) f.marca.destroy(); if (f.pancarta) f.pancarta.destroy(); }
    plan.forEach((p, k) => {
      let f = this.figuras[k];
      if (!f) {
        const casa = this.centro(p.casa, .3);
        f = { r: casa.r, c: casa.c, ruta: [], espera: Math.random() * 3, fase: Math.random() * 4, frente: 1, voltear: false, oculto: false };
        f.img = this.scene.add.image(0, 0, 'personas', `${p.tipo}${this.ropa || ''}_${p.vi}_1_0`);
        const m = this.H.marcos[`${p.tipo}${this.ropa || ''}_${p.vi}_1_0`];
        f.img.setOrigin(m.ax / m.w, m.ay / m.h).setScale(TAMANO / this.H.escala);
        f.som = this.scene.add.image(0, 0, this.texSombra()).setOrigin(.16, .5).setRotation(.32).setScale(TAMANO * 1.1 / 4); // sombra propia: siempre abajo a la derecha, aunque la figura se voltee
        this.figuras.push(f);
      }
      const nueva = !f.p;
      f.p = p; f.vel = (p.tipo === 'nino' ? .5 : .42) * (.85 + p.semilla * .3); f.carril = (p.semilla - .5) * .3;
      // Fase 9: quien aparece ya está en algún lugar haciendo lo suyo (no sale todo el pueblo a caminar a la vez).
      if (nueva && this.G) { const d = this.siguiente(f); f.r = d.r; f.c = d.c; f.destino = d.lugar; f.mira = d.mira || null; f.oculto = !!d.casa; f.espera = Math.random() * 14; }
      if (reducirMovimiento()) { const d = this.destinoDeDia(f); f.r = d.r; f.c = d.c; f.ruta = []; }
      this.dibujar(f);
    });
    this.ponerLuces();
  }

  // Punto de llegada en una casilla. En los campos, cualquier lugar; en los edificios, el frente
  // (junto a la puerta), para que nadie quede dibujado encima de un techo.
  centro(i, abrir = .6, R = Math.random) {
    const { S, T } = this.scene, N = T.N, r = Math.floor(i / N), c = i % N, b = S.map[i].b;
    if (b && !['cultivo', 'cafetal', 'parque', 'mina'].includes(b)) {
      const lado = R() < .5, a = .2 + R() * .6;
      return lado ? { r: r + 1.02, c: c + a } : { r: r + a, c: c + 1.02 };
    }
    return { r: r + .5 + (R() - .5) * abrir, c: c + .5 + (R() - .5) * abrir };
  }
  fase() { return this.reloj; }
  // Temporada dentro del año (fase 1): dos días de lluvias y dos de seca, alternados.
  temporada() { return Math.floor((this.dias || 0) / 2) % 2 === 0 ? 'lluvias' : 'seca'; }
  // Qué tanto es de mañana (0 a 1), para la niebla.
  manana() { const d = this.reloj; return d > .18 && d < .42 ? Math.sin((d - .18) / .24 * Math.PI) : 0; }
  destinoDeDia(f) {
    const p = f.p;
    if (p.trabajo !== null) return this.centro(p.trabajo, .7, () => p.semilla);
    return this.centro(p.plaza >= 0 ? p.plaza : p.casa, 1.2, () => p.semilla);
  }
  // A dónde va ahora según la hora del día (como en la prueba de estilo).
  siguiente(f) {
    const d = this.reloj, p = f.p;
    const a = (q, lugar) => ({ ...q, lugar });
    const S0 = this.scene.S, miedo = vocesActivas(S0) && inseguridad(S0) >= 50; // con inseguridad alta la gente se encierra temprano
    if (d > .82 && this.serenata(f)) return this.serenata(f);
    // Lo bueno también se ve (pedido de Juan): con el pueblo seguro, de noche hay quien sale a pasear alrededor de la plaza.
    if (d > .8 && d < .9 && f.destino === 'paseo' && f.plan && f.plan.length) { const q = f.plan.shift()(); if (q) return q; } // sigue la vuelta a la plaza
    if (d > .8 && d < .88 && f.destino !== 'paseo') { const q = this.paseoNocturno(f); if (q) return q; }
    // De noche, un rato bajo los faroles de la plaza antes de entrar.
    if (d > .8 && d < .87 && !miedo && vocesActivas(S0) && Math.random() < .8) { const q = this.faroles(f); if (q) return q; }
    // De noche, los señores se quedan un rato conversando frente a la tienda de la esquina.
    if (d > .78 && d < .86 && !miedo && vocesActivas(S0) && p.tipo !== 'nino' && p.tipo !== 'campesina' && p.semilla > .4 && Math.random() < .5) { const q = this.usar('tienda', f); if (q) return q; }
    if (d > (miedo ? .68 : .8) || d < .08) { f.plan = null; return { ...this.centro(p.casa, .2), casa: true, carga: this.cargaACasa(f) }; }
    // Recados de varias partes (ir por tablas y volver al taller, lavar y luego tender…).
    if (f.plan && f.plan.length) { const q = f.plan.shift()(); if (q) return q; }
    const rut = this.rutina(f, d); if (rut) return rut;
    // Lo bueno también se ve: con el pueblo contento, en la tarde hay retreta en la plaza (músicos y gente que escucha).
    const ret = this.retreta(f, d); if (ret) return ret;
    // Reacciones a lo que pasa (animación, tanda 2): luto en la plaza y gente que acude al hospital en una epidemia.
    const S = this.scene.S;
    // Tanda 3: con el aguacero de La Niña o el año de un terremoto o una erupción, muchos corren a refugiarse en casa.
    if (this.peligro() && p.semilla < .7 && Math.random() < .8) return { ...this.centro(p.casa, .2), casa: true, prisa: true };
    // Con un aguacero corriente, quien está afuera se resguarda bajo el alero más cercano.
    if (this.lluvia() && p.semilla < .75 && Math.random() < .9) { const q = this.alero(f); if (q) return q; }
    // Voces del pueblo: desempleados sentados al borde de la plaza, fila en el mercado si la comida está cara,
    // niños sin escuela lustrando botas y, sin acueducto, mujeres y niños por agua al río en la mañana.
    const pr = this.problemaVisible(f, d); if (pr) return pr;
    // Tanda 3: si un movimiento social está movilizado, parte de los adultos protesta en la plaza con pancartas.
    if (p.tipo !== 'nino' && p.plaza >= 0 && p.semilla > .25 && p.semilla < .6 && this.protesta() && Math.random() < .8) return { ...this.alCorrillo(f), lugar: 'protesta' };
    // Conflicto: madres con la foto de su desaparecido, de pie en fila junto a la plaza, en silencio.
    if (p.tipo === 'campesina' && p.plaza >= 0 && p.semilla < .32 && d > .3 && d < .7 && busquedaVisible(S) && Math.random() < .85) { const N = this.scene.T.N, an = p.semilla * 19; return { r: Math.floor(p.plaza / N) + .5 + Math.cos(an) * .42, c: p.plaza % N + .5 + Math.sin(an) * .42, lugar: 'busqueda', mira: { r: Math.floor(p.plaza / N) + 1.6, c: p.plaza % N + 1.6 } }; }
    if (p.tipo !== 'nino' && lutoVisible(S) && p.plaza >= 0 && p.semilla < .55 && Math.random() < .75) return { ...this.alCorrillo(f), lugar: 'luto' };
    if (epidemiaVisible(S) && p.semilla > .6 && Math.random() < .6) { const h = S.map.findIndex(x => x.b === 'hospital' && !x.ob); if (h >= 0) return { ...this.centro(h, .5), lugar: 'enfermo' }; }
    // Actividades de cada oficio (pedido de Juan: una ciudad más natural): tinto, lavar, tender, gallinas, recados…
    const act = this.actividad(f, d); if (act) return act;
    // Los niños sin escuela (o de tarde) juegan: ronda, trompo, la lleva o fútbol en la cancha.
    // Con inseguridad, los niños no juegan en la calle: se quedan en casa (lo bueno y lo malo se ve en ellos).
    if (p.tipo === 'nino' && (p.trabajo === null || d > .55) && vocesActivas(S) && inseguridad(S) >= 55 && Math.random() < .7) return { ...this.centro(p.casa, .2), casa: true };
    if (p.tipo === 'nino' && (p.trabajo === null || d > .55) && Math.random() < .75) { const j = this.juego(f); if (j) return j; }
    if (d > .55 && Math.random() < .3 && p.plaza >= 0) return this.alCorrillo(f);
    if (p.trabajo !== null && Math.random() < .8) return { ...a(this.puestoDe(f), 'trabajo'), carga: p.tipo === 'nino' && S.map[p.trabajo].b === 'escuela' ? 'cuaderno' : undefined };
    if (p.clase === 'n' || p.clase === 'e') return Math.random() < .6 && p.plaza >= 0 ? this.alCorrillo(f) : this.centro(p.casa, 1.4);
    return p.plaza >= 0 ? this.alCorrillo(f) : this.centro(p.casa, 1.2);
  }
  // Puesto de trabajo: en el mercado cada vendedor tiene su lugar fijo frente a la obra.
  puestoDe(f) { const p = f.p; return this.centro(p.trabajo, .7, this.scene.S.map[p.trabajo].b === 'mercado' ? () => p.semilla : Math.random); }
  // Un corrillo de la plaza: cada uno en su lugar alrededor del centro del grupo, mirándolo.
  alCorrillo(f) {
    const G = this.grupos;
    if (!G.length) return { ...this.centro(f.p.plaza, 1.3), lugar: 'plaza' };
    // Cada quien con su puesto fijo en el corrillo (pedido de Juan: nadie encima de nadie): ocho puestos en un anillo
    // alrededor del centro y, si son más, un segundo anillo; todos miran al centro del grupo.
    const n = Math.max(1, Math.min(G.length, Math.floor(this.figuras.length / 12))), gi = f.p.id % n, g = G[gi]; // pueblo pequeño: un solo corrillo
    const miembros = this.figuras.filter(o => o.p.id % n === gi).map(o => o.p.id).sort((x, y) => x - y), k = miembros.indexOf(f.p.id);
    const anillo = Math.floor(k / 8), an = (k % 8) / 8 * Math.PI * 2 + gi * .7 + anillo * .39, rad = (g.rad || .3) + anillo * .18;
    return { r: g.r + Math.cos(an) * rad, c: g.c + Math.sin(an) * rad, lugar: 'plaza', mira: g };
  }
  // ¿Hay que correr a refugiarse? Aguacero de La Niña (cuando llueve en el mapa) o terremoto o erupción este año.
  peligro() {
    const S = this.scene.S, D = S.desastre, ef = this.scene.efectos;
    if (D && D.anio === S.year && (D.tipo === 'terremoto' || D.tipo === 'erupcion')) return true;
    return !!(S.clima && S.clima.fenomeno === 'nina' && ef && ef.lluvia && ef.lluvia.length);
  }
  // Rutina del pueblo: misa (cada tres días, en la mañana), día de mercado (el día siguiente) y, si la gente está
  // contenta, más saludos y juegos en la plaza.
  rutina(f, d) {
    const S = this.scene.S, p = f.p, dia = (this.dias || 0) % 3;
    if (!vocesActivas(S) || p.plaza < 0) return null;
    const N = this.scene.T.N;
    if (dia === 0 && d > .26 && d < .42 && Math.random() < .6) { const ig = S.map.findIndex(x => x.b === 'iglesia' && !x.ob); if (ig >= 0) return { ...this.centro(ig, .8), lugar: 'misa' }; }
    if (dia === 1 && d > .3 && d < .6 && p.tipo !== 'nino' && Math.random() < .45) { const m = S.map.findIndex(x => x.b === 'mercado' && !x.ob); if (m >= 0) return { ...this.centro(m, .9), lugar: 'mercadeo', mira: { r: Math.floor(m / N) + .5, c: m % N + .5 }, carga: p.tipo === 'campesina' ? 'canastoV' : null, luego: p.tipo === 'campesina' ? 'canasto' : p.tipo === 'elite' ? null : 'bulto' }; } // se va con el canasto vacío y vuelve con el mercado
    if (S.hap >= 65 && Math.random() < .15) return { ...this.alCorrillo(f), lugar: 'contento' };
    return null;
  }
  // Retreta: si el pueblo está contento (ánimo de 66 o más) y no hay luto ni protesta, en la tarde de un día sí y otro
  // no tres músicos tocan en el borde de la plaza y un corrillo los escucha. Si el ánimo baja, la música se calla.
  retreta(f, d) {
    const S = this.scene.S, p = f.p;
    if (!vocesActivas(S) || S.hap < 66 || d < .55 || d > .78 || (this.dias || 0) % 2 === 0 || lutoVisible(S) || this.protesta() || this.lluvia() || this.peligro()) return null;
    const pl = plazaDe(S); if (pl < 0) return null;
    if (!this._retreta || this._retreta.dia !== this.dias) {
      const L = this.figuras.filter(x => (x.p.tipo === 'artesano' || x.p.tipo === 'campesino') && x.p.semilla >= .55 && x.p.semilla < .8).slice(0, 3).map(x => x.p.id);
      this._retreta = { dia: this.dias, ids: L };
    }
    const N = this.scene.T.N, r = Math.floor(pl / N), c = pl % N, cen = { r: r + .5, c: c + .5 }, mus = { r: r + 1.05, c: c + .5 };
    const k = this._retreta.ids.indexOf(p.id);
    if (k >= 0) return { r: mus.r + (k - 1) * .05, c: mus.c + (k - 1) * .2, lugar: 'retreta', mira: cen };
    if (p.tipo === 'nino' || p.semilla < .6 || p.semilla >= .95 || Math.random() < .35) return null;
    const an = Math.PI * (.15 + .7 * ((p.id * .37) % 1)); // en semicírculo frente a los músicos
    return { r: mus.r - Math.sin(an) * .42, c: mus.c + Math.cos(an) * .42, lugar: 'oyente', mira: mus };
  }
  // Paseo nocturno: con faroles (plaza mayor o más) e inseguridad baja (menos de 35), algunos adultos dan la vuelta a
  // la plaza antes de entrar. Con miedo, nadie sale.
  paseoNocturno(f) {
    const S = this.scene.S, p = f.p;
    if (!vocesActivas(S) || S.stage < 1 || p.plaza < 0 || p.tipo === 'nino' || p.semilla < .82 || p.semilla >= .95 || inseguridad(S) >= 35 || this.lluvia() || Math.random() < .3) return null;
    const N = this.scene.T.N, r = Math.floor(p.plaza / N), c = p.plaza % N, E2 = [[-.14, -.14], [-.14, 1.14], [1.14, 1.14], [1.14, -.14]], k0 = p.id % 4;
    const pt = k => ({ r: r + E2[(k0 + k) % 4][0], c: c + E2[(k0 + k) % 4][1], lugar: 'paseo' });
    f.plan = [1, 2, 3, 4].map(k => () => pt(k)); return pt(0);
  }
  // Serenata: en las épocas antiguas, de noche, tres músicos con tiple frente a una casa (los mismos cada noche).
  serenata(f) {
    const S = this.scene.S, ep = epocaHistorica(S), p = f.p;
    if (!vocesActivas(S) || !['fundacion', 'cafe', 'violencia', 'modernizacion'].includes(ep) || (this.dias || 0) % 2) return null;
    if (!this._musicos || this._musicos.dia !== this.dias) { const L = this.figuras.filter(x => x.p.tipo === 'artesano' || x.p.tipo === 'campesino').slice(0, 3).map(x => x.p.id); this._musicos = { dia: this.dias, ids: L, casa: (this.figuras.find(x => x.p.tipo === 'campesina') || this.figuras[0]).p.casa }; }
    const k = this._musicos.ids.indexOf(p.id); if (k < 0) return null;
    const N = this.scene.T.N, r = Math.floor(this._musicos.casa / N), c = this._musicos.casa % N;
    return { r: r + 1.25 + k * .05, c: c + .3 + k * .22, lugar: 'serenata', mira: { r: r + .5, c: c + .5 } };
  }
  problemaVisible(f, d) {
    const S = this.scene.S, p = f.p; if (!vocesActivas(S) || p.plaza < 0) return null;
    const N = this.scene.T.N, rc = i => ({ r: Math.floor(i / N), c: i % N });
    if (p.clase === 'u' && p.tipo !== 'nino' && Math.random() < .7) { const g = rc(p.plaza), an = p.semilla * Math.PI * 2; return { r: g.r + .5 + Math.cos(an) * .46, c: g.c + .5 + Math.sin(an) * .46, lugar: 'desempleo', mira: { r: g.r + .5, c: g.c + .5 } }; }
    if (p.tipo !== 'nino' && p.tipo !== 'elite' && p.semilla < .5 && d < .7 && problemaActivo(S, 'comida', p.casa, p.clase) && Math.random() < .6) {
      const m = S.map.findIndex(x => x.b === 'mercado' && !x.ob);
      if (m >= 0) { const g = rc(m), k = p.id % 6; return { r: g.r + 1.12 + k * .15, c: g.c + .45 + (k % 2) * .06, lugar: 'fila', mira: { r: g.r + .5, c: g.c + .5 } }; }
    }
    if (p.tipo === 'nino' && p.trabajo === null && S.stage >= 1 && p.semilla < .6 && Math.random() < .6) { const g = rc(p.plaza), an = p.semilla * 9; return { r: g.r + .5 + Math.cos(an) * .4, c: g.c + .5 + Math.sin(an) * .4, lugar: 'lustrar' }; }
    if ((p.tipo === 'campesina' || p.tipo === 'nino') && d < .45 && p.semilla < .55 && this.scene.vida && (problemaActivo(S, 'agua', p.casa, p.clase) || S.map.every(x => x.b !== 'acueducto')) && Math.random() < .7) {
      const g = rc(p.casa), o = this.scene.vida.orilla({ casa: { r: g.r + .5, c: g.c + .5 } }); if (o) return { r: o.r, c: o.c, lugar: 'agua' };
    }
    return null;
  }
  protesta() { const S = this.scene.S; return movilizados(S).length > 0; }
  // Actividades del día según el oficio y la hora (pedido de Juan: que haya interacción según la profesión y el entorno).
  actividad(f, d) {
    const S = this.scene.S, p = f.p, N = this.scene.T.N, R = Math.random();
    if (!vocesActivas(S)) return null;
    const rc = i => ({ r: Math.floor(i / N), c: i % N }), busca = k => S.map.findIndex(x => x.b === k && !x.ob);
    const b = p.trabajo !== null ? S.map[p.trabajo].b : null, casa = rc(p.casa), tarde = d > .6 && d < .78, manana = d > .26 && d < .45;
    // Las cosas del pueblo (Mobiliario): la huerta, el pozo y la alberca de mañana; la sombra de los árboles al mediodía;
    // la banca, el dominó, el tejo y la silla recostada en la tarde; el carrito y la tienda a cualquier hora del día.
    // El ocio sigue el ánimo del pueblo (lo que se ve informa): contento, más gente en la banca, el dominó o el carrito.
    const animo = clamp((S.hap || 50) / 60, .5, 1.4), OCIO = new Set(['banca', 'domino', 'tejo', 'mirarJuego', 'recostado', 'comprar', 'cliente']);
    const usar = (tipo, prob, filtro) => R < prob * (OCIO.has(tipo) ? animo : 1) ? this.usar(tipo, f, filtro) : null; let q = null;
    if (p.tipo === 'campesina' && manana && (q = usar('huerta', .6))) return q;
    if ((p.tipo === 'campesina' || p.tipo === 'nino') && d < .5 && (q = usar('pozo', .5))) return q;
    if (p.tipo === 'campesina' && manana && (q = usar('alberca', .45))) return q;
    if (p.tipo !== 'nino' && d > .46 && d < .58 && (q = usar('sombra', .55))) return q;
    if (d > .3 && d < .76 && (q = usar('comprar', .18))) return q;
    if (p.tipo !== 'nino' && d > .3 && d < .7 && (q = usar('cliente', .15))) return q;
    if ((p.tipo === 'campesino' || p.tipo === 'artesano' || p.tipo === 'elite') && d > .55 && d < .8) {
      if ((q = usar('domino', .55)) || (q = usar('tejo', .5)) || (q = usar('mirarJuego', .3)) || (q = usar('recostado', .4))) return q;
    }
    if (d > .45 && d < .78 && p.tipo !== 'nino' && (q = usar('banca', .5))) return q;
    // El tinto de la tarde, sentados en la puerta de la casa.
    if (p.tipo !== 'nino' && tarde && p.semilla > .55 && p.semilla < .85 && R < .45) return { r: casa.r + 1.16, c: casa.c + .2 + (p.semilla - .55) * 2, lugar: 'tinto', mira: { r: casa.r + 4, c: casa.c + .6 } };
    if (p.tipo === 'campesina') {
      // Lavar en el río de mañana y luego tender la ropa en la casa.
      if (manana && p.semilla >= .55 && p.semilla < .8 && R < .55 && this.scene.vida) {
        const o = this.scene.vida.orilla({ casa: { r: casa.r + .5, c: casa.c + .5 } });
        if (o) { f.plan = [() => ({ r: casa.r + .45, c: casa.c + 1.2, lugar: 'tender', carga: 'ropa', mira: { r: casa.r + .45, c: casa.c + 4 } })]; return { r: o.r, c: o.c, lugar: 'lavar', carga: 'ropa', mira: { r: o.r * 2 - Math.floor(o.r) - .5, c: o.c * 2 - Math.floor(o.c) - .5 } }; }
      }
      if (manana && p.semilla < .3 && R < .5) return { r: casa.r + 1.42, c: casa.c + .3, lugar: 'gallinas', mira: { r: casa.r + 1.42, c: casa.c + 3 } }; // maíz a las gallinas
      // Agua de la pila de la plaza (desde la plaza cívica): llega con el balde y se va con la múcura en la cabeza.
      if (d > .4 && d < .56 && S.stage >= 2 && p.plaza >= 0 && p.semilla >= .3 && p.semilla < .55 && R < .3) { const g = rc(p.plaza), an = p.id * 1.7; return { r: g.r + .5 + Math.cos(an) * .26, c: g.c + .5 + Math.sin(an) * .26, lugar: 'pila', luego: 'cantaro', mira: { r: g.r + .5, c: g.c + .5 } }; }
    }
    // El campesino lleva café o plátano de su finca al mercado y vuelve a trabajar.
    if (p.tipo === 'campesino' && (b === 'cultivo' || b === 'cafetal') && d > .3 && d < .65 && R < .12) { const m = busca('mercado'); if (m >= 0) { f.plan = [() => ({ ...this.puestoDe(f), lugar: 'trabajo' })]; return { ...this.centro(m, .8), lugar: 'entrega', carga: b === 'cafetal' ? 'bulto' : 'racimo' }; } }
    // El artesano va por tablas al aserradero o lleva lo que hizo al mercado.
    if (p.tipo === 'artesano' && (b === 'taller' || b === 'molino') && d > .3 && d < .7 && R < .25) {
      const ase = busca('aserradero'), mer = busca('mercado'), volver = carga => () => ({ ...this.puestoDe(f), lugar: 'trabajo', carga });
      if (ase >= 0 && p.semilla < .5) { f.plan = [volver('tablas')]; return { ...this.centro(ase, .6), lugar: 'recoger' }; }
      if (mer >= 0) { f.plan = [volver(null)]; return { ...this.centro(mer, .8), lugar: 'entrega', carga: 'bulto' }; }
    }
    // La élite: periódico en una banca de la plaza, paseo con bastón alrededor de la plaza y tertulia en el banco o el cabildo.
    if (p.tipo === 'elite' && p.plaza >= 0) {
      const g = rc(p.plaza);
      if (manana && R < .4) { const an = p.semilla * 6.28 + 1.3; return { r: g.r + .5 + Math.cos(an) * .44, c: g.c + .5 + Math.sin(an) * .44, lugar: 'periodico', mira: { r: g.r + .5, c: g.c + .5 } }; }
      if (tarde && R < .45) { const E2 = [[-.14, -.14], [-.14, 1.14], [1.14, 1.14], [1.14, -.14]], k0 = Math.floor(Math.random() * 4), pt = k => ({ r: g.r + E2[(k0 + k) % 4][0], c: g.c + E2[(k0 + k) % 4][1], lugar: 'paseo' }); f.plan = [1, 2, 3, 4].map(k => () => pt(k)); return pt(0); }
      if (d > .3 && d < .7 && R < .35) { const o = S.map.findIndex(x => (x.b === 'banco' || x.b === 'agora') && !x.ob); if (o >= 0) { const q = rc(o), an = (p.id % 5) / 5 * 6.28, cen = { r: q.r + 1.32, c: q.c + .5 }; return { r: cen.r + Math.cos(an) * .2, c: cen.c + Math.sin(an) * .2, lugar: 'tertulia', mira: cen }; } }
    }
    return null;
  }
  // Toma un puesto de Mobiliario (banca, dominó, pozo…) y devuelve el destino para ir allá, o null.
  usar(tipo, f, filtro) {
    const mob = this.scene.mob; if (!mob) return null;
    const q = mob.tomar(tipo, f, filtro); if (!q) return null;
    return { r: q.r, c: q.c, lugar: tipo, frente: q.frente, voltear: q.voltear, mira: q.mira, luego: q.luego, palomas: q.palomas };
  }
  // Juegos de los niños: ronda, trompo, la lleva (corren unos tras otros) y fútbol en la cancha detrás del balón.
  juego(f) {
    const S = this.scene.S, p = f.p, N = this.scene.T.N, R0 = this.ronda, k = (p.id + (this.dias || 0)) % 4;
    const can = S.map.findIndex(x => x.b === 'cancha' && !x.ob);
    const mob = this.scene.mob;
    if (mob && (p.id + (this.dias || 0)) % 3 === 0) { const q = this.usar('columpio', f) || this.usar('balancin', f); if (q) return q; } // columpio o balancín
    if (k === 3 && can >= 0) { const r = Math.floor(can / N), c = can % N, B = this.bal; const q = B && B.can === can ? { r: B.r + (Math.random() - .5) * .5, c: B.c + (Math.random() - .5) * .5 } : { r: r + .5, c: c + .5 }; return { r: clamp(q.r, r + .12, r + .88), c: clamp(q.c, c + .12, c + .88), lugar: 'futbol', prisa: true, can }; }
    if (!R0) return null;
    if (k === 1) { const an = p.semilla * 6.28; return { r: R0.r + Math.cos(an) * .5, c: R0.c + Math.sin(an) * .5, lugar: 'trompo' }; }
    if (k === 2) { const an = Math.random() * 6.28, rad = .15 + Math.random() * .5; return { r: R0.r + Math.cos(an) * rad, c: R0.c + Math.sin(an) * rad, lugar: 'lleva', prisa: true }; }
    return { ...this.puntoRonda(f), lugar: 'juego' };
  }
  // Al volver de la finca al atardecer: leña para el fogón (en las épocas antiguas), un racimo o un bulto de café.
  cargaACasa(f) {
    const p = f.p; if (p.tipo !== 'campesino' || f.destino !== 'trabajo' || p.trabajo === null) return null;
    const b = this.scene.S.map[p.trabajo].b; if (b !== 'cultivo' && b !== 'cafetal') return null;
    return !this.ropa && p.semilla < .45 ? 'lena' : p.semilla < .8 ? (b === 'cafetal' ? 'bulto' : 'racimo') : null;
  }
  // Bajo los faroles de la plaza, de noche: corrillos de dos o tres en cada esquina (desde la plaza mayor).
  faroles(f) {
    const S = this.scene.S, p = f.p; if (S.stage < 1 || p.plaza < 0 || p.tipo === 'nino' || p.semilla < .6 || p.semilla >= .8) return null;
    const N = this.scene.T.N, r = Math.floor(p.plaza / N), c = p.plaza % N, E2 = [[.08, .08], [.08, .92], [.92, .08], [.92, .92]][p.id % 4], an = (Math.floor(p.id / 4) % 5) / 5 * 6.28;
    const cen = { r: r + E2[0] + (E2[0] < .5 ? -.2 : .2), c: c + E2[1] + (E2[1] < .5 ? -.2 : .2) };
    return { r: cen.r + Math.cos(an) * .17, c: cen.c + Math.sin(an) * .17, lugar: 'faroles', mira: cen };
  }
  lluvia() { const ef = this.scene.efectos; return !!(ef && ef.lluvia && ef.lluvia.length) && !this.peligro(); }
  // Bajo el alero de la obra más cercana (a tres casillas como máximo), mirando la lluvia.
  alero(f) {
    const N = this.scene.T.N; let mejor = -1, dm = 3;
    for (const i of this.obras || []) { const d = Math.hypot(Math.floor(i / N) + .5 - f.r, i % N + .5 - f.c); if (d < dm) { dm = d; mejor = i; } }
    if (mejor < 0) return null;
    const q = this.centro(mejor, .6), r0 = Math.floor(mejor / N) + .5, c0 = mejor % N + .5;
    return { ...q, lugar: 'alero', mira: { r: q.r * 2 - r0, c: q.c * 2 - c0 } };
  }
  // Para las gallinas de una casa: dónde está la mujer que les echa maíz (o null). Lo usa Vida.
  comedero(casa) {
    for (const f of this.figuras) if (f.destino === 'gallinas' && f.espera > 0 && !f.oculto && Math.abs(f.r - casa.r) < 1 && Math.abs(f.c - casa.c) < 1) return { r: f.r - .05, c: f.c + .32 };
    return null;
  }
  // Esquivar: si alguien está justo adelante, se corre un poco de lado (devuelve el corrimiento lateral deseado).
  esquivar(f) {
    for (const o of this.figuras) {
      if (o === f || o.oculto) continue;
      const er = o.r - f.r, ec = o.c - f.c; if (Math.abs(er) > .4 || Math.abs(ec) > .4) continue;
      const ade = er * f.dr + ec * f.dc; if (ade <= 0 || ade > .38) continue;
      const lat = ec * f.dr - er * f.dc; if (Math.abs(lat) < .14) return lat > 0 ? -.11 : .11;
    }
    return 0;
  }
  // El balón del fútbol: va de un niño a otro (un pase cada uno o dos segundos).
  balon(dt) {
    const J = this.figuras.filter(f => f.destino === 'futbol' && !f.oculto && !f.aCasa);
    if (J.length < 2 || reducirMovimiento()) { if (this.balonImg) this.balonImg.setVisible(false); return; }
    if (!this.balonImg) this.balonImg = this.scene.add.image(0, 0, this.texBalon()).setScale(TAMANO * 1.3 / 4);
    const B = this.bal && this.bal.can === J[0].can ? this.bal : (this.bal = { r: J[0].r, c: J[0].c, can: J[0].can, a: null, t: 0 });
    if (!B.a || !J.includes(B.a) || this.t > B.t) { B.a = J[Math.floor(Math.random() * J.length)]; B.t = this.t + 1 + Math.random() * 1.4; }
    const dr = B.a.r + .05 - B.r, dc = B.a.c + .05 - B.c, d = Math.hypot(dr, dc), v = Math.min(d, 1.5 * dt);
    if (d > .001) { B.r += dr / d * v; B.c += dc / d * v; }
    const T = this.scene.T, q = P(B.r, B.c, T.hf(B.r, B.c)), salta = d > .1 ? Math.abs(Math.sin(this.t * 9)) * 1.2 : 0;
    this.balonImg.setPosition(q[0], q[1] - .8 - salta).setDepth(B.r + B.c + .012).setVisible(true);
  }
  texBalon() {
    const tx = this.scene.textures; if (tx.exists('balon')) return 'balon';
    const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d');
    g.fillStyle = '#F4F1E8'; g.beginPath(); g.arc(8, 8, 7, 0, 7); g.fill(); g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.arc(10, 10, 5, 0, 7); g.fill();
    g.fillStyle = '#2A2420'; for (const [x, y] of [[8, 8], [4, 5], [12, 5], [5, 12], [11, 12]]) { g.beginPath(); g.arc(x, y, 1.5, 0, 7); g.fill(); }
    tx.addCanvas('balon', c); return 'balon';
  }
  puntoRonda(f) { const R = this.ronda, an = f.p.semilla * Math.PI * 2; return { r: R.r + Math.cos(an) * .25, c: R.c + Math.sin(an) * .25 }; }

  // ---------- Rejilla para caminar (fase 9) ----------
  // Nodos cada media casilla: (2r, 2c). Impar-impar es el centro de una casilla, par-par una esquina y los mixtos
  // el medio de un borde. Las calles cuestan menos (la gente las prefiere); el río solo se cruza por un puente.
  rejilla() {
    const { S, T } = this.scene, N = T.N, G = 2 * N + 1, costo = new Float32Array(G * G).fill(Infinity);
    const conCalles = callesActivas(S), bordes = new Set(conCalles ? listaCalles(S) : []), esqCalle = new Set();
    for (const k of bordes) for (const e of k.split('|')) esqCalle.add(+e);
    // Cada casilla: 0 se pasa, 1 se pasa apretado (junto a edificios), 2 no se pasa (río).
    const clase = (r, c) => {
      if (r < 0 || c < 0 || r >= N || c >= N) return -1;
      const i = r * N + c, x = S.map[i];
      if (x.t === 'rio') return !conCalles && this.puentes.has(i) ? 0 : 2;
      return (!x.b && x.pt === undefined) || ['cultivo', 'cafetal', 'parque'].includes(x.b) ? 0 : 1;
    };
    const juntar = L => { const v = L.filter(x => x >= 0); return v.some(x => x === 0) ? 1 : v.some(x => x === 1) ? 1.5 : Infinity; };
    for (let R = 0; R < G; R++) for (let C = 0; C < G; C++) {
      let k;
      if (R % 2 && C % 2) { const r = (R - 1) / 2, c = (C - 1) / 2, q = clase(r, c); k = q === 0 ? (S.map[r * N + c].b ? 1.3 : 1) : Infinity; }
      else if (R % 2 === 0 && C % 2 === 0) {
        const r = R / 2, c = C / 2, e = esquina(N, r, c);
        k = esqCalle.has(e) ? .55 : conCalles && esquinaAgua(S, e) ? Infinity : juntar([clase(r - 1, c - 1), clase(r - 1, c), clase(r, c - 1), clase(r, c)]);
      } else if (R % 2 === 0) {
        const r = R / 2, c = (C - 1) / 2;
        k = bordes.has(claveBorde(esquina(N, r, c), esquina(N, r, c + 1))) ? .55 : juntar([clase(r - 1, c), clase(r, c)]);
      } else {
        const r = (R - 1) / 2, c = C / 2;
        k = bordes.has(claveBorde(esquina(N, r, c), esquina(N, r + 1, c))) ? .55 : juntar([clase(r, c - 1), clase(r, c)]);
      }
      costo[R * G + C] = k;
    }
    this.G = G; this.costo = costo;
    this.obras = []; S.map.forEach((x, i) => { if (x.b && !x.ob && !SIN_ALERO.has(x.b)) this.obras.push(i); });
    // Corrillos: casillas libres junto a la plaza (hasta tres); la ronda de los niños, en otra.
    this.grupos = []; this.ronda = null;
    const plaza = plazaDe(S);
    if (plaza >= 0) {
      const r0 = Math.floor(plaza / N), c0 = plaza % N, libres = [];
      if (clase(r0, c0) === 0) libres.push([r0, c0]);
      for (const [dr, dc] of [[1, 0], [0, 1], [1, 1], [-1, 0], [0, -1], [1, -1], [-1, 1], [-1, -1], [2, 0], [0, 2]]) if (clase(r0 + dr, c0 + dc) === 0) libres.push([r0 + dr, c0 + dc]);
      this.grupos = libres.slice(0, 3).map(([r, c]) => ({ r: r + .5, c: c + .5 }));
      if (!this.grupos.length) this.grupos = [{ r: r0 + .5, c: c0 + .5, rad: .4 }]; // sin casillas libres: el corrillo rodea la cruz de la plaza
      const L = libres[3] || libres[0];
      if (L) this.ronda = { r: L[0] + .5 + (libres[3] ? 0 : .3), c: L[1] + .5 - (libres[3] ? 0 : .3) };
    }
  }
  // Camino por la rejilla (A* con montículo). Devuelve una lista de puntos, o null si no hay manera de llegar.
  ruta(f, d) {
    const G = this.G, costo = this.costo, M = G - 1;
    const nodo = q => Math.max(0, Math.min(M, Math.round(q.r * 2))) * G + Math.max(0, Math.min(M, Math.round(q.c * 2)));
    const ini = nodo(f), fin = nodo(d);
    if (ini === fin) return [d];
    const fr = Math.floor(fin / G), fc = fin % G, h = i => (Math.abs(Math.floor(i / G) - fr) + Math.abs(i % G - fc)) * .275;
    const g = new Map([[ini, 0]]), de = new Map(), heap = [[h(ini), ini]];
    const push = x => { heap.push(x); let i = heap.length - 1; while (i) { const q = (i - 1) >> 1; if (heap[q][0] <= heap[i][0]) break; [heap[q], heap[i]] = [heap[i], heap[q]]; i = q; } };
    const pop = () => { const top = heap[0], u = heap.pop(); if (heap.length) { heap[0] = u; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
    let pasos = 0, llego = false;
    while (heap.length && pasos++ < 6000) {
      const [, i] = pop();
      if (i === fin) { llego = true; break; }
      const R = Math.floor(i / G), C = i % G, gi = g.get(i), ci = i === ini ? 1 : costo[i];
      for (const [dR, dC] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const R2 = R + dR, C2 = C + dC;
        if (R2 < 0 || C2 < 0 || R2 > M || C2 > M) continue;
        const j = R2 * G + C2, cj = j === fin ? 1 : costo[j];
        if (!isFinite(cj)) continue;
        const n = gi + (ci + cj) * .25;
        if (n < (g.has(j) ? g.get(j) : Infinity)) { g.set(j, n); de.set(j, i); push([n + h(j), j]); }
      }
    }
    if (!llego) return null;
    const nodos = [];
    for (let i = de.get(fin); i !== ini && i !== undefined; i = de.get(i)) nodos.unshift(i);
    // Andar que fluye (pedido de Juan): en vez de seguir la cuadrícula en escalera, se va derecho de un punto a otro
    // mientras la línea no pase por nada peor que lo que ya pisaba la ruta (así quien va por la calle sigue en la calle).
    const cadena = [ini, ...nodos, fin], cst = i => (i === ini || i === fin ? 1 : costo[i]);
    const libre = (a, b, tope) => {
      const ar = Math.floor(a / G), ac = a % G, br = Math.floor(b / G), bc = b % G, n = Math.ceil(Math.hypot(br - ar, bc - ac) * 3);
      for (let k = 1; k < n; k++) { const R = Math.round(ar + (br - ar) * k / n), C = Math.round(ac + (bc - ac) * k / n), q = R * G + C; if (q !== ini && q !== fin && !(costo[q] <= tope)) return false; }
      return true;
    };
    const claves = [];
    for (let a = 0; a < cadena.length - 1;) {
      let b = Math.min(cadena.length - 1, a + 24);
      for (; b > a + 1; b--) { let tope = 0; for (let k = a; k <= b; k++) tope = Math.max(tope, cst(cadena[k])); if (libre(cadena[a], cadena[b], tope)) break; }
      claves.push(cadena[b]); a = b;
    }
    // Con el carril de cada quien (dos que van al mismo sitio no se pisan).
    const o = f.carril * .5, pts = claves.slice(0, -1).map(i => ({ r: Math.floor(i / G) / 2 + o, c: i % G / 2 - o }));
    pts.push(d);
    // Esquinas en curva: cada quiebre se dobla en un arco (cuatro puntos), no en un giro seco.
    const suave = [];
    let prev = { r: f.r, c: f.c };
    pts.forEach((q, k) => {
      const sig = pts[k + 1];
      if (!sig) { suave.push(q); return; }
      const l1 = Math.hypot(q.r - prev.r, q.c - prev.c), l2 = Math.hypot(sig.r - q.r, sig.c - q.c), s = Math.min(.3, l1 / 2, l2 / 2);
      if (s < .02) { suave.push(q); prev = q; return; }
      const A = { r: q.r - (q.r - prev.r) / l1 * s, c: q.c - (q.c - prev.c) / l1 * s }, B = { r: q.r + (sig.r - q.r) / l2 * s, c: q.c + (sig.c - q.c) / l2 * s };
      for (const t of [0, 1 / 3, 2 / 3, 1]) { const u = 1 - t; suave.push({ r: u * u * A.r + 2 * u * t * q.r + t * t * B.r, c: u * u * A.c + 2 * u * t * q.c + t * t * B.c }); }
      prev = q;
    });
    return suave;
  }

  update(dt) {
    const quieto = reducirMovimiento();
    if (!quieto) { const r = this.reloj + dt / DURACION_DIA; if (r >= 1) this.dias = (this.dias || 0) + 1; this.reloj = r % 1; }
    this.t = (this.t || 0) + dt;
    // Tanda 3: cuando empieza el peligro (aguacero, temblor), quien está afuera deja lo que hace y corre a su casa.
    const peligro = !quieto && this.peligro();
    if (peligro && !this._peligro) for (const f of this.figuras) if (!f.oculto && f.p.semilla < .7) { f.espera = 0; f.ruta = []; }
    this._peligro = peligro;
    // Al empezar a llover, quien está afuera busca un alero.
    const lluvia = !quieto && this.lluvia();
    if (lluvia && !this._lluvia) for (const f of this.figuras) if (!f.oculto && f.p.semilla < .75 && f.destino !== 'alero') { f.espera = 0; f.ruta = []; f.plan = null; }
    this._lluvia = lluvia;
    for (const f of this.figuras) {
      if (quieto) { f.oculto = false; this.dibujar(f, false); continue; }
      if (f.espera > 0) {
        f.espera -= dt;
        // Niños en ronda: corren en círculo alrededor del centro del juego.
        if (f.destino === 'juego' && this.ronda) {
          const R = this.ronda, an0 = Math.atan2(f.c - R.c, f.r - R.r), an = an0 + dt * 1.9, rad = .25;
          const r = R.r + Math.cos(an) * rad, c = R.c + Math.sin(an) * rad, dr = r - f.r, dc = c - f.c;
          f.r = r; f.c = c; f.fase += dt * 9;
          f.frente = (dc + dr) >= 0 ? 1 : 0; f.voltear = (dc - dr) < 0;
          this.dibujar(f, true);
          continue;
        }
        // Cada quien hace lo suyo mientras espera: siembra, pica, vende, conversa… (acciones de oficio).
        if (f.mira) this.mirar(f, f.mira);
        else if (f.destino === 'trabajo') f.voltear = f.p.semilla < .5;
        this.dibujar(f, false, 0, this.accionDe(f));
        continue;
      }
      if (!f.ruta.length) {
        if (this.scene.mob) this.scene.mob.soltar(f); // deja la banca, la mesa o el pozo que usaba
        const d = this.siguiente(f), r = this.ruta(f, d);
        if (!r) { f.espera = 3 + Math.random() * 4; continue; }
        f.ruta = r; f.aCasa = !!d.casa; f.prisa = !!d.prisa; f.destino = d.lugar; f.mira = null; f.miraLuego = d.mira || null; f.oculto = false; f.andado = 0;
        f.carga = d.carga !== undefined ? d.carga : (f.cargaLuego || null); f.cargaLuego = d.luego || null; f.lento = d.lugar === 'paseo'; f.can = d.can;
        f.poseLuego = d.frente !== undefined ? { frente: d.frente, voltear: d.voltear } : null; f.accionMigas = !!d.palomas && f.p.semilla < .5 && !!(ACCIONES[f.p.tipo] || {}).migas;
      }
      const d = f.ruta[0], dr = d.r - f.r, dc = d.c - f.c, dist = Math.hypot(dr, dc);
      if (dist < .02) {
        f.ruta.shift();
        // Al llegar se queda un buen rato: así hay menos gente andando a la vez y más quieta con sentido.
        if (!f.ruta.length) {
          const b = f.destino === 'trabajo' && f.p.trabajo !== null ? this.scene.S.map[f.p.trabajo].b : null;
          const E2 = b === 'mercado' ? [25, 20] : ESPERA[f.destino] || [3, 5];
          f.espera = E2[0] + Math.random() * E2[1];
          if (f.destino !== 'mercadeo') f.carga = null; // deja la carga al llegar (salvo el canasto de quien hace mercado)
          if (f.poseLuego) { f.frente = f.poseLuego.frente; f.voltear = f.poseLuego.voltear; f.mira = null; } // sentado en la banca, frente a la mesa…
          f.mira = f.miraLuego;
          if (b === 'mercado') { f.frente = 1; f.voltear = f.p.semilla < .5; } // el vendedor mira a la calle
          if (f.aCasa) f.oculto = true;
        }
        this.dibujar(f, false);
        continue;
      }
      // Saludo al cruzarse: si alguien que también camina pasa muy cerca, los dos se detienen un instante y se saludan
      // (se tocan el sombrero o alzan la mano), una sola vez cada tanto.
      if (this.saludoCruce(f)) { this.dibujar(f, false); continue; }
      // De vez en cuando, quien camina sin afán se detiene un momento a mirar alrededor.
      if (f.pausa > this.t) { this.dibujar(f, false); continue; }
      // Esquiva a quien tiene justo adelante (se corre un poco de lado, sin salirse del camino).
      f.dr = dr / dist; f.dc = dc / dist;
      f.latT = 0; // (esquivar de lado se quitó: Juan lo vio raro)
      if (f.ruta.length === 1 && dist < .35) f.latT = 0;
      f.lat = (f.lat || 0) + ((f.latT || 0) - (f.lat || 0)) * Math.min(1, dt * 5);
      // Arranca suave y anda a paso parejo, cada quien a su ritmo (que cambia un poco con el rato); el paso va con la
      // distancia recorrida (los pies no resbalan). Los niños que juegan corren y la élite pasea despacio.
      f.andado += dt;
      const aire = 1 + .1 * Math.sin(this.t * .37 + f.p.semilla * 20);
      const frena = f.ruta.length === 1 ? Math.min(1, .3 + dist / .3) : 1; // frena al llegar (sin pararse en seco)
      const v = Math.min(dist, f.vel * (f.prisa ? 2.3 : f.lento ? .65 : 1) * aire * dt * Math.min(1, .45 + f.andado * 1.4) * frena);
      f.r += dr / dist * v; f.c += dc / dist * v; f.fase += v * 13;
      // Solo gira si la dirección cambia de verdad (en las esquinas suavizadas no se voltea de un lado al otro).
      if (Math.abs(dc + dr) > dist * .3) f.frente = (dc + dr) >= 0 ? 1 : 0;
      if (Math.abs(dc - dr) > dist * .3) f.voltear = (dc - dr) < 0;
      this.dibujar(f, true);
    }
    this.balon(dt);
    this.luzDelDia();
  }
  saludoCruce(f) {
    if (f.gesto && f.gesto.saludo) { if (this.t < f.gesto.t0 + f.gesto.dur) return true; f.gesto = null; }
    if ((f._cruceT || 0) > this.t || f.oculto || f.prisa || !GESTOS[f.p.tipo] || !this.A) return false;
    f._cruceT = this.t + .5;
    for (const o of this.figuras) {
      if (o === f || o.oculto || o.prisa || !o.ruta.length || (o._saludoT || -99) > this.t - 25 || (f._saludoT || -99) > this.t - 25 || !GESTOS[o.p.tipo]) continue;
      if (Math.hypot(o.r - f.r, o.c - f.c) > .3) continue;
      for (const [a, b] of [[f, o], [o, f]]) { a._saludoT = this.t; this.mirar(a, b); const L = GESTOS[a.p.tipo], k = L.includes('sombrero') ? 'sombrero' : 'saludo'; a.gesto = { k, t0: this.t, dur: 1.1, saludo: true }; }
      return true;
    }
    return false;
  }
  mirar(f, q) { const dr = q.r - f.r, dc = q.c - f.c; if (Math.abs(dr) + Math.abs(dc) < .01) return; f.frente = (dc + dr) >= 0 ? 1 : 0; f.voltear = (dc - dr) < 0; }

  dibujar(f, andando, postura, accion) {
    const T = this.scene.T, lat = f.lat || 0, fr = f.r - lat * (f.dc || 0), fc = f.c + lat * (f.dr || 0); // con el corrimiento al esquivar
    const p = P(fr, fc, T.hf(fr, fc)), paso = andando ? PASOS12[Math.floor(f.fase * 3) % 12] : (postura || 0); // doce cuadros: andar suave
    let clave = null;
    if (f.gesto && f.gesto.saludo && this.t < f.gesto.t0 + f.gesto.dur) clave = this.claveGesto(f); // saludo al cruzarse
    else if (accion === 'social') clave = this.gestoDe(f);
    else if (accion === 'protesta') clave = f.frente ? `${f.p.tipo}_${f.p.vi}_saludo_${1 + Math.floor(this.t * .7 + f.p.semilla * 5) % 2}` : null; // brazo en alto, sin agitarlo
    else if (accion && this.A && ACCIONES[f.p.tipo][accion]) {
      // Oficios con su ritmo: el ciclo se juega y luego hay una pausa; cada quien a destiempo de los demás.
      const N = ACCIONES[f.p.tipo][accion], t = this.t + f.p.semilla * 7;
      const ph = PAUSADO[accion] ? ritmo(t, PAUSADO[accion][0] + f.p.semilla * 3, PAUSADO[accion][1]) : TRABAJO.has(accion) ? ritmo(t, 1.7 + f.p.semilla * .9) : (t * (LENTO[accion] || .8)) % 1;
      let n = Math.min(N - 1, Math.floor(ph * N));
      if (VAIVEN.has(accion) && N > 2) { const m = Math.floor(ph * (2 * N - 2)) % (2 * N - 2); n = m < N ? m : 2 * N - 2 - m; }
      clave = `${f.p.tipo}_${f.p.vi}_${accion}_${n}`;
    }
    if (clave && this.A.marcos[clave]) { if (f.tex !== 'acciones') { f.img.setTexture('acciones'); f.tex = 'acciones'; } f.img.setFrame(clave); }
    else { if (f.tex === 'acciones') { f.img.setTexture('personas'); f.tex = 'personas'; } f.img.setFrame(`${f.p.tipo}${this.ropa || ''}_${f.p.vi}_${f.frente}_${paso}`); }
    const giro = 0; // sin vaivén (Juan lo vio raro)
    const juega = (f.destino === 'columpio' || f.destino === 'balancin') && this.scene.mob && this.scene.mob.enJuego(f); // lo dibuja Mobiliario
    f.img.setPosition(p[0], p[1]).setFlipX(f.voltear).setDepth(fr + fc + .01).setVisible(!f.oculto && !juega).setRotation(giro);
    // Lo que lleva: leña, racimo, tablas, canasto en la cabeza… (y el bebé de algunas campesinas al caminar).
    const ca = f.oculto ? null : f.carga || (f.p.tipo === 'campesina' && f.p.semilla > .88 && andando ? 'bebe' : null), ver = !!ca && (andando || !clave);
    if (ver && !f.cargaImg) f.cargaImg = this.scene.add.image(0, 0, 'cargas', ca);
    if (f.cargaImg) {
      f.cargaImg.setVisible(ver);
      if (ver) {
        if (f.cargaK !== ca) { const m = this.C.marcos[ca]; f.cargaImg.setFrame(ca).setOrigin(m.ax / m.w, m.ay / m.h).setScale(TAMANO / this.C.escala * (f.p.tipo === 'nino' ? .72 : 1)); f.cargaK = ca; }
        f.cargaImg.setPosition(p[0], p[1]).setFlipX(f.voltear).setRotation(giro).setDepth(fr + fc + (CARGAS_ESPALDA.has(ca) && f.frente ? .008 : .012));
      }
    }
    if (f.som) f.som.setPosition(p[0], p[1]).setDepth(fr + fc + .005).setVisible(!f.oculto && f.img.visible).setScale(TAMANO * (f.p && f.p.tipo === 'nino' ? .75 : 1.1) / 4);
    // Tanda 3: quien protesta lleva una pancarta (también mientras camina a la plaza).
    const conPancarta = f.destino === 'protesta' && !f.oculto && f.p.semilla < .45 && this.scene.textures.exists('cinePancarta');
    if (conPancarta && !f.pancarta) f.pancarta = this.scene.add.image(0, 0, 'cinePancarta').setScale(.3 / 4).setOrigin(.5, 1);
    if (f.pancarta) { f.pancarta.setVisible(conPancarta); if (conPancarta) f.pancarta.setPosition(p[0] + (f.voltear ? -3 : 3), p[1] - 12).setDepth(f.r + f.c + .015); }
    // Fase 13: los miembros de las familias que escriben cartas llevan una marca roja sobre la cabeza.
    if (f.p.familia && !f.marca) f.marca = this.scene.add.circle(0, 0, 1.7, 0x9C2F25).setStrokeStyle(.6, 0xD4A24C);
    if (f.marca) f.marca.setPosition(p[0], p[1] - f.img.displayHeight - 2.5).setDepth(f.r + f.c + .02).setVisible(!!f.p.familia && !f.oculto);
  }

  // Figura más cercana a un punto del mundo (para la ficha).
  cercana(wx, wy) {
    // Solo cuenta si el toque cae sobre la silueta (unos 12 × 26 del mundo); gana la figura de más adelante.
    let mejor = null;
    for (const f of this.figuras) {
      if (f.oculto) continue;
      const dx = Math.abs(wx - f.img.x), dy = wy - f.img.y, alto = (f.p.tipo === 'nino' ? 20 : 27) * TAMANO;
      if (dx < 5 && dy > -alto && dy < 3 && (!mejor || f.img.depth > mejor.img.depth)) mejor = f;
    }
    return mejor;
  }

  // ---------- Luz del día ----------
  ponerLuces() {
    this.luces.forEach(l => l.destroy());
    this.luces = [];
    // (Las ventanas de cada edificio las enciende ObrasVivas con su forma real; antes eran dos bolas de luz por obra.)
    // Faroles de la plaza (desde la plaza mayor): cuatro luces cálidas en las esquinas que se encienden de noche.
    const { S, T } = this.scene, pz = plazaDe(S);
    if (pz >= 0 && S.stage >= 1) {
      const N = T.N, r = Math.floor(pz / N), c = pz % N;
      for (const [dr, dc] of [[.08, .08], [.08, .92], [.92, .08], [.92, .92]]) {
        const q = P(r + dr, c + dc, T.hf(r + dr, c + dc));
        this.luces.push(this.scene.add.image(q[0], q[1] - 13, 'personas', 'luz').setScale(.42).setAlpha(0).setDepth(40001).setData('fase', Math.random() * 6));
      }
    }
  }
  luzDelDia() {
    const d = this.reloj, noche = d > .8 ? smooth(clamp((d - .8) / .06, 0, 1)) : d < .1 ? smooth(clamp((.1 - d) / .06, 0, 1)) : 0;
    // Vista actual en coordenadas del mundo (la cámara hace zoom desde su esquina superior izquierda).
    const c = this.cam, v = { x: c.scrollX, y: c.scrollY, width: c.width / c.zoom, height: c.height / c.zoom };
    const tarde = Math.max(0, 1 - Math.abs(d - .74) / .08), alba = Math.max(0, 1 - Math.abs(d - .27) / .06), ocaso = Math.max(tarde, alba * .7); // amanecer rosado y atardecer naranja
    const [col, a] = mezclar([ocaso > 0 ? [alba > tarde ? 0xF2B48E : 0xF0965A, .16 * ocaso] : null, noche > 0 ? [0x101A34, .45 * noche] : null]); // noche y luz de la tarde en una sola capa
    this.noche.setVisible(a > .003); if (a > .003) this.noche.setPosition(v.x, v.y).setScale(v.width, v.height).setFillStyle(col, a);
    const t = this.scene.time.now / 1000;
    for (const l of this.luces) l.setAlpha(noche * (.75 + .25 * Math.sin(t * 2 + l.getData('fase'))));
    this.esNoche = noche > .5; this.nocheF = noche;
  }

  // Textura de la sombra de una persona (una sola vez): mancha alargada y difusa, del mismo color que las de los
  // árboles, que sale de los pies hacia abajo a la derecha (el sol está arriba a la izquierda).
  texSombra() {
    const tx = this.scene.textures; if (tx.exists('sombraGente')) return 'sombraGente';
    const W = 96, H = 28, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const mancha = (cx, rx, ry, a) => { g.save(); g.translate(cx, H / 2); g.scale(1, ry / rx); const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, `rgba(32,38,20,${a})`); gr.addColorStop(.6, `rgba(32,38,20,${a * .55})`); gr.addColorStop(1, 'rgba(32,38,20,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, 7); g.fill(); g.restore(); }; // borde difuso (sin filtros: funciona en todos los navegadores)
    mancha(W * .5, W * .42, H * .4, .3); mancha(W * .22, W * .14, H * .32, .16); // más oscura junto a los pies
    tx.addCanvas('sombraGente', c); return 'sombraGente';
  }

  destruir() { if (this.balonImg) this.balonImg.destroy(); this.figuras.forEach(f => { f.img.destroy(); if (f.som) f.som.destroy(); if (f.cargaImg) f.cargaImg.destroy(); if (f.pancarta) f.pancarta.destroy(); }); this.luces.forEach(l => l.destroy()); this.noche.destroy(); }
}
