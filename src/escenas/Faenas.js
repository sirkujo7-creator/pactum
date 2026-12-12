// Faenas que se ven (pedido de Juan, con Age of Empires de referencia: «no hay impacto visual en lo que se ordena»).
// Cada obra que saca un recurso tiene su cuadrilla y lo que hace cambia el mapa:
//  · aserradero: los leñadores caminan hasta un árbol grande del bosque cercano, lo cortan a golpes, el árbol se ladea
//    y cae, queda el tocón, y vuelven cargando la leña hasta el aserradero, donde crece la pila de troncos. En tala
//    intensiva sale un leñador más. Si ya no quedan árboles cerca, se quedan aserrando en la obra.
//  · cantera y mina: uno pica la roca (con polvo a cada golpe) y otro carga los bultos hasta la pila de piedra o de
//    mineral junto a la obra, que crece.
//  · fincas: un recolector cosecha entre los surcos y lleva la cosecha (bultos de café, racimos, canastos) a la pila
//    de costales al borde de la finca.
//  · taller o fábrica: uno trabaja en la puerta y otro saca cajas con lo fabricado a la pila (solo si la fábrica
//    está encendida y tiene materia prima); puerto: estibadores llevan bultos de la pila al muelle; mercado: un
//    surtidor entra canastos a los puestos y la pila se vacía con lo que compra la gente.
//  · obras en construcción: un obrero martilla en el andamio y otro sube tablas desde el material.
// Los árboles cortados se quedan cortados hasta que el mapa se repinta (la lógica del año ralea el bosque en tala.js).
// Solo dibujo: no cambia la lógica. Con «reducir movimiento» la cuadrilla queda quieta en la obra.
import { P, alturaEn } from '../arte/iso.js';
import { factorTrabajo } from '../core/sociedad.js';
import { bosqueDe, modoTala, industriaActiva, produccionFabrica } from '../core/index.js';
import { lienzo } from '../arte/acuarela.js';
import { reducirMovimiento } from './pantalla.js';
import { ACCIONES, ritmo, TAM_GENTE, CARGAS_ESPALDA, pasoDe } from '../arte/gente.js';

const E = 3, VEL = .32, MAX = 34, CRECE = 75; // segundos que tarda un cultivo de ciclo corto en volver a madurar
export const FAENA = new Set(['aserradero', 'cantera', 'mina', 'taller', 'puerto', 'mercado']);
const CICLO = new Set(['pancoger', 'arroz', 'algodon', 'tabaco', 'cana']); // cultivos de ciclo corto: se cosechan enteros y se vuelven a sembrar
const FINCA = x => (x.b === 'cultivo' && x.cv !== 'ganaderia') || x.b === 'cafetal';
const GRANDE = /^(arbol|mango|saman|ceiba|guayacan|ocobo|cambulo|yarumo|arbolNiebla|guadua)/;

// Pilas que crecen junto a la obra: 0 a 5 troncos, piedras o mineral.
function hornear(tx) {
  const pila = (k, n, fn) => { if (tx.exists(k + n)) return; const c = lienzo(30 * E, 22 * E), g = c.getContext('2d'); g.scale(E, E); g.translate(15, 17); fn(g, n); tx.addCanvas(k + n, c); };
  const tronco = (g, x, y, L) => {
    g.fillStyle = 'rgba(30,20,10,.22)'; g.beginPath(); g.ellipse(x + 1, y + 1.6, L * .55, 1.3, -.46, 0, 7); g.fill();
    g.save(); g.translate(x, y); g.rotate(-.46);
    g.fillStyle = '#6B4A2B'; g.fillRect(-L / 2, -1.5, L, 3); g.fillStyle = '#85603A'; g.fillRect(-L / 2, -1.5, L, 1.2);
    g.fillStyle = '#D8B882'; g.beginPath(); g.ellipse(L / 2, 0, 1.1, 1.55, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(120,80,40,.6)'; g.lineWidth = .25; g.beginPath(); g.ellipse(L / 2, 0, .6, .85, 0, 0, 7); g.stroke(); g.restore();
  };
  const piedra = (g, x, y, r, col) => {
    g.fillStyle = 'rgba(30,25,20,.25)'; g.beginPath(); g.ellipse(x + .6, y + .7, r, r * .5, 0, 0, 7); g.fill();
    g.fillStyle = col; g.beginPath(); g.moveTo(x - r, y); g.lineTo(x - r * .6, y - r * 1.1); g.lineTo(x + r * .5, y - r); g.lineTo(x + r, y - r * .1); g.lineTo(x + r * .4, y + r * .35); g.lineTo(x - r * .5, y + r * .3); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,250,235,.35)'; g.beginPath(); g.moveTo(x - r * .7, y - .1 * r); g.lineTo(x - r * .5, y - r); g.lineTo(x + r * .2, y - r * .85); g.closePath(); g.fill();
  };
  const POS = [[-5, 2], [1, 3], [6, 1], [-2, -1], [3, -2]];
  for (let n = 1; n <= 5; n++) {
    pila('pilaTroncos', n, (g, n) => { for (let k = 0; k < n; k++) { const [x, y] = POS[k]; tronco(g, x * .8, y - (k >= 3 ? 2.6 : 0), 9 + (k % 2) * 2); } });
    pila('pilaPiedra', n, (g, n) => { for (let k = 0; k < n * 2; k++) { const [x, y] = POS[k % 5]; piedra(g, x + (k > 4 ? 1.5 : 0), y - (k > 4 ? 2.2 : 0), 2.2 + (k % 3) * .4, ['#A9A294', '#8E877A', '#B8B0A0'][k % 3]); } });
    pila('pilaCostales', n, (g, n) => { for (let k = 0; k < n; k++) { const [x, y] = POS[k]; const yy = y - (k >= 3 ? 2.4 : 0); g.fillStyle = 'rgba(30,25,20,.22)'; g.beginPath(); g.ellipse(x + .8, yy + 1.4, 3.2, 1.1, 0, 0, 7); g.fill(); g.fillStyle = '#C9B48A'; g.beginPath(); g.ellipse(x, yy, 3, 2.1, -.2, 0, 7); g.fill(); g.fillStyle = 'rgba(255,250,230,.4)'; g.beginPath(); g.ellipse(x - .9, yy - .8, 1.4, .8, -.2, 0, 7); g.fill(); g.strokeStyle = 'rgba(90,70,40,.6)'; g.lineWidth = .35; g.beginPath(); g.moveTo(x + 1.8, yy - 1.4); g.lineTo(x + 2.6, yy - 2.2); g.stroke(); } });
    pila('pilaCajas', n, (g, n) => { for (let k = 0; k < n; k++) { const [x, y] = POS[k]; const yy = y - (k >= 3 ? 2.8 : 0); g.fillStyle = 'rgba(30,25,20,.22)'; g.fillRect(x - 2.2, yy + .6, 5, 1.2); g.fillStyle = '#A8784A'; g.fillRect(x - 2.4, yy - 2.6, 4.8, 3.2); g.fillStyle = '#C4925E'; g.fillRect(x - 2.4, yy - 3.4, 4.8, .9); g.strokeStyle = 'rgba(80,50,25,.6)'; g.lineWidth = .3; g.strokeRect(x - 2.4, yy - 2.6, 4.8, 3.2); g.beginPath(); g.moveTo(x - 2.4, yy - 1); g.lineTo(x + 2.4, yy - 1); g.stroke(); } });
    pila('pilaMineral', n, (g, n) => { for (let k = 0; k < n * 2; k++) { const [x, y] = POS[k % 5]; piedra(g, x + (k > 4 ? 1.5 : 0), y - (k > 4 ? 2.2 : 0), 2 + (k % 3) * .4, ['#6E5A44', '#5A4A3A', '#7E6A4E'][k % 3]); if (k % 3 === 0) { g.fillStyle = '#E8C35A'; g.beginPath(); g.arc(x - .5, y - 1.2, .45, 0, 7); g.fill(); } } });
  }
}

export class Faenas {
  constructor(scene) { this.scene = scene; hornear(scene.textures); this.firma = ''; this.gente = []; this.pilas = []; this.cosas = []; this.campos = new Map(); this.t = 0; this.cortados = new Set(); this.actualizar(); }
  quitar() {
    for (const w of this.gente) { this.desvelar(w); w.img.destroy(); w.carga && w.carga.destroy(); if (w.arbol && w.arbol.scene && w.estado !== 'listo') this.soltarArbol(w); }
    for (const p of this.pilas) p.img && p.img.destroy();
    for (const o of this.cosas) o.destroy();
    for (const c of this.campos.values()) c.g.destroy();
    this.gente = []; this.pilas = []; this.cosas = []; this.campos = new Map();
  }
  // Al repintar las plantas de una casilla, sus árboles vuelven a nacer: se quitan los tocones que habíamos puesto allí.
  replantado(i) { this.cosas = this.cosas.filter(o => { if (o.getData('casilla') === i) { o.destroy(); return false; } return true; }); }
  soltarArbol(w) { if (w.arbol) { w.arbol.setData('ocupado', false); w.arbol = null; } }
  actualizar() {
    const { S, pob } = this.scene; if (!pob || !pob.H) return;
    const N = this.scene.T.N, fac = factorTrabajo(S), ropa = pob.ropa || '';
    const aband = i => this.scene.abandonadas && this.scene.abandonadas().has(i);
    const obras = [], fincas = [], enObra = [];
    const fabrica = i => !industriaActiva(S) || produccionFabrica(S, i).f > 0; // la fábrica apagada o sin materia prima no trabaja
    S.map.forEach((x, i) => { if (aband(i)) return; if (x.ob) { if (!x.ob.det && x.pt === undefined) enObra.push(i); } else if (FAENA.has(x.b) && (x.b !== 'taller' || fabrica(i))) obras.push(i); else if (FINCA(x)) fincas.push(i); });
    const pz = S.map.findIndex(x => x.b === 'fundacion'), dpz = i => pz < 0 ? 0 : Math.hypot(Math.floor(i / N) - Math.floor(pz / N), i % N - pz % N);
    fincas.sort((a, b) => dpz(a) - dpz(b));
    const parte = L => fac < .25 ? [] : L.slice(0, Math.max(0, Math.round(L.length * Math.min(1, fac)))); // solo donde hay brazos de verdad
    const con = [...enObra.slice(0, 4), ...parte(obras), ...parte(fincas).slice(0, 8)];
    const firma = con.map(i => i + (S.map[i].b || '') + (S.map[i].ob ? 'o' : '') + (S.map[i].b === 'aserradero' ? modoTala(S.map[i]) : '')).join(',') + '|' + ropa;
    if (firma === this.firma) return; this.firma = firma;
    this.quitar();
    for (const i of con) {
      const x = S.map[i], r0 = Math.floor(i / N), c0 = i % N, finca = !x.ob && FINCA(x);
      let pila = null;
      if (!x.ob) {
        pila = { i, n: 1 + (i % 3), k: x.b === 'aserradero' ? 'pilaTroncos' : x.b === 'mina' ? 'pilaMineral' : x.b === 'taller' ? 'pilaCajas' : (finca || x.b === 'puerto' || x.b === 'mercado') ? 'pilaCostales' : 'pilaPiedra', r: r0 + .97, c: c0 + (finca ? .9 : .26), gasta: 0 };
        pila.img = this.scene.add.image(0, 0, pila.k + pila.n).setOrigin(.5, 17 / 22).setScale(1 / E);
        const pp = P(pila.r, pila.c, alturaEn(this.scene.T, pila.r, pila.c)); pila.img.setPosition(pp[0], pp[1]).setDepth(pila.r + pila.c + .3);
        this.pilas.push(pila);
      } else pila = { i, r: r0 + .95, c: c0 + .85, n: 0, k: null, material: true }; // el material de la obra (ya dibujado por Mapa)
      const lista = x.ob ? ['obrero', 'subeTablas'] : x.b === 'aserradero' ? Array(modoTala(x) === 'intensiva' ? 3 : 2).fill('lenador') : finca ? ['recolector'] : x.b === 'taller' ? ['obrero', 'cargador'] : x.b === 'puerto' ? ['estibador', 'estibador'] : x.b === 'mercado' ? ['surtidor'] : ['picador', 'cargador'];
      lista.forEach((rol, k) => {
        if (this.gente.length >= MAX) return;
        const tipo = rol === 'recolector' ? 'campesino' : 'artesano', vi = (i + k) % 3, f = `${tipo}${ropa}_${vi}_1_0`, m = pob.H.marcos[f]; if (!m) return;
        const img = this.scene.add.image(0, 0, 'personas', f).setOrigin(m.ax / m.w, m.ay / m.h).setScale(TAM_GENTE / pob.H.escala);
        const casa = { r: r0 + .86, c: c0 + .5 + (k - .5) * .22 };
        const w = { img, rol, tipo, vi, ropa, i, pila, casa, r: casa.r, c: casa.c, estado: 'espera', espera: .6 + k * 2.2, fase: (i * 1.3 + k) % 5, voltear: false, frente: 1 };
        if (rol === 'picador') { w.casa = { r: r0 + .62, c: c0 + .86 }; w.r = w.casa.r; w.c = w.casa.c; w.estado = 'picar'; w.voltear = true; }
        if (rol === 'obrero') { w.casa = { r: r0 + .8, c: c0 + .35 }; w.r = w.casa.r; w.c = w.casa.c; w.estado = 'martillar'; }
        if (rol === 'cargador' && x.b === 'taller') { w.casa = { r: r0 + .78, c: c0 + .55 }; w.r = w.casa.r; w.c = w.casa.c; }
        if (rol === 'estibador') { const m = this.muelle(i); w.casa = m; w.r = pila.r; w.c = pila.c; w.estado = 'espera'; w.espera = .5 + k * 2.5; }
        if (rol === 'surtidor') { w.casa = { r: r0 + .6, c: c0 + .5 }; w.r = r0 + 1.3; w.c = c0 + .5; w.estado = 'espera'; w.espera = 1; }
        if (rol === 'subeTablas') { w.casa = { r: r0 + .82, c: c0 + .62 }; w.r = pila.r; w.c = pila.c; w.estado = 'espera'; w.espera = 1 + k; }
        if (rol === 'recolector') {
          w.finca = { r0, c0 }; w.r = r0 + .5; w.c = c0 + .5; w.estado = 'cosechar'; w.espera = 3 + Math.random() * 3; w.cosecha = x.b === 'cafetal' ? 'bulto' : x.cv === 'platano' ? 'racimo' : 'canasto';
          if (CICLO.has(x.cv || 'pancoger') && x.b === 'cultivo') { // el campo crece por etapas: siembra, brotes, maduro y cosecha
            const c = { i, r0, c0, cv: x.cv || 'pancoger', g: this.scene.add.graphics().setDepth(r0 + c0 + .002), fase: (i % 2) ? 'maduro' : 'crece', t: (i * 7) % 50, viajes: 0, dib: -1 };
            this.campos.set(i, c); w.campo = c; this.pintarCampo(c);
          }
        }
        w.ritmo = .88 + ((i * 7 + k * 13) % 10) / 40; // cada quien a su paso
        this.gente.push(w);
      });
    }
    this.gente.forEach(w => this.dibujar(w, 0));
  }
  // Un árbol grande y libre del bosque cercano al aserradero (con su casilla y su posición).
  buscarArbol(w) {
    const { S } = this.scene, cerca = bosqueDe(S, w.i), N = this.scene.T.N;
    const r0 = Math.floor(w.i / N), c0 = w.i % N, extra = [];
    for (let r = r0 - 2; r <= r0 + 2; r++) for (let c = c0 - 2; c <= c0 + 2; c++) if (r >= 0 && c >= 0 && r < N && c < N && (r !== r0 || c !== c0)) extra.push(r * N + c);
    let mejor = null, dm = 1e9;
    for (const j of new Set([...cerca, ...extra])) {
      const L = (this.scene.plantas[j] || []).filter(im => im.visible && im.scene && !im.getData('ocupado') && !im.getData('cortado') && GRANDE.test(im.frame && im.frame.name || '') && im.getData('rc'));
      if (L.length <= 1 && !cerca.includes(j)) continue; // en las casillas sin bosque se deja al menos un árbol
      for (const im of L) { const [r, c] = im.getData('rc'), d = Math.hypot(r - w.r, c - w.c) + Math.random() * .3; if (d < dm) { dm = d; mejor = im; } }
    }
    return mejor;
  }
  // Andar que fluye (pedido de Juan): arranca suave, frena al llegar, cada quien a su ritmo, y solo se voltea
  // cuando la dirección cambia de verdad (sin parpadeos de frente a espaldas).
  caminar(w, meta, dt) {
    const dr = meta.r - w.r, dc = meta.c - w.c, d = Math.hypot(dr, dc);
    if (d < .03) { w.v = 0; return true; }
    const max = VEL * (w.carga && w.carga.visible ? .8 : 1) * (w.ritmo || 1);
    w.v = Math.min(max, (w.v || 0) + max * dt * 2.2);
    const v = Math.min(d, w.v * Math.min(1, .35 + d / .25) * dt); w.r += dr / d * v; w.c += dc / d * v;
    w.paso = (w.paso || 0) + v * 13; w.andando = true;
    if (Math.abs(dc + dr) > d * .3) w.frente = dr + dc >= 0 ? 1 : 0;
    if (Math.abs(dc - dr) > d * .3) w.voltear = dc - dr < 0;
    return false;
  }
  // El recolector avanza por los surcos, mata por mata y fila por fila (ida y vuelta), en vez de saltar al azar.
  surco(w) {
    const F = w.finca, k = w.sk = (w.sk || 0) + 1, fila = Math.floor(k / 4) % 3, j = k % 4, c = fila % 2 ? .78 - j * .19 : .22 + j * .19;
    return { r: F.r0 + .27 + fila * .23, c: F.c0 + c };
  }
  update(dt) {
    if (!this.gente.length) return;
    this.t += dt; const quieto = reducirMovimiento(), sc = this.scene;
    for (const c of this.campos.values()) if (c.fase === 'crece' && !quieto) { c.t += dt; if (c.t >= CRECE) { c.fase = 'maduro'; } this.pintarCampo(c); }
    for (const p of this.pilas) { p.gasta += dt * (p.k === 'pilaCostales' ? (this.scene.S.map[p.i].b === 'mercado' ? 2.4 : 1.6) : 1); if (p.gasta > 26 && p.n > 1) { p.gasta = 0; p.n--; p.img.setTexture(p.k + p.n); } } // la obra va usando lo apilado
    for (const w of this.gente) {
      w.andando = false; let accion = null;
      if (quieto) { this.dibujar(w, w.rol === 'lenador' ? 'aserrar' : null); continue; }
      if (w.rol === 'picador') { accion = 'picar'; this.polvo(w); }
      else if (w.rol === 'obrero') accion = 'martillar';
      else if (w.rol === 'subeTablas') { // va al material, alza unas tablas y las lleva al andamio
        if (w.estado === 'espera') { accion = 'esperar'; if ((w.espera -= dt) <= 0) w.estado = 'ir'; }
        else if (w.estado === 'ir') { if (this.caminar(w, { r: w.pila.r, c: w.pila.c }, dt)) { w.estado = 'alzar'; w.espera = 1.2; } }
        else if (w.estado === 'alzar') { accion = 'cargar'; if ((w.espera -= dt) <= 0) { this.cargar(w, 'tablas'); w.estado = 'llevar'; } }
        else if (w.estado === 'llevar') { if (this.caminar(w, w.casa, dt)) { if (w.carga) w.carga.setVisible(false); w.estado = 'espera'; w.espera = 1.5 + Math.random() * 2; } }
      } else if (w.rol === 'estibador') { // del montón de bultos al muelle, y de vuelta
        if (w.estado === 'espera') { accion = 'esperar'; if ((w.espera -= dt) <= 0) w.estado = 'ir'; }
        else if (w.estado === 'ir') { if (this.caminar(w, { r: w.pila.r - .05, c: w.pila.c + .14 }, dt)) { w.estado = 'alzar'; w.espera = 1; } }
        else if (w.estado === 'alzar') { accion = 'cargar'; if ((w.espera -= dt) <= 0) { this.cargar(w, 'bulto'); if (w.pila.n > 1) { w.pila.n--; w.pila.img.setTexture(w.pila.k + w.pila.n); } w.estado = 'llevar'; } }
        else if (w.estado === 'llevar') { if (this.caminar(w, w.casa, dt)) { if (w.carga) w.carga.setVisible(false); if (w.pila.n < 5) { w.pila.n++; w.pila.img.setTexture(w.pila.k + w.pila.n); } w.estado = 'espera'; w.espera = 1.2 + Math.random() * 2; } }
      } else if (w.rol === 'surtidor') { // entra canastos de cosecha al mercado
        if (w.estado === 'espera') { accion = 'esperar'; if ((w.espera -= dt) <= 0) { this.cargar(w, 'canasto'); w.estado = 'llevar'; } }
        else if (w.estado === 'llevar') { if (this.caminar(w, { r: w.pila.r - .04, c: w.pila.c - .14 }, dt)) { this.descargar(w); w.estado = 'volver'; } }
        else if (w.estado === 'volver') { if (this.caminar(w, { r: Math.floor(w.casa.r) + 1.35, c: w.casa.c }, dt)) { w.estado = 'espera'; w.espera = 3 + Math.random() * 3; } }
      } else if (w.rol === 'recolector') { // cosecha entre los surcos, llena y lleva la cosecha a la pila
        const F = w.finca, C = w.campo;
        if (C && C.fase === 'crece' && w.estado !== 'llevar') { // mientras crece: siembra y desyerba entre los surcos
          if (w.estado === 'surco') { if (this.caminar(w, w.meta, dt)) { w.estado = 'cosechar'; w.espera = 4 + Math.random() * 3; } }
          else { accion = 'sembrar'; if ((w.espera -= dt) <= 0) { w.meta = this.surco(w); w.estado = 'surco'; } }
          this.dibujar(w, w.estado === 'surco' ? null : accion); continue;
        }
        if (w.estado === 'cosechar') { accion = 'cosechar'; if ((w.espera -= dt) <= 0) { if ((w.idas = (w.idas || 0) + 1) % 3 === 0) { this.cargar(w, w.cosecha); w.estado = 'llevar'; } else { w.meta = this.surco(w); w.estado = 'surco'; } } }
        else if (w.estado === 'surco') { if (this.caminar(w, w.meta, dt)) { w.estado = 'cosechar'; w.espera = 3 + Math.random() * 3; } }
        else if (w.estado === 'llevar') { if (this.caminar(w, { r: w.pila.r - .04, c: w.pila.c - .14 }, dt)) { this.descargar(w); w.meta = this.surco(w); w.estado = 'surco'; if (C && ++C.viajes >= 2) { C.fase = 'crece'; C.t = 0; C.viajes = 0; this.pintarCampo(C); } } } // dos viajes y el campo queda cosechado
      }
      else if (w.rol === 'cargador') {
        if (w.estado === 'espera') { if ((w.espera -= dt) <= 0) w.estado = 'ir'; accion = 'esperar'; }
        else if (w.estado === 'ir') { if (this.caminar(w, this.scene.S.map[w.i].b === 'taller' ? w.casa : { r: w.casa.r - .2, c: w.casa.c + .3 }, dt)) { w.estado = 'cargar'; w.espera = 1.4; } }
        else if (w.estado === 'cargar') { if ((w.espera -= dt) <= 0) { w.estado = 'llevar'; this.cargar(w, 'bulto'); } accion = 'cargar'; }
        else if (w.estado === 'llevar') { if (this.caminar(w, { r: w.pila.r + .05, c: w.pila.c + .16 }, dt)) { this.descargar(w); w.estado = 'espera'; w.espera = 1.5 + Math.random() * 2.5; } }
      } else { // leñador
        if (w.estado === 'espera') { accion = 'aserrar'; if ((w.espera -= dt) <= 0) { const a = this.buscarArbol(w); if (a) { w.arbol = a; a.setData('ocupado', true).setData('arbol', 0); const [r, c] = a.getData('rc'); w.meta = { r: r + .1, c: c - .16 }; w.estado = 'ir'; } else w.espera = 4; } }
        else if (w.estado === 'ir') { if (!w.arbol || !w.arbol.scene) { w.estado = 'espera'; w.espera = 1; } else if (this.caminar(w, w.meta, dt)) { w.estado = 'cortar'; w.espera = 5 + Math.random() * 2; w.voltear = false; w.frente = 1; } }
        else if (w.estado === 'cortar') {
          accion = 'picar'; w.espera -= dt;
          if (w.arbol && w.arbol.scene) w.arbol.setAngle(Math.sin(this.t * 22) * (ritmo(this.t + w.fase, 1.7) < .2 ? 1.4 : 0)); // el árbol tiembla con cada hachazo
          if (!w.velo) this.velar(w);
          if (w.espera <= 0) { this.tumbar(w); w.estado = 'recoger'; w.espera = 2.2; }
        } else if (w.estado === 'recoger') { accion = 'cargar'; if ((w.espera -= dt) <= 0) { this.cargar(w, 'lena'); w.estado = 'volver'; } }
        else if (w.estado === 'volver') { if (w.velo) this.desvelar(w); if (this.caminar(w, { r: w.pila.r + .06, c: w.pila.c + .18 }, dt)) { this.descargar(w); w.estado = 'espera'; w.espera = 2 + Math.random() * 3; } }
      }
      this.dibujar(w, accion);
    }
  }
  // Mientras corta, los árboles que lo tapan (delante de él y cerca) se aclaran, para ver el trabajo.
  velar(w) {
    const N = this.scene.T.N, r0 = Math.floor(w.r), c0 = Math.floor(w.c); w.velo = [];
    for (let r = r0 - 1; r <= r0 + 2; r++) for (let c = c0 - 1; c <= c0 + 2; c++) {
      if (r < 0 || c < 0 || r >= N || c >= N) continue;
      for (const im of this.scene.plantas[r * N + c] || []) { const rc = im.getData('rc'); if (!rc || im === w.arbol || !im.visible) continue; const d = (rc[0] + rc[1]) - (w.r + w.c); if (d > 0 && d < 2.2 && Math.abs((rc[1] - rc[0]) - (w.c - w.r)) < 1.3) { w.velo.push([im, im.alpha]); im.setAlpha(.45); } }
    }
  }
  desvelar(w) { for (const [im, a] of w.velo || []) if (im.scene && !im.getData('cortado')) im.setAlpha(a); w.velo = null; }
  // El árbol se ladea despacio, cae y se desvanece; queda su tocón.
  tumbar(w) {
    const a = w.arbol; if (!a || !a.scene) return;
    a.setData('arbol', 0).setData('cortado', true);
    const lado = Math.random() < .5 ? -1 : 1, sc = this.scene;
    sc.tweens.add({ targets: a, angle: 84 * lado, duration: 1500, ease: 'Quad.easeIn', onComplete: () => sc.tweens.add({ targets: a, alpha: 0, duration: 900, onComplete: () => a.setVisible(false) }) });
    const [r, c] = a.getData('rc');
    if (sc.figura && sc.textures.exists('naturaleza') && sc.textures.get('naturaleza').has('tocon')) { const t = sc.figura('naturaleza', 'tocon', r, c, sc.T.hf(r, c), .9).setAlpha(0).setData('casilla', a.getData('casilla')); sc.tweens.add({ targets: t, alpha: 1, delay: 1500, duration: 600 }); this.cosas.push(t); }
    w.arbol = null;
  }
  cargar(w, k) {
    const pob = this.scene.pob, C = pob.C; if (!C || !C.marcos[k]) return;
    if (!w.carga) w.carga = this.scene.add.image(0, 0, 'cargas', k);
    const m = C.marcos[k]; w.carga.setFrame(k).setOrigin(m.ax / m.w, m.ay / m.h).setScale(TAM_GENTE / C.escala).setVisible(true); w.cargaK = k;
    const b = this.scene.S.map[w.i].b;
    if (w.carga) { if (w.rol === 'cargador') w.carga.setTint(b === 'mina' ? 0x8A7458 : b === 'taller' ? 0xC49A62 : 0xB8B2A6); else w.carga.clearTint(); }
  }
  descargar(w) { if (w.carga) w.carga.setVisible(false); const p = w.pila; if (p.k && p.n < 5) { p.n++; p.img.setTexture(p.k + p.n); } p.gasta = 0; }
  // Polvo de la roca a cada golpe del pico.
  polvo(w) {
    const g = ritmo(this.t + w.fase, 1.9); if (g > .12 || w.ultimo === Math.floor(this.t + w.fase)) return; w.ultimo = Math.floor(this.t + w.fase);
    const sc = this.scene; if (!sc.textures.exists('edificios')) return;
    const p = P(w.r, w.c + .1, alturaEn(sc.T, w.r, w.c + .1));
    const e = sc.add.particles(p[0] - 3, p[1] - 2, 'edificios', { frame: 'humo', lifespan: 1100, speedX: { min: -6, max: 6 }, speedY: { min: -9, max: -3 }, scale: { start: .08, end: .28 }, alpha: { start: .5, end: 0 }, tint: sc.S.map[w.i].b === 'mina' ? 0x8A7A66 : 0xC8BEAA, emitting: false }).setDepth(w.r + w.c + .05);
    e.explode(5); sc.time.delayedCall(1300, () => e.destroy());
  }
  dibujar(w, accion) {
    const sc = this.scene, pob = sc.pob, A = pob.A, T = sc.T, p = P(w.r, w.c, alturaEn(T, w.r, w.c));
    const N = accion && ACCIONES[w.tipo] && ACCIONES[w.tipo][accion];
    let clave = null;
    if (N && A && sc.textures.exists('acciones')) { const ph = accion === 'cosechar' ? ((this.t * .7 + w.fase) % 1) : ritmo(this.t + w.fase, accion === 'aserrar' ? 1.6 : 1.9), n = Math.min(N - 1, Math.floor(ph * N)); clave = `${w.tipo}_${w.vi}_${accion}_${n}`; if (!A.marcos[clave]) clave = null; }
    if (clave) { if (w.tex !== 'a') { w.img.setTexture('acciones'); w.tex = 'a'; } w.img.setFrame(clave); }
    else { if (w.tex === 'a') { w.img.setTexture('personas'); w.tex = 'p'; } const f = `${w.tipo}${w.ropa}_${w.vi}_${w.frente}_${w.andando ? pasoDe(w.paso || 0) : 0}`; if (pob.H.marcos[f]) w.img.setFrame(f); }
    w.img.setPosition(p[0], p[1]).setFlipX(!!w.voltear).setDepth(w.r + w.c + .02);
    if (w.carga && w.carga.visible) w.carga.setPosition(p[0], p[1]).setFlipX(!!w.voltear).setDepth(w.r + w.c + (CARGAS_ESPALDA.has(w.cargaK) && w.frente ? .015 : .025));
  }
}

// El muelle del puerto: la orilla del río junto a la obra (o el frente si no se encuentra).
Faenas.prototype.muelle = function (i) {
  const S = this.scene.S, N = this.scene.T.N, r0 = Math.floor(i / N), c0 = i % N;
  for (const [dr, dc] of [[0, 1], [1, 0], [0, -1], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const r = r0 + dr, c = c0 + dc; if (r < 0 || c < 0 || r >= N || c >= N) continue;
    if (S.map[r * N + c].t === 'rio') return { r: r0 + .5 + dr * .48, c: c0 + .5 + dc * .48 };
  }
  return { r: r0 + .9, c: c0 + .7 };
};

// El campo por etapas: recién cosechado se ve la tierra con rastrojo (o el lodo del arrozal) encima del cultivo
// pintado en el suelo; brotan las plántulas, crecen y la capa se aclara hasta que el cultivo maduro vuelve a verse.
// Solo se redibuja cuando cambia la etapa (unas 12 veces por ciclo).
Faenas.prototype.pintarCampo = function (c) {
  const f = c.fase === 'maduro' ? 1 : Math.min(1, c.t / CRECE), paso = Math.floor(f * 12); if (paso === c.dib) return; c.dib = paso;
  const g = c.g, T = this.scene.T, N = T.N; g.clear(); if (f >= 1) return;
  const esq = (r, c2) => { const rr = Math.min(N, Math.max(0, r)), cc = Math.min(N, Math.max(0, c2)); return P(rr, cc, alturaEn(T, rr, cc)); };
  const poly = k => { const m = .5, a = (r, cc) => esq(c.r0 + m + (r - m) * k, c.c0 + m + (cc - m) * k); return [a(0, 0), a(0, 1), a(1, 1), a(1, 0)]; };
  const cubre = Math.max(0, 1 - f * 1.25); // la tierra se va tapando con las matas
  const lodo = c.cv === 'arroz', suelo = lodo ? 0x6E6450 : 0x8A6A46, claro = lodo ? 0x8C8470 : 0xA8845A;
  for (const [k, a] of [[.94, .35], [.88, .7], [.8, 1]]) { const P4 = poly(k); g.fillStyle(suelo, a * cubre * .95); g.fillPoints(P4.map(p => ({ x: p[0], y: p[1] })), true); }
  // Surcos: líneas claras a lo largo de la parcela.
  for (let s = 1; s < 7; s++) { const u = s / 7, a = esq(c.r0 + .12 + u * .76, c.c0 + .12), b = esq(c.r0 + .12 + u * .76, c.c0 + .88); g.lineStyle(.8, claro, .6 * cubre); g.lineBetween(a[0], a[1], b[0], b[1]); }
  if (f < .12) { for (let k = 0; k < 26; k++) { const r = c.r0 + .15 + ((k * 37) % 70) / 100, cc = c.c0 + .15 + ((k * 53) % 70) / 100, p = esq(r, cc); g.lineStyle(.5, 0xC8A85A, .8 * cubre); g.lineBetween(p[0], p[1], p[0] + .8, p[1] - 1.4); } return; } // rastrojo recién cortado
  // Brotes que crecen en hileras.
  const h = 1 + f * 5, verde = lodo ? 0x7AA048 : 0x6E9A3E;
  for (let s = 1; s < 7; s++) for (let q = 1; q < 8; q++) { const u = s / 7, v = q / 8, p = esq(c.r0 + .12 + u * .76, c.c0 + .12 + v * .76); g.fillStyle(verde, .9 * Math.min(1, cubre * 1.6 + .2)); g.fillEllipse(p[0], p[1] - h * .4, 1 + f * 2.6, h * .7); }
};
