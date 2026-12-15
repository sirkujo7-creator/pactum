// Edificios públicos coloniales (renovación colonial, paso 5; antes templos griegos). Pedido de Juan: diferenciar
// al máximo. Cada obra tiene una silueta propia que se reconoce de lejos:
//   escuela: casa larga con corredor y espadaña con campana; hospital: dos pisos con galería de arcos y capilla;
//   taller: ramada abierta con banco de trabajo y horno de ladrillo con chimenea; recaudo: casa fuerte de piedra
//   con rejas y balanza; biblioteca: casa de la cultura con linterna en el techo; teatro: fachada alta con tres
//   arcos y pretil; policía: casa con garita y farol; cuartel: muralla con almenas y torreón; banco: esquina con
//   cúpula; universidad: claustro con torre del reloj; acueducto: arcos de piedra con su canal; molino: casa de
//   piedra con rueda hidráulica; puerto: bodega, muelle de madera y champán; mercado: toldos o plaza cubierta. La sede del gobierno cambia con el
//   régimen: cabildo de portales (república), palacio con torreones (monarquía), casona con escudo (aristocracia),
//   fortaleza (tiranía), casa de comercio de ladrillo (oligarquía) y tribuna popular (demagogia).
import { P, K, MAT, mezcla, poli, rellena, grad, caras, muros, hiladas, hueco, ventana, puerta, balcon, tejas, dosAguas, cuatroAguas, terraza, sombraCasa, materas, bancoMadera, cajaPx, cilindro as cilindroV, hojaP, sombraPie, ruedaIso, moto } from './casas.js';
import { mulberry } from './fresco.js';
import { CAPTURA, capturarQuad } from './casas.js';

const PIEDRA = '#C9C0AE', PIEDRA_OSC = '#A39A88', OCRE = '#E2C17E', MADERA = K.madera;

// ---------- Pinceles ----------
// Sillares de piedra: hiladas e juntas alternadas, más gruesas que el ladrillo.
function sillares(g, F) {
  g.save(); g.strokeStyle = 'rgba(80,70,55,.35)'; g.lineWidth = .4;
  for (const cara of ['izq', 'der']) {
    for (let z = 3.5; z < F.H; z += 3.5) { const a = F.en(cara, 0, z), b = F.en(cara, 1, z); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
    for (let z = 0, k = 0; z < F.H; z += 3.5, k++) for (let u = (k % 2) * .09; u < 1; u += .18) { const a = F.en(cara, u, z), b = F.en(cara, u, Math.min(F.H, z + 3.5)); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
  }
  g.restore();
}
// Arcos (portales o galería): n vanos de u0 a u1, desde z hasta z + h.
function arcada(g, F, cara, n, z, h, u0 = .05, u1 = .95, col = '#4A3A2C') {
  const paso = (u1 - u0) / n;
  for (let k = 0; k < n; k++) hueco(g, F, cara, u0 + k * paso + paso * .14, u0 + (k + 1) * paso - paso * .14, z, z + h, col, true);
}
// Almenas sobre los bordes de arriba de la fachada y el costado.
function almenas(g, F, col, n = 7, alto = 2.6) {
  const z = F.z0 + F.H;
  for (const [p, q] of [[[F.f, F.a], [F.f, F.b]], [[F.f, F.b], [F.t, F.b]]]) {
    for (let k = 0; k < n; k++) {
      const u0 = k / n, u1 = u0 + .5 / n, A = [p[0] + (q[0] - p[0]) * u0, p[1] + (q[1] - p[1]) * u0], B = [p[0] + (q[0] - p[0]) * u1, p[1] + (q[1] - p[1]) * u1];
      rellena(g, [P(...A, z), P(...B, z), P(...B, z + alto), P(...A, z + alto)], p[0] === q[0] ? col : mezcla(col, '#000000', .15), K.contorno, .35);
    }
  }
}
// Techo plano (azotea) detrás del pretil.
function azotea(g, F, col) { const z = F.z0 + F.H; rellena(g, [P(F.f, F.a, z), P(F.f, F.b, z), P(F.t, F.b, z), P(F.t, F.a, z)], col); }
// Pirámide de teja (torres y garitas).
function piramide(g, F, alto, teja = K.teja) {
  const luz = teja === K.teja ? K.tejaLuz : mezcla(teja, '#FFFFFF', .18), osc = teja === K.teja ? K.tejaSombra : mezcla(teja, '#000000', .25);
  const z = F.z0 + F.H, o = .03, cr = (F.f + F.t) / 2, cc = (F.a + F.b) / 2, A = P(cr, cc, z + alto);
  rellena(g, [P(F.f + o, F.a - o, z), P(F.f + o, F.b + o, z), A], grad(g, 0, A[1], 0, P(F.f, F.a, z)[1], [[0, luz], [1, teja]]));
  rellena(g, [P(F.f + o, F.b + o, z), P(F.t - o, F.b + o, z), A], osc);
}
// Cúpula con linterna (biblioteca, banco, universidad).
function cupula(g, x, y, rx, alto, col, linterna = true) {
  g.fillStyle = mezcla(col, '#000000', .2); g.beginPath(); g.ellipse(x, y, rx, rx * .45, 0, 0, Math.PI); g.fill();
  g.beginPath(); g.moveTo(x - rx, y); g.bezierCurveTo(x - rx, y - alto * .9, x - rx * .25, y - alto, x, y - alto); g.bezierCurveTo(x + rx * .25, y - alto, x + rx, y - alto * .9, x + rx, y); g.closePath();
  const gr = g.createLinearGradient(x - rx, 0, x + rx, 0); gr.addColorStop(0, mezcla(col, '#FFFFFF', .25)); gr.addColorStop(.5, col); gr.addColorStop(1, mezcla(col, '#000000', .3));
  g.fillStyle = gr; g.fill(); g.strokeStyle = K.contorno; g.lineWidth = .5; g.stroke();
  g.strokeStyle = 'rgba(60,40,30,.35)'; g.lineWidth = .4; for (const f of [-.5, 0, .5]) { g.beginPath(); g.moveTo(x + f * rx, y); g.quadraticCurveTo(x + f * rx * .6, y - alto * .8, x, y - alto); g.stroke(); }
  if (linterna) { rellena(g, [[x - 1.6, y - alto], [x + 1.6, y - alto], [x + 1.6, y - alto - 3.5], [x - 1.6, y - alto - 3.5]], K.cal, K.contorno, .35); g.fillStyle = col; g.beginPath(); g.moveTo(x - 2, y - alto - 3.5); g.lineTo(x, y - alto - 6); g.lineTo(x + 2, y - alto - 3.5); g.fill(); }
}
function reloj(g, x, y, r) {
  g.fillStyle = '#F7F1E3'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = '#3A2A1E'; g.lineWidth = .5; g.stroke();
  g.lineWidth = .45; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - r * .7); g.moveTo(x, y); g.lineTo(x + r * .5, y + r * .1); g.stroke();
}
function bandera(g, x, y, h, cols, ancho = 9) {
  g.strokeStyle = K.maderaOsc; g.lineWidth = .8; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h); g.stroke();
  g.fillStyle = '#C9A24A'; g.beginPath(); g.arc(x, y - h - .5, .55, 0, 7); g.fill(); // remate del asta
  if (CAPTURA.banderas) { const T = g.getTransform(); CAPTURA.banderas.push({ x: T.a * x + T.c * (y - h) + T.e, y: T.b * x + T.d * (y - h) + T.f, esc: Math.hypot(T.a, T.b), ancho, cols }); if (CAPTURA.sinTela) return; } // la tela ondea aparte (animación)
  const alto = 6, fr = cols.length === 3 && cols[0] === '#E8C23A' ? [.5, .25, .25] : cols.map(() => 1 / cols.length);
  let y0 = y - h;
  cols.forEach((c, k) => { const hh = alto * fr[k]; g.fillStyle = c; g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x + ancho / 2, y0 - 1, x + ancho, y0 + .6); g.lineTo(x + ancho, y0 + .6 + hh); g.quadraticCurveTo(x + ancho / 2, y0 + hh - 1, x, y0 + hh); g.fill(); y0 += hh; });
}
const TRICOLOR = ['#E8C23A', '#2F5D8A', '#B9442F'];
function escudo(g, x, y, s = 1, col = '#C9A24A') {
  g.fillStyle = col; g.beginPath(); g.moveTo(x - 2.4 * s, y - 2.6 * s); g.lineTo(x + 2.4 * s, y - 2.6 * s); g.lineTo(x + 2.4 * s, y); g.quadraticCurveTo(x + 2.2 * s, y + 2.4 * s, x, y + 3.2 * s); g.quadraticCurveTo(x - 2.2 * s, y + 2.4 * s, x - 2.4 * s, y); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(70,45,20,.7)'; g.lineWidth = .4; g.stroke(); g.fillStyle = 'rgba(120,40,30,.8)'; g.fillRect(x - .5 * s, y - 2 * s, s, 4 * s);
}
function cruz(g, x, y, s = 1, col = K.maderaOsc) { g.strokeStyle = col; g.lineWidth = .9 * s; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 6 * s); g.moveTo(x - 2.2 * s, y - 4.2 * s); g.lineTo(x + 2.2 * s, y - 4.2 * s); g.stroke(); }
// Espadaña: muro de remate con su campana, sobre la fachada (cara izq) en u, desde la altura z.
function espadana(g, F, u, z, alto = 12) {
  const a = F.en('izq', u - .09, z), b = F.en('izq', u + .09, z), m = F.en('izq', u, z + alto);
  rellena(g, [a, b, [b[0], b[1] - alto * .7], m, [a[0], a[1] - alto * .7]], K.cal);
  const c = F.en('izq', u, z + alto * .42); g.fillStyle = '#3A2A1E'; g.beginPath(); g.ellipse(c[0], c[1], 2, 2.8, 0, 0, 7); g.fill();
  g.fillStyle = '#C9A24A'; g.beginPath(); g.moveTo(c[0] - 1.4, c[1] + 1.8); g.quadraticCurveTo(c[0], c[1] - 2.4, c[0] + 1.4, c[1] + 1.8); g.fill();
  cruz(g, m[0], m[1] - .5, .7);
}
// Letrero colgado sobre una puerta (cara izq).
function letrero(g, F, u, z, col, texto) {
  const a = F.en('izq', u - .1, z), b = F.en('izq', u + .1, z);
  rellena(g, [a, b, [b[0], b[1] - 3.4], [a[0], a[1] - 3.4]], col, K.contorno, .35);
  if (texto) { g.save(); g.fillStyle = '#F7F1E3'; g.font = 'bold 2.4px serif'; g.textAlign = 'center'; g.fillText(texto, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - .9); g.restore(); }
}
// Farol de hierro: basa, poste con anillos, brazo con volutas y linterna de cuatro vidrios con su caperuza. El vidrio
// se anota para encenderse de noche (ObrasVivas).
function farol(g, x, y, h = 10) {
  sombraPie(g, x, y, 1.6, .6, .3);
  cajaPx(g, x, y, .03, .03, 1.4, '#2E3A34', { izq: '#3E4A44', borde: null });
  const gr = g.createLinearGradient(x - .6, 0, x + .6, 0); gr.addColorStop(0, '#4E5A54'); gr.addColorStop(1, '#1E2622'); g.fillStyle = gr; g.fillRect(x - .45, y - h, .9, h - 1.2);
  g.fillStyle = '#2E3A34'; for (const z of [3, h * .55]) g.fillRect(x - .7, y - z, 1.4, .6); // anillos
  g.strokeStyle = '#2E3A34'; g.lineWidth = .4; g.beginPath(); g.moveTo(x, y - h + 1.6); g.quadraticCurveTo(x + 1.4, y - h + 1.2, x + .9, y - h + .4); g.stroke(); g.beginPath(); g.moveTo(x, y - h + 1.6); g.quadraticCurveTo(x - 1.4, y - h + 1.2, x - .9, y - h + .4); g.stroke(); // volutas
  const vid = [[x - 1.3, y - h], [x + 1.3, y - h], [x + 1.6, y - h - 3.2], [x - 1.6, y - h - 3.2]];
  capturarQuad(g, vid);
  const lg = g.createLinearGradient(0, y - h - 3.2, 0, y - h); lg.addColorStop(0, '#FBEFC0'); lg.addColorStop(1, '#E8C87A'); rellena(g, vid, lg, '#1E2622', .4);
  g.strokeStyle = '#1E2622'; g.lineWidth = .3; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x, y - h - 3.2); g.stroke(); // montante
  g.fillStyle = '#1E2622'; g.beginPath(); g.moveTo(x - 2, y - h - 3.2); g.lineTo(x + 2, y - h - 3.2); g.lineTo(x, y - h - 4.8); g.closePath(); g.fill(); g.beginPath(); g.arc(x, y - h - 5.1, .4, 0, 7); g.fill(); // caperuza
}
// Rueda hidráulica en un plano vertical a lo largo de r (de canto hacia el río).
function rueda(g, cx, cy, R) {
  const u = [-R * .82, R * .41], v = [0, -R], pt = a => [cx + u[0] * Math.cos(a) + v[0] * Math.sin(a), cy + u[1] * Math.cos(a) + v[1] * Math.sin(a)];
  g.strokeStyle = K.maderaOsc; g.lineWidth = 1.2; g.beginPath(); for (let k = 0; k <= 24; k++) { const p = pt(k / 24 * Math.PI * 2); k ? g.lineTo(...p) : g.moveTo(...p); } g.stroke();
  g.lineWidth = .6; for (let k = 0; k < 8; k++) { const p = pt(k / 8 * Math.PI * 2); g.beginPath(); g.moveTo(cx, cy); g.lineTo(...p); g.stroke(); }
  g.strokeStyle = MADERA; g.lineWidth = 1.4; for (let k = 0; k < 12; k++) { const p = pt(k / 12 * Math.PI * 2), q = pt(k / 12 * Math.PI * 2 + .12); g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); }
  g.fillStyle = 'rgba(160,200,215,.65)'; for (let k = 0; k < 4; k++) { const p = pt(-1.2 - k * .25); g.beginPath(); g.ellipse(p[0] + 1, p[1] + 1.5, .7, 1.4, 0, 0, 7); g.fill(); }
}
function sacos(g, x, y) { for (const [dx, dy, c] of [[0, 0, '#C9B48A'], [4, 1.5, '#BFA87C'], [2, -2.8, '#D2BE95']]) { g.fillStyle = c; g.beginPath(); g.ellipse(x + dx, y + dy, 2.4, 1.8, .2, 0, 7); g.fill(); g.strokeStyle = 'rgba(90,60,35,.5)'; g.lineWidth = .3; g.stroke(); } }
// Patios y jardines (identidad de cada obra).
// Árbol de plaza o de patio (samán, mango): tronco que se abre en la raíz y se bifurca, con tres tonos; copa
// armada con racimos de hojas en punta, oscuros por dentro y abajo a la derecha, con luz arriba a la izquierda
// (antes eran cuatro bolas lisas).
function arbolito(g, x, y, s = 1, col = '#5E8B42') {
  const R = mulberry(Math.round(x * 7 + y * 13 + s * 100));
  sombraPie(g, x + 3 * s, y, 9 * s, 2.8 * s, .22);
  const tr = g.createLinearGradient(x - 1.4 * s, 0, x + 1.4 * s, 0); tr.addColorStop(0, '#8A6A4A'); tr.addColorStop(.5, '#6B4A33'); tr.addColorStop(1, '#4A3222');
  g.fillStyle = tr; g.beginPath(); g.moveTo(x - 2 * s, y); g.quadraticCurveTo(x - 1 * s, y - 1.5 * s, x - .9 * s, y - 7 * s); g.lineTo(x - 2.6 * s, y - 11 * s); g.lineTo(x - 1.8 * s, y - 11.4 * s); g.lineTo(x, y - 8.4 * s); g.lineTo(x + 1.6 * s, y - 11.6 * s); g.lineTo(x + 2.4 * s, y - 11.2 * s); g.lineTo(x + .9 * s, y - 7 * s); g.quadraticCurveTo(x + 1 * s, y - 1.5 * s, x + 2.2 * s, y); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(30,20,12,.35)'; g.lineWidth = .3; g.beginPath(); g.moveTo(x + .3 * s, y - .5); g.lineTo(x + .4 * s, y - 7 * s); g.stroke();
  const osc = mezcla(col, '#1A2A14', .32), luz = mezcla(col, '#E8F0B0', .4);
  const racimos = [[-4.2, -13.5, 5], [4, -14, 5], [0, -18.5, 5.6], [-1.5, -12.5, 4.4], [2.5, -17, 4.2], [-3.4, -17.4, 4]];
  for (const [dx, dy, r] of racimos) { g.fillStyle = osc; g.beginPath(); g.ellipse(x + (dx + .6) * s, y + (dy + .6) * s, r * .85 * s, r * .7 * s, 0, 0, 7); g.fill(); }
  for (const [dx, dy, r] of racimos) {
    const cx = x + dx * s, cy = y + dy * s, n = 14;
    for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2 + R() * .4, d = r * (.35 + R() * .5) * s, hx = cx + Math.cos(a) * d, hy = cy + Math.sin(a) * d * .8, arriba = Math.cos(a - 3.9) * .5 + .5; hojaP(g, hx, hy, a + (R() - .5) * .5, (2 + R() * 1.4) * s, .75 * s, mezcla(osc, col, .35 + arriba * .65), false); }
    for (let k = 0; k < 4; k++) { const a = -2.4 + R() * 1.2, hx = cx + Math.cos(a) * r * .45 * s, hy = cy + Math.sin(a) * r * .4 * s; hojaP(g, hx, hy, a, 1.8 * s, .6 * s, luz, false); }
  }
}
function rayuela(g, r, c) {
  g.save(); g.strokeStyle = 'rgba(250,245,230,.85)'; g.lineWidth = .5;
  for (let k = 0; k < 5; k++) { const q = [P(r, c + k * .05), P(r, c + (k + 1) * .05), P(r + .06, c + (k + 1) * .05), P(r + .06, c + k * .05)]; poli(g, q); g.stroke(); }
  g.restore();
}
function jardin(g, F) {
  rellena(g, [P(F.f + .04, F.a), P(F.f + .04, F.b), P(F.f + .14, F.b), P(F.f + .14, F.a)], '#8FAE6A', null);
  for (let k = 0; k < 7; k++) { const p = P(F.f + .09, F.a + .06 + k * (F.b - F.a - .12) / 6); g.fillStyle = k % 2 ? '#4E7A3A' : '#5E8B42'; g.beginPath(); g.ellipse(p[0], p[1] - 1.6, 2.2, 1.6, 0, 0, 7); g.fill(); g.fillStyle = ['#D8433A', '#F4EFE4', '#E7B23C'][k % 3]; g.beginPath(); g.arc(p[0] - .5, p[1] - 2.6, .55, 0, 7); g.fill(); }
}

// ---------- Las obras cambian con las épocas (pedido de Juan, 6 de octubre) ----------
// e: 0 bahareque y paja, 1 tapia y teja (la colonial), 2 ladrillo (la república), 3 concreto (lo moderno).
// Cada obra cambia sus materiales con la época y, además, algo propio: la escuela rural se vuelve colegio, el
// embarcadero de guadua se vuelve muelle de vapor y luego de lanchas, la empalizada se vuelve cuartel de piedra.
function epoca(e, op = {}) {
  if (e === 0) return { e, muro: op.muro0 || '#EDE4D2', zocalo: op.zocalo0 === undefined ? '#8A6A48' : op.zocalo0, techo: MAT[op.techo0 || 'paja'], vent: {}, carp: '#6E4529' };
  if (e === 2) return { e, muro: op.muro2 || K.ladrillo, zocalo: op.zocalo2 === undefined ? '#5A3A2A' : op.zocalo2, ladrillo: !op.muro2, techo: MAT[op.techo2 || 'tejaParda'], vent: { marco: '#F4EEE2' }, carp: op.carp || '#2E2A28' };
  if (e === 3) return { e, muro: op.muro3 || '#E4DED2', zocalo: op.zocalo3 === undefined ? '#8A8478' : op.zocalo3, plano: true, techo: null, vent: { vidrio: '#7FA6BC', marco: '#F4F1E8', postigos: false }, carp: '#5E6670' };
  return { e, muro: op.muro, zocalo: op.zocalo, techo: MAT[op.techo || 'teja'], vent: {}, carp: op.carp || '#3E6B4A' };
}
// Techo según la época: azotea plana con pretil, tanque y antena en el concreto; si no, dos o cuatro aguas.
function techoDe(g, F, rh, E, cuatro = false, extra = {}) {
  if (E.plano) return pretil(g, F, E.muro);
  return cuatro ? cuatroAguas(g, F, rh, { ...E.techo, ...extra }) : dosAguas(g, F, rh, { ...E.techo, ...extra });
}
function murosDe(g, F, E) { muros(g, F, E.muro, E.zocalo, { ladrillo: E.ladrillo }); if (E.e === 0) bahareque(g, F); }
// Bahareque: la cal caída deja ver la caña y el barro en algunos sitios.
function bahareque(g, F) {
  for (const [cara, u, z] of [['izq', .12, .55], ['der', .7, .35], ['izq', .86, .3]]) {
    const c = F.en(cara, u, F.H * z); g.fillStyle = '#B49A72'; g.beginPath(); g.ellipse(c[0], c[1], 2.2, 1.4, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(110,80,50,.6)'; g.lineWidth = .3; for (let j = -1; j <= 1; j++) { g.beginPath(); g.moveTo(c[0] - 2, c[1] + j * .6); g.lineTo(c[0] + 2, c[1] + j * .6); g.stroke(); }
  }
}
// Ventanas por piso a lo largo de una cara.
function fila(g, F, cara, n, z, ancho, alto, E, u0 = .08, u1 = .92) { for (let k = 0; k < n; k++) ventana(g, F, cara, u0 + (k + .5) * (u1 - u0) / n, z, ancho, alto, E.carp, E.vent); }
// Vidrio con su marco, montantes, el interior oscuro abajo, el cielo reflejado arriba y un brillo en diagonal
// (pulido de la tanda A: antes era un solo color plano). La cara de la derecha va en sombra.
function vidrio(g, F, cara, u0, u1, z0, z1, op = {}) {
  const q = [F.en(cara, u0, z0), F.en(cara, u1, z0), F.en(cara, u1, z1), F.en(cara, u0, z1)], sombra = cara === 'der';
  capturarQuad(g, q);
  const gr = g.createLinearGradient(0, q[0][1], 0, q[3][1]);
  gr.addColorStop(0, sombra ? '#3E5A6E' : '#4E6E84'); gr.addColorStop(.55, sombra ? '#5E84A0' : '#7FA8C2'); gr.addColorStop(1, sombra ? '#86A8BE' : '#B8D4E2');
  rellena(g, q, gr, op.marco || '#E8ECEC', .7);
  g.save(); poli(g, q); g.clip();
  g.globalAlpha = sombra ? .12 : .22; g.fillStyle = '#FFFFFF'; const a = F.en(cara, u0 + (u1 - u0) * .15, z0), b = F.en(cara, u0 + (u1 - u0) * .35, z0), c = F.en(cara, u0 + (u1 - u0) * .55, z1), d = F.en(cara, u0 + (u1 - u0) * .35, z1); poli(g, [a, b, c, d]); g.fill(); // brillo en diagonal
  g.globalAlpha = .6; g.strokeStyle = op.marco || '#E8ECEC'; g.lineWidth = .4;
  const n = op.montantes ?? Math.max(1, Math.round((u1 - u0) / .09)); for (let k = 1; k < n; k++) { const u = u0 + (u1 - u0) * k / n, m0 = F.en(cara, u, z0), m1 = F.en(cara, u, z1); g.beginPath(); g.moveTo(...m0); g.lineTo(...m1); g.stroke(); }
  if (z1 - z0 > 4) { const m0 = F.en(cara, u0, z0 + (z1 - z0) * .66), m1 = F.en(cara, u1, z0 + (z1 - z0) * .66); g.beginPath(); g.moveTo(...m0); g.lineTo(...m1); g.stroke(); }
  g.restore();
  { const dz = Math.min(1, (z1 - z0) * .18); g.fillStyle = 'rgba(20,24,30,.4)'; poli(g, [q[3], q[2], F.en(cara, u1, z1 - dz), F.en(cara, u0, z1 - dz)]); g.fill(); g.fillStyle = 'rgba(20,24,30,.25)'; poli(g, [F.en(cara, u1 - .015, z0), q[1], q[2], F.en(cara, u1 - .015, z1)]); g.fill(); } // el vidrio va hundido: sombra del dintel y del marco
  rellena(g, [F.en(cara, u0 - .01, z0 - .5), F.en(cara, u1 + .01, z0 - .5), F.en(cara, u1 + .01, z0), F.en(cara, u0 - .01, z0)], sombra ? '#BDB8AC' : '#ECE8DE', null); // alféizar
  g.fillStyle = 'rgba(40,30,20,.14)'; poli(g, [F.en(cara, u0, z0 - .5), F.en(cara, u1, z0 - .5), F.en(cara, u1, z0 - 1.8), F.en(cara, u0, z0 - 1.8)]); g.fill(); // sombra del alféizar
}
// Sombra bajo el alero o el pretil sobre las dos caras, y la mugre que sube del suelo (los años en el muro).
function aleroYdesgaste(g, F, alto = 2.4) {
  for (const cara of ['izq', 'der']) {
    const a = F.en(cara, 0, F.H), b = F.en(cara, 1, F.H), gr = g.createLinearGradient(0, a[1], 0, a[1] + alto * 1.2);
    gr.addColorStop(0, 'rgba(40,30,20,.32)'); gr.addColorStop(1, 'rgba(40,30,20,0)');
    rellena(g, [a, b, F.en(cara, 1, F.H - alto), F.en(cara, 0, F.H - alto)], gr, null);
    const c = F.en(cara, 0, 0), d = F.en(cara, 1, 0), gr2 = g.createLinearGradient(0, c[1], 0, c[1] - 3);
    gr2.addColorStop(0, 'rgba(70,55,35,.28)'); gr2.addColorStop(1, 'rgba(70,55,35,0)');
    rellena(g, [c, d, F.en(cara, 1, 3), F.en(cara, 0, 3)], gr2, null);
  }
}
function franjasVidrio(g, F, pisos) { for (let p = 0; p < pisos; p++) { const z = 3 + p * 9.5; for (const cara of ['izq', 'der']) vidrio(g, F, cara, .06, .94, z, z + 5.5); } }
function carro(g, x, y, col = '#F4F1E8', franja = '#B9442F') {
  g.save(); g.globalAlpha = .22; g.fillStyle = '#2A2A1E'; g.beginPath(); g.ellipse(x + 1, y + .5, 8, 2.4, 0, 0, 7); g.fill(); g.restore();
  rellena(g, [[x - 7, y - 1], [x + 5, y + 2.5], [x + 5, y - 2], [x - 7, y - 5.5]], col); rellena(g, [[x - 7, y - 5.5], [x + 5, y - 2], [x + 7.5, y - 3.2], [x - 4.5, y - 6.8]], mezcla(col, '#000000', .1));
  rellena(g, [[x - 5, y - 5.6], [x + 1, y - 3.8], [x + 2, y - 7], [x - 3.6, y - 8.6]], '#7FA6BC');
  g.fillStyle = franja; g.fillRect(x - 7, y - 3.4, 12, 1);
  g.fillStyle = '#1E1A18'; for (const dx of [-4.5, 3]) { g.beginPath(); g.ellipse(x + dx, y + (dx + 7) * .3 - .6, 1.4, 1.4, 0, 0, 7); g.fill(); }
}
function cancha(g, r, c) { const q = [P(r, c), P(r, c + .36), P(r + .2, c + .36), P(r + .2, c)]; rellena(g, q, '#B9A27C', null); g.save(); g.strokeStyle = 'rgba(250,245,230,.85)'; g.lineWidth = .45; poli(g, q); g.stroke(); g.beginPath(); g.moveTo(...P(r, c + .18)); g.lineTo(...P(r + .2, c + .18)); g.stroke(); g.restore(); }
function antena(g, x, y, h = 16) { g.strokeStyle = '#6E6E6E'; g.lineWidth = .6; g.beginPath(); g.moveTo(x - 2, y); g.lineTo(x, y - h); g.lineTo(x + 2, y); g.moveTo(x - 1.2, y - h * .45); g.lineTo(x + 1.2, y - h * .45); g.stroke(); g.fillStyle = '#B9442F'; g.beginPath(); g.arc(x, y - h, .8, 0, 7); g.fill(); }

// ---------- Obras ----------
function escuela(g, e) {
  const E = epoca(e, { muro: '#F3E2A0', zocalo: '#3E6B4A', techo: 'zincRojo', muro3: '#F0D98A', zocalo3: '#3E6B4A' });
  const H = [13, 15, 24, 32][e], F = caras(.82, .44, H, -.08);
  sombraCasa(g, F);
  if (e === 3) cancha(g, F.f + .1, F.a + .1); else rayuela(g, F.f + .2, F.a + .55);
  arbolito(g, ...P(F.t + .05, F.a - .06), 1, '#4E7A3A'); // el mango de la escuela
  murosDe(g, F, E);
  if (e === 3) franjasVidrio(g, F, 3); else { puerta(g, F, 'izq', .5, .14, 10, E.carp, e < 2); fila(g, F, 'izq', 4, 4, .08, 6, E, .1, .9); ventana(g, F, 'der', .5, 4, .16, 6, E.carp, E.vent); if (e === 2) { fila(g, F, 'izq', 5, 14, .07, 6.5, E); ventana(g, F, 'der', .5, 14, .16, 6.5, E.carp, E.vent); balcon(g, F, .1, .9, 13.5, .1, '#2E2A28'); } }
  if (e === 3) puerta(g, F, 'izq', .5, .16, 8, '#3E6B4A', false);
  techoDe(g, F, 10, E, false, e < 2 ? { sale: .2 } : {});
  if (e < 2) { g.strokeStyle = K.maderaOsc; g.lineWidth = 1.2; for (const u of [.03, .35, .65, .97]) { const c = F.a + (F.b - F.a) * u, p = P(F.f + .18, c, 0), q = P(F.f + .18, c, H - 1.8); g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); } }
  if (e === 0) { const p = P(F.f + .3, F.b + .06); g.strokeStyle = K.maderaOsc; g.lineWidth = 1; g.beginPath(); g.moveTo(p[0] - 3, p[1]); g.lineTo(p[0] - 3, p[1] - 12); g.lineTo(p[0] + 3, p[1] - 12); g.lineTo(p[0] + 3, p[1]); g.stroke(); g.fillStyle = '#C9A24A'; g.beginPath(); g.moveTo(p[0] - 1.6, p[1] - 8); g.quadraticCurveTo(p[0], p[1] - 12.4, p[0] + 1.6, p[1] - 8); g.fill(); } // campana colgada de una horqueta
  else if (e < 3) { const ep = P((F.f + F.t) / 2, F.b, H + 9); rellena(g, [[ep[0] - 3.5, ep[1] + 4], [ep[0] + 3.5, ep[1] + 4], [ep[0] + 3.5, ep[1] - 6], [ep[0], ep[1] - 10], [ep[0] - 3.5, ep[1] - 6]], e === 2 ? K.ladrillo : K.cal); g.fillStyle = '#3A2A1E'; g.beginPath(); g.ellipse(ep[0], ep[1] - 3, 1.8, 2.6, 0, 0, 7); g.fill(); g.fillStyle = '#C9A24A'; g.beginPath(); g.moveTo(ep[0] - 1.3, ep[1] - 1.4); g.quadraticCurveTo(ep[0], ep[1] - 5.2, ep[0] + 1.3, ep[1] - 1.4); g.fill(); }
  if (e >= 2) letrero(g, F, .5, e === 3 ? 9 : 11, '#3E6B4A', e === 3 ? 'COLEGIO' : 'ESCUELA');
  const b = P(F.f + .32, F.a + .06); bandera(g, b[0], b[1], 22, TRICOLOR);
  if (e < 2) { const pz = P(F.f + .06, F.a + .62, 5); rellena(g, [[pz[0] - 3, pz[1]], [pz[0] + 3, pz[1] + 1.5], [pz[0] + 3, pz[1] - 2.5], [pz[0] - 3, pz[1] - 4]], '#2E4A3A', K.contorno, .3); }
}
function hospital(g, e) {
  const E = epoca(e, { muro: '#F7F4EC', zocalo: '#2F5D8A', techo: 'pizarra', techo0: 'tejaVieja', techo2: 'pizarra', muro3: '#F4F2EC', zocalo3: '#2F5D8A' });
  const H = [14, 24, 24, 32][e], F = caras(.86, .42, H, -.06);
  sombraCasa(g, F); jardin(g, F);
  murosDe(g, F, E);
  if (e === 0) { puerta(g, F, 'izq', .5, .14, 10, '#2F5D8A'); fila(g, F, 'izq', 4, 4, .07, 6, E, .08, .92); ventana(g, F, 'der', .5, 4, .16, 6, E.carp, E.vent); }
  else if (e === 3) { franjasVidrio(g, F, 3); puerta(g, F, 'izq', .5, .18, 8, '#4E7FA0', false); }
  else { arcada(g, F, 'izq', 6, 0, 8.5, .04, .96, e === 2 ? '#3A2A22' : '#5A4A3C'); fila(g, F, 'izq', 6, 14, .06, 6, { ...E, carp: '#2F5D8A' }, .04, .96); arcada(g, F, 'der', 2, 0, 8.5, .1, .9, '#4A3A2C'); ventana(g, F, 'der', .5, 14, .14, 6, '#2F5D8A', E.vent); }
  techoDe(g, F, e === 0 ? 9 : 11, E);
  if (e === 1 || e === 2) { const a = F.en('izq', .4, H), b = F.en('izq', .6, H), m = F.en('izq', .5, H + 10); rellena(g, [a, b, [b[0], b[1] - 3], m, [a[0], a[1] - 3]], e === 2 ? K.ladrillo : K.cal); cruz(g, m[0], m[1], .8); } // capilla
  const c = F.en('izq', .5, e === 0 ? 12.4 : e === 3 ? 10 : 27.5); g.fillStyle = '#B9442F'; g.fillRect(c[0] - .6, c[1] - 2, 1.2, 4); g.fillRect(c[0] - 2, c[1] - .6, 4, 1.2);
  if (e === 3) { const h = P((F.f + F.t) / 2, (F.a + F.b) / 2 - .12, H + 2); g.strokeStyle = '#F4F1E8'; g.lineWidth = .8; g.beginPath(); g.ellipse(h[0], h[1], 6, 3, 0, 0, 7); g.stroke(); g.save(); g.fillStyle = '#F4F1E8'; g.font = 'bold 4px sans-serif'; g.textAlign = 'center'; g.fillText('H', h[0], h[1] + 1.4); g.restore(); const p = P(F.f + .24, F.b - .1); carro(g, p[0], p[1]); } // helipuerto y ambulancia
}
function taller(g, e) {
  // Horno de ladrillo con chimenea (atrás) y ramada abierta con el banco de trabajo; la ramada cambia de techo.
  const Hn = caras(.3, .3, 9, -.22, .2);
  rellena(g, Hn.izq, '#B5654A'); rellena(g, Hn.der, '#97503A'); hiladas(g, Hn);
  const cx = P(-.22, .2, 9); cupula(g, cx[0], cx[1] + 2, 9.5, 6, '#A85A40', false);
  rellena(g, [[9, -3], [13.5, -1], [13.5, -34], [9, -36]], '#9E5A44'); rellena(g, [[8.5, -36], [14, -33.4], [14, -35.4], [8.5, -38]], '#5A3A2C'); // chimenea: el humo sale de su boca
  hueco(g, Hn, 'izq', .3, .7, 0, 5, '#3A1E14', true); g.fillStyle = 'rgba(240,140,50,.8)'; const fu = Hn.en('izq', .5, 1.6); g.beginPath(); g.ellipse(fu[0], fu[1], 1.6, 1, 0, 0, 7); g.fill();
  const R = caras(.6, .44, 12, .12, -.1), poste = e >= 2 ? '#4A4A4A' : K.maderaOsc;
  rellena(g, [P(R.f, R.a), P(R.f, R.b), P(R.t, R.b), P(R.t, R.a)], e === 3 ? '#B8B2A6' : '#BFA87C', null);
  for (const [r, c] of [[R.t, R.a], [R.t, R.b]]) { const p = P(r, c), q = P(r, c, 12); g.strokeStyle = poste; g.lineWidth = 1.2; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); }
  const bn = P(.12, -.1, 0); rellena(g, [[bn[0] - 7, bn[1] - 3], [bn[0] + 6, bn[1] + 3.5], [bn[0] + 6, bn[1] + 1.5], [bn[0] - 7, bn[1] - 5]], e >= 2 ? '#8A8E92' : K.maderaLuz, K.contorno, .3);
  g.strokeStyle = poste; g.lineWidth = .7; for (const [dx, dy] of [[-6, -3], [5, 3]]) { g.beginPath(); g.moveTo(bn[0] + dx, bn[1] + dy - 1.5); g.lineTo(bn[0] + dx, bn[1] + dy + 2); g.stroke(); }
  for (const [dx, c] of [[-3, '#B5683A'], [0, '#C98A50'], [3, '#A55A30']]) { g.fillStyle = c; g.beginPath(); g.ellipse(bn[0] + dx, bn[1] - 5 + dx * .45, 1.3, 1.8, 0, 0, 7); g.fill(); }
  const lena = P(R.f - .04, R.b + .06); for (let k = 0; k < 4; k++) { g.strokeStyle = k % 2 ? '#7A5536' : '#5E4129'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(lena[0] - 4, lena[1] - k * 1.2); g.lineTo(lena[0] + 3, lena[1] - k * 1.2 + 2); g.stroke(); }
  for (const [r, c] of [[R.f, R.a], [R.f, R.b]]) { const p = P(r, c), q = P(r, c, 12); g.strokeStyle = poste; g.lineWidth = 1.3; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); }
  const T = caras(.6, .44, 0, .12, -.1, 12); dosAguas(g, T, 7, { hastial: e >= 2 ? '#8A8E92' : '#8A5A36', ...MAT[['paja', 'zincOxido', 'zinc', 'zinc'][e]] });
}
function recaudo(g, e) {
  const E = epoca(e, { muro: PIEDRA, zocalo: null, techo: 'tejaVieja', techo0: 'tejaVieja', muro3: '#DCE0E2' });
  const F = caras(.5, .5, e === 3 ? 26 : 18, -.04);
  sombraCasa(g, F); murosDe(g, F, E); if (e === 1) sillares(g, F);
  if (e === 3) { franjasVidrio(g, F, 2); puerta(g, F, 'izq', .5, .2, 8, '#4E7FA0', false); letrero(g, F, .5, 21.5, '#2F5D8A', 'IMPUESTOS'); }
  else {
    puerta(g, F, 'izq', .5, .2, 11, '#4A2D1A', true);
    g.fillStyle = '#2E2420'; for (const z of [3, 6, 9]) { const a = F.en('izq', .41, z), b = F.en('izq', .59, z); g.fillRect(Math.min(a[0], b[0]), Math.min(a[1], b[1]) - .3, Math.abs(b[0] - a[0]), .6 + Math.abs(b[1] - a[1])); }
    for (const u of [.17, .83]) ventana(g, F, 'izq', u, 7, .1, 6, '#3A3A3A', { ...E.vent, postigos: false });
    ventana(g, F, 'der', .5, 7, .14, 6, '#3A3A3A', { ...E.vent, postigos: false });
  }
  techoDe(g, F, 9, E, true);
  if (e === 1) escudo(g, ...F.en('izq', .5, 15.2), .9);
  if (e === 2) letrero(g, F, .5, 14.4, '#5A3A2A', 'RENTAS');
  if (e < 3) {
    const p = F.en('izq', .82, 13); g.strokeStyle = '#2E2A28'; g.lineWidth = .6; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0] + 5, p[1] + 2.5); g.moveTo(p[0] + 3.5, p[1] + 1.8); g.lineTo(p[0] + 3.5, p[1] + 4); g.moveTo(p[0] + 1.5, p[1] + 4); g.lineTo(p[0] + 5.5, p[1] + 4); g.stroke();
    g.fillStyle = '#C9A24A'; for (const dx of [1.5, 5.5]) { g.beginPath(); g.ellipse(p[0] + dx, p[1] + 5, 1.2, .5, 0, 0, 7); g.fill(); }
    const s = P(F.f + .14, F.a + .08); sacos(g, s[0], s[1]);
    const c = P(F.f + .14, F.b - .06); rellena(g, [[c[0] - 4, c[1] - 1], [c[0] + 3, c[1] + 2.5], [c[0] + 3, c[1] - 1.5], [c[0] - 4, c[1] - 5]], '#6E4529', K.contorno, .3); rellena(g, [[c[0] - 4, c[1] - 5], [c[0] + 3, c[1] - 1.5], [c[0] + 5, c[1] - 2.5], [c[0] - 2, c[1] - 6]], '#8A5A36', K.contorno, .3);
  }
}
function biblioteca(g, e) {
  const E = epoca(e, { muro: '#E6BFB0', zocalo: '#7A2A2A', techo: 'vidriada', techo0: 'tejaVieja', techo2: 'vidriada', muro3: '#EAD2C8' });
  const H = e === 0 ? 15 : e === 3 ? 30 : 24, F = caras(.62, .56, H, -.04);
  sombraCasa(g, F); arbolito(g, ...P(F.f + .16, F.b + .04), .85, '#5E8B42'); bancoMadera(g, ...P(F.f + .2, F.a + .2));
  murosDe(g, F, E);
  if (e === 3) { franjasVidrio(g, F, 3); puerta(g, F, 'izq', .5, .2, 8, '#4E7FA0', false); }
  else {
    hueco(g, F, 'izq', .4, .6, 0, 11, '#5A3A26', true);
    for (const u of [.15, .85]) hueco(g, F, 'izq', u - .06, u + .06, 3, 10, '#3A2A1E', true);
    if (H > 18) { for (const u of [.15, .5, .85]) hueco(g, F, 'izq', u - .06, u + .06, 14, 20, '#3A2A1E', true); balcon(g, F, .38, .62, 13.5, .1, '#2E2A28'); }
    for (const u of [.3, .7]) { hueco(g, F, 'der', u - .07, u + .07, 3, 10, '#3A2A1E', true); if (H > 18) hueco(g, F, 'der', u - .07, u + .07, 14, 20, '#3A2A1E', true); }
  }
  techoDe(g, F, 10, E, true);
  if (e >= 1) { const c = P(-.04, 0, H + 10 * (E.plano ? .3 : 1)); rellena(g, [[c[0] - 4, c[1] + 4], [c[0] + 4, c[1] + 4], [c[0] + 4, c[1] - 2], [c[0] - 4, c[1] - 2]], E.plano ? '#9DBCCC' : K.cal); for (const dx of [-2, 0, 2]) { g.fillStyle = '#3A2A1E'; g.fillRect(c[0] + dx - .5, c[1] - 1, 1, 3.4); } cupula(g, c[0], c[1] - 2, 4.6, 5, E.plano ? '#5E7F6E' : '#B9552F'); } // linterna (de vidrio en lo moderno)
  const l = F.en('izq', .5, e === 3 ? 9.5 : 12.6); g.fillStyle = '#F7F1E3'; g.beginPath(); g.moveTo(l[0] - 3, l[1]); g.quadraticCurveTo(l[0] - 1.5, l[1] - 1.6, l[0], l[1] - .6); g.quadraticCurveTo(l[0] + 1.5, l[1] - 1.6, l[0] + 3, l[1]); g.lineTo(l[0] + 3, l[1] + 1.2); g.lineTo(l[0] - 3, l[1] + 1.2); g.fill(); g.strokeStyle = '#8E2F22'; g.lineWidth = .4; g.stroke();
}
function teatro(g, e) {
  const muro = [OCRE, OCRE, '#E9C98C', '#E8E2D6'][e];
  const F = caras(.74, .7, e === 0 ? 18 : 26, -.04), Ht = F.H;
  sombraCasa(g, F);
  const S = caras(.6, .5, Ht - 2, -.12); dosAguas(g, S, 10, { hastial: '#D9B878', ...MAT[['paja', 'teja', 'zinc', 'zinc'][e]] });
  muros(g, F, muro, e === 3 ? '#5E6670' : '#8E6A3A');
  arcada(g, F, 'izq', 3, 0, 11, .08, .92, e === 3 ? '#3A3A44' : '#5A3A26');
  if (Ht > 20) { for (let k = 0; k < 3; k++) { const u = .08 + (k + .5) * .84 / 3; hueco(g, F, 'izq', u - .07, u + .07, 15, 22, '#3A2A1E', true); } balcon(g, F, .08, .92, 14.5, .08, '#2E2A28'); }
  arcada(g, F, 'der', 3, 4, 8, .1, .9, '#5A3A26');
  const a = F.en('izq', 0, Ht), b = F.en('izq', 1, Ht), d = F.en('der', 1, Ht);
  rellena(g, [a, b, [b[0], b[1] - 3], [a[0], a[1] - 3]], mezcla(muro, '#FFFFFF', .2)); rellena(g, [b, d, [d[0], d[1] - 3], [b[0], b[1] - 3]], mezcla(muro, '#000000', .12));
  g.strokeStyle = 'rgba(90,60,30,.5)'; g.lineWidth = .4; for (let k = 1; k < 14; k++) { const p = F.en('izq', k / 14, Ht + .4); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0], p[1] - 2.2); g.stroke(); }
  const m = F.en('izq', .5, Ht + 3); rellena(g, [[m[0] - 7, m[1] + 4], [m[0] + 7, m[1] + 4], [m[0] + 5, m[1] - 2], [m[0], m[1] - 5], [m[0] - 5, m[1] - 2]], mezcla(muro, '#FFFFFF', .2));
  g.strokeStyle = '#8E6A3A'; g.lineWidth = .6; g.beginPath(); g.moveTo(m[0] - 1.6, m[1] + 2); g.quadraticCurveTo(m[0] - 2.4, m[1] - 2, m[0], m[1] - 1.6); g.quadraticCurveTo(m[0] + 2.4, m[1] - 2, m[0] + 1.6, m[1] + 2); g.closePath(); g.stroke(); // lira
  if (e >= 2) { // marquesina con su letrero (luminoso en lo moderno) y carteles
    const z = 12; rellena(g, [F.en('izq', .2, z), F.en('izq', .8, z), [F.en('izq', .8, z)[0] - 3, F.en('izq', .8, z)[1] + 4], [F.en('izq', .2, z)[0] - 3, F.en('izq', .2, z)[1] + 4]], e === 3 ? '#2E2A28' : '#5A3A26');
    const t = F.en('izq', .5, z + 2.4); rellena(g, [[t[0] - 9, t[1] + 2.6], [t[0] + 9, t[1] + 7], [t[0] + 9, t[1] + 3], [t[0] - 9, t[1] - 1.4]], e === 3 ? '#F2D27A' : '#E7C76B', K.contorno, .3);
    for (const u of [.3, .7]) { const p = F.en('der', u, 4); rellena(g, [[p[0] - 2, p[1]], [p[0] + 2, p[1] - 2], [p[0] + 2, p[1] - 8], [p[0] - 2, p[1] - 6]], u < .5 ? '#B9442F' : '#2F6E8E', K.contorno, .3); }
  }
  for (const u of [0, 1]) { const p = F.en('izq', u, 0); farol(g, p[0] + (u ? -3 : 3), p[1] + 5, 11); }
}
function policia(g, e, h) {
  const E = h === 2 ? epoca(2, { zocalo2: '#4E5A34', techo2: 'zinc' }) : epoca(e, { muro: '#F4F1E8', zocalo: '#4E5A34', techo: 'zincVerde', techo0: 'paja', techo2: 'zincVerde', muro2: '#F4F1E8', zocalo2: '#4E5A34', muro3: '#EFF1EA', zocalo3: '#4E5A34' });
  const F = caras(.6, .44, e === 3 ? 24 : 15, -.08);
  sombraCasa(g, F); murosDe(g, F, E);
  for (const cara of ['izq', 'der']) rellena(g, [F.en(cara, 0, 8), F.en(cara, 1, 8), F.en(cara, 1, 9.4), F.en(cara, 0, 9.4)], '#4E5A34', null); // franja verde
  puerta(g, F, 'izq', .4, .15, 10, e === 3 ? '#4E5A34' : '#2F5D8A', e < 2); ventana(g, F, 'izq', .78, 4, .1, 6, '#2F5D8A', E.vent); ventana(g, F, 'der', .5, 4, .16, 6, '#2F5D8A', E.vent);
  if (e === 3) { fila(g, F, 'izq', 3, 14, .1, 6, E); ventana(g, F, 'der', .5, 14, .16, 6, '#2F5D8A', E.vent); }
  techoDe(g, F, 9, E);
  letrero(g, F, .4, 11.5, '#2F5D8A', 'POLICÍA');
  const G = caras(.13, .13, 12, F.f + .14, F.a - .02);
  if (e === 0) { g.strokeStyle = '#8FAE4A'; g.lineWidth = 1.2; for (const [r, c] of [[G.f, G.a], [G.f, G.b], [G.t, G.b]]) { const p = P(r, c), q = P(r, c, 10); g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); } piramide(g, { ...G, H: 10 }, 5, MAT.paja.teja); } // garita de guadua y paja
  else { muros(g, G, '#E8E2D2', '#4E5A34'); hueco(g, G, 'izq', .2, .8, 0, 8, '#3A2A1E'); piramide(g, G, 5, '#4E5A34'); }
  const f = P(F.f + .12, F.b + .04); farol(g, f[0], f[1], 13);
  if (e === 3) { const p = P(F.f + .26, F.a + .4); carro(g, p[0], p[1], '#E8ECE4', '#4E5A34'); antena(g, ...P(F.t + .1, F.b - .1, F.H + 2), 18); } // patrulla y antena de radio
}
function cuartel(g, e) {
  if (e === 0) { // empalizada de guadua con la casa de mando de paja
    const F = caras(.9, .56, 11, -.04, .02);
    const M = caras(.36, .3, 11, -.12, -.1); muros(g, M, '#EDE4D2', '#8A6A48'); bahareque(g, M); hueco(g, M, 'izq', .4, .6, 0, 8, '#3A2A1E'); dosAguas(g, M, 8, MAT.paja);
    for (const [p, q] of [[[F.f, F.a], [F.f, F.b]], [[F.f, F.b], [F.t, F.b]]]) for (let k = 0; k <= 22; k++) { const t = k / 22, r = p[0] + (q[0] - p[0]) * t, c = p[1] + (q[1] - p[1]) * t; if (p[0] === q[0] && t > .58 && t < .74) continue; const a = P(r, c), b = P(r, c, 10 + (k % 2) * 1.2); g.strokeStyle = k % 2 ? '#8FAE4A' : '#7E9A3E'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
    const b = P(F.f - .08, F.a + .08, 0); bandera(g, b[0], b[1], 22, TRICOLOR); return;
  }
  const muro = ['', '#D8C49B', K.ladrillo, '#B8B4AA'][e];
  const F = caras(.9, .56, e === 3 ? 13 : 15, -.04, .02);
  sombraCasa(g, F); muros(g, F, muro, null, { ladrillo: e === 2 }); if (e === 1) sillares(g, F);
  hueco(g, F, 'izq', .58, .76, 0, 11, '#3A2A1E', e < 3); hueco(g, F, 'izq', .59, .67, 0, 10, e === 3 ? '#5E6670' : '#6E4529'); hueco(g, F, 'izq', .67, .75, 0, 10, e === 3 ? '#5E6670' : '#6E4529');
  for (const u of [.12, .24, .36, .88]) hueco(g, F, 'izq', u - .012, u + .012, 6, 11, '#2E2420');
  for (const u of [.3, .7]) hueco(g, F, 'der', u - .02, u + .02, 6, 11, '#2E2420');
  azotea(g, F, mezcla(muro, '#000000', .12));
  if (e < 3) almenas(g, F, muro, 9);
  else { g.strokeStyle = '#5A5A5A'; g.lineWidth = .4; for (const [p, q] of [[F.en('izq', 0, 13.5), F.en('izq', 1, 13.5)], [F.en('der', 0, 13.5), F.en('der', 1, 13.5)]]) { g.beginPath(); for (let k = 0; k <= 30; k++) { const t = k / 30; g.lineTo(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - (k % 2) * 1.2); } g.stroke(); } } // alambre de púas
  if (e < 3) { const T = caras(.22, .22, 26, F.f - .08, F.a + .08); muros(g, T, mezcla(muro, '#000000', .05), null, { ladrillo: e === 2 }); if (e === 1) sillares(g, T); hueco(g, T, 'izq', .35, .65, 17, 21, '#2E2420', true); azotea(g, T, mezcla(muro, '#000000', .15)); almenas(g, T, muro, 3); }
  else { const t = P(F.f - .08, F.a + .08); g.strokeStyle = '#6E6E6E'; g.lineWidth = .9; for (const dx of [-3, 3]) { g.beginPath(); g.moveTo(t[0] + dx, t[1]); g.lineTo(t[0] + dx * .5, t[1] - 26); g.stroke(); } rellena(g, [[t[0] - 4, t[1] - 26], [t[0] + 4, t[1] - 26], [t[0] + 4, t[1] - 31], [t[0] - 4, t[1] - 31]], '#8A8E92'); rellena(g, [[t[0] - 5, t[1] - 31], [t[0] + 5, t[1] - 31], [t[0], t[1] - 34]], '#5E6670'); } // torre de vigilancia
  const b = P(F.f - .08, F.a + .08, e === 3 ? 34 : 28.6); bandera(g, b[0], b[1], 14, TRICOLOR);
  const c = P(F.f + .16, F.a + .36);
  if (e === 3) carro(g, c[0] + 4, c[1], '#6E7A52', '#4E5A34'); // jeep
  else { g.fillStyle = '#3A3A3A'; g.beginPath(); g.ellipse(c[0] - 2, c[1] - 3, 5, 1.6, -.45, 0, 7); g.fill(); g.strokeStyle = K.maderaOsc; g.lineWidth = .9; g.beginPath(); g.ellipse(c[0] + 1, c[1] - 1.6, 1.8, 2, 0, 0, 7); g.stroke(); }
}
function bancoEdificio(g, e) {
  if (e === 3) { // torre de vidrio
    const F = caras(.5, .5, 52, -.04);
    sombraCasa(g, F); muros(g, F, '#C9CDD0', null);
    for (let p = 0; p < 5; p++) for (const cara of ['izq', 'der']) rellena(g, [F.en(cara, .05, 3 + p * 10), F.en(cara, .95, 3 + p * 10), F.en(cara, .95, 10 + p * 10), F.en(cara, .05, 10 + p * 10)], cara === 'izq' ? '#7FA6BC' : '#5E86A0', K.contorno, .25);
    azotea(g, F, '#A8ADB0'); antena(g, ...P(F.t + .1, F.b - .1, 52), 12);
    const l = F.en('izq', .5, 1); rellena(g, [[l[0] - 5, l[1] - 2], [l[0] + 5, l[1] + 3], [l[0] + 5, l[1] - 2], [l[0] - 5, l[1] - 7]], '#2E3A44');
    letrero(g, F, .5, 11.5, '#C9A24A', 'BANCO'); return;
  }
  const muro = ['#EDE4D2', '#F4EEE2', '#E6DCC6'][e];
  const F = caras(.66, .62, e === 0 ? 15 : 24, -.02);
  sombraCasa(g, F); muros(g, F, muro, e === 2 ? '#6E6658' : '#5A3A2A'); if (e === 2) sillares(g, F); if (e === 0) bahareque(g, F);
  for (const u of [.18, .42]) hueco(g, F, 'izq', u - .06, u + .06, 3, 11, '#3A3A3A', true);
  if (F.H > 18) for (const u of [.18, .42]) hueco(g, F, 'izq', u - .05, u + .05, 14, 20, '#3A3A3A', true);
  for (const u of [.3, .7]) { hueco(g, F, 'der', u - .06, u + .06, 3, 11, '#3A3A3A', true); if (F.H > 18) hueco(g, F, 'der', u - .05, u + .05, 14, 20, '#3A3A3A', true); }
  hueco(g, F, 'izq', .74, .96, 0, 11, '#2E2A28', true);
  if (e === 2) {
    for (const u of [.72, .98]) { const p = F.en('izq', u, 0); rellena(g, [[p[0] - 1.3, p[1]], [p[0] + 1.3, p[1]], [p[0] + 1.1, p[1] - 14], [p[0] - 1.1, p[1] - 14]], '#F4EEE2', K.contorno, .35); }
    azotea(g, F, '#CFC5AE');
    const z = F.z0 + F.H; rellena(g, [P(F.f, F.a, z), P(F.f, F.b, z), P(F.f, F.b, z + 2.4), P(F.f, F.a, z + 2.4)], '#F0E8D6'); rellena(g, [P(F.f, F.b, z), P(F.t, F.b, z), P(F.t, F.b, z + 2.4), P(F.f, F.b, z + 2.4)], '#CFC5AE');
    const c = F.en('izq', .85, 26); cupula(g, c[0], c[1], 9, 13, '#5E7F6E');
  } else { cuatroAguas(g, F, 9, e === 0 ? MAT.tejaVieja : MAT.teja); const p = F.en('izq', .85, 13); rellena(g, [[p[0] - 3, p[1]], [p[0] + 3, p[1] + 1.5], [p[0] + 3, p[1] - 3.5], [p[0] - 3, p[1] - 5]], '#3A3A3A', K.contorno, .3); } // casa de cambio con su caja fuerte pintada
  const l = F.en('izq', .3, F.H - 1.5); g.save(); g.fillStyle = '#8A6A2A'; g.font = 'bold 3px serif'; g.textAlign = 'center'; g.fillText(e === 2 ? 'BANCO' : 'CAMBIO', l[0], l[1] + .5); g.restore();
}
function universidad(g, e) {
  const E = epoca(e, { muro: K.cal, zocalo: '#8E2F22', techo: 'teja', techo0: 'tejaVieja', muro3: '#E8E4DA', zocalo3: '#8E2F22' });
  const F = caras(.92, .7, e === 3 ? 30 : 24, -.04);
  sombraCasa(g, F); murosDe(g, F, E);
  if (e === 3) franjasVidrio(g, F, 3);
  else { arcada(g, F, 'izq', 7, 0, 8.5, .03, .97, '#5A4A3C'); balcon(g, F, .03, .97, 12.5, .1); fila(g, F, 'izq', 7, 14, .05, 6, { ...E, carp: e === 2 ? '#F4EEE2' : '#8E2F22' }, .03, .97); arcada(g, F, 'der', 4, 0, 8.5, .05, .95, '#5A4A3C'); fila(g, F, 'der', 4, 14, .08, 6, { ...E, carp: '#8E2F22' }, .05, .95); }
  techoDe(g, F, 12, E);
  const T = caras(.2, .2, 18, F.f - .12, 0, F.H); muros(g, T, e === 2 ? '#F2ECE0' : e === 3 ? '#F4F1E8' : K.cal, null);
  if (e === 0) { hueco(g, T, 'izq', .25, .75, 6, 14, '#2E2420', true); const m = T.en('izq', .5, 10); g.fillStyle = '#C9A24A'; g.beginPath(); g.moveTo(m[0] - 1.5, m[1] + 2); g.quadraticCurveTo(m[0], m[1] - 2.4, m[0] + 1.5, m[1] + 2); g.fill(); piramide(g, T, 8, MAT.tejaVieja.teja); } // colegio mayor: campanario
  else { reloj(g, ...T.en('izq', .5, 11), 3); hueco(g, T, 'der', .3, .7, 8, 14, '#3A2A1E', true); const c = P(F.f - .12, 0, F.H + 18); cupula(g, c[0], c[1] + 2, 6.6, 10, e === 3 ? '#5E7F6E' : '#B9552F'); }
  const b = P(F.f + .28, F.b - .04); bandera(g, b[0], b[1], 20, TRICOLOR);
}
function acueducto(g, e) {
  if (e === 0) { // canal de guadua sobre un caballete de palos cruzados, que vierte en una pila de piedra
    const z = 11, a = (t, h = 0) => P(.05, -.47 + .94 * t, h);
    g.lineCap = 'round'; g.strokeStyle = K.maderaOsc;
    for (let k = 0; k < 5; k++) { const t0 = k / 5, t1 = (k + 1) / 5; g.lineWidth = .9; g.beginPath(); g.moveTo(...a(t0, 1)); g.lineTo(...a(t1, z - 3)); g.moveTo(...a(t1, 1)); g.lineTo(...a(t0, z - 3)); g.stroke(); }
    for (let k = 0; k <= 5; k++) { const t = k / 5; g.lineWidth = 1.7; g.beginPath(); g.moveTo(...a(t, 0)); g.lineTo(...a(t, z - 1.5)); g.stroke(); }
    g.lineWidth = 1.2; g.beginPath(); g.moveTo(...a(0, 4.5)); g.lineTo(...a(1, 4.5)); g.stroke();
    caja(g, .98, .13, 2.8, .05, 0, z - 1.6, '#8FAE4A');
    rellena(g, [P(.05 + .035, -.47, z + 1.25), P(.05 + .035, .47, z + 1.25), P(.05 - .035, .47, z + 1.25), P(.05 - .035, -.47, z + 1.25)], '#7FB3C4', null);
    g.strokeStyle = 'rgba(255,255,255,.65)'; g.lineWidth = .4; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(...a(.08 + k * .2, z + 1.35)); g.lineTo(...a(.15 + k * .2, z + 1.35)); g.stroke(); }
  } else if (e === 3) { // tanque elevado de concreto con su tubería
    const T = caras(.3, .3, 10, -.1, -.1, 22); g.strokeStyle = '#8A8E92'; g.lineWidth = 1.6; for (const [r, c] of [[T.f, T.a], [T.f, T.b], [T.t, T.b]]) { const p = P(r, c), q = P(r, c, 22); g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); }
    muros(g, T, '#D6D2CA', null); azotea(g, T, '#BDB8AE'); letrero(g, T, .5, 4, '#2F5D8A', 'AGUA');
    g.strokeStyle = '#6E7378'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(...P(-.1, .05, 22)); g.lineTo(...P(-.1, .05, 1)); g.lineTo(...P(.3, .4, 1)); g.stroke();
  } else {
    const F = caras(.94, .16, 15, .05, 0), muro = e === 2 ? K.ladrillo : PIEDRA;
    g.save(); g.globalAlpha = .2; g.fillStyle = '#3A2A1C'; poli(g, [P(F.f, F.a), P(F.f + .14, F.a + .2), P(F.f + .14, F.b + .2), P(F.t + .14, F.b + .2), P(F.t, F.b)]); g.fill(); g.restore();
    muros(g, F, muro, null, { ladrillo: e === 2 }); if (e === 1) sillares(g, F);
    arcada(g, F, 'izq', 4, 0, 10, .02, .98, 'rgba(110,140,90,.55)');
    const z = 15; rellena(g, [P(F.f, F.a, z), P(F.f, F.b, z), P(F.t, F.b, z), P(F.t, F.a, z)], mezcla(muro, '#000000', .2));
    rellena(g, [P(F.f - .03, F.a, z + .2), P(F.f - .03, F.b, z + .2), P(F.t + .03, F.b, z + .2), P(F.t + .03, F.a, z + .2)], '#6FA6BC', null);
    g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = .4; for (let k = 1; k < 6; k++) { const a = P(.05, F.a + k * .16, z + .3), b = P(.05, F.a + k * .16 + .06, z + .3); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
  }
  // Pila con su chorro, al pie del extremo derecho (en lo moderno, un grifo público).
  const p = P(.36, .4); g.fillStyle = PIEDRA_OSC; g.beginPath(); g.ellipse(p[0], p[1], 8, 3.4, 0, 0, 7); g.fill(); g.fillStyle = e === 3 ? '#D6D2CA' : PIEDRA; g.beginPath(); g.ellipse(p[0], p[1] - 2, 8, 3.4, 0, 0, 7); g.fill();
  g.fillStyle = '#7FB3C4'; g.beginPath(); g.ellipse(p[0], p[1] - 2.2, 6.4, 2.5, 0, 0, 7); g.fill();
  const q = e === 0 ? P(.05, .47, 11) : e === 3 ? P(.3, .4, 6) : P(.13, .47, 14); g.strokeStyle = 'rgba(200,230,240,.9)'; g.lineWidth = .9; g.beginPath(); g.moveTo(q[0], q[1]); g.quadraticCurveTo(q[0] + 2, q[1] + 6, p[0] + 2, p[1] - 3); g.stroke();
}
function molino(g, e) {
  const F = caras(.5, .46, 16, -.06, .1);
  sombraCasa(g, F);
  if (e === 3) { // pequeña central hidroeléctrica: casa de máquinas, tubería de presión y transformador
    tuberia(g, F); // la tubería de presión baja por el suelo hasta la casa de máquinas
    muros(g, F, '#D6D2CA', '#8A8478'); franjasVidrio(g, F, 1); azotea(g, F, '#BDB8AE');
    const tr = P(F.f + .16, F.b - .06); rellena(g, [[tr[0] - 3, tr[1]], [tr[0] + 3, tr[1] + 1.5], [tr[0] + 3, tr[1] - 6], [tr[0] - 3, tr[1] - 7.5]], '#8A8E92'); g.strokeStyle = '#3A3A3A'; g.lineWidth = .5; g.beginPath(); g.moveTo(tr[0], tr[1] - 7); g.lineTo(tr[0], tr[1] - 14); g.moveTo(tr[0] - 3, tr[1] - 13); g.lineTo(tr[0] + 3, tr[1] - 13); g.stroke();
    return;
  }
  muros(g, F, e === 2 ? K.ladrillo : PIEDRA, null, { ladrillo: e === 2 }); if (e < 2) sillares(g, F);
  puerta(g, F, 'izq', .62, .2, 10, MADERA); ventana(g, F, 'der', .5, 7, .14, 5, MADERA, e === 2 ? { marco: '#F4EEE2' } : {});
  dosAguas(g, F, 9, MAT[['paja', 'tejaVieja', 'zinc'][e]]);
  const a = P(F.t - .1, F.a - .12, 17), b = P(F.f - .14, F.a - .12, 17); g.strokeStyle = e === 2 ? '#5E6670' : MADERA; g.lineWidth = 2.6; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); g.strokeStyle = '#7FB3C4'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke();
  const c = P(F.f - .12, F.a - .14, 9); rueda(g, c[0], c[1], 10);
  const s = P(F.f + .16, F.b - .04); sacos(g, s[0], s[1]);
}
// Barcos del puerto con volumen (casco a lo largo de c, proa hacia abajo a la derecha): sobre un remanso de agua.
const ptB = (x, y) => (c, r, z = 0) => [x + c * 16 - r * 16, y + c * 8 + r * 8 - z];
function remanso(g, x, y, L) {
  const p = ptB(x, y), pts = []; for (let k = 0; k < 20; k++) { const t = k / 20 * Math.PI * 2; pts.push(p(Math.cos(t) * L * .72, Math.sin(t) * L * .3)); }
  rellena(g, pts, '#5E8EA2', 'rgba(40,70,85,.35)', .4);
  g.strokeStyle = 'rgba(230,245,250,.5)'; g.lineWidth = .35; for (const [c, r, w] of [[-.5, .18, .3], [.3, .22, .24], [-.1, -.2, .2], [.5, -.12, .18]].map(([a, b, w]) => [a * L, b * L, w * L])) { const a = p(c - w, r), b = p(c + w, r); g.beginPath(); g.moveTo(...a); g.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + .8, ...b); g.stroke(); }
}
function casco(g, x, y, L, W, H, col, dentro) {
  const p = ptB(x, y), l = L / 2, w = W / 2;
  rellena(g, [p(-l, w, H), p(l * .5, w, H), p(l, 0, H), p(l * .84, 0, 0), p(l * .5, w * .6, 0), p(-l + .02, w * .6, 0)], col, 'rgba(40,30,20,.55)', .35);
  rellena(g, [p(l * .5, -w, H), p(l, 0, H), p(l * .84, 0, 0), p(l * .5, -w * .6, 0)], mezcla(col, '#000000', .3), 'rgba(40,30,20,.55)', .35);
  rellena(g, [p(-l, w, H), p(l * .5, w, H), p(l, 0, H), p(l * .5, -w, H), p(-l, -w, H)], dentro, 'rgba(40,30,20,.6)', .35);
  g.strokeStyle = mezcla(col, '#FFFFFF', .35); g.lineWidth = .4; g.beginPath(); g.moveTo(...p(-l, w, H - .4)); g.lineTo(...p(l * .5, w, H - .4)); g.lineTo(...p(l, 0, H - .4)); g.stroke(); // borda con luz
  g.strokeStyle = 'rgba(230,245,250,.6)'; g.lineWidth = .5; g.beginPath(); g.moveTo(...p(-l, w * .7, .2)); g.lineTo(...p(l * .8, w * .2, .2)); g.stroke(); // línea de agua
  return p;
}
function canoa(g, x, y) { // champán: canoa larga con toldo de palma en arco y el boga con su pértiga
  remanso(g, x, y, 1.1);
  const p = casco(g, x, y, 1.3, .2, 2.6, '#7A4E2E', '#4A2E1C');
  for (let k = 0; k < 7; k++) { const c = -.36 + k * .06; rellena(g, [p(c, .1, 2.6), p(c + .06, .1, 2.6), p(c + .06, .05, 6.4), p(c + .06, 0, 7.2), p(c, 0, 7.2), p(c, .05, 6.4)], k % 2 ? '#C9A85E' : '#B8964E', 'rgba(110,80,40,.4)', .25); } // toldo: arcos de palma
  rellena(g, [p(-.36, 0, 7.2), p(.06, 0, 7.2), p(.06, -.1, 2.6), p(-.36, -.1, 2.6)], '#9A7A3E', 'rgba(110,80,40,.4)', .25);
  const b = p(.42, 0, 2.6); g.strokeStyle = '#3A2A1E'; g.lineWidth = .6; g.beginPath(); g.moveTo(b[0] + 3, b[1] - 9); g.lineTo(b[0] - 2, b[1] + 5); g.stroke(); // la pértiga del boga
}
function vapor(g, x, y) { // vapor de rueda del Magdalena: casco blanco, dos cubiertas, chimenea y rueda en la popa
  remanso(g, x, y, 1.05);
  const p = casco(g, x, y, 1.2, .3, 3.2, '#F2EEE4', '#B9A88A');
  const C1 = cajaPx(g, ...p(-.06, 0, 0), .8, .24, 5, '#F4F1E8', { z0: 3.2, izq: '#FBF8F0' }); const C2 = cajaPx(g, ...p(-.1, 0, 0), .56, .2, 4, '#F4F1E8', { z0: 8.2, izq: '#FBF8F0', top: '#B9442F' });
  for (const [F, z] of [[C1, 1.4], [C2, 1.2]]) for (let k = 0; k < 6; k++) { const u = (k + .5) / 6, a = F.izq[0], b = F.izq[1]; g.fillStyle = '#2E3A44'; g.fillRect(a[0] + (b[0] - a[0]) * u - .6, a[1] + (b[1] - a[1]) * u - z - 2.6, 1.2, 1.8); }
  const ch = p(.06, 0, 12.2); cilindroV(g, ch[0], ch[1], 1.3, 9, '#2E2A28', { tapa: '#1E1A18' }); g.fillStyle = 'rgba(70,66,62,.35)'; g.beginPath(); g.arc(ch[0] - 2, ch[1] - 12, 2.4, 0, 7); g.arc(ch[0] - 5, ch[1] - 15, 3, 0, 7); g.fill(); // chimenea con humo
  const r = p(-.66, 0, 3.6); ruedaIso(g, r[0], r[1], 4.2, { dir: 1 }); rellena(g, [p(-.6, .16, 2), p(-.6, .16, 7.4), p(-.6, -.16, 7.4)], '#B9442F', 'rgba(40,30,20,.5)', .3); // la rueda de paletas con su caja
}
function lancha(g, x, y) { // lancha de motor con capota azul y motor fuera de borda
  remanso(g, x, y, .9);
  const p = casco(g, x, y, .95, .26, 2.8, '#F2EEE4', '#C8C0B0');
  cajaPx(g, ...p(.06, 0, 0), .34, .2, 3.4, '#2F5D8A', { z0: 2.8, izq: '#3E6E9A', top: '#2F5D8A' });
  const v = p(.2, .1, 4.6); g.fillStyle = 'rgba(180,215,235,.7)'; g.fillRect(v[0] - 1, v[1] - 1, 3, 1.4);
  const m = p(-.5, 0, 1); cajaPx(g, m[0], m[1], .06, .06, 4, '#3A3A3E', { z0: 1 }); g.strokeStyle = 'rgba(230,245,250,.7)'; g.lineWidth = .5; g.beginPath(); g.moveTo(m[0] - 2, m[1] - 1); g.lineTo(m[0] - 7, m[1] - 3.2); g.stroke(); // estela
}
function puerto(g, e) {
  // Embarcadero de guadua, bodega con muelle y champán, muelle de vapor y muelle de concreto con lanchas.
  const F = caras(.5, .42, e === 0 ? 10 : 14, -.16, .16);
  sombraCasa(g, F);
  if (e === 0) { const R = F; for (const [r, c] of [[R.t, R.a], [R.t, R.b], [R.f, R.a], [R.f, R.b]]) { const p = P(r, c), q = P(r, c, 10); g.strokeStyle = '#8FAE4A'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); } sacos(g, ...P(-.16, .16)); dosAguas(g, F, 6, { ...MAT.paja, hastial: 'rgba(0,0,0,0)' }); }
  else {
    muros(g, F, e === 2 ? K.ladrillo : e === 3 ? '#D6D2CA' : K.cal, e === 3 ? '#8A8478' : '#6E4529', { ladrillo: e === 2 });
    hueco(g, F, 'izq', .3, .7, 0, 10, e === 3 ? '#5E6670' : '#3A2A1E'); ventana(g, F, 'der', .5, 5, .14, 5, '#6E4529', e >= 2 ? { marco: '#F4EEE2' } : {});
    if (e === 3) azotea(g, F, '#BDB8AE'); else dosAguas(g, F, 7, MAT.zinc);
  }
  const piso = e === 3 ? '#B8B4AA' : e === 0 ? '#9FB25A' : '#9B7650';
  g.strokeStyle = e === 3 ? '#8A8478' : K.maderaOsc; g.lineWidth = 1; for (const [r, c] of [[.12, -.48], [.3, -.48], [.12, -.2], [.3, -.2]]) { const p = P(r, c, -2), q = P(r, c, 2.2); g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); }
  rellena(g, [P(.1, -.5, 2.2), P(.1, .05, 2.2), P(.32, .05, 2.2), P(.32, -.5, 2.2)], piso);
  if (e < 3) { g.strokeStyle = 'rgba(60,40,25,.5)'; g.lineWidth = .35; for (let k = 1; k < 9; k++) { const c = -.5 + k * .06, a = P(.1, c, 2.3), b = P(.32, c, 2.3); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } }
  const c = P(.42, -.42); if (e === 2) { const v = P(.46, -.3); vapor(g, v[0], v[1]); } else if (e === 3) lancha(g, c[0], c[1]); else canoa(g, c[0], c[1]);
  if (e === 3) { const gr = P(.2, -.42, 2.2); g.strokeStyle = '#E7B23C'; g.lineWidth = 1; g.beginPath(); g.moveTo(gr[0], gr[1]); g.lineTo(gr[0], gr[1] - 20); g.lineTo(gr[0] + 12, gr[1] - 20); g.stroke(); g.strokeStyle = '#3A3A3A'; g.lineWidth = .4; g.beginPath(); g.moveTo(gr[0] + 11, gr[1] - 20); g.lineTo(gr[0] + 11, gr[1] - 10); g.stroke(); } // grúa
  const s = P(.2, -.1, 2.2); sacos(g, s[0], s[1]);
}

// ---------- Sede del gobierno según el régimen (y la época) ----------
// En el bahareque, todas son una casa de un piso con su señal; en el concreto, edificios de varios pisos con vidrio.
function sedeModerna(g, muro, zocalo) { return sedeModerna2(g, muro, zocalo); }
function sedeBahareque(g, techo, carp) {
  const F = caras(.74, .46, 15, -.06);
  sombraCasa(g, F); muros(g, F, '#EDE4D2', '#8A6A48'); bahareque(g, F);
  puerta(g, F, 'izq', .5, .16, 10, carp); fila(g, F, 'izq', 4, 4, .07, 6, { carp, vent: {} }, .1, .9); ventana(g, F, 'der', .5, 4, .16, 6, carp, {});
  dosAguas(g, F, 9, MAT[techo]);
  return F;
}
function cabildo(g, e) { // república: casa consistorial de portales
  if (e === 0) { const F = sedeBahareque(g, 'paja', '#2F5D8A'); const f = P(F.f + .2, F.b - .1); bandera(g, f[0], f[1], 22, TRICOLOR); return; }
  if (e === 3) { const F = sedeModerna(g, '#F2ECE0', '#8E2F22'); letrero(g, F, .5, 9.5, '#8E2F22', 'ALCALDÍA'); escudo(g, ...F.en('izq', .5, 31), .9); const f = P(F.t + .1, F.b - .1, 36); bandera(g, f[0], f[1], 16, TRICOLOR); return; }
  const F = caras(.92, .5, 26, -.04), muro = e === 2 ? '#F4EEE2' : K.cal;
  sombraCasa(g, F); muros(g, F, muro, '#8E2F22');
  arcada(g, F, 'izq', 5, 0, 9.5, .04, .96, '#4A3A2C');
  for (let k = 0; k < 5; k++) ventana(g, F, 'izq', .04 + (k + .5) * .92 / 5, 15, .07, 7, '#2F5D8A', e === 2 ? { marco: '#E6D6B0' } : {});
  balcon(g, F, .04, .96, 14, .14, e === 2 ? '#2E2A28' : undefined);
  arcada(g, F, 'der', 2, 0, 9.5, .1, .9); ventana(g, F, 'der', .5, 15, .14, 7, '#2F5D8A');
  dosAguas(g, F, 12, e === 2 ? MAT.tejaParda : {});
  const a = F.en('izq', .4, 26), b = F.en('izq', .6, 26), m = F.en('izq', .5, 36);
  rellena(g, [a, b, [b[0], b[1] - 4], m, [a[0], a[1] - 4]], muro); reloj(g, m[0], m[1] + 4.6, 2.6);
  escudo(g, ...F.en('izq', .5, 22.5), .8);
  const f = P(F.t + .1, F.b - .1, 38); bandera(g, f[0], f[1], 16, TRICOLOR);
}
function palacio(g, e) { // monarquía: palacio con dos torreones y portada de piedra coronada
  const corona = p => { g.fillStyle = '#C9A24A'; g.beginPath(); g.moveTo(p[0] - 3.5, p[1]); g.lineTo(p[0] - 3.5, p[1] - 3); g.lineTo(p[0] - 1.7, p[1] - 1.6); g.lineTo(p[0], p[1] - 4); g.lineTo(p[0] + 1.7, p[1] - 1.6); g.lineTo(p[0] + 3.5, p[1] - 3); g.lineTo(p[0] + 3.5, p[1]); g.closePath(); g.fill(); };
  if (e === 0) { const F = sedeBahareque(g, 'tejaVieja', '#5A3A6A'); corona(F.en('izq', .5, 12.5)); const f = P(F.f + .2, F.b - .1); bandera(g, f[0], f[1], 22, ['#5A3A6A', '#C9A24A']); return; }
  if (e === 3) { const F = sedeModerna(g, '#ECE4F0', '#5A3A6A'); corona(F.en('izq', .5, 31)); const f = P(F.t + .1, F.b - .1, 36); bandera(g, f[0], f[1], 16, ['#5A3A6A', '#C9A24A']); return; }
  const F = caras(.84, .56, 26, -.04), muro = e === 2 ? '#E6DCC6' : '#EFE6D2';
  sombraCasa(g, F); muros(g, F, muro, '#5A3A6A'); if (e === 2) sillares(g, F);
  const pa = F.en('izq', .38, 0), pb = F.en('izq', .62, 0); rellena(g, [pa, pb, F.en('izq', .62, 22), F.en('izq', .5, 25), F.en('izq', .38, 22)], PIEDRA); hueco(g, F, 'izq', .43, .57, 0, 12, '#5A3A26', true);
  balcon(g, F, .4, .6, 14, .1, '#C9A24A');
  for (const u of [.24, .76]) { ventana(g, F, 'izq', u, 5, .07, 7, '#5A3A6A'); ventana(g, F, 'izq', u, 15, .07, 7, '#5A3A6A'); }
  ventana(g, F, 'der', .5, 5, .14, 7, '#5A3A6A'); ventana(g, F, 'der', .5, 15, .14, 7, '#5A3A6A');
  cuatroAguas(g, F, 10, MAT.pizarra);
  for (const c of [F.a + .09, F.b - .09]) { const T = caras(.18, .18, 34, F.f - .08, c); muros(g, T, mezcla(muro, '#000000', .05), '#5A3A6A'); ventana(g, T, 'izq', .5, 22, .3, 6, '#5A3A6A', { postigos: false }); if (e === 2) { const q = P(F.f - .08, c, 34); cupula(g, q[0], q[1] + 1, 5, 9, '#5E646C'); } else piramide(g, T, 12, MAT.pizarra.teja); }
  corona(F.en('izq', .5, 26.5));
  const f = P(F.f - .08, F.b - .09, 46); bandera(g, f[0], f[1], 12, ['#5A3A6A', '#C9A24A']);
}
function casona(g, e) { // aristocracia: casona señorial en L con portón y escudo de armas
  if (e === 0) { const F = sedeBahareque(g, 'tejaVieja', '#3E6B4A'); escudo(g, ...F.en('izq', .5, 12.5), .8); materas(g, [P(F.f + .1, F.a + .06)]); return; }
  if (e === 3) { const F = sedeModerna(g, '#CFDDE4', '#3E6B4A'); escudo(g, ...F.en('izq', .5, 31), 1); materas(g, [P(F.f + .1, F.a + .06), P(F.f + .1, F.a + .2)]); return; }
  const F = caras(.62, .46, 25, -.1, -.12), W = caras(.3, .62, 15, -.02, .34), muro = e === 2 ? '#C9B8D6' : '#BFD3DC';
  sombraCasa(g, F); sombraCasa(g, W);
  muros(g, W, K.cal, '#3E6B4A'); for (const u of [.3, .7]) ventana(g, W, 'der', u, 4, .12, 6, '#3E6B4A'); ventana(g, W, 'izq', .5, 4, .3, 6, '#3E6B4A'); dosAguas(g, W, 8, e === 2 ? MAT.tejaParda : {});
  muros(g, F, muro, '#3E6B4A');
  rellena(g, [F.en('izq', .36, 0), F.en('izq', .64, 0), F.en('izq', .64, 13), F.en('izq', .36, 13)], PIEDRA); hueco(g, F, 'izq', .4, .6, 0, 11, '#4A2D1A', true);
  for (const u of [.15, .85]) ventana(g, F, 'izq', u, 4, .08, 6, '#3E6B4A');
  for (const u of [.2, .5, .8]) ventana(g, F, 'izq', u, 15, .08, 6.5, '#3E6B4A', e === 2 ? { marco: '#F4EEE2' } : {});
  balcon(g, F, .06, .94, 14, .14, e === 2 ? '#2E2A28' : undefined); ventana(g, F, 'der', .5, 15, .2, 6.5, '#3E6B4A'); ventana(g, F, 'der', .5, 4, .2, 6, '#3E6B4A');
  dosAguas(g, F, 11, e === 2 ? MAT.tejaParda : {});
  escudo(g, ...F.en('izq', .5, 16.4), 1.15);
  materas(g, [P(F.f + .1, F.a + .06), P(F.f + .1, F.a + .2)]);
  bancoMadera(g, ...P(.38, .28));
}
function fortaleza(g, e) { // tiranía: fortaleza oscura con almenas y torre del homenaje
  if (e === 0) { // palenque: empalizada alta y casa fuerte
    const F = caras(.8, .6, 13, -.02);
    const M = caras(.34, .3, 13, -.14, -.12); muros(g, M, '#8E877C', null); hueco(g, M, 'izq', .4, .6, 0, 8, '#1E1A18'); dosAguas(g, M, 8, MAT.tejaVieja);
    for (const [p, q] of [[[F.f, F.a], [F.f, F.b]], [[F.f, F.b], [F.t, F.b]]]) for (let k = 0; k <= 22; k++) { const t = k / 22, r = p[0] + (q[0] - p[0]) * t, c = p[1] + (q[1] - p[1]) * t; if (p[0] === q[0] && t > .4 && t < .6) continue; const a = P(r, c), b = P(r, c, 13 + (k % 2) * 1.6); g.strokeStyle = k % 2 ? '#5E4129' : '#4A3220'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
    const f = P(-.14, -.12, 21); bandera(g, f[0], f[1], 14, ['#1E1A18', '#9C2F25']); return;
  }
  const muro = ['', '#8E877C', '#7A5A4A', '#7E7E7A'][e];
  const F = caras(.8, .6, 18, -.02);
  sombraCasa(g, F); muros(g, F, muro, null, { ladrillo: e === 2 }); if (e !== 2) sillares(g, F);
  hueco(g, F, 'izq', .4, .6, 0, 12, '#1E1A18', e < 3); g.strokeStyle = '#4A4440'; g.lineWidth = .6; for (let k = 1; k < 5; k++) { const a = F.en('izq', .4 + k * .04, 0), b = F.en('izq', .4 + k * .04, 12); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
  for (const u of [.15, .85]) hueco(g, F, 'izq', u - .012, u + .012, 7, 13, '#1E1A18');
  azotea(g, F, mezcla(muro, '#000000', .14)); if (e < 3) almenas(g, F, muro, 8, 3);
  const T = caras(.26, .26, 40, -.1, -.12); muros(g, T, mezcla(muro, '#000000', .1), null, { ladrillo: e === 2 }); if (e !== 2) sillares(g, T); hueco(g, T, 'izq', .4, .6, 30, 34, e === 3 ? '#86AEC4' : '#1E1A18'); azotea(g, T, mezcla(muro, '#000000', .2)); if (e < 3) almenas(g, T, mezcla(muro, '#000000', .1), 3, 3); else antena(g, ...P(-.1, -.12, 40), 14);
  const f = P(-.1, -.12, 43); bandera(g, f[0], f[1], 14, ['#1E1A18', '#9C2F25']);
  for (const u of [.1, .9]) { const p = F.en('izq', u, 0); farol(g, p[0], p[1] + 3, 9); }
}
function comercio(g, e) { // oligarquía: casa de comercio de ladrillo con frontón curvo dorado
  if (e === 0) { const F = sedeBahareque(g, 'tejaVieja', '#5A4A3C'); const s = P(F.f + .14, F.b - .1); sacos(g, s[0], s[1]); letrero(g, F, .5, 11.5, '#C9A24A', 'COMERCIO'); return; }
  if (e === 3) { const F = sedeModerna(g, '#E6DCC6', '#5A4A3C'); letrero(g, F, .5, 9.5, '#C9A24A', 'CÁMARA'); const s = P(F.f + .14, F.b - .1); sacos(g, s[0], s[1]); return; }
  const F = caras(.78, .52, 27, -.04), muro = e === 1 ? '#EFE3C8' : K.ladrillo;
  sombraCasa(g, F); muros(g, F, muro, '#5A4A3C', { ladrillo: e === 2 });
  for (let k = 0; k < 4; k++) { const u = .1 + k * .8 / 3; hueco(g, F, 'izq', u - .07, u + .07, 0, 10, k === 1 || k === 2 ? '#2E2A28' : '#7FA6BC', true); }
  for (let k = 0; k < 4; k++) ventana(g, F, 'izq', .1 + k * .8 / 3, 15, .08, 7, '#2E2A28', { marco: '#F4EEE2', postigos: false });
  balcon(g, F, .3, .7, 14, .1, '#C9A24A');
  ventana(g, F, 'der', .3, 4, .12, 6, '#2E2A28', { marco: '#F4EEE2', postigos: false }); ventana(g, F, 'der', .7, 15, .12, 7, '#2E2A28', { marco: '#F4EEE2', postigos: false });
  azotea(g, F, mezcla(muro, '#000000', .2));
  const a = F.en('izq', 0, 27), b = F.en('izq', 1, 27); rellena(g, [a, b, [b[0], b[1] - 2.4], [a[0], a[1] - 2.4]], '#E6D6B0');
  const m = F.en('izq', .5, 29); g.fillStyle = '#E6D6B0'; g.beginPath(); g.moveTo(m[0] - 8, m[1] + 2.4); g.quadraticCurveTo(m[0], m[1] - 9, m[0] + 8, m[1] + 2.4); g.fill(); g.strokeStyle = '#C9A24A'; g.lineWidth = .8; g.stroke();
  g.fillStyle = '#C9A24A'; g.beginPath(); g.arc(m[0], m[1] - 1.8, 1.6, 0, 7); g.fill();
  const s = P(F.f + .14, F.b - .1); sacos(g, s[0], s[1]);
  const ch = P(F.t + .1, F.a + .12, 27); rellena(g, [[ch[0] - 1.6, ch[1]], [ch[0] + 1.6, ch[1]], [ch[0] + 1.6, ch[1] - 7], [ch[0] - 1.6, ch[1] - 7]], K.ladrilloOsc);
}
function tribuna(g, e) { // demagogia: tribuna popular con balcón grande, carteles, banderines y megáfono
  const muro = ['#EDE4D2', '#F2DFA8', '#F2C9A0', '#F2E08A'][e];
  const F = caras(.8, .48, e === 0 ? 15 : e === 3 ? 28 : 22, -.08);
  sombraCasa(g, F); muros(g, F, muro, '#B9442F', { ladrillo: false }); if (e === 0) bahareque(g, F);
  hueco(g, F, 'izq', .4, .6, 0, 10, '#3A2A1E', e < 3);
  for (const u of [.15, .85]) ventana(g, F, 'izq', u, 4, .08, 6, '#B9442F', e === 3 ? { vidrio: '#7FA6BC', postigos: false } : {});
  for (const [u, c] of [[.12, '#2F6E8E'], [.24, '#E7B23C'], [.76, '#3E6B4A'], [.88, '#B9442F']]) rellena(g, [F.en('izq', u - .05, 13 * F.H / 22), F.en('izq', u + .05, 13 * F.H / 22), F.en('izq', u + .05, 20 * F.H / 22), F.en('izq', u - .05, 20 * F.H / 22)], c, K.contorno, .3);
  if (e === 3) pretil(g, F, muro); else dosAguas(g, F, 9, e === 0 ? MAT.paja : { teja: '#C0602A' });
  const z = 12, a = F.a + (F.b - F.a) * .32, b = F.a + (F.b - F.a) * .68, f = F.f, s = .2;
  rellena(g, [P(f, a, z), P(f, b, z), P(f + s, b, z), P(f + s, a, z)], '#8A5A36'); rellena(g, [P(f + s, a, z), P(f + s, b, z), P(f + s, b, z - 7), P(f + s, a, z - 7)], '#B9442F');
  rellena(g, [P(f + s, a, z - 1.5), P(f + s, b, z - 1.5), P(f + s, b, z - 4.5), P(f + s, a, z - 4.5)], '#E7C76B', null);
  g.strokeStyle = K.maderaOsc; g.lineWidth = .9; for (const c of [a, b]) { const p = P(f + s, c, 0), q = P(f + s, c, z); g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); }
  const mg = P(f + s * .5, b - .02, z + 9); g.strokeStyle = '#2E2A28'; g.lineWidth = .7; g.beginPath(); g.moveTo(mg[0], mg[1] + 9); g.lineTo(mg[0], mg[1]); g.stroke(); g.fillStyle = '#9AA0A2'; g.beginPath(); g.moveTo(mg[0], mg[1]); g.lineTo(mg[0] + 5, mg[1] - 2.5); g.lineTo(mg[0] + 5, mg[1] + 2.5); g.closePath(); g.fill();
  const A = P(F.f, F.a, F.H), B = P(F.t, F.b, F.H); g.strokeStyle = '#6B4F3A'; g.lineWidth = .4; g.beginPath(); g.moveTo(A[0], A[1] - 8); g.quadraticCurveTo((A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - 2, B[0], B[1] - 8); g.stroke();
  const cols = ['#C0602A', '#E7C76B', '#2D6E5E', '#C4513B', '#2F5D8A'];
  for (let k = 1; k < 10; k++) { const t = k / 10, x = A[0] + (B[0] - A[0]) * t, y = A[1] + (B[1] - A[1]) * t - 8 + Math.sin(t * Math.PI) * 6; g.fillStyle = cols[k % 5]; g.beginPath(); g.moveTo(x - 1.4, y); g.lineTo(x + 1.4, y); g.lineTo(x, y + 2.8); g.fill(); }
}

// ---------- La iglesia parroquial (el edificio más detallado), una por época ----------
// Techo de dos aguas con la cumbrera a lo largo de r: el hastial queda en la fachada (cara izq).
function dosAguasR(g, F, rh, op = {}) {
  const o = .06, a = F.a - o, b = F.b + o, f = F.f + o, t = F.t - o, mc = (F.a + F.b) / 2, H = F.z0 + F.H;
  const teja = op.teja || K.teja, luz = op.luz || K.tejaLuz, osc = op.osc || K.tejaSombra;
  rellena(g, [P(f, a, H), P(f, mc, H + rh), P(t, mc, H + rh), P(t, a, H)], osc);
  const der = [P(f, b, H), P(t, b, H), P(t, mc, H + rh), P(f, mc, H + rh)];
  rellena(g, der, grad(g, der[0][0], 0, der[3][0], 0, [[0, osc], [1, teja]]));
  tejas(g, (u, v) => P(f + (t - f) * u, b + (mc - b) * v, H + rh * v), Math.round((f - t) * 10));
  g.strokeStyle = mezcla(osc, '#000000', .2); g.lineWidth = 1; g.beginPath(); g.moveTo(...P(f, mc, H + rh)); g.lineTo(...P(t, mc, H + rh)); g.stroke();
  rellena(g, [P(F.f, F.a, H), P(F.f, F.b, H), P(F.f, mc, H + rh * .95)], op.hastial || K.cal);
  return P(F.f, mc, H + rh * .95);
}
function contrafuertes(g, F, n, col) {
  for (let k = 0; k < n; k++) {
    const u = (k + .5) / n, r = F.f + (F.t - F.f) * u, B = caras(.05, .05, F.H * .75, r, F.b + .025);
    rellena(g, B.izq, col); rellena(g, B.der, mezcla(col, '#000000', .15));
    rellena(g, [P(B.f, B.a, B.H), P(B.f, B.b, B.H), P(B.t, B.b, B.H), P(B.t, B.a, B.H)], mezcla(col, '#000000', .25), null);
  }
}
// Torre campanario: cuerpo, campanario con arcos y campanas, y remate (cupulín o pirámide).
function torre(g, r0, c0, lado, alto, col, op = {}) {
  const T = caras(lado, lado, alto, r0, c0);
  muros(g, T, col, null);
  for (const z of [alto * .35, alto * .6]) { hueco(g, T, 'izq', .38, .62, z, z + 3, '#3A2A1E', true); }
  const C = caras(lado * .92, lado * .92, 9, r0, c0, alto);
  muros(g, C, col, null);
  for (const cara of ['izq', 'der']) { hueco(g, C, cara, .2, .8, 1, 7, '#2E2420', true); const m = C.en(cara, .5, 3.4); g.fillStyle = '#C9A24A'; g.beginPath(); g.moveTo(m[0] - 1.5, m[1] + 1.6); g.quadraticCurveTo(m[0], m[1] - 2.4, m[0] + 1.5, m[1] + 1.6); g.fill(); }
  const z = alto + 9; rellena(g, [P(C.f, C.a, z), P(C.f, C.b, z), P(C.f, C.b, z + 1.4), P(C.f, C.a, z + 1.4)], mezcla(col, '#FFFFFF', .2)); rellena(g, [P(C.f, C.b, z), P(C.t, C.b, z), P(C.t, C.b, z + 1.4), P(C.f, C.b, z + 1.4)], mezcla(col, '#000000', .15));
  const top = P(r0, c0, z + 1.4);
  if (op.piramide) { const F2 = caras(lado * .95, lado * .95, 0, r0, c0, z + 1.4); piramide(g, F2, 9, op.teja || K.teja); cruz(g, top[0], top[1] - 9, .6); }
  else { cupula(g, top[0], top[1] + 1, lado * 24, 7, op.cupula || '#B9552F'); cruz(g, top[0], top[1] - 13.5, .6); }
}
function cruzAtrial(g, x, y, col = PIEDRA) {
  rellena(g, [[x - 3, y], [x + 3, y + 1.5], [x + 3, y - .5], [x - 3, y - 2]], mezcla(col, '#000000', .1), K.contorno, .3);
  rellena(g, [[x - .8, y - 1.5], [x + .8, y - 1.1], [x + .8, y - 13], [x - .8, y - 13.4]], col, K.contorno, .35);
  rellena(g, [[x - 3.2, y - 10.6], [x + 3.2, y - 9.6], [x + 3.2, y - 8.4], [x - 3.2, y - 9.4]], col, K.contorno, .35);
}
function iglesiaEpoca(g, era) {
  const capilla = era === 0, torres = era >= 2;
  const F = capilla ? caras(.4, .7, 13, -.08) : caras(.48, era === 1 ? .84 : .9, era === 1 ? 20 : 24, -.06);
  const muro = era === 3 ? '#EFDFAE' : K.cal, adorno = era === 3 ? '#F7F1E3' : era === 2 ? '#D9B878' : PIEDRA;
  sombraCasa(g, F); g.save(); g.globalAlpha = .18; g.fillStyle = '#3A2A1C'; poli(g, [P(F.f, F.b), P(F.f + .1, F.b + .5), P(F.t + .1, F.b + .5), P(F.t, F.b)]); g.fill(); g.restore();
  // Atrio: piso de piedra frente a la fachada.
  rellena(g, [P(F.f, F.a - .1), P(F.f, F.b + .1), P(F.f + .14, F.b + .1), P(F.f + .14, F.a - .1)], capilla ? '#CDBB93' : '#C9C0AE', null);
  muros(g, F, muro, capilla ? '#B07A2A' : era === 3 ? '#B07A2A' : PIEDRA_OSC);
  if (!capilla) contrafuertes(g, F, era === 1 ? 3 : 4, muro);
  // Ventanas altas del costado de la nave.
  for (let k = 0; k < (capilla ? 2 : 4); k++) { const u = (k + .5) / (capilla ? 2 : 4); hueco(g, F, 'der', u - .05, u + .05, F.H * .45, F.H * .8, '#3A2A1E', true); }
  if (!capilla) { // sacristía al costado
    const Sx = caras(.2, .26, 11, F.t + .2, F.b + .12); muros(g, Sx, muro, PIEDRA_OSC); ventana(g, Sx, 'der', .5, 4, .2, 4, '#3E6B4A'); cuatroAguas(g, Sx, 5);
  }
  const cima = dosAguasR(g, F, capilla ? 9 : era === 1 ? 13 : 15, { hastial: muro });
  // Fachada: portada, puerta, óculo o rosetón.
  const fa = (u, z) => F.en('izq', u, z);
  if (!capilla) {
    rellena(g, [fa(.28, 0), fa(.72, 0), fa(.72, F.H * .72), fa(.5, F.H * .82), fa(.28, F.H * .72)], adorno);
    for (const u of [.3, .7]) rellena(g, [fa(u - .03, 0), fa(u + .03, 0), fa(u + .03, F.H * .62), fa(u - .03, F.H * .62)], mezcla(adorno, '#FFFFFF', .25), K.contorno, .3); // pilastras
  }
  puerta(g, F, 'izq', .5, capilla ? .26 : .3, capilla ? 9 : 12, K.madera, true);
  if (!capilla) { const o = fa(.5, F.H * .62); g.fillStyle = '#3A2A1E'; g.beginPath(); g.ellipse(o[0], o[1], 2.6, 2.6, 0, 0, 7); g.fill(); g.strokeStyle = adorno; g.lineWidth = .8; g.stroke(); g.strokeStyle = 'rgba(200,170,90,.8)'; g.lineWidth = .35; for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; g.beginPath(); g.moveTo(o[0], o[1]); g.lineTo(o[0] + Math.cos(a) * 2.4, o[1] + Math.sin(a) * 2.4); g.stroke(); } }
  else { const o = fa(.5, 10.5); g.fillStyle = '#3A2A1E'; g.beginPath(); g.arc(o[0], o[1], 1.3, 0, 7); g.fill(); }
  if (era === 3) { const r = fa(.5, F.H + 5); reloj(g, r[0], r[1], 2.6); }
  // Remate: espadaña (capilla y colonial) o cúpula del crucero y dos torres (templo).
  if (!torres) {
    const n = capilla ? 1 : 3, w = capilla ? 4.5 : 9, alto = capilla ? 10 : 16, x = cima[0], y = cima[1] + 2;
    rellena(g, [[x - w, y], [x + w, y], [x + w, y - alto * .65], [x, y - alto], [x - w, y - alto * .65]], muro);
    const pos = capilla ? [[0, -5]] : [[-4.4, -5], [4.4, -5], [0, -11]];
    for (const [dx, dy] of pos.slice(0, n)) { g.fillStyle = '#3A2A1E'; g.beginPath(); g.ellipse(x + dx, y + dy, 2.1, 2.9, 0, 0, 7); g.fill(); g.fillStyle = '#C9A24A'; g.beginPath(); g.moveTo(x + dx - 1.5, y + dy + 1.9); g.quadraticCurveTo(x + dx, y + dy - 2.6, x + dx + 1.5, y + dy + 1.9); g.fill(); }
    cruz(g, x, y - alto - .5, .8);
  } else {
    const d = P(F.t + (F.f - F.t) * .3, (F.a + F.b) / 2, F.H + 15);
    rellena(g, [[d[0] - 9, d[1] + 2], [d[0] + 9, d[1] + 2], [d[0] + 9, d[1] - 5], [d[0] - 9, d[1] - 5]], muro); // tambor
    for (const dx of [-6, -2, 2, 6]) hueco(g, { en: (c, u, z) => [d[0] + dx + (u - .5) * 2.4, d[1] - z] }, 'izq', 0, 1, -1, 3.4, '#3A2A1E', true);
    cupula(g, d[0], d[1] - 5, 9.6, 12, era === 3 ? '#B07A2A' : '#B9552F'); cruz(g, d[0], d[1] - 23, .8);
    // Frontón entre las torres.
    const x = cima[0], y = cima[1]; rellena(g, [[x - 10, y + 6], [x + 10, y + 6], [x, y - 4]], adorno);
    torre(g, F.f - .08, F.a - .05, .15, F.H + 8, muro, { cupula: era === 3 ? '#B07A2A' : '#B9552F' });
    torre(g, F.f - .08, F.b + .05, .15, F.H + 8, muro, { cupula: era === 3 ? '#B07A2A' : '#B9552F' });
  }
  // Atrio: cruz atrial, bancas, faroles y vida.
  const ca = P(F.f + .32, F.a - .02); cruzAtrial(g, ca[0], ca[1], capilla ? K.madera : PIEDRA);
  if (capilla) { const v = P(F.f + .2, F.b + .14); bancoMadera(g, v[0], v[1]); materas(g, [P(F.f + .08, F.b + .04)]); }
  else {
    const b0 = P(F.f + .1, F.a - .1, 0), b1 = P(F.f + .1, F.b + .1, 0); g.strokeStyle = mezcla(PIEDRA, '#000000', .25); g.lineWidth = 2.2; g.beginPath(); g.moveTo(b0[0], b0[1] - 1); g.lineTo(...P(F.f + .1, F.a + .12, 1)); g.moveTo(...P(F.f + .1, F.b - .12, 1)); g.lineTo(b1[0], b1[1] - 1); g.stroke(); // barda del atrio
    for (const c of [F.a - .08, F.b + .08]) { const p = P(F.f + .22, c); farol(g, p[0], p[1], 12); }
    if (era >= 2) { bancoMadera(g, ...P(F.f + .36, F.b + .02)); materas(g, [P(F.f + .04, F.a - .06), P(F.f + .04, F.b + .06)]); }
    if (era === 3) { for (const c of [F.a + .1, F.b - .1]) { const p = P(F.f + .15, c); g.fillStyle = 'rgba(255,226,150,.35)'; g.beginPath(); g.ellipse(p[0], p[1] - 14, 5, 12, 0, 0, 7); g.fill(); } const pl = fa(.82, 5); rellena(g, [[pl[0] - 2, pl[1]], [pl[0] + 2, pl[1] + 1], [pl[0] + 2, pl[1] - 2], [pl[0] - 2, pl[1] - 3]], '#C9A24A', K.contorno, .3); } // reflectores y placa de patrimonio
  }
}

// [clave, ancho, alto, anclaX, anclaY, pintura] de la época e (0 a 3). Las medidas no cambian con la época (caben
// las cuatro versiones), así el mapa solo repinta la hoja al cambiar de época. La iglesia tiene sus cuatro a la vez.

// ---------- Mercado (pedido de Juan, 6 de octubre: era el único que seguía al fresco) ----------
// mercado0: plaza de toldos (Aldea y Pueblo): puestos de madera con toldo a rayas, canastos y bultos, sobre tierra,
// empedrado, ladrillo o cemento según la época. mercado2: plaza cubierta (desde Ciudad): ramada de paja o de teja
// sobre horcones, galería de ladrillo con arcos y mercado de cemento con cortinas metálicas. vacio: comida cara,
// mesas sin nada y cajas vacías.
const FRUTAS = ['#E0A030', '#7FA04A', '#C44A3A', '#E8C23A', '#D9822E', '#6E9A4A'];
function canasto(g, x, y, k, vacio) {
  if (vacio) { rellena(g, [[x - 2.2, y], [x + 2.2, y + 1], [x + 2.2, y - 1.4], [x - 2.2, y - 2.4]], '#9C7A52', K.contorno, .3); return; }
  g.fillStyle = '#A8814E'; g.beginPath(); g.ellipse(x, y - 1, 2.6, 1.2, 0, 0, Math.PI); g.fill(); g.fillRect(x - 2.6, y - 1.8, 5.2, .9);
  for (let j = 0; j < 4; j++) { g.fillStyle = FRUTAS[(k + j) % FRUTAS.length]; g.beginPath(); g.arc(x - 1.6 + j * 1.05, y - 2.1 - (j % 2) * .5, .85, 0, 7); g.fill(); }
}
function mesa(g, r, c, w, d, vacio, k) {
  const M = caras(w, d, 3.6, r, c), z = 3.6;
  rellena(g, M.izq, K.madera); rellena(g, M.der, K.maderaOsc); rellena(g, [P(M.f, M.a, z), P(M.f, M.b, z), P(M.t, M.b, z), P(M.t, M.a, z)], K.maderaLuz);
  const n = Math.max(2, Math.round(w * 9));
  for (let j = 0; j < n; j++) { const p = P((M.f + M.t) / 2, M.a + (j + .5) * (M.b - M.a) / n, z); canasto(g, p[0], p[1] + .8, k + j, vacio); }
  return M;
}
// Letrero ancho sobre la fachada, con el nombre bien legible.
function letreroAncho(g, F, u0, u1, z, col, texto) {
  const a = F.en('izq', u0, z), b = F.en('izq', u1, z), h = 3.8;
  rellena(g, [a, b, [b[0], b[1] - h], [a[0], a[1] - h]], col, K.contorno, .35);
  g.save(); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - h / 2); g.transform(1, (b[1] - a[1]) / (b[0] - a[0]), 0, 1, 0, 0);
  g.fillStyle = '#F7F1E3'; g.font = 'bold 10px serif'; const L = Math.abs(b[0] - a[0]) * .86, t = Math.min(2.8, 10 * L / g.measureText(texto).width); g.font = `bold ${t}px serif`; // el texto cabe siempre en el letrero
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(texto, 0, .2); g.restore();
}
function horcon(g, r, c, h, col) { const p = P(r, c), q = P(r, c, h); g.strokeStyle = col; g.lineWidth = 1.1; g.lineCap = 'butt'; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); }
// Puesto con toldo a rayas, inclinado hacia el frente.
function puesto(g, r, c, cols, vacio, e, k) {
  const w = .3, d = .2, a = c - w / 2, b = c + w / 2, f = r + d / 2, t = r - d / 2, Hp = 9, poste = e >= 2 ? '#5E5E5E' : K.maderaOsc;
  horcon(g, t, a, Hp + 1.8, poste); horcon(g, t, b, Hp + 1.8, poste);
  mesa(g, r, c, w, d, vacio, k);
  horcon(g, f, a, Hp, poste); horcon(g, f, b, Hp, poste);
  const n = 5, o = .04;
  for (let j = 0; j < n; j++) {
    const c0 = a - o + (b - a + 2 * o) * j / n, c1 = a - o + (b - a + 2 * o) * (j + 1) / n;
    rellena(g, [P(f + .05, c0, Hp), P(f + .05, c1, Hp), P(t - .02, c1, Hp + 1.8), P(t - .02, c0, Hp + 1.8)], j % 2 ? cols[1] : cols[0], null);
    const p = P(f + .05, c0, Hp), q = P(f + .05, c1, Hp); g.fillStyle = j % 2 ? cols[1] : cols[0]; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.lineTo((p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + 1.6); g.fill(); // flecos
  }
  g.save(); g.strokeStyle = K.contorno; g.lineWidth = .4; poli(g, [P(f + .05, a - o, Hp), P(f + .05, b + o, Hp), P(t - .02, b + o, Hp + 1.8), P(t - .02, a - o, Hp + 1.8)]); g.stroke(); g.restore();
}
function pisoPlaza(g, F, e) {
  const q = [P(F.f, F.a), P(F.f, F.b), P(F.t, F.b), P(F.t, F.a)];
  rellena(g, q, ['#C9B48A', '#C2B9A7', '#B87A5E', '#C8C4BA'][e], null);
  g.save(); poli(g, q); g.clip(); g.strokeStyle = ['rgba(120,95,60,.25)', 'rgba(90,80,65,.35)', 'rgba(120,60,40,.4)', 'rgba(110,105,95,.35)'][e]; g.lineWidth = .4;
  if (e > 0) for (let u = 0; u <= 1; u += e === 1 ? .1 : .14) { g.beginPath(); g.moveTo(...P(F.f, F.a + (F.b - F.a) * u)); g.lineTo(...P(F.t, F.a + (F.b - F.a) * u)); g.stroke(); g.beginPath(); g.moveTo(...P(F.t + (F.f - F.t) * u, F.a)); g.lineTo(...P(F.t + (F.f - F.t) * u, F.b)); g.stroke(); }
  g.restore();
}
const TOLDOS = [[['#C4513B', '#F4ECDB'], ['#2D6E5E', '#F4ECDB'], ['#C08A2A', '#F4ECDB']], [['#B9442F', '#F4ECDB'], ['#3E6B4A', '#F2E2A0'], ['#2F5D8A', '#F4ECDB']]];
function mercadoToldos(g, e, vacio) {
  const F = caras(.9, .72, 0);
  pisoPlaza(g, F, e);
  const cols = e === 0 ? [['#C9A86A', '#B08A50'], ['#BFA06A', '#A88850'], ['#C9A86A', '#B08A50']] : e === 3 ? [['#2F7EC0', '#F4F4F0'], ['#E7B23C', '#2F7EC0'], ['#3E9A5A', '#F4F4F0']] : TOLDOS[e >= 2 ? 1 : 0]; // desde la modernización, plástico rayado
  sacos(g, ...P(-.28, .3)); // bultos de café y de maíz al fondo
  for (const [r, c, k] of [[-.18, -.2, 0], [-.18, .22, 1], [.17, .02, 2]].sort((x, y) => (x[0] + x[1]) - (y[0] + y[1]))) puesto(g, r, c, cols[k], vacio, e, k * 3);
  const p = P(.3, -.32); canasto(g, p[0], p[1], 4, vacio); canasto(g, p[0] + 5, p[1] + 2.5, 1, vacio);
  if (!vacio) { const q = P(.32, .36); g.fillStyle = '#7FA04A'; for (let j = 0; j < 4; j++) { g.beginPath(); g.ellipse(q[0] + j * 1.2 - 2, q[1] - 1.4 - (j % 2), .7, 1.9, .4, 0, 7); g.fill(); } } // racimo de plátano
  if (e >= 2) farol(g, ...P(.34, -.04), 12);
}
function mercadoCubierto(g, e, vacio) {
  if (e <= 1) { // ramada sobre horcones: abierta por los lados, con mesas debajo
    const F = caras(.92, .68, 14), poste = K.maderaOsc;
    sombraCasa(g, F); pisoPlaza(g, F, e);
    for (const u of [0, .5, 1]) horcon(g, F.t, F.a + (F.b - F.a) * u, 14, poste);
    horcon(g, 0, F.a, 14, poste); horcon(g, -.02, F.b, 14, poste);
    mesa(g, -.14, -.18, .3, .16, vacio, 0); mesa(g, -.14, .2, .3, .16, vacio, 3); mesa(g, .16, 0, .42, .16, vacio, 1);
    for (const u of [0, .5, 1]) horcon(g, F.f, F.a + (F.b - F.a) * u, 14, poste);
    cuatroAguas(g, F, 7, MAT[e === 0 ? 'paja' : 'tejaVieja']);
    if (!vacio) { const q = F.en('izq', .25, 12); g.fillStyle = '#7FA04A'; for (let j = 0; j < 4; j++) { g.beginPath(); g.ellipse(q[0] + j * 1.2 - 2, q[1] + 3 - (j % 2), .7, 1.9, .4, 0, 7); g.fill(); } } // plátano colgado del alero
    return;
  }
  const F = caras(.92, .68, 15);
  sombraCasa(g, F);
  if (e === 2) { // galería de ladrillo con arcos abiertos, como las plazas de mercado de comienzos del siglo XX
    muros(g, F, K.ladrillo, '#5A3A2A', { ladrillo: true });
    arcada(g, F, 'izq', 5, 0, 7, .04, .96, '#3A2A20'); arcada(g, F, 'der', 3, 0, 7, .06, .94, '#2E2018');
    for (let k = 0; k < 5; k++) { const p = F.en('izq', .04 + (k + .5) * .184, 1.4); canasto(g, p[0], p[1], k, vacio); }
    letreroAncho(g, F, .26, .74, 9.6, '#3E6B4A', 'MERCADO');
    cuatroAguas(g, F, 8, MAT.tejaParda);
    const m = P((F.f + F.t) / 2, (F.a + F.b) / 2, F.H + 8); rellena(g, [[m[0] - 4, m[1] + 1], [m[0] + 4, m[1] + 1], [m[0] + 4, m[1] - 3], [m[0] - 4, m[1] - 3]], K.cal); dosAguas(g, caras(.24, .12, 0, (F.f + F.t) / 2, (F.a + F.b) / 2, F.H + 11), 3, MAT.tejaParda); // linterna de ventilación
    return;
  }
  // Cemento: cortinas metálicas a medio subir, puestos adentro, techo de zinc y toldos en la acera.
  muros(g, F, '#E4DED2', '#8A8478');
  for (let k = 0; k < 4; k++) {
    const u0 = .06 + k * .225, u1 = u0 + .18;
    hueco(g, F, 'izq', u0, u1, 0, 8, '#3A3430');
    const p = F.en('izq', (u0 + u1) / 2, 1.2); canasto(g, p[0], p[1], k, vacio);
    rellena(g, [F.en('izq', u0, 4.6), F.en('izq', u1, 4.6), F.en('izq', u1, 8), F.en('izq', u0, 8)], '#9AA0A4', K.contorno, .3);
    g.strokeStyle = 'rgba(60,64,68,.5)'; g.lineWidth = .3; for (let z = 5.2; z < 8; z += .7) { g.beginPath(); g.moveTo(...F.en('izq', u0, z)); g.lineTo(...F.en('izq', u1, z)); g.stroke(); }
  }
  hueco(g, F, 'der', .3, .7, 0, 8, '#3A3430');
  letreroAncho(g, F, .3, .7, 9.4, '#B9442F', 'MERCADO');
  dosAguas(g, F, 6, MAT.zinc);
  for (const [u, cols] of [[.18, TOLDOS[1][0]], [.82, TOLDOS[1][2]]]) { const a = F.en('izq', u - .1, 8.4), b = F.en('izq', u + .1, 8.4), a2 = P(F.f + .14, F.a + (F.b - F.a) * (u - .1), 6.6), b2 = P(F.f + .14, F.a + (F.b - F.a) * (u + .1), 6.6); rellena(g, [a, b, b2, a2], cols[0], K.contorno, .3); }
}

// ---------- Obras de materiales (fase 17) ----------
// Caja plana con luz arriba a la izquierda: cara izquierda clara, derecha en sombra y tapa luminosa.
function caja(g, w, d, h, r, c, z0, col) {
  const B = caras(w, d, h, r, c, z0);
  rellena(g, B.izq, col); rellena(g, B.der, mezcla(col, '#000000', .22));
  const z = z0 + h; rellena(g, [P(B.f, B.a, z), P(B.f, B.b, z), P(B.t, B.b, z), P(B.t, B.a, z)], mezcla(col, '#FFFFFF', .2));
  return B;
}
// Un rollizo tumbado: cuerpo y su corte circular al frente.
function rollizo(g, x, y, largo, rad, col = '#8A5A36') {
  g.fillStyle = mezcla(col, '#000000', .25); g.beginPath(); g.ellipse(x + largo, y + largo * .5, rad, rad * .8, 0, 0, 7); g.fill();
  g.strokeStyle = col; g.lineWidth = rad * 1.9; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + largo, y + largo * .5); g.stroke();
  g.fillStyle = '#E2C28A'; g.beginPath(); g.ellipse(x, y, rad * .8, rad, 0, 0, 7); g.fill(); g.strokeStyle = '#8A5A36'; g.lineWidth = .35; g.beginPath(); g.ellipse(x, y, rad * .45, rad * .55, 0, 0, 7); g.stroke();
}
function aserradero(g, e) {
  // Ramada abierta con el banco de aserrar y un tronco a medio cortar; rollizos y tablas apilados al frente.
  const R = caras(.64, .48, 12, .06, -.02), poste = e >= 2 ? '#4A4A4A' : K.maderaOsc;
  sombraCasa(g, R);
  rellena(g, [P(R.f, R.a), P(R.f, R.b), P(R.t, R.b), P(R.t, R.a)], e === 3 ? '#B8B2A6' : '#C9AE7C', null);
  for (const [r, c] of [[R.t, R.a], [R.t, R.b]]) { const p = P(r, c), q = P(r, c, 12); g.strokeStyle = poste; g.lineWidth = 1.3; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); }
  caja(g, .42, .13, 3.4, .08, -.1, 0, K.maderaLuz);
  const bn = P(.08, -.1, 3.4); rollizo(g, bn[0] - 9, bn[1] - 4.8, 14, 2.4);
  g.strokeStyle = '#6E7378'; g.lineWidth = .7; g.beginPath(); g.moveTo(bn[0] - 1, bn[1] - 11); g.lineTo(bn[0] + 3, bn[1] - 1.5); g.stroke(); g.fillStyle = '#6E7378'; g.fillRect(bn[0] - 3.5, bn[1] - 11.6, 5, 1.2);
  for (const [r, c] of [[R.f, R.a], [R.f, R.b]]) { const p = P(r, c), q = P(r, c, 12); g.strokeStyle = poste; g.lineWidth = 1.4; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); }
  const T = caras(.64, .48, 0, .06, -.02, 12); dosAguas(g, T, 7, { hastial: '#8A5A36', ...MAT[['paja', 'tejaVieja', 'zinc', 'zinc'][e]] });
  const pila = P(R.f + .1, R.b + .1); for (let k = 0; k < 3; k++) rollizo(g, pila[0] - 7 + k * 1.6, pila[1] - k * 2.6 - 2, 13, 2.4, k % 2 ? '#7A5536' : '#8A5A36');
  caja(g, .16, .34, 2.6, R.f + .02, R.a - .16, 0, '#D9B77E'); caja(g, .16, .3, 2.2, R.f + .02, R.a - .16, 2.6, '#E2C28A');
}
function estudio(g, e) {
  // Caseta de campo con su teodolito sobre un trípode, una bandera de mira y un mapa extendido en una mesa.
  const F = caras(.38, .36, 9, -.12, -.1);
  sombraCasa(g, F);
  muros(g, F, e === 2 ? K.ladrillo : e === 3 ? '#D6D2CA' : K.cal, null, { ladrillo: e === 2 });
  puerta(g, F, 'izq', .6, .22, 7, MADERA); ventana(g, F, 'der', .5, 5, .16, 4, MADERA, e >= 2 ? { marco: '#F4EEE2' } : {});
  dosAguas(g, F, 5.5, MAT[['paja', 'tejaVieja', 'zinc', 'zinc'][e]]);
  const t = P(.3, .24); g.strokeStyle = K.maderaOsc; g.lineWidth = .8;
  for (const dx of [-5, 0, 5]) { g.beginPath(); g.moveTo(t[0], t[1] - 9); g.lineTo(t[0] + dx, t[1] + 1.5 + Math.abs(dx) * .3); g.stroke(); }
  rellena(g, [[t[0] - 2.4, t[1] - 9], [t[0] + 2.4, t[1] - 9], [t[0] + 2.4, t[1] - 13], [t[0] - 2.4, t[1] - 13]], '#3A4650', K.contorno, .3); g.fillStyle = '#C9A44A'; g.fillRect(t[0] + 2.4, t[1] - 12, 3.2, 1.2);
  const b = P(.34, .5); g.strokeStyle = '#6A4A2E'; g.lineWidth = .9; g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(b[0], b[1] - 18); g.stroke(); rellena(g, [[b[0], b[1] - 18], [b[0] + 6, b[1] - 16], [b[0], b[1] - 13]], '#B9442F', K.contorno, .3);
}

// ---------- Plaza por niveles, estadio, cantera y museo (renovados; pedido de Juan, 9 de octubre) ----------
const PIEDRA_CL = '#DCD2BC', PIEDRA_BASE = '#CBBFA6';
// Un cuadrado plano de lado 2s (sobre el suelo) a la altura z, con su color.
function suelo(g, s, z, col, r0 = 0, c0 = 0) { rellena(g, [P(r0 - s, c0 - s, z), P(r0 - s, c0 + s, z), P(r0 + s, c0 + s, z), P(r0 + s, c0 - s, z)], col, null); }
// Líneas de empedrado o de damero sobre la losa: paso en casillas.
function empedrado(g, s, z, paso, col = 'rgba(90,76,56,.38)', w = .35) {
  g.save(); g.strokeStyle = col; g.lineWidth = w;
  for (let k = -s + paso; k < s - .001; k += paso) { g.beginPath(); g.moveTo(...P(-s, k, z)); g.lineTo(...P(s, k, z)); g.moveTo(...P(k, -s, z)); g.lineTo(...P(k, s, z)); g.stroke(); }
  g.restore();
}
function damero(g, s, z, n, c1, c2) {
  const d = 2 * s / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const r = -s + i * d, c = -s + j * d; rellena(g, [P(r, c, z), P(r, c + d, z), P(r + d, c + d, z), P(r + d, c, z)], (i + j) % 2 ? c1 : c2, null); }
}
// Cruz de piedra sobre sus gradas, con su pie en (x, y).
// Cruz de piedra a escala humana (unas dos veces la altura de una persona): gradas, fuste y brazos con volumen,
// con luz a la izquierda y sombra a la derecha, y un poco de musgo en la grada de abajo.
function cruzDePiedra(g, x, y, k = 1) {
  g.save(); g.translate(x, y); g.scale(k, k);
  sombraPie(g, 0, 0, 7, 2.2, .22);
  [[.12, 1.6], [.09, 1.6], [.06, 1.6]].forEach(([l, h], i) => cajaPx(g, 0, 0, l * 2, l * 2, h, '#CFC5AE', { z0: i * 1.6, izq: '#DCD2BC', top: '#E6DCC4' }));
  g.fillStyle = 'rgba(90,110,60,.35)'; g.beginPath(); g.ellipse(-2.4, .4, 2, .6, 0, 0, 7); g.fill(); // musgo
  cajaPx(g, 0, 0, .05, .05, 17, '#D8CEB6', { z0: 4.8, izq: '#E8DFC8', top: '#EEE6D2' }); // fuste
  cajaPx(g, 0, 0, .2, .05, 2.6, '#D8CEB6', { z0: 16.4, izq: '#E8DFC8', top: '#EEE6D2' }); // brazos
  g.restore();
}
// Pila de piedra con su chorro (la de los pueblos del Tolima), con su pie en (x, y).
// Pila de piedra de plaza: taza ancha con su borde grueso, agua con brillo y reflejo, columna central con anillo,
// tacita arriba y chorros que caen con sus salpicaduras.
function pilaPlaza(g, x, y, R, alto = 12) {
  sombraPie(g, x, y + .6, R * 1.05, R * .5, .2);
  cilindroV(g, x, y, R, 3, PIEDRA, { tapa: PIEDRA_CL });
  const ag = g.createLinearGradient(x - R, y - 4, x + R, y - 2); ag.addColorStop(0, '#9CC8D4'); ag.addColorStop(.6, '#6FA2B6'); ag.addColorStop(1, '#4E7E92');
  g.fillStyle = ag; g.beginPath(); g.ellipse(x, y - 3.05, R * .8, R * .36, 0, 0, 7); g.fill(); // agua
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = .35; for (const f of [.45, .65]) { g.beginPath(); g.ellipse(x, y - 3.05, R * f, R * f * .45, 0, Math.PI * 1.1, Math.PI * 1.7); g.stroke(); } // ondas
  cilindroV(g, x, y - 3, 1.2, alto - 4, PIEDRA_CL, { arriba: 1, aros: 1 });
  cilindroV(g, x, y - alto + 1, R * .35, 1.2, PIEDRA, { arriba: R * .42, tapa: '#8FBCCB' }); // tacita
  g.strokeStyle = 'rgba(215,238,246,.9)'; g.lineWidth = .6; g.lineCap = 'round';
  for (const dx of [-1, 1]) for (const dz of [0, .6]) { g.beginPath(); g.moveTo(x + dx * R * .38, y - alto - .2); g.quadraticCurveTo(x + dx * R * .55, y - alto + 2 + dz, x + dx * R * .62, y - 3.4); g.stroke(); } // chorros
  g.fillStyle = 'rgba(240,250,255,.8)'; for (const dx of [-1, 1]) { g.beginPath(); g.ellipse(x + dx * R * .62, y - 3.3, .9, .3, 0, 0, 7); g.fill(); } // salpicaduras
}
// Monumento de la plaza de la polis (pedido de Juan: le gusta la idea, no el busto): estatua de bronce de cuerpo
// entero sobre un pedestal de piedra, como las de las plazas de Bolívar: un prócer de pie, con levita y capa, la mano
// izquierda en el puño de la espada y la derecha señalando al frente. Bronce verdoso con luz a la izquierda.
function monumentoProcer(g, x, y) {
  sombraPie(g, x, y, 13, 4.6, .2);
  // Jardín y reja baja de hierro alrededor del pedestal.
  const A = P(.24, -.24), base = (r, c) => [x + (c - r) * 32, y + (c + r) * 16];
  g.fillStyle = '#6E9A4E'; g.beginPath(); [[-.22, -.22], [-.22, .22], [.22, .22], [.22, -.22]].forEach(([r, c], k) => { const q = base(r, c); k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath(); g.fill();
  const R = mulberry(77); for (let k = 0; k < 26; k++) { const r = (R() - .5) * .4, c = (R() - .5) * .4, q = base(r, c); if (Math.abs(r) < .12 && Math.abs(c) < .12) continue; hojaP(g, q[0], q[1], -Math.PI / 2 + (R() - .5), 1.6 + R(), .55, R() < .5 ? '#4E7A3A' : '#7FAA56', false); if (R() < .35) { g.fillStyle = ['#D8433A', '#F4EFE4', '#E7B23C'][k % 3]; g.beginPath(); g.arc(q[0], q[1] - 1.6, .5, 0, 7); g.fill(); } }
  void A;
  const reja = (r0, c0, r1, c1) => { const a = base(r0, c0), b = base(r1, c1), n = 7; g.strokeStyle = '#1E2622'; g.lineWidth = .35; for (let k = 0; k <= n; k++) { const f = k / n, px = a[0] + (b[0] - a[0]) * f, py = a[1] + (b[1] - a[1]) * f; g.beginPath(); g.moveTo(px, py); g.lineTo(px, py - 2.4); g.stroke(); g.fillStyle = '#1E2622'; g.beginPath(); g.moveTo(px - .3, py - 2.4); g.lineTo(px + .3, py - 2.4); g.lineTo(px, py - 3.1); g.fill(); } g.lineWidth = .4; for (const z of [.8, 2.2]) { g.beginPath(); g.moveTo(a[0], a[1] - z); g.lineTo(b[0], b[1] - z); g.stroke(); } };
  reja(-.24, -.24, -.24, .24); reja(-.24, -.24, .24, -.24); // lados de atrás
  // Pedestal: dos gradas, dado con placa de bronce y cornisa.
  cajaPx(g, x, y, .3, .3, 1.6, '#BFB59E', { izq: '#D0C6AE', top: '#DCD2BC' });
  cajaPx(g, x, y, .24, .24, 1.6, '#C9BFA8', { z0: 1.6, izq: '#D8CEB6', top: '#E2D8C2' });
  const D = cajaPx(g, x, y, .17, .17, 11, '#D2C8B0', { z0: 3.2, izq: '#E2D8C2', top: '#E8DFCA' });
  const ins = (q, u, v) => [q[0][0] + (q[1][0] - q[0][0]) * u, q[0][1] + (q[1][1] - q[0][1]) * u - 11 * v];
  rellena(g, [ins(D.izq, .22, .3), ins(D.izq, .78, .3), ins(D.izq, .78, .62), ins(D.izq, .22, .62)], '#6E5A2E', 'rgba(40,30,15,.6)', .3); // placa
  g.strokeStyle = '#C9A24A'; g.lineWidth = .3; for (const v of [.4, .47, .54]) { g.beginPath(); g.moveTo(...ins(D.izq, .3, v)); g.lineTo(...ins(D.izq, .7, v)); g.stroke(); } // letras de la placa
  g.fillStyle = 'rgba(60,90,70,.25)'; g.beginPath(); g.moveTo(...ins(D.izq, .4, .3)); g.lineTo(...ins(D.izq, .5, .3)); g.lineTo(...ins(D.izq, .48, .05)); g.lineTo(...ins(D.izq, .42, .08)); g.fill(); // chorreón verde del bronce
  cajaPx(g, x, y, .21, .21, 1.4, '#C9BFA8', { z0: 14.2, izq: '#D8CEB6', top: '#E6DCC6' }); // cornisa
  // Estatua (los pies sobre la cornisa).
  g.save(); g.translate(x, y - 15.6);
  const br = '#5E806E', bl = '#9CC0A8', bo = '#344A3E', bh = '#C6E0CC';
  const grad2 = (x0, x1) => { const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, bl); gr.addColorStop(.45, br); gr.addColorStop(1, bo); return gr; };
  g.fillStyle = mezcla(bo, '#000000', .1); g.beginPath(); g.ellipse(0, 0, 3.4, 1.3, 0, 0, 7); g.fill(); // plinto de bronce
  // Capa detrás, cayendo hacia la derecha.
  g.fillStyle = bo; g.beginPath(); g.moveTo(-1.8, -13.2); g.quadraticCurveTo(3.5, -11, 4.2, -2.2); g.lineTo(2.2, -1.2); g.quadraticCurveTo(1.6, -7, .6, -12); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(20,30,25,.5)'; g.lineWidth = .3; for (const k of [0, 1]) { g.beginPath(); g.moveTo(.8 + k, -11.6); g.quadraticCurveTo(2.6 + k * .6, -7, 3 + k * .5, -2); g.stroke(); }
  // Piernas y botas.
  g.fillStyle = grad2(-1.6, 1.6); g.beginPath(); g.moveTo(-1.5, -6.2); g.lineTo(-1.6, -.3); g.lineTo(-.4, -.3); g.lineTo(-.2, -6.2); g.closePath(); g.fill(); g.beginPath(); g.moveTo(.2, -6.2); g.lineTo(.5, -.2); g.lineTo(1.7, -.2); g.lineTo(1.3, -6.2); g.closePath(); g.fill();
  g.fillStyle = bo; g.beginPath(); g.ellipse(-1, -.3, 1, .45, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(1.15, -.25, 1, .45, 0, 0, 7); g.fill();
  // Levita hasta las rodillas.
  g.fillStyle = grad2(-2.6, 2.6); g.beginPath(); g.moveTo(-1.9, -12.4); g.lineTo(1.9, -12.4); g.lineTo(2.5, -5.4); g.lineTo(.4, -5.8); g.lineTo(0, -8); g.lineTo(-.4, -5.8); g.lineTo(-2.5, -5.4); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(20,30,25,.45)'; g.lineWidth = .25; g.beginPath(); g.moveTo(0, -12.2); g.lineTo(0, -8); g.stroke(); g.fillStyle = bh; for (const z of [-11.4, -10.2, -9]) { g.beginPath(); g.arc(-.45, z, .18, 0, 7); g.fill(); } // botones
  g.fillStyle = bo; g.fillRect(-2, -9.4, 4, .6); // fajín
  // Espada al costado izquierdo, con la mano en el puño.
  g.strokeStyle = bo; g.lineWidth = .45; g.beginPath(); g.moveTo(-2.3, -8.6); g.lineTo(-3.4, -2.2); g.stroke(); g.strokeStyle = bh; g.lineWidth = .2; g.beginPath(); g.moveTo(-2.25, -8.4); g.lineTo(-3.25, -2.4); g.stroke();
  g.fillStyle = grad2(-3.2, -1); g.beginPath(); g.moveTo(-1.9, -12.2); g.quadraticCurveTo(-3, -11, -2.8, -9); g.lineTo(-2, -8.6); g.quadraticCurveTo(-2.1, -10.6, -1.4, -11.4); g.closePath(); g.fill(); // brazo izquierdo
  g.fillStyle = bl; g.beginPath(); g.ellipse(-2.4, -8.6, .55, .5, 0, 0, 7); g.fill(); // mano en el puño
  // Brazo derecho extendido, señalando al frente.
  g.fillStyle = grad2(1, 5); g.beginPath(); g.moveTo(1.6, -12.4); g.quadraticCurveTo(3.4, -12.8, 5.4, -14.4); g.lineTo(5.8, -13.6); g.quadraticCurveTo(3.8, -11.8, 1.8, -10.8); g.closePath(); g.fill();
  g.fillStyle = br; g.beginPath(); g.ellipse(5.9, -14.3, .55, .45, -.6, 0, 7); g.fill(); g.strokeStyle = br; g.lineWidth = .3; g.beginPath(); g.moveTo(6.2, -14.5); g.lineTo(7, -15); g.stroke(); // mano y dedo
  // Cuello, cabeza con patillas y cabello, cuello alto del uniforme.
  g.fillStyle = bo; g.beginPath(); g.moveTo(-1.2, -12.4); g.lineTo(1.2, -12.4); g.lineTo(.9, -13.4); g.lineTo(-.9, -13.4); g.closePath(); g.fill();
  const cab = g.createRadialGradient(-.6, -15.2, .3, 0, -14.6, 2.2); cab.addColorStop(0, bh); cab.addColorStop(.5, br); cab.addColorStop(1, bo);
  g.fillStyle = cab; g.beginPath(); g.ellipse(0, -14.7, 1.35, 1.65, 0, 0, 7); g.fill();
  g.fillStyle = bo; g.beginPath(); g.ellipse(.1, -15.8, 1.4, .8, 0, Math.PI * .95, Math.PI * 2.05); g.fill(); g.fillRect(.9, -15.2, .45, 1.4); // cabello y patilla
  // Luz del bronce en el borde izquierdo de la figura.
  g.strokeStyle = 'rgba(210,235,215,.55)'; g.lineWidth = .3; g.beginPath(); g.moveTo(-1.9, -12.2); g.lineTo(-2.45, -5.6); g.stroke(); g.beginPath(); g.moveTo(-1.5, -6); g.lineTo(-1.6, -.6); g.stroke();
  g.restore();
  reja(-.24, .24, .24, .24); reja(.24, -.24, .24, .24); // lados de adelante
}
// Busto de bronce sobre un pedestal alto (como los de las plazas de verdad), con su pie en (x, y).
function estatua(g, x, y) {
  g.save(); g.translate(x, y); g.scale(.68, .68); // a escala humana (antes era más alta que las casas)
  caja(g, .34, .34, 3, 0, 0, 0, '#CFC5AE'); caja(g, .26, .26, 3, 0, 0, 3, '#DCD2BC'); caja(g, .2, .2, 14, 0, 0, 6, '#E6DCC4'); caja(g, .28, .28, 2.4, 0, 0, 20, '#CFC5AE');
  rellena(g, [[-3.2, -13], [3.2, -11], [3.2, -8], [-3.2, -10]], '#8A7A5A', K.contorno, .3); g.fillStyle = '#E7C76B'; g.fillRect(-1.6, -11.2, 3.2, .8); // placa
  const z = -22.4, br = '#6C8E7C', bl = '#8FB09B', bo = '#4A6657';
  const hombros = g.createLinearGradient(-8, 0, 8, 0); hombros.addColorStop(0, bl); hombros.addColorStop(.55, br); hombros.addColorStop(1, bo);
  g.fillStyle = hombros; g.strokeStyle = 'rgba(30,45,38,.6)'; g.lineWidth = .4;
  g.beginPath(); g.moveTo(-6.4, z); g.quadraticCurveTo(-7.2, z - 4.2, -3.4, z - 6.2); g.lineTo(3.4, z - 6.2); g.quadraticCurveTo(7.2, z - 4.2, 6.4, z); g.closePath(); g.fill(); g.stroke(); // hombros y pecho
  g.fillStyle = hombros; g.fillRect(-1.5, z - 8.4, 3, 2.4); // cuello
  const cab = g.createRadialGradient(-1.2, z - 12, .6, 0, z - 11.4, 4.2); cab.addColorStop(0, '#A8C7B2'); cab.addColorStop(.6, br); cab.addColorStop(1, bo);
  g.fillStyle = cab; g.beginPath(); g.ellipse(0, z - 11.2, 3.1, 3.8, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = bo; g.beginPath(); g.ellipse(0, z - 13.4, 3.2, 1.9, 0, Math.PI, 0); g.fill(); // cabello
  g.strokeStyle = 'rgba(20,35,28,.55)'; g.lineWidth = .4; g.beginPath(); g.moveTo(-1.4, z - 11.4); g.lineTo(-.4, z - 11.4); g.moveTo(.8, z - 11.4); g.lineTo(1.8, z - 11.4); g.moveTo(.2, z - 11); g.lineTo(-.3, z - 9.6); g.stroke(); // ojos y nariz apenas
  g.strokeStyle = bo; g.lineWidth = .5; g.beginPath(); g.moveTo(-3.4, z - 3); g.quadraticCurveTo(0, z - 1.2, 3.4, z - 3); g.stroke(); // solapa
  g.restore();
}
function maceta(g, x, y) { materas(g, [[x, y]]); } // las materas nuevas de las casas (antes cuatro círculos)
// n: 0 plaza de fundación (tierra y cruz), 1 plaza mayor (empedrada), 2 plaza cívica (pila y faroles), 3 plaza de la polis (estatua).
function plazaN(g, n) {
  const s = [.56, .6, .62, .64][n];
  // Paso 2 de la fase visual: el piso (tierra, empedrado o damero) se pinta en el suelo (asiento.js); aquí va lo que
  // se levanta. Redibujada a escala humana (pedido de Juan: «la plaza se ve horrible»): cruz y busto más bajos,
  // árboles de verdad, canteros con seto y flores, faroles de hierro, bancas y bandera con su basa.
  const z = 0, Q = (r, c) => P(r, c, z);
  const cantero = (r, c, flores) => { // jardinera baja con borde de ladrillo, seto y flores
    const p = Q(r, c); cajaPx(g, p[0], p[1], .16, .1, 1.2, '#B5654A', { izq: '#C4724F', top: '#5E8B42' });
    const R = mulberry(Math.round(r * 97 + c * 31 + 500));
    for (let k = 0; k < 9; k++) { const u = (k + .5) / 9 - .5, hx = p[0] + u * 4.6 - .2, hy = p[1] - 1.6 + u * 1.6; hojaP(g, hx, hy, -Math.PI / 2 + (R() - .5) * 1.4, 1.8 + R(), .6, R() < .5 ? '#4E7A3A' : '#6F9C4C', false); }
    if (flores) for (let k = 0; k < 5; k++) { const u = (k + .5) / 5 - .5; g.fillStyle = ['#D8433A', '#F4EFE4', '#E7B23C', '#C2407A'][k % 4]; g.beginPath(); g.arc(p[0] + u * 4.4, p[1] - 2.6 + u * 1.4 - R() * .6, .55, 0, 7); g.fill(); }
  };
  if (n === 0) {
    // Plaza de fundación: tierra, cruz de madera sobre un montón de piedras, el samán y la talanquera de amarrar.
    { const q = Q(-.05, s - .14); arbolito(g, q[0], q[1], 1.25, '#4E7A3A'); }
    const C = Q(0, 0);
    for (const [dx, dy] of [[-2.4, .2], [2, .6], [0, 1.2], [-1, -.6], [1.4, -.4]]) { g.fillStyle = '#8E8676'; g.beginPath(); g.ellipse(C[0] + dx, C[1] + dy, 1.5, .9, 0, 0, 7); g.fill(); g.fillStyle = '#B4AC9C'; g.beginPath(); g.ellipse(C[0] + dx - .4, C[1] + dy - .4, .7, .4, 0, 0, 7); g.fill(); }
    cajaPx(g, C[0], C[1], .03, .03, 16, K.madera, { z0: .8, izq: K.maderaLuz }); cajaPx(g, C[0], C[1], .16, .03, 2, K.madera, { z0: 11.6, izq: K.maderaLuz }); // cruz de madera
    const t0 = Q(s - .14, -.3), t1 = Q(s - .14, .2); for (const t of [t0, t1]) cajaPx(g, t[0], t[1], .02, .02, 5, K.maderaOsc, { izq: K.madera }); g.strokeStyle = K.madera; g.lineWidth = 1; g.beginPath(); g.moveTo(t0[0], t0[1] - 4.2); g.lineTo(t1[0], t1[1] - 4.2); g.stroke(); // talanquera
    const f = Q(-.05, -s + .12); cajaPx(g, f[0], f[1], .05, .05, 1.2, '#A39A88', { izq: '#B4AC9C' }); bandera(g, f[0], f[1] - 1.2, 22, TRICOLOR);
    return;
  }
  // Árboles en las esquinas de atrás, canteros en las otras, faroles desde la plaza cívica.
  // Por lados de la pantalla: atrás Q(-s,-s), derecha Q(-s,s), adelante Q(s,s), izquierda Q(s,-s). Nada justo
  // detrás ni delante del monumento del centro; lo de atrás se pinta primero.
  const f = Q(-s + .1, .12); cajaPx(g, f[0], f[1], .05, .05, 1.4, '#A39A88', { izq: '#B4AC9C' }); bandera(g, f[0], f[1] - 1.4, n >= 2 ? 26 : 22, TRICOLOR); // orilla de atrás a la derecha
  if (n >= 2) { const q = Q(-.12, -s + .1); farol(g, q[0], q[1], 12); } // orilla de atrás a la izquierda
  { const q = Q(-s + .14, s - .14); arbolito(g, q[0], q[1], 1.05, '#4E7A3A'); } // esquina derecha
  cantero(.1, -s + .14, true);
  const C = Q(0, 0);
  if (n === 1) cruzDePiedra(g, C[0], C[1], 1);
  else if (n === 2) pilaPlaza(g, C[0], C[1], 8.5, 13);
  else monumentoProcer(g, C[0], C[1]);
  { const q = Q(s - .14, -s + .14); arbolito(g, q[0], q[1], .95, '#5E8B42'); } // esquina izquierda
  { const q = Q(s - .12, -.2); bancoMadera(g, q[0], q[1]); }
  if (n >= 2) { const q = Q(-.2, s - .12); bancoMadera(g, q[0], q[1]); const fr = Q(.14, s - .1); farol(g, fr[0], fr[1], 12); } // orilla de adelante a la derecha
  cantero(s - .14, s - .2, n >= 2);
}

// Estadio de cuatro épocas: graderías en dos lados, la cancha de pasto y el borde de entrada.
function estadioN(g, e) {
  const sf = .34, dep = .38, so = sf + dep, d = dep / 4;
  const fondo = ['#BCA67A', '#C7B995', '#BDB8AC', '#C9C6BE'][e];
  g.save(); g.globalAlpha = .2; g.fillStyle = '#26301E'; poli(g, [P(-so, -so), P(-so, so), P(so + .06, so + .08), P(so + .08, -so + .02)]); g.fill(); g.restore();
  caja(g, 2 * so, 2 * so, 1.2, 0, 0, 0, fondo);
  const zc = 1.2;
  suelo(g, sf, zc, e === 0 ? '#B7A06C' : '#7FA35C');
  g.save(); g.strokeStyle = 'rgba(250,245,230,.85)'; g.lineWidth = .5;
  g.beginPath(); g.moveTo(...P(-sf, -sf, zc)); g.lineTo(...P(-sf, sf, zc)); g.lineTo(...P(sf, sf, zc)); g.lineTo(...P(sf, -sf, zc)); g.closePath(); g.stroke();
  g.beginPath(); g.moveTo(...P(0, -sf, zc)); g.lineTo(...P(0, sf, zc)); g.stroke(); const cc = P(0, 0, zc); g.beginPath(); g.ellipse(cc[0], cc[1], 5.5, 2.8, 0, 0, 7); g.stroke();
  for (const c of [-sf, sf]) { const a = P(-.07, c, zc), b = P(.07, c, zc); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
  g.restore();
  const cols = e === 0 ? ['#9A6A3E', '#B08050'] : e === 1 ? ['#C9BDA3', '#B5A98C'] : e === 2 ? ['#B9B6AE', '#A8A59D'] : ['#C9C6BE', '#B3B0A8'];
  const asientos = ['#C0392B', '#E7C76B', '#2D5D72', '#F4F1E6'];
  const rng = k => ((k * 9301 + 49297) % 233280) / 233280;
  const gente = (r, c, z, k) => { if (e === 0 && k % 2) return; const q = P(r, c, z); g.fillStyle = asientos[(k * 7 + (e * 3)) % 4]; g.globalAlpha = .9; g.beginPath(); g.arc(q[0], q[1] - 1.1, .85, 0, 7); g.fill(); g.globalAlpha = 1; };
  // Graderío del lado del fondo derecho (c = -so… a = izquierda) y del fondo izquierdo: de afuera hacia adentro.
  for (let k = 3; k >= 0; k--) { // lado de la columna menor (izquierdo atrás)
    const c = -sf - d * (k + .5), h = 2.6 * (k + 1);
    caja(g, d, 2 * so - .02, h, 0, c, zc - 1.2, cols[k % 2]);
    for (let j = 0; j < 7; j++) gente(-so + .08 + j * (2 * so - .16) / 6, c + d * .1, zc - 1.2 + h, j + k * 3);
  }
  for (let k = 3; k >= 0; k--) { // lado de la fila menor (derecho atrás)
    const r = -sf - d * (k + .5), h = 2.6 * (k + 1);
    caja(g, 2 * so - .02, d, h, r, 0, zc - 1.2, cols[(k + 1) % 2]);
    for (let j = 0; j < 7; j++) gente(r + d * .1, -so + .08 + j * (2 * so - .16) / 6, zc - 1.2 + h, j + k * 5);
  }
  // Techo en voladizo sobre los dos graderíos (concreto y moderno).
  if (e >= 2) {
    const zt = 17;
    for (const [pts, col] of [[[[-so, -so], [-so, so], [-sf, so], [-sf, -so]], e === 3 ? '#F4F1E8' : '#C9C6BE'], [[[-so, -so], [-sf, -so], [-sf, -sf - .0], [-so, -sf]], e === 3 ? '#E6E2D8' : '#B3B0A8']]) { void pts; void col; }
    rellena(g, [P(-so, -so, zt), P(-so, so, zt), P(-sf + .02, so, zt - 1.5), P(-sf + .02, -so, zt - 1.5)], e === 3 ? '#F4F1E8' : '#C9C6BE', K.contorno, .4);
    rellena(g, [P(-so, -so, zt), P(-sf + .02, -so, zt - 1.5), P(-sf + .02, -sf, zt - 1.5), P(-so, -sf, zt)], e === 3 ? '#E6E2D8' : '#B3B0A8', K.contorno, .4);
    for (const [r, c] of [[-so + .04, -so + .06], [-so + .04, so - .06], [-sf, -so + .06]]) { const a = P(r, c, 0), b = P(r, c, zt - .6); g.strokeStyle = e === 3 ? '#8A8E92' : '#7A766C'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
  }
  // Frente bajo: valla de palos (tierra), muro con arcos (piedra y ladrillo) o barandas (concreto).
  const alto = e === 0 ? 3.2 : 4.4;
  if (e === 0) {
    g.strokeStyle = K.maderaOsc; g.lineWidth = 1; for (let k = 0; k <= 9; k++) { const t = -so + k * 2 * so / 9; for (const [a, b] of [[P(so, t, zc), P(so, t, zc + alto)], [P(t, so, zc), P(t, so, zc + alto)]]) { g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } }
    g.strokeStyle = '#C9B48A'; g.lineWidth = .6; for (const z of [1.5, 3]) { g.beginPath(); g.moveTo(...P(so, -so, zc + z)); g.lineTo(...P(so, so, zc + z)); g.lineTo(...P(-so, so, zc + z)); g.stroke(); }
  } else {
    const col = e === 1 ? '#D8CAAA' : e === 2 ? K.ladrillo : '#E4E0D6';
    const FR = caras(2 * so, .05, alto, so, 0, zc - 1.2 + 1.2), FD = caras(.05, 2 * so, alto, 0, so, zc);
    rellena(g, FR.izq, col); rellena(g, FR.der, mezcla(col, '#000000', .2));
    rellena(g, FD.izq, mezcla(col, '#000000', .1)); rellena(g, FD.der, mezcla(col, '#000000', .22));
    if (e === 1 || e === 2) { arcada(g, { ...FR, en: FR.en }, 'izq', 6, 0, alto - 1, .06, .94, '#5A4A3C'); }
    else { g.strokeStyle = '#8A8E92'; g.lineWidth = .5; for (let k = 0; k <= 12; k++) { const u = k / 12; g.beginPath(); g.moveTo(...FR.en('izq', u, 0)); g.lineTo(...FR.en('izq', u, alto)); g.stroke(); } }
    const pt = P(so - .02, .02, zc); rellena(g, [[pt[0] - 6, pt[1] + 1], [pt[0] + 6, pt[1] + 1], [pt[0] + 6, pt[1] - 7], [pt[0] - 6, pt[1] - 7]], '#4A3A2C', K.contorno, .4);
  }
  // Mástiles de luz, banderines y bandera.
  if (e >= 2) for (const [r, c] of [[so - .03, so - .03], [so - .03, -so + .03], [-so + .03, so - .03]]) { const a = P(r, c, 0), b = P(r, c, 24); g.strokeStyle = '#6B6258'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); rellena(g, [[b[0] - 5, b[1] - 1], [b[0] + 5, b[1] - 1], [b[0] + 5, b[1] - 4], [b[0] - 5, b[1] - 4]], '#F6E3A0', K.contorno, .3); }
  if (e <= 1) { const a = P(so, -so, zc + alto), b = P(so, so, zc + alto), c = P(-so, so, zc + alto); for (const [p, q] of [[a, b], [b, c]]) { g.strokeStyle = '#6B4F3A'; g.lineWidth = .4; g.beginPath(); g.moveTo(...p); g.quadraticCurveTo((p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + 3, ...q); g.stroke(); for (let k = 1; k < 8; k++) { const t = k / 8, x = p[0] + (q[0] - p[0]) * t, y = p[1] + (q[1] - p[1]) * t + Math.sin(t * Math.PI) * 3; g.fillStyle = ['#C0602A', '#E7C76B', '#2D6E5E', '#C4513B'][k % 4]; g.beginPath(); g.moveTo(x - 1.2, y); g.lineTo(x + 1.2, y); g.lineTo(x, y + 2.4); g.fill(); } } }
  const bb = P(so - .04, so - .04, zc); bandera(g, bb[0], bb[1], e >= 2 ? 24 : 16, TRICOLOR);
  void rng;
}

// Cantera de cuatro épocas: un frente de roca en terrazas, sillares cortados y la máquina de cada época.
function canteraN(g, e) {
  const roca = e === 3 ? '#9AA0A4' : '#A39A88', rocaOsc = mezcla(roca, '#000000', .1), cuerpo = '#D9D0BC';
  g.save(); g.globalAlpha = .2; g.fillStyle = '#26301E'; poli(g, [P(-.5, -.5), P(-.5, .5), P(.56, .58), P(.58, -.46)]); g.fill(); g.restore();
  suelo(g, .5, 0, '#C9B68E'); g.fillStyle = 'rgba(110,90,60,.3)'; for (let k = 0; k < 14; k++) { const q = P(-.4 + (k * .37 % 1) * .8, -.4 + (k * .61 % 1) * .8, 0); g.beginPath(); g.ellipse(q[0], q[1], 2.2, 1, 0, 0, 7); g.fill(); }
  // Una hoya excavada: dos muros de roca escalonados al fondo y el piso de trabajo al frente.
  const cajas = [];
  // Muro del fondo derecho (r negativo): una pared alta y un escalón en dos tramos.
  cajas.push({ w: .98, d: .17, h: 25, r: -.41, c: 0 }, { w: .48, d: .15, h: 15, r: -.24, c: -.25 }, { w: .48, d: .15, h: 11, r: -.24, c: .25 });
  // Muro del fondo izquierdo (c negativo).
  cajas.push({ w: .17, d: .8, h: 25, r: .09, c: -.41 }, { w: .15, d: .4, h: 14, r: -.02, c: -.24 }, { w: .15, d: .4, h: 10, r: .38, c: -.24 });
  cajas.sort((x, y) => (x.r + x.c) - (y.r + y.c));
  for (const { w, d, h, r, c } of cajas) {
    const B = caja(g, w, d, h, r, c, 0, roca);
    g.save(); g.strokeStyle = 'rgba(60,54,44,.4)'; g.lineWidth = .5;
    for (let z = 3.2; z < h; z += 3.8) for (const cara of ['izq', 'der']) { g.beginPath(); g.moveTo(...B.en(cara, 0, z)); g.lineTo(...B.en(cara, 1, z + (z % 2 ? .8 : -.6))); g.stroke(); }
    g.restore();
    // Peñascos sobre el borde de arriba.
    const q = P(r, c, h); g.fillStyle = rocaOsc; g.beginPath(); g.ellipse(q[0] + 2, q[1] - 1, 4.4, 1.9, 0, 0, 7); g.fill(); g.fillStyle = mezcla(roca, '#FFFFFF', .22); g.beginPath(); g.ellipse(q[0] - 3, q[1] - 2, 3, 1.4, 0, 0, 7); g.fill();
    if (h > 20) { g.fillStyle = '#9FA86A'; g.beginPath(); g.ellipse(q[0], q[1] - 3, 5, 1.8, 0, 0, 7); g.fill(); }
  }
  // Rampa de tierra que baja por el frente izquierdo al piso de la hoya.
  rellena(g, [P(.14, -.5, 7), P(.34, -.5, 7), P(.34, -.1, 0), P(.14, -.1, 0)], '#B9A57C', null);
  g.strokeStyle = 'rgba(80,60,40,.4)'; g.lineWidth = .4; for (let k = 1; k < 5; k++) { const t = k / 5; g.beginPath(); g.moveTo(...P(.14, -.5 + .4 * t, 7 - 7 * t)); g.lineTo(...P(.34, -.5 + .4 * t, 7 - 7 * t)); g.stroke(); }
  // Sillares ya cortados al frente.
  const pila = [[.32, -.3, 0], [.32, -.18, 0], [.26, -.3, 4.6], [.4, -.26, 0]];
  for (const [r, c, z] of pila) caja(g, .12, .1, 4.6, r, c, z, cuerpo);
  const a = P(.1, .3); const carretilla = () => { rellena(g, [[a[0] - 5, a[1] - 3], [a[0] + 3, a[1] + 1], [a[0] + 3, a[1] - 3], [a[0] - 5, a[1] - 7]], '#6E4529', K.contorno, .3); g.fillStyle = '#D9D0BC'; g.fillRect(a[0] - 3.4, a[1] - 7.4, 5, 3); g.fillStyle = '#2E2A28'; g.beginPath(); g.arc(a[0] + 4, a[1] + 1.4, 1.6, 0, 7); g.fill(); };
  if (e <= 1) {
    // Grúa de palo con polea y cuerda sobre un sillar colgado.
    const base = P(.24, .06, 0), tope = P(.24, .06, 30); g.strokeStyle = K.maderaOsc; g.lineWidth = 1.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(...base); g.lineTo(...tope); g.stroke();
    g.lineWidth = 1.2; g.beginPath(); g.moveTo(tope[0], tope[1]); g.lineTo(tope[0] - 15, tope[1] + 4); g.moveTo(base[0] - 5, base[1] + 3); g.lineTo(tope[0], tope[1] + 12); g.stroke();
    g.strokeStyle = '#4A4036'; g.lineWidth = .5; g.beginPath(); g.moveTo(tope[0] - 14, tope[1] + 4.2); g.lineTo(tope[0] - 14, tope[1] + 16); g.stroke(); caja(g, .12, .1, 4, .24, -.18, 0, cuerpo); carretilla();
  } else if (e === 2) {
    // Vía de rieles y vagoneta con piedra.
    g.strokeStyle = '#5A5148'; g.lineWidth = .8; for (const o of [-.02, .06]) { g.beginPath(); g.moveTo(...P(.2 + o, -.4, 0)); g.lineTo(...P(.2 + o, .42, 0)); g.stroke(); }
    g.strokeStyle = K.maderaOsc; g.lineWidth = .6; for (let k = 0; k < 9; k++) { const c = -.38 + k * .1; g.beginPath(); g.moveTo(...P(.17, c, 0)); g.lineTo(...P(.27, c, 0)); g.stroke(); }
    const v = P(.24, .22, 0); rellena(g, [[v[0] - 6, v[1] - 2], [v[0] + 5, v[1] + 3], [v[0] + 5, v[1] - 3], [v[0] - 6, v[1] - 8]], '#5E646C', K.contorno, .3); rellena(g, [[v[0] - 6, v[1] - 8], [v[0] + 5, v[1] - 3], [v[0] + 7, v[1] - 4.4], [v[0] - 4, v[1] - 9.8]], '#8A9096', K.contorno, .3);
    for (const [dx, dy] of [[-2, -10.4], [1, -9], [3, -7.2]]) { g.fillStyle = '#B9B09C'; g.beginPath(); g.ellipse(v[0] + dx, v[1] + dy, 2, 1.4, 0, 0, 7); g.fill(); }
  } else {
    // Excavadora amarilla y volqueta.
    const x = P(.28, .1); g.fillStyle = '#2E2A28'; g.beginPath(); g.ellipse(x[0], x[1] + 1, 9, 3, 0, 0, 7); g.fill();
    rellena(g, [[x[0] - 7, x[1] - 1], [x[0] + 5, x[1] + 3.5], [x[0] + 5, x[1] - 3], [x[0] - 7, x[1] - 7.5]], '#E0A92A', K.contorno, .3);
    rellena(g, [[x[0] - 5, x[1] - 8], [x[0] + 1, x[1] - 5.6], [x[0] + 1, x[1] - 11], [x[0] - 5, x[1] - 13.4]], '#E7B83A', K.contorno, .3);
    g.strokeStyle = '#E0A92A'; g.lineWidth = 1.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x[0] - 5, x[1] - 11); g.lineTo(x[0] - 12, x[1] - 17); g.lineTo(x[0] - 15, x[1] - 11); g.stroke();
    rellena(g, [[x[0] - 17, x[1] - 11], [x[0] - 13, x[1] - 9], [x[0] - 13, x[1] - 12.5], [x[0] - 17, x[1] - 14]], '#6E6E6E', K.contorno, .3);
    const t = P(.16, -.26); carro(g, t[0], t[1], '#E0A92A', '#2E2A28');
  }
  // Polvo suspendido sobre el frente.
  g.save(); g.globalAlpha = .18; g.fillStyle = '#E6DCC0'; for (const [dx, dy, rx] of [[-14, -26, 9], [-4, -32, 7], [10, -22, 8]]) { g.beginPath(); g.ellipse(dx, dy, rx, rx * .5, 0, 0, 7); g.fill(); } g.restore();

}


// ---------- Teatro al aire libre, museo con muro de nichos, cancha, y retoques de banco, hospital, biblioteca y cuartel ----------
// Anillo de gradas semicircular alrededor de (r0, c0): peldaños de afuera hacia adentro que suben hacia el espectador.
function gradasArco(g, r0, c0, rIn, rOut, n, z0, paso, col, colFrente, gente) {
  const pt = (a, rad, z) => P(r0 + rad * Math.sin(a), c0 + rad * Math.cos(a), z), A = 24;
  for (let k = 0; k < n; k++) {
    const r1 = rIn + (rOut - rIn) * k / n, r2 = rIn + (rOut - rIn) * (k + 1) / n, z = z0 + paso * (k + 1);
    const top = []; for (let i = 0; i <= A; i++) top.push(pt(Math.PI * i / A, r2, z)); for (let i = A; i >= 0; i--) top.push(pt(Math.PI * i / A, r1, z));
    rellena(g, top, mezcla(col, '#FFFFFF', .12 * (k % 2)), K.contorno, .25);
    const fr = []; for (let i = 0; i <= A; i++) fr.push(pt(Math.PI * i / A, r2, z)); for (let i = A; i >= 0; i--) fr.push(pt(Math.PI * i / A, r2, z - paso));
    rellena(g, fr, colFrente, null);
    if (gente) for (let i = 1; i < 9; i++) { const a = Math.PI * i / 9, q = pt(a, (r1 + r2) / 2, z); g.fillStyle = ['#C0392B', '#E7C76B', '#2D5D72', '#F4F1E6', '#6E8F4A'][(i * 3 + k) % 5]; g.globalAlpha = .9; g.beginPath(); g.arc(q[0], q[1] - 1, .8, 0, 7); g.fill(); g.globalAlpha = 1; }
  }
}
function teatroN(g, e) {
  g.save(); g.scale(1.22, 1.22);
  teatroDib(g, e);
  g.restore();
}
function teatroDib(g, e) {
  const piedra = ['#B09A72', '#D8C9A4', '#C9825E', '#DAD6CC'][e], oscuro = mezcla(piedra, '#000000', .25);
  g.save(); g.globalAlpha = .18; g.fillStyle = '#26301E'; poli(g, [P(-.5, -.5), P(-.5, .5), P(.58, .6), P(.6, -.48)]); g.fill(); g.restore();
  suelo(g, .52, 0, e === 0 ? '#C9B68E' : '#CFC4AA');
  // Gradas en media luna frente al escenario.
  gradasArco(g, -.12, 0, .17, .6, 5, 0, 1.6, e === 0 ? '#9A7A4A' : piedra, oscuro, e >= 1);
  // Escenario al fondo.
  caja(g, .74, .3, 4, -.34, 0, 0, e === 0 ? '#8A5A36' : mezcla(piedra, '#000000', .1));
  const base = caras(.74, .3, 4, -.34, 0, 0);
  if (e === 0) { // tablado con telón de tela y banderines
    for (const c of [-.34, .34]) { const p = P(-.44, c, 4), q = P(-.44, c, 24); g.strokeStyle = K.maderaOsc; g.lineWidth = 1.4; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); }
    const a = P(-.44, -.34, 22), b = P(-.44, .34, 22); rellena(g, [a, b, [b[0], b[1] + 14], [a[0], a[1] + 14]], '#B9442F', K.contorno, .4);
    g.strokeStyle = 'rgba(255,230,180,.5)'; g.lineWidth = .5; for (let k = 1; k < 8; k++) { const t = k / 8, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 14); g.stroke(); }
    g.strokeStyle = '#6B4F3A'; g.lineWidth = .4; const p1 = P(-.44, -.34, 24), p2 = P(.1, -.4, 20); g.beginPath(); g.moveTo(...p1); g.quadraticCurveTo((p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2 + 4, ...p2); g.stroke();
  } else {
    // Concha acústica: muro trasero con un gran arco y nervaduras.
    const W = caja(g, .78, .1, 22, -.44, 0, 0, piedra);
    const interior = ['', '#6E4F34', '#7A3A28', '#EDEBE4'][e], arco = (u0, u1, z0, z1, col) => hueco(g, W, 'izq', u0, u1, z0, z1, col, true);
    arco(.1, .9, 4, 14, mezcla(oscuro, '#000000', .35));
    for (let k = 0; k < 4; k++) arco(.14 + k * .05, .86 - k * .05, 4, 13.5 - k * 2, mezcla(interior, '#FFFFFF', k * .12));
    g.strokeStyle = 'rgba(40,30,20,.55)'; g.lineWidth = .4; for (const u of [.3, .5, .7]) { g.beginPath(); g.moveTo(...W.en('izq', u, 4)); g.quadraticCurveTo(...W.en('izq', u, 13.5), ...W.en('izq', .5, 17)); g.stroke(); }
    // Remate con la bandera y un frontón bajo.
    const m = W.en('izq', .5, 22); rellena(g, [W.en('izq', .06, 22), W.en('izq', .94, 22), [m[0] + 18, m[1] - 3], [m[0] - 18, m[1] - 3]], mezcla(piedra, '#FFFFFF', .2), K.contorno, .4);
    if (e === 3) { g.strokeStyle = '#6E6E6E'; g.lineWidth = .8; const l = P(-.34, 0, 22); g.beginPath(); g.moveTo(l[0] - 14, l[1] + 12); g.lineTo(l[0] + 14, l[1] + 12); g.stroke(); for (const dx of [-12, -4, 4, 12]) { g.fillStyle = '#F6E3A0'; g.beginPath(); g.arc(l[0] + dx, l[1] + 12.6, 1, 0, 7); g.fill(); } }
  }
  // Escalones del escenario, faroles, bandera.
  caja(g, .3, .06, 1.6, -.17, 0, 0, mezcla(piedra, '#000000', .06));
  for (const c of [-.46, .46]) { const q = P(.26, c, 0); farol(g, q[0], q[1], 11); }
  const bd = P(-.46, .38, 4); bandera(g, bd[0], bd[1], e === 0 ? 14 : 22, TRICOLOR);
  const ar = P(.44, -.46, 0); arbolito(g, ar[0], ar[1], .9, '#5E8B42');
}

// Museo de la memoria: casona con patio, estanque y un muro de nichos con velas encendidas.
function museoN(g) {
  g.save(); g.globalAlpha = .2; g.fillStyle = '#26301E'; poli(g, [P(-.5, -.5), P(-.5, .5), P(.54, .58), P(.56, -.46)]); g.fill(); g.restore();
  suelo(g, .5, 0, '#CDBF9E'); empedrado(g, .5, 0, .125, 'rgba(90,76,56,.25)');
  // Casona del fondo: corredor largo y techo de teja.
  const F = caras(.66, .26, 12, -.26, -.14);
  sombraCasa(g, F); muros(g, F, '#EFE0B8', '#6E4A3A');
  arcada(g, F, 'izq', 5, 0, 8.4, .04, .96, '#4A3A2C');
  for (const u of [.2, .5, .8]) ventana(g, F, 'izq', u, 10, .08, 1.8, '#6E4A3A', { vidrio: '#3A2A1E', postigos: false });
  dosAguas(g, F, 7, MAT.tejaVieja);
  letrero(g, F, .5, 11, '#3E3A34', null);
  // Muro de los nichos, a la derecha: cuadrícula de nichos con una vela en cada uno.
  const W = caras(.1, .78, 17, .02, .44);
  muros(g, W, '#5A5248', '#3A342C');
  for (let fila = 0; fila < 4; fila++) for (let col = 0; col < 9; col++) {
    const u = .07 + col * .1, z = 3 + fila * 3.4; hueco(g, W, 'der', u, u + .06, z, z + 2.2, '#2A2420');
    const q = W.en('der', u + .03, z + .7); g.fillStyle = '#F6D27A'; g.globalAlpha = .55 + ((col * 5 + fila * 3) % 4) * .1; g.beginPath(); g.ellipse(q[0], q[1], .55, .95, 0, 0, 7); g.fill(); g.globalAlpha = 1;
  }
  rellena(g, [P(W.f, W.a, 17), P(W.f, W.b, 17), P(W.t, W.b, 17), P(W.t, W.a, 17)], '#7A7266', null);
  // Estanque de reflejo y el árbol de la memoria.
  const q0 = P(.14, -.1, 1); rellena(g, [P(.08, -.34, 1), P(.08, .12, 1), P(.3, .12, 1), P(.3, -.34, 1)], '#7FB3C4', K.contorno, .4); caja(g, .52, .26, 1, .19, -.11, 0, '#BFB4A0'); rellena(g, [P(.08, -.34, 1.1), P(.08, .12, 1.1), P(.3, .12, 1.1), P(.3, -.34, 1.1)], '#7FB3C4', null);
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = .4; for (const k of [.12, .22, .3]) { g.beginPath(); g.moveTo(...P(.14, -.3 + k, 1.2)); g.lineTo(...P(.14, -.2 + k, 1.2)); g.stroke(); } void q0;
  const t = P(.34, -.36, 0); arbolito(g, t[0], t[1], 1.25, '#5E8B42'); g.fillStyle = '#E7C76B'; for (const [dx, dy] of [[-7, -17], [4, -21], [8, -15], [-2, -13]]) { g.beginPath(); g.ellipse(t[0] + dx, t[1] + dy, .7, 1.6, 0, 0, 7); g.fill(); } // cintas amarillas
  const bd = P(.46, .42, 0); bandera(g, bd[0], bd[1], 24, TRICOLOR);
}

// Cancha de microfútbol con malla, arcos con red, reflectores y una banca.
function canchaN(g) {
  g.save(); g.globalAlpha = .18; g.fillStyle = '#26301E'; poli(g, [P(-.5, -.5), P(-.5, .5), P(.56, .58), P(.58, -.46)]); g.fill(); g.restore();
  caja(g, 1, .8, 1.2, 0, 0, 0, '#B9B2A2');
  const z = 1.2;
  rellena(g, [P(-.4, -.46, z), P(-.4, .46, z), P(.4, .46, z), P(.4, -.46, z)], '#4F8A6A', null);
  rellena(g, [P(-.3, -.36, z), P(-.3, .36, z), P(.3, .36, z), P(.3, -.36, z)], '#6FA6BC', null);
  g.save(); g.strokeStyle = 'rgba(250,245,230,.9)'; g.lineWidth = .55;
  g.beginPath(); g.moveTo(...P(-.3, -.36, z)); g.lineTo(...P(-.3, .36, z)); g.lineTo(...P(.3, .36, z)); g.lineTo(...P(.3, -.36, z)); g.closePath(); g.stroke();
  g.beginPath(); g.moveTo(...P(0, -.36, z)); g.lineTo(...P(0, .36, z)); g.stroke(); const c0 = P(0, 0, z); g.beginPath(); g.ellipse(c0[0], c0[1], 6, 3, 0, 0, 7); g.stroke();
  for (const c of [-.36, .36]) { g.beginPath(); g.moveTo(...P(-.1, c, z)); g.lineTo(...P(.1, c, z)); g.stroke(); }
  g.restore();
  // Arcos con red.
  for (const c of [-.36, .36]) {
    const a = P(-.1, c, z), b = P(.1, c, z); g.strokeStyle = '#F4F1E8'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[0], a[1] - 9); g.lineTo(b[0], b[1] - 9); g.lineTo(b[0], b[1]); g.stroke();
    g.strokeStyle = 'rgba(240,240,235,.45)'; g.lineWidth = .3; for (let k = 1; k < 6; k++) { const t = k / 6, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 9); g.stroke(); }
  }
  // Malla perimetral: postes y alambre en los dos lados del frente.
  g.strokeStyle = '#6E7378'; g.lineWidth = .8;
  for (let k = 0; k <= 8; k++) { const c = -.5 + k * .125; for (const [p, q] of [[P(.45, c, 0), P(.45, c, 8)]]) { g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); } }
  for (let k = 0; k <= 6; k++) { const r = -.4 + k * .135; g.beginPath(); g.moveTo(...P(r, .52, 0)); g.lineTo(...P(r, .52, 8)); g.stroke(); }
  g.strokeStyle = 'rgba(150,158,165,.55)'; g.lineWidth = .35;
  for (let k = 0; k <= 4; k++) { const h = k * 2; g.beginPath(); g.moveTo(...P(.45, -.5, h)); g.lineTo(...P(.45, .5, h)); g.stroke(); g.beginPath(); g.moveTo(...P(-.4, .52, h)); g.lineTo(...P(.45, .52, h)); g.stroke(); }
  for (const [r, c] of [[-.36, -.46], [.36, -.46]]) { const a = P(r, c, 0), b = P(r, c, 22); g.strokeStyle = '#6B6258'; g.lineWidth = 1; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); rellena(g, [[b[0] - 4, b[1] - 1], [b[0] + 4, b[1] - 1], [b[0] + 4, b[1] - 3.6], [b[0] - 4, b[1] - 3.6]], '#F6E3A0', K.contorno, .3); }
  const bn = P(.52, -.1, 0); bancoMadera(g, bn[0], bn[1]);
  const bd = P(.5, .5, 0); bandera(g, bd[0], bd[1], 16, TRICOLOR);
}

// Banco con pórtico de columnas y frontón (época 1 y 2): la fachada se reconoce de lejos.
function bancoClasico(g, e) {
  const piedra = e === 1 ? '#EDE4D2' : '#E6DCC6', F = caras(.8, .58, 19, -.06, 0);
  sombraCasa(g, F); muros(g, F, piedra, e === 2 ? '#6E6658' : '#5A3A2A');
  if (e === 2) sillares(g, F);
  for (const u of [.12, .88]) { hueco(g, F, 'izq', u - .07, u + .07, 4, 12, '#3A3A3A', true); hueco(g, F, 'izq', u - .06, u + .06, 14, 17.4, '#3A3A3A', true); }
  for (const u of [.3, .7]) { hueco(g, F, 'der', u - .07, u + .07, 4, 12, '#3A3A3A', true); hueco(g, F, 'der', u - .06, u + .06, 14, 17.4, '#3A3A3A', true); }
  azotea(g, F, '#CFC5AE');
  // Pórtico: gradas, cuatro columnas, friso con su letrero y frontón con la moneda.
  const f = F.f + .09; caja(g, .5, .16, 1.6, F.f + .06, 0, 0, '#D8CEB8'); caja(g, .46, .12, 1.4, F.f + .05, 0, 1.6, '#D8CEB8');
  hueco(g, F, 'izq', .4, .6, 3, 13, '#2E2A28', true); // la puerta fuerte
  g.fillStyle = '#C9A24A'; const pm = F.en('izq', .5, 8); g.beginPath(); g.arc(pm[0], pm[1], 1.3, 0, 7); g.fill();
  for (const c of [-.2, -.07, .07, .2]) caja(g, .045, .045, 14, f, c, 3, '#F4EEE2');
  caja(g, .5, .1, 2.2, f, 0, 17, '#F4EEE2'); const l = P(f + .06, 0, 18); g.save(); g.fillStyle = '#8A6A2A'; g.font = 'bold 2.6px serif'; g.textAlign = 'center'; g.fillText('BANCO', l[0], l[1] + .6); g.restore();
  const A = P(f + .06, -.27, 19.2), B = P(f + .06, .27, 19.2), M = P(f + .06, 0, 27);
  rellena(g, [A, B, M], '#F4EEE2'); g.strokeStyle = K.contorno; g.lineWidth = .5; g.beginPath(); g.moveTo(...A); g.lineTo(...M); g.lineTo(...B); g.closePath(); g.stroke();
  const mc = P(f + .06, 0, 21.4); g.fillStyle = '#C9A24A'; g.beginPath(); g.arc(mc[0], mc[1], 2.2, 0, 7); g.fill(); g.strokeStyle = '#8A6A2A'; g.lineWidth = .4; g.stroke(); g.fillStyle = '#8A6A2A'; g.font = 'bold 3px serif'; g.textAlign = 'center'; g.fillText('$', mc[0], mc[1] + 1);
  if (e === 2) { const c = F.en('izq', .82, 19); cupula(g, c[0], c[1] - 2, 7.5, 11, '#5E7F6E'); }
  const fa = P(f + .1, -.34, 0); farol(g, fa[0], fa[1], 10); const fb = P(f + .1, .34, 0); farol(g, fb[0], fb[1], 10);
}
// Torre de la cruz roja y ambulancia: el hospital se reconoce por su cruz grande.
function hospitalExtra(g, e) {
  if (e === 0) { const p = P(.3, .3, 0); g.strokeStyle = K.maderaOsc; g.lineWidth = 1; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0], p[1] - 22); g.stroke(); rellena(g, [[p[0], p[1] - 22], [p[0] + 11, p[1] - 20], [p[0] + 11, p[1] - 12], [p[0], p[1] - 14]], '#F4F1E8', K.contorno, .4); g.fillStyle = '#B9442F'; g.fillRect(p[0] + 4.6, p[1] - 19.2, 1.8, 5.6); g.fillRect(p[0] + 2.8, p[1] - 17.2, 5.4, 1.8); return; }
  if (e === 3) return;
  const T = caras(.22, .22, 28, .3, -.02, 0), muro = e === 2 ? K.ladrillo : K.cal;
  sombraCasa(g, T); muros(g, T, muro, e === 2 ? '#5A3A2A' : '#2F5D8A'); if (e === 2) hiladas(g, T);
  const cz = T.en('izq', .5, 17); rellena(g, [[cz[0] - 3.6, cz[1] - 1.2], [cz[0] + 3.6, cz[1] - 1.2], [cz[0] + 3.6, cz[1] + 4], [cz[0] - 3.6, cz[1] + 4]], '#F4F1E8', K.contorno, .3);
  g.fillStyle = '#C0392B'; g.fillRect(cz[0] - 3.2, cz[1] + .2, 6.4, 2.2); g.fillRect(cz[0] - 1.1, cz[1] - 1.2, 2.2, 5.2); // la cruz grande
  hueco(g, T, 'izq', .3, .7, 0, 9, '#2F5D8A', true); hueco(g, T, 'izq', .35, .65, 21, 25, '#3A2A1E', true);
  piramide(g, T, 9, e === 2 ? MAT.pizarra.teja : K.teja);
  if (e === 2) { const a = P(.38, -.34); carro(g, a[0], a[1], '#F4F1E8', '#C0392B'); }
  else { const a = P(.44, -.3); g.fillStyle = '#6E4529'; g.beginPath(); g.ellipse(a[0], a[1] - 3, 3.2, 1.6, 0, 0, 7); g.fill(); g.strokeStyle = K.maderaOsc; g.lineWidth = .8; g.beginPath(); g.moveTo(a[0] - 6, a[1] - 5); g.lineTo(a[0] + 6, a[1] + 1); g.stroke(); } // camilla de lona
}
// Pórtico de la biblioteca: columnas, frontón con el libro abierto y los libros apilados.
function bibliotecaExtra(g, e) {
  const f = .3;
  if (e === 3) { const l = P(.4, .3, 0); for (let k = 0; k < 4; k++) rellena(g, [[l[0] - 6, l[1] - k * 2.2], [l[0] + 5, l[1] + 2.4 - k * 2.2], [l[0] + 5, l[1] + .4 - k * 2.2], [l[0] - 6, l[1] - 2 - k * 2.2]], ['#B9442F', '#2F5D8A', '#E7C76B', '#3E6B4A'][k], K.contorno, .3); return; }
  const col = e === 2 ? '#F4EEE2' : '#F4EEE2';
  caja(g, .38, .1, 1.8, f + .04, 0, 0, '#D8CEB8');
  for (const c of [-.13, .13]) caja(g, .045, .045, 12, f + .03, c, 1.8, col);
  caja(g, .36, .08, 1.8, f + .03, 0, 13.8, col);
  const A = P(f + .07, -.2, 15.6), B = P(f + .07, .2, 15.6), M = P(f + .07, 0, 21.6);
  rellena(g, [A, B, M], col); g.strokeStyle = K.contorno; g.lineWidth = .5; g.beginPath(); g.moveTo(...A); g.lineTo(...M); g.lineTo(...B); g.closePath(); g.stroke();
  const o = P(f + .07, 0, 17.4); rellena(g, [[o[0] - 5, o[1] + 1.2], [o[0], o[1] + 2.6], [o[0], o[1] - 2.4], [o[0] - 5, o[1] - 3.8]], '#FFFFFF', '#3A2A1E', .35); rellena(g, [[o[0], o[1] + 2.6], [o[0] + 5, o[1] + 1.2], [o[0] + 5, o[1] - 3.8], [o[0], o[1] - 2.4]], '#F2EAD6', '#3A2A1E', .35);
  g.strokeStyle = 'rgba(60,40,30,.45)'; g.lineWidth = .3; for (const dy of [-1.4, 0, 1.4]) { g.beginPath(); g.moveTo(o[0] - 4, o[1] + dy - 1); g.lineTo(o[0] - 1, o[1] + dy + .2); g.moveTo(o[0] + 1, o[1] + dy + .2); g.lineTo(o[0] + 4, o[1] + dy - 1); g.stroke(); }
  const l = P(.4, -.3, 0); for (let k = 0; k < 4; k++) rellena(g, [[l[0] - 5, l[1] - k * 2], [l[0] + 5, l[1] + 2.2 - k * 2], [l[0] + 5, l[1] + .3 - k * 2], [l[0] - 5, l[1] - 1.9 - k * 2]], ['#B9442F', '#2F5D8A', '#E7C76B', '#3E6B4A'][(k + e) % 4], K.contorno, .3);
}
// Cuartel: segunda torre, garita rayada con su centinela, costales y un asta alta.
function cuartelExtra(g, e) {
  if (e === 0) return;
  const muro = ['', '#D8C49B', K.ladrillo, '#B8B4AA'][e];
  if (e < 3) {
    const T = caras(.22, .22, 26, .2, .4, 0); muros(g, T, mezcla(muro, '#000000', .05), null, { ladrillo: e === 2 }); if (e === 1) sillares(g, T);
    hueco(g, T, 'izq', .35, .65, 17, 21, '#2E2420'); almenas(g, T, muro, 3, 2.2);
  }
  const G = caras(.13, .13, 10, .34, .12, 0); muros(g, G, '#F4EEE2', null);
  for (const [i, col] of [[0, '#E8C23A'], [1, '#2F5D8A'], [2, '#B9442F']]) { const z = 1.2 + i * 2.6; rellena(g, [G.en('izq', 0, z), G.en('izq', 1, z), G.en('izq', 1, z + 1.7), G.en('izq', 0, z + 1.7)], col, null); }
  piramide(g, G, 5, '#5E7A52');
  const s = P(.46, .2, 0); g.fillStyle = '#4E5A34'; g.fillRect(s[0] - 1.3, s[1] - 7, 2.6, 5.4); g.fillStyle = '#C98E62'; g.beginPath(); g.arc(s[0], s[1] - 8.2, 1.3, 0, 7); g.fill(); g.fillStyle = '#3A3A2A'; g.fillRect(s[0] - 1.6, s[1] - 10, 3.2, 1.2); g.strokeStyle = '#2E2A28'; g.lineWidth = .7; g.beginPath(); g.moveTo(s[0] + 2, s[1] - 2); g.lineTo(s[0] + 2, s[1] - 10); g.stroke(); // soldado con fusil
  const sc = P(.38, -.18, 0); for (let k = 0; k < 3; k++) { g.fillStyle = k % 2 ? '#B8A27A' : '#C9B48A'; g.beginPath(); g.ellipse(sc[0] + k * 4, sc[1] + k * 2 - 1, 2.8, 1.8, .15, 0, 7); g.fill(); g.strokeStyle = 'rgba(90,60,35,.5)'; g.lineWidth = .3; g.stroke(); }
}

// ---------- Vida del mercado: vendedores, compradores, una mula con costales, gallinas y banderines ----------
function personaM(g, x, y, ropa, sombrero, piel = '#C98E62', canasta = false, delantal = null) {
  g.save(); g.globalAlpha = .2; g.fillStyle = '#26301E'; g.beginPath(); g.ellipse(x + 1.5, y + .5, 3, 1.1, 0, 0, 7); g.fill(); g.restore();
  g.fillStyle = mezcla(ropa, '#000000', .25); g.fillRect(x - 1.5, y - 3, 1.3, 3); g.fillRect(x + .2, y - 3, 1.3, 3); // piernas
  g.fillStyle = ropa; g.beginPath(); g.moveTo(x - 2.2, y - 3); g.lineTo(x - 1.8, y - 8.4); g.lineTo(x + 1.8, y - 8.4); g.lineTo(x + 2.2, y - 3); g.closePath(); g.fill();
  if (delantal) { g.fillStyle = delantal; g.fillRect(x - 1.6, y - 6.6, 3.2, 3.6); }
  g.fillStyle = piel; g.beginPath(); g.arc(x, y - 9.8, 1.5, 0, 7); g.fill();
  if (sombrero) { g.fillStyle = sombrero; g.beginPath(); g.ellipse(x, y - 11, 3, 1, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, y - 11.7, 1.5, 1, 0, Math.PI, 0); g.fill(); }
  else { g.fillStyle = '#2A1E16'; g.beginPath(); g.ellipse(x, y - 10.7, 1.6, .9, 0, Math.PI, 0); g.fill(); }
  if (canasta) { g.fillStyle = '#B58A4E'; g.beginPath(); g.ellipse(x + 3, y - 4.2, 1.8, 1.2, 0, 0, 7); g.fill(); g.fillStyle = '#C0392B'; g.beginPath(); g.arc(x + 2.4, y - 5, .7, 0, 7); g.arc(x + 3.6, y - 5, .7, 0, 7); g.fill(); }
}
function mulaCarga(g, x, y) {
  g.save(); g.globalAlpha = .2; g.fillStyle = '#26301E'; g.beginPath(); g.ellipse(x + 2, y + 1, 8, 2.2, 0, 0, 7); g.fill(); g.restore();
  g.fillStyle = '#8A5A3A'; g.beginPath(); g.ellipse(x, y - 6, 6.2, 3, -.08, 0, 7); g.fill();
  g.fillRect(x - 5, y - 4.6, 1.2, 4.6); g.fillRect(x - 2, y - 4.4, 1.2, 4.4); g.fillRect(x + 2, y - 4.4, 1.2, 4.4); g.fillRect(x + 4.4, y - 4.6, 1.2, 4.6);
  g.beginPath(); g.moveTo(x + 5, y - 7.5); g.lineTo(x + 8.6, y - 10.6); g.lineTo(x + 9.8, y - 9); g.lineTo(x + 6, y - 5); g.closePath(); g.fill(); g.beginPath(); g.moveTo(x + 8.6, y - 10.6); g.lineTo(x + 8.2, y - 13.2); g.lineTo(x + 9.4, y - 11); g.fill(); // cabeza y oreja
  for (const [dx, col] of [[-2.4, '#C9B48A'], [1.8, '#BFA87C']]) { g.fillStyle = col; g.beginPath(); g.ellipse(x + dx, y - 10, 3.2, 2.6, .1, 0, 7); g.fill(); g.strokeStyle = 'rgba(90,60,35,.5)'; g.lineWidth = .35; g.stroke(); }
}
function gallinas(g, x, y) { for (const [dx, dy, c] of [[0, 0, '#F4ECDB'], [3.6, 1.2, '#B9654A']]) { g.fillStyle = c; g.beginPath(); g.ellipse(x + dx, y + dy - 1.8, 1.9, 1.3, 0, 0, 7); g.fill(); g.beginPath(); g.arc(x + dx + 1.5, y + dy - 3.4, .8, 0, 7); g.fill(); g.fillStyle = '#C0392B'; g.fillRect(x + dx + 1.4, y + dy - 4.4, .6, .8); } }
function frutas(g, x, y, col, n = 5) { for (let k = 0; k < n; k++) { g.fillStyle = k % 2 ? mezcla(col, '#FFFFFF', .2) : col; g.beginPath(); g.arc(x + (k % 3) * 1.8 - 1.8 + (k > 2 ? .9 : 0), y - (k > 2 ? 1.8 : 0), 1, 0, 7); g.fill(); } }
function banderinesM(g, a, b) {
  g.strokeStyle = '#6B4F3A'; g.lineWidth = .4; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 5, ...b); g.stroke();
  const cols = ['#C0602A', '#E7C76B', '#2D6E5E', '#C4513B', '#F4ECDB'];
  for (let k = 1; k < 10; k++) { const f = k / 10, x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f + Math.sin(f * Math.PI) * 4.8; g.fillStyle = cols[k % 5]; g.beginPath(); g.moveTo(x - 1.4, y); g.lineTo(x + 1.4, y); g.lineTo(x, y + 2.8); g.fill(); }
}
function vidaMercado(g, e, cubierto) {
  const ropas = [['#2F5D8A', '#C9A86A'], ['#B9442F', '#F4ECDB'], ['#3E6B4A', '#2E2A28'], ['#C08A2A', '#6E4529'], ['#6A4A86', '#F4ECDB']];
  const pers = (r, c, k, canasta, delantal) => { const q = P(r, c), [ro, so] = ropas[k % 5]; personaM(g, q[0], q[1], e >= 3 ? ['#3A6EA5', '#C0392B', '#2E7D4F'][k % 3] : ro, e >= 2 && k % 2 ? null : so, ['#C98E62', '#A8704A', '#D8A07A', '#8A5A3A'][k % 4], canasta, delantal); };
  if (!cubierto) {
    const a = P(-.4, -.44, 20), b = P(-.4, .44, 20); for (const q of [a, b]) { const base = [q[0], q[1] + 20]; g.strokeStyle = K.maderaOsc; g.lineWidth = 1.2; g.beginPath(); g.moveTo(...base); g.lineTo(...q); g.stroke(); }
    banderinesM(g, a, b);
    mulaCarga(g, ...P(-.3, -.4));
    pers(-.28, -.2, 0, false, '#F4ECDB'); pers(-.28, .22, 1, false, '#F4ECDB'); pers(.02, .02, 2, false, '#F4ECDB'); // vendedores detrás de sus puestos
    pers(.3, .12, 3, true); pers(.06, -.34, 4, true); pers(.34, .36, 1, false);
    const f = P(.3, -.18); frutas(g, f[0], f[1], '#E2832B'); gallinas(g, ...P(.4, .0));
  } else if (e <= 1) {
    pers(-.28, -.18, 0, false, '#F4ECDB'); pers(-.28, .2, 1, false, '#F4ECDB'); pers(.3, -.2, 3, true); pers(.36, .2, 4, true);
    mulaCarga(g, ...P(.4, -.4)); gallinas(g, ...P(.42, .0));
  } else {
    pers(.44, -.26, 3, true); pers(.46, .1, 4, false); pers(.42, .36, 0, true); gallinas(g, ...P(.5, -.04));
    const f = P(.48, .22); frutas(g, f[0], f[1], '#C0392B');
  }
}

// ---------- Vida de banco, biblioteca y cuartel: guardias, lectores, biblioburro, camión blindado, formación ----------
function soldadoM(g, x, y, fusil = true, lanza = false) {
  personaM(g, x, y, '#4E5A34', '#3A3A2A', '#C98E62');
  g.strokeStyle = '#2E2A28'; g.lineWidth = .7; if (fusil) { g.beginPath(); g.moveTo(x + 2.2, y - 1.6); g.lineTo(x + 2.2, y - 11.4); g.stroke(); }
  if (lanza) { g.strokeStyle = K.maderaOsc; g.beginPath(); g.moveTo(x + 2.4, y); g.lineTo(x + 2.4, y - 15); g.stroke(); g.fillStyle = '#9AA0A4'; g.beginPath(); g.moveTo(x + 2.4, y - 15); g.lineTo(x + 3.4, y - 17.6); g.lineTo(x + 1.4, y - 17.6); g.fill(); }
}
function bancoVida(g, e) {
  if (e === 0) {
    const m = P(.36, .34, 0), t = P(.36, .34, 24); g.strokeStyle = K.maderaOsc; g.lineWidth = 1.2; g.beginPath(); g.moveTo(...m); g.lineTo(...t); g.stroke(); // cartel colgante con la moneda
    rellena(g, [[t[0], t[1]], [t[0] + 12, t[1] + 3], [t[0] + 12, t[1] + 12], [t[0], t[1] + 9]], '#4A3A2C', K.contorno, .4); g.fillStyle = '#E7C76B'; g.beginPath(); g.ellipse(t[0] + 6, t[1] + 7.2, 3.1, 3.4, 0, 0, 7); g.fill(); g.fillStyle = '#8A6A2A'; g.font = 'bold 4px serif'; g.textAlign = 'center'; g.fillText('$', t[0] + 6, t[1] + 8.6);
    const c = P(.38, -.2, 0); caja(g, .1, .07, 3.6, .38, -.2, 0, '#6E4529'); g.fillStyle = '#C9A24A'; const q = P(.38, -.2, 3.6); g.fillRect(q[0] - 3, q[1] - 1.8, 6, 1); void c; // cofre
    soldadoM(g, ...P(.42, .0));
  } else if (e === 3) {
    carro(g, ...P(.42, .24), '#9AA0A4', '#2E3A44'); // camión blindado
    const B = caras(.1, .08, 8, .32, -.3); muros(g, B, '#2E3A44', null); rellena(g, [B.en('izq', .15, 4), B.en('izq', .85, 4), B.en('izq', .85, 7), B.en('izq', .15, 7)], '#8FD0A0', K.contorno, .3); // cajero
    personaM(g, ...P(.44, -.3), '#2F5D8A', null, '#A8704A');
  } else {
    soldadoM(g, ...P(.46, -.24)); soldadoM(g, ...P(.46, .26));
    if (e === 2) carro(g, ...P(.5, .0), '#2E2A28', '#C9A24A');
    else { const a = P(.46, .0); caja(g, .14, .09, 4, .46, .0, 0, '#6E4529'); g.fillStyle = '#C9A24A'; const q = P(.46, .0, 4); g.fillRect(q[0] - 3, q[1] - 1.8, 6, 1); void a; }
  }
}
function libros(g, x, y, ancho = 7, filas = 2) {
  const cols = ['#B9442F', '#2F5D8A', '#E7C76B', '#3E6B4A', '#6A4A86'];
  for (let f = 0; f < filas; f++) for (let k = 0; k < ancho; k++) { g.fillStyle = cols[(k + f * 2) % 5]; g.fillRect(x + k * 1.2, y - f * 3 - 3, 1.1, 2.8 + (k % 2) * .5); }
}
function bibliotecaVida(g, e) {
  // Mesa de lectura y lectores al frente.
  caja(g, .18, .1, 3, .46, -.04, 0, K.madera);
  const mq = P(.46, -.04, 3); g.fillStyle = '#F4EEE2'; g.fillRect(mq[0] - 3, mq[1] - 1.6, 3, 1.4); g.fillRect(mq[0] + .4, mq[1] - 1, 3, 1.4); g.strokeStyle = '#3A2A1E'; g.lineWidth = .3; g.strokeRect(mq[0] - 3, mq[1] - 1.6, 3, 1.4);
  personaM(g, ...P(.5, -.22), '#B9442F', null, '#A8704A'); personaM(g, ...P(.46, .12), '#2F5D8A', '#C9A86A', '#C98E62');
  // Biblioburro (épocas de tierra y tapia) o bibliobús (ladrillo y concreto).
  if (e <= 1) { const x = P(.44, .34); mulaCarga(g, x[0], x[1]); libros(g, x[0] - 4, x[1] - 9, 7, 2); }
  else { const x = P(.46, .34); carro(g, x[0], x[1], '#E7C76B', '#2F5D8A'); libros(g, x[0] - 3, x[1] - 6, 5, 1); }
}
function cuartelVida(g, e) {
  if (e === 0) { // campamento: lanceros y una fogata
    soldadoM(g, ...P(.36, -.16), false, true); soldadoM(g, ...P(.38, .1), false, true);
    const f = P(.34, .34); g.fillStyle = '#4A3A2C'; for (const [dx, dy] of [[-2, 0], [2, .6], [0, -1.4]]) { g.beginPath(); g.ellipse(f[0] + dx, f[1] + dy, 2, .6, .3, 0, 7); g.fill(); }
    g.fillStyle = '#E8A93A'; g.beginPath(); g.moveTo(f[0], f[1] - 7); g.quadraticCurveTo(f[0] + 3, f[1] - 3, f[0], f[1] - 1); g.quadraticCurveTo(f[0] - 3, f[1] - 3, f[0], f[1] - 7); g.fill(); g.fillStyle = '#F6E3A0'; g.beginPath(); g.ellipse(f[0], f[1] - 3, 1, 1.8, 0, 0, 7); g.fill();
    return;
  }
  // Formación de cinco soldados con su oficial al frente.
  for (let k = 0; k < 5; k++) soldadoM(g, ...P(.46, -.34 + k * .15));
  personaM(g, ...P(.56, .0), '#2F3E24', '#2E2A28', '#C98E62'); g.strokeStyle = '#C9C9C9'; g.lineWidth = .6; { const o = P(.56, .0); g.beginPath(); g.moveTo(o[0] + 2, o[1] - 3); g.lineTo(o[0] + 6, o[1] - 8); g.stroke(); } // oficial con sable
  if (e <= 2) for (const c of [-.46, .46]) { const q = P(.2, c, 0); g.strokeStyle = '#2E2A28'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(q[0] - 5, q[1] - 2); g.lineTo(q[0] + 4, q[1] - 5.4); g.stroke(); g.fillStyle = '#3A2A1C'; g.beginPath(); g.arc(q[0] - 2, q[1] + .6, 2.2, 0, 7); g.fill(); } // cañones
  else { // helipuerto con helicóptero
    const h = P(.12, .5, 0); g.fillStyle = '#6E7378'; g.beginPath(); g.ellipse(h[0], h[1], 11, 5.4, 0, 0, 7); g.fill(); g.strokeStyle = '#F4F1E8'; g.lineWidth = .8; g.beginPath(); g.ellipse(h[0], h[1], 8.4, 4, 0, 0, 7); g.stroke(); g.fillStyle = '#F4F1E8'; g.font = 'bold 6px sans-serif'; g.textAlign = 'center'; g.fillText('H', h[0], h[1] + 2.2);
    g.fillStyle = '#4E5A34'; g.beginPath(); g.ellipse(h[0], h[1] - 7, 5.4, 2.8, 0, 0, 7); g.fill(); g.strokeStyle = '#4E5A34'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(h[0] - 4, h[1] - 6); g.lineTo(h[0] - 13, h[1] - 8); g.stroke(); g.strokeStyle = '#2E2A28'; g.lineWidth = .6; g.beginPath(); g.moveTo(h[0] - 10, h[1] - 12.4); g.lineTo(h[0] + 10, h[1] - 12.4); g.moveTo(h[0], h[1] - 9.8); g.lineTo(h[0], h[1] - 12.4); g.stroke();
  }
}


// ---------- Huellas de las decisiones y del conflicto (pedido de Juan, 13 de octubre: el mismo detalle de las obras) ----------
function sombraSuelo(g, x, y, rx, ry, al = .22) { g.save(); g.globalAlpha = al; g.fillStyle = '#26301E'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); g.restore(); }
// Saco de fique o de arena, tendido a lo largo (rot), con su costura y su sombra.
function costal(g, x, y, col = '#C9B48A', rot = .45, l = 3.4, a = 1.9) {
  g.save(); g.translate(x, y); g.rotate(rot);
  const gr = g.createLinearGradient(0, -a, 0, a); gr.addColorStop(0, mezcla(col, '#FFFFFF', .22)); gr.addColorStop(.6, col); gr.addColorStop(1, mezcla(col, '#000000', .28));
  g.fillStyle = gr; g.beginPath(); g.moveTo(-l, -a * .6); g.quadraticCurveTo(-l - .5, 0, -l, a * .6); g.quadraticCurveTo(0, a * 1.15, l, a * .6); g.quadraticCurveTo(l + .5, 0, l, -a * .6); g.quadraticCurveTo(0, -a * 1.15, -l, -a * .6); g.fill();
  g.strokeStyle = 'rgba(80,58,34,.55)'; g.lineWidth = .3; g.stroke();
  g.beginPath(); g.moveTo(-l * .25, -a * .8); g.lineTo(-l * .2, a * .8); g.moveTo(l * .55, -a * .7); g.lineTo(l * .6, a * .7); g.stroke();
  g.restore();
}
// Poste de madera con la punta clara (cerca de alambre).
function poste(g, x, y, h = 7, col = K.maderaOsc) { g.strokeStyle = col; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h); g.stroke(); g.fillStyle = mezcla(col, '#FFFFFF', .3); g.fillRect(x - .5, y - h - .3, 1, .6); }
function alambre(g, pts, alto) { g.save(); g.strokeStyle = 'rgba(70,70,70,.7)'; g.lineWidth = .3; for (const z of alto) { g.beginPath(); pts.forEach(([x, y], k) => k ? g.lineTo(x, y - z) : g.moveTo(x, y - z)); g.stroke(); } g.restore(); }
// Cilindro (tanque, barril): base en (x, y), radio rx, alto h.
function cilindro(g, x, y, rx, h, col, tapa = null) {
  const ry = rx * .5, gr = g.createLinearGradient(x - rx, 0, x + rx, 0);
  gr.addColorStop(0, mezcla(col, '#FFFFFF', .15)); gr.addColorStop(.35, col); gr.addColorStop(1, mezcla(col, '#000000', .3));
  g.fillStyle = gr; g.beginPath(); g.moveTo(x - rx, y - h); g.lineTo(x - rx, y); g.ellipse(x, y, rx, ry, 0, Math.PI, 0, true); g.lineTo(x + rx, y - h); g.closePath(); g.fill();
  g.strokeStyle = K.contorno; g.lineWidth = .45; g.stroke();
  g.fillStyle = mezcla(col, '#FFFFFF', .25); g.beginPath(); g.ellipse(x, y - h, rx, ry, 0, 0, 7); g.fill(); g.stroke();
  if (tapa) { g.fillStyle = tapa; g.beginPath(); g.ellipse(x, y - h + .3, rx * .84, ry * .8, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(x - rx * .3, y - h, rx * .3, ry * .22, 0, 0, 7); g.fill(); }
}
function vela(g, x, y, h = 3.4) {
  g.fillStyle = '#F4EEDC'; g.fillRect(x - .55, y - h, 1.1, h); g.fillStyle = 'rgba(120,100,80,.25)'; g.fillRect(x + .1, y - h, .45, h);
  const gr = g.createRadialGradient(x, y - h - 1.2, 0, x, y - h - 1.2, 3.4); gr.addColorStop(0, 'rgba(255,236,170,1)'); gr.addColorStop(.35, 'rgba(255,200,100,.55)'); gr.addColorStop(1, 'rgba(255,190,90,0)');
  g.fillStyle = gr; g.fillRect(x - 3.4, y - h - 4.6, 6.8, 6.8); g.fillStyle = '#FFF4D0'; g.beginPath(); g.ellipse(x, y - h - 1, .45, .9, 0, 0, 7); g.fill();
}
function flores(g, x, y, cols = ['#F4F1E6', '#C0392B', '#E7C76B']) {
  for (let k = 0; k < 6; k++) { const dx = (k - 2.5) * 1.1, h = 2.2 + (k % 3) * .7; g.strokeStyle = '#4E7A3A'; g.lineWidth = .35; g.beginPath(); g.moveTo(x + dx * .5, y); g.lineTo(x + dx, y - h); g.stroke(); g.fillStyle = cols[k % cols.length]; g.beginPath(); g.arc(x + dx, y - h, .75, 0, 7); g.fill(); }
}
function dique(g, e) {
  const F = caras(.9, .14, e >= 3 ? 9 : 7, -.16);
  sombraCasa(g, F);
  if (e >= 3) { muros(g, F, '#C8C4BA', null); g.save(); g.strokeStyle = 'rgba(80,80,80,.35)'; g.lineWidth = .35; for (let u = .1; u < 1; u += .2) { const a = F.en('izq', u, 0), b = F.en('izq', u, F.H); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } g.restore(); for (let u = .15; u < 1; u += .2) { const c = F.en('izq', u, 1.6); g.fillStyle = '#4A4A48'; g.beginPath(); g.ellipse(c[0], c[1], .7, .45, 0, 0, 7); g.fill(); } }
  else { muros(g, F, PIEDRA, null); sillares(g, F); }
  rellena(g, [P(F.f, F.a - .02, F.H + .1), P(F.f, F.b + .02, F.H + .1), P(F.t, F.b + .02, F.H + .1), P(F.t, F.a - .02, F.H + .1)], e >= 3 ? '#DAD6CC' : '#B7AE9C'); // remate
  // Sacos de arena en dos hiladas al pie, del lado del pueblo.
  for (let k = 0; k < 9; k++) { const q = P(.02, -.4 + k * .1); costal(g, q[0], q[1] - 1.4, k % 2 ? '#C9B48A' : '#BFA87C', .46); }
  for (let k = 0; k < 8; k++) { const q = P(.02, -.35 + k * .1, 2.6); costal(g, q[0], q[1] - 1.4, k % 2 ? '#D2BE95' : '#C4AE82', .46); }
  for (const c of [-.42, .44]) poste(g, ...P(.08, c), 6);
}
function reservorio(g, e) {
  const anillo = (s, z) => [P(-s, -s, z), P(-s, s, z), P(s, s, z), P(s, -s, z)];
  rellena(g, anillo(.42, 0), '#8E7452', null);
  rellena(g, anillo(.38, 1.2), grad(g, 0, P(-.38, -.38)[1], 0, P(.38, .38)[1], [[0, '#A9875C'], [1, '#C4A574']]), 'rgba(70,50,30,.4)', .4); // terraplén
  rellena(g, anillo(.31, .2), grad(g, 0, P(-.31, -.31)[1], 0, P(.31, .31)[1], [[0, '#3E6E84'], [.6, '#5E93A8'], [1, '#7FB2C2']]), 'rgba(40,60,70,.45)', .4); // agua
  g.save(); g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = .4; for (const [r, c, l] of [[-.1, -.12, .14], [.06, .04, .1], [.14, -.08, .08]]) { g.beginPath(); g.moveTo(...P(r, c, .2)); g.lineTo(...P(r, c + l, .2)); g.stroke(); } g.restore();
  // Caseta de la bomba con techo de zinc y el tubo que baja al agua.
  const C = caras(.14, .12, 6, .3, .34); muros(g, C, '#E8E0CE', '#6E7A84'); hueco(g, C, 'izq', .3, .7, 0, 4.4, '#3A2A1E'); dosAguas(g, C, 3, MAT.zinc);
  g.strokeStyle = '#5E6670'; g.lineWidth = 1; g.beginPath(); g.moveTo(...P(.26, .27, 1)); g.lineTo(...P(.16, .16, .3)); g.stroke();
  const cerca = [P(.44, -.44), P(.44, .2)]; for (let k = 0; k <= 5; k++) { const t = k / 5; poste(g, cerca[0][0] + (cerca[1][0] - cerca[0][0]) * t, cerca[0][1] + (cerca[1][1] - cerca[0][1]) * t, 5); }
  alambre(g, cerca, [2.2, 4]);
}
function tanques(g, e) {
  sombraSuelo(g, 4, 3, 26, 8);
  rellena(g, [P(-.4, -.4), P(-.4, .42), P(.4, .42), P(.4, -.4)], '#B7AE98', 'rgba(70,60,40,.3)', .4); // placa de cemento
  const a = P(-.12, -.18), b = P(.16, .14);
  cilindro(g, a[0], a[1], 11, 9, e >= 3 ? '#C9CCC8' : '#BDB6A6', '#6E7E52'); cilindro(g, b[0], b[1], 9, 7, e >= 3 ? '#C9CCC8' : '#BDB6A6', '#7E8C5E');
  g.strokeStyle = '#6E737A'; g.lineWidth = .5; for (const [x, y, h] of [[a[0] + 9, a[1], 9], [b[0] + 7.5, b[1], 7]]) { g.beginPath(); g.moveTo(x, y + 1); g.lineTo(x, y - h - 1); g.moveTo(x + 1.6, y + 1.4); g.lineTo(x + 1.6, y - h - .6); g.stroke(); for (let z = 1; z < h; z += 1.6) { g.beginPath(); g.moveTo(x, y - z); g.lineTo(x + 1.6, y - z + .4); g.stroke(); } } // escalerillas
  g.strokeStyle = '#5E6670'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(a[0] + 6, a[1] + 3); g.quadraticCurveTo(a[0] + 14, a[1] + 8, b[0] - 6, b[1] + 2); g.moveTo(b[0] + 6, b[1] + 3); g.lineTo(...P(.42, .3)); g.stroke(); // tubos al río
  const L = caras(.12, .1, 5, .3, -.3); muros(g, L, '#E8E0CE', '#6E7A84'); dosAguas(g, L, 2.4, MAT.zincOxido);
}
function granero(g, e) {
  const F = caras(.36, .3, 9, -.02, 0, 4.6);
  sombraCasa(g, { ...F, z0: 0 });
  for (const [r, c] of [[F.f, F.a], [F.f, F.b], [F.t, F.b], [F.f - .15, F.a]]) { const p = P(r, c); g.fillStyle = '#9A9284'; g.beginPath(); g.ellipse(p[0], p[1], 2, .9, 0, 0, 7); g.fill(); g.strokeStyle = K.maderaOsc; g.lineWidth = 1.4; g.beginPath(); g.moveTo(p[0], p[1] - .4); g.lineTo(p[0], p[1] - 4.8); g.stroke(); } // pilotes sobre piedras (contra la humedad y los ratones)
  rellena(g, [P(F.f + .03, F.a - .03, 4.6), P(F.f + .03, F.b + .03, 4.6), P(F.f + .03, F.b + .03, 3.8), P(F.f + .03, F.a - .03, 3.8)], K.maderaOsc, null);
  muros(g, F, '#9A6A42', null);
  g.save(); g.strokeStyle = 'rgba(60,35,20,.55)'; g.lineWidth = .35; for (const cara of ['izq', 'der']) for (let z = 1.5; z < 9; z += 1.5) { const a = F.en(cara, 0, z), b = F.en(cara, 1, z); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } g.restore(); // tablas
  hueco(g, F, 'izq', .38, .62, .6, 6.4, '#3A2618');
  dosAguas(g, F, 5, e === 0 ? MAT.paja : MAT.zincOxido);
  const l0 = P(F.f + .16, F.a + .45), l1 = F.en('izq', .5, .6); g.strokeStyle = K.madera; g.lineWidth = .6; g.beginPath(); g.moveTo(l0[0] - 1.4, l0[1]); g.lineTo(l1[0] - 1.4, l1[1]); g.moveTo(l0[0] + 1.4, l0[1]); g.lineTo(l1[0] + 1.4, l1[1]); g.stroke(); for (let k = 1; k < 5; k++) { const t = k / 5; g.beginPath(); g.moveTo(l0[0] - 1.4 + (l1[0] - l0[0]) * t, l0[1] + (l1[1] - l0[1]) * t); g.lineTo(l0[0] + 1.4 + (l1[0] - l0[0]) * t, l0[1] + (l1[1] - l0[1]) * t); g.stroke(); } // escalera
  for (let k = 0; k < 3; k++) { const q = P(.3 + (k % 2) * .06, .22 + k * .07); costal(g, q[0], q[1] - 1.5, k % 2 ? '#C9B48A' : '#D6C49A', -.4, 2.6, 1.8); }
  gallinas(g, ...P(.36, -.18));
}
function cooperativa(g, e) {
  const E = epoca(e, { muro: '#F1E9D6', zocalo: '#3E6B4A', carp: '#3E6B4A', techo: 'teja' });
  const F = caras(.58, .38, e === 3 ? 13 : 11, -.06);
  sombraCasa(g, F); murosDe(g, F, E);
  puerta(g, F, 'izq', .28, .16, 8.5, E.carp, e < 2); puerta(g, F, 'izq', .62, .16, 8.5, E.carp, e < 2); ventana(g, F, 'der', .5, 4, .18, 4.6, E.carp, E.vent);
  techoDe(g, F, 8, E, false, { sale: e < 3 ? .1 : 0 });
  letreroAncho(g, F, .12, .86, F.H - 1.2, '#3E6B4A', 'COOPERATIVA');
  for (const c of [F.a + .02, F.a + .3, F.b - .02]) { const p = P(F.f + .12, c), q = P(F.f + .12, c, 9.4); g.strokeStyle = K.madera; g.lineWidth = .9; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); } // horcones del corredor
  // Café en sacos al frente, la báscula y una mula que llega cargada.
  for (let k = 0; k < 6; k++) { const q = P(F.f + .2 + (k > 2 ? .07 : 0), F.a + .5 + (k % 3) * .08, k > 2 ? 2.6 : 0); costal(g, q[0], q[1] - 1.5, '#D2BE95', -.42, 3, 2); g.fillStyle = 'rgba(90,40,25,.6)'; g.fillRect(q[0] - .8, q[1] - 2, 1.6, .5); }
  const b = P(F.f + .2, F.a + .2); g.fillStyle = '#5E6670'; g.fillRect(b[0] - 2, b[1] - 1, 4, 1); g.fillRect(b[0] - .3, b[1] - 6, .6, 5); g.fillStyle = '#C9A24A'; g.beginPath(); g.arc(b[0], b[1] - 6.8, 1.4, 0, 7); g.fill();
  mulaCarga(g, ...P(F.f + .32, F.a - .02));
  const pz = P(F.f + .3, F.b - .1); personaM(g, pz[0], pz[1], '#F4EFE4', '#F4EFE2', '#A8704A');
}
function escuelita(g, e) {
  const E = epoca(e, { muro: '#F4EEE2', zocalo: '#2F5D8A', carp: '#2F5D8A', techo: 'tejaVieja', techo2: 'zinc', muro2: '#F2EBDC', zocalo2: '#2F5D8A' });
  const F = caras(.52, .34, 10, -.08);
  sombraCasa(g, F); murosDe(g, F, E);
  puerta(g, F, 'izq', .22, .14, 8, E.carp, false); fila(g, F, 'izq', 2, 3.5, .12, 4.4, E, .4, .95); ventana(g, F, 'der', .5, 3.5, .16, 4.4, E.carp, E.vent);
  techoDe(g, F, 7, E, false, { sale: e < 3 ? .12 : 0 });
  for (const c of [F.a + .02, F.a + .26, F.b - .2, F.b - .02]) { const p = P(F.f + .14, c), q = P(F.f + .14, c, 8.6); g.strokeStyle = K.madera; g.lineWidth = .8; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); }
  letrero(g, F, .5, 8.6, '#2F5D8A', 'ESCUELA');
  // Campana en su horcón, la bandera, la rayuela y los niños.
  const cp = P(F.f + .24, F.a - .06); g.strokeStyle = K.maderaOsc; g.lineWidth = 1; g.beginPath(); g.moveTo(cp[0] - 2, cp[1]); g.lineTo(cp[0] - 2, cp[1] - 11); g.moveTo(cp[0] + 2, cp[1]); g.lineTo(cp[0] + 2, cp[1] - 11); g.moveTo(cp[0] - 2.6, cp[1] - 11); g.lineTo(cp[0] + 2.6, cp[1] - 11); g.stroke(); g.fillStyle = '#C9A24A'; g.beginPath(); g.moveTo(cp[0] - 1.4, cp[1] - 7.6); g.quadraticCurveTo(cp[0], cp[1] - 11.6, cp[0] + 1.4, cp[1] - 7.6); g.fill();
  const bd = P(F.t - .02, F.a - .12); bandera(g, bd[0], bd[1], 22, TRICOLOR);
  rayuela(g, F.f + .22, F.a + .4);
  for (const [r, c, col] of [[F.f + .3, F.a + .32, '#B23A2E'], [F.f + .34, F.a + .56, '#2F6E8E'], [F.f + .26, F.b - .1, '#E0A030']]) { const q = P(r, c); g.save(); g.translate(q[0], q[1]); g.scale(.7, .7); personaM(g, 0, 0, col, null, '#C98E62'); g.restore(); }
}
function parcela(g, e) {
  // Surcos con matas jóvenes.
  const surco = (k) => [P(-.05 + k * .07, -.46), P(-.05 + k * .07, .04)];
  rellena(g, [P(-.1, -.48), P(-.1, .06), P(.42, .06), P(.42, -.48)], '#8C6E4A', null);
  for (let k = 0; k < 7; k++) { const [a, b] = surco(k); g.strokeStyle = 'rgba(90,64,40,.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); for (let j = 0; j < 7; j++) { const t = (j + .5) / 7, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; g.fillStyle = j % 2 ? '#6E9A44' : '#5E8B3A'; g.beginPath(); g.ellipse(x, y - 1, 1.2, .9, 0, 0, 7); g.fill(); g.fillStyle = '#8CB85A'; g.beginPath(); g.arc(x - .3, y - 1.4, .45, 0, 7); g.fill(); } }
  // Cerca de alambre y la casita del retorno, con ropa tendida.
  const cerca = [P(.46, -.5), P(.46, .1), P(-.12, .1)];
  for (const [p, q] of [[cerca[0], cerca[1]], [cerca[1], cerca[2]]]) for (let k = 0; k <= 4; k++) { const t = k / 4; poste(g, p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, 5); }
  alambre(g, cerca, [2, 3.8]);
  const F = caras(.24, .22, 8, -.24, .3); sombraCasa(g, F); murosDe(g, F, epoca(e === 3 ? 2 : e, { muro: '#EDE4D2', zocalo: '#8A6A48', muro2: '#E8DCC4' })); puerta(g, F, 'izq', .4, .26, 6.4, '#6E4529', false); ventana(g, F, 'der', .5, 3.4, .22, 3, '#3E6B4A'); dosAguas(g, F, 4.4, MAT.zincOxido);
  const az = P(.2, -.2); g.strokeStyle = K.madera; g.lineWidth = .7; g.beginPath(); g.moveTo(az[0], az[1]); g.lineTo(az[0] + 4, az[1] - 9); g.stroke(); // azadón clavado
  const pz = P(.1, .12); personaM(g, pz[0], pz[1], '#F4EFE4', '#F4EFE2', '#A8704A');
}
function reten(g, e) {
  sombraSuelo(g, 2, 3, 24, 6);
  // Cambuche de plástico negro detrás: cuatro varas y la lona a una sola agua.
  const cv = [[-.42, -.42], [-.42, -.12], [-.22, -.12], [-.22, -.42]], alto = [7.5, 7.5, 5.5, 5.5];
  cv.forEach(([r, c], k) => { const a = P(r, c), b = P(r, c, alto[k]); g.strokeStyle = K.maderaOsc; g.lineWidth = .8; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); });
  rellena(g, cv.map(([r, c], k) => P(r, c, alto[k])), '#2E3032', 'rgba(0,0,0,.4)', .3); g.save(); g.globalAlpha = .25; g.strokeStyle = '#8A9096'; g.lineWidth = .4; g.beginPath(); g.moveTo(...P(-.38, -.4, 7.2)); g.lineTo(...P(-.26, -.16, 5.8)); g.stroke(); g.restore();
  const cama = P(-.32, -.27); costal(g, cama[0], cama[1] - 1, '#4A5A3A', .45, 3.6, 1.4);
  // Trinchera de costales en media luna.
  for (let k = 0; k < 9; k++) { const an = -1.2 + k * .3, q = P(-.12 + Math.sin(an) * .2, -.18 + Math.cos(an) * .26); costal(g, q[0], q[1] - 1.5, k % 2 ? '#8E8462' : '#A0966E', -.2 + an * .5, 3, 1.9); }
  for (let k = 0; k < 7; k++) { const an = -.9 + k * .3, q = P(-.12 + Math.sin(an) * .2, -.18 + Math.cos(an) * .26, 2.8); costal(g, q[0], q[1] - 1.5, k % 2 ? '#9C9270' : '#857B5A', -.2 + an * .5, 3, 1.9); }
  // Barrera de rayas sobre dos horquetas.
  const a = P(.2, -.3, 4.6), b = P(.2, .3, 4.6);
  for (const q of [P(.2, -.3), P(.2, .3)]) { g.strokeStyle = K.maderaOsc; g.lineWidth = 1.1; g.beginPath(); g.moveTo(...q); g.lineTo(q[0], q[1] - 5.4); g.stroke(); }
  for (let k = 0; k < 8; k++) { const t0 = k / 8, t1 = (k + 1) / 8; g.strokeStyle = k % 2 ? '#F4F1E6' : '#B9302A'; g.lineWidth = 1.4; g.lineCap = 'butt'; g.beginPath(); g.moveTo(a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0); g.lineTo(a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1); g.stroke(); }
  // Letrero de ALTO, un barril y el plástico negro del cambuche.
  const s = P(.32, .36); g.strokeStyle = '#4A3A2C'; g.lineWidth = .7; g.beginPath(); g.moveTo(...s); g.lineTo(s[0], s[1] - 9); g.stroke();
  g.fillStyle = '#B9302A'; g.beginPath(); for (let k = 0; k < 8; k++) { const an = k / 8 * Math.PI * 2 + Math.PI / 8; g.lineTo(s[0] + Math.cos(an) * 3, s[1] - 11 + Math.sin(an) * 3); } g.closePath(); g.fill(); g.strokeStyle = '#F4F1E6'; g.lineWidth = .3; g.stroke();
  g.fillStyle = '#F7F1E3'; g.font = 'bold 1.9px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ALTO', s[0], s[1] - 10.9);
  const br = P(-.3, .28); cilindro(g, br[0], br[1], 2.6, 5.4, '#3E5A6E', '#2A2A2A');

}
function campamento(g, e) {
  sombraSuelo(g, 2, 3, 26, 8, .18);
  // Dos cambuches de plástico negro sobre varas, una hamaca, el fogón y el morral.
  for (const [r, c, col] of [[-.18, -.2, '#2A2C2E'], [.12, .22, '#3A4A36']]) {
    const a = P(r - .12, c - .16, 0), b = P(r - .12, c + .16, 0), m1 = P(r, c - .16, 7), m2 = P(r, c + .16, 7), a2 = P(r + .12, c - .16, 0), b2 = P(r + .12, c + .16, 0);
    rellena(g, [a, b, m2, m1], mezcla(col, '#000000', .25), 'rgba(0,0,0,.35)', .3); rellena(g, [a2, b2, m2, m1], col, 'rgba(0,0,0,.35)', .3);
    g.strokeStyle = K.maderaOsc; g.lineWidth = .7; g.beginPath(); g.moveTo(m1[0], m1[1]); g.lineTo(m1[0], m1[1] + 7.5); g.moveTo(m2[0], m2[1]); g.lineTo(m2[0], m2[1] + 7.5); g.stroke();
  }
  for (const c of [-.36, -.04]) { const a = P(.26, c), b = P(.26, c, 6); g.strokeStyle = K.maderaOsc; g.lineWidth = 1; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
  const h0 = P(.26, -.34, 4.6), h1 = P(.26, -.06, 4.6); g.strokeStyle = '#8E2F22'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(...h0); g.quadraticCurveTo((h0[0] + h1[0]) / 2, (h0[1] + h1[1]) / 2 + 3, ...h1); g.stroke(); // hamaca
  const f = P(.3, .1); for (let k = 0; k < 5; k++) { g.fillStyle = '#8A8478'; g.beginPath(); g.ellipse(f[0] + Math.cos(k * 1.26) * 2.4, f[1] + Math.sin(k * 1.26) * 1.2, .9, .6, 0, 0, 7); g.fill(); }
  g.fillStyle = '#3A2A1E'; g.beginPath(); g.ellipse(f[0], f[1], 1.6, .8, 0, 0, 7); g.fill(); const gr = g.createRadialGradient(f[0], f[1] - 1, 0, f[0], f[1] - 1, 3); gr.addColorStop(0, 'rgba(255,190,90,.9)'); gr.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = gr; g.fillRect(f[0] - 3, f[1] - 4, 6, 6);
  const m = P(.02, .02); g.fillStyle = '#4A4A36'; g.beginPath(); g.ellipse(m[0], m[1] - 1.8, 2, 2.2, 0, 0, 7); g.fill(); g.fillStyle = '#3A3A2A'; g.fillRect(m[0] - 1.6, m[1] - 2.6, 3.2, .7);
}
function cruzCamino(g) {
  sombraSuelo(g, 3, 1.5, 8, 2.4);
  for (let k = 0; k < 7; k++) { g.fillStyle = ['#9C9384', '#B4AB9A', '#857C6E'][k % 3]; g.beginPath(); g.ellipse(-4 + (k % 4) * 2.6, -1 - Math.floor(k / 4) * 1.6, 1.6, 1.1, 0, 0, 7); g.fill(); } // montón de piedras
  const gr = g.createLinearGradient(-1.2, 0, 1.2, 0); gr.addColorStop(0, '#7A5A3E'); gr.addColorStop(1, '#4A3220');
  g.fillStyle = gr; g.fillRect(-1.1, -27, 2.2, 25); g.fillRect(-7, -21, 14, 2.1);
  g.strokeStyle = 'rgba(40,25,15,.45)'; g.lineWidth = .3; for (const x of [-.5, .4]) { g.beginPath(); g.moveTo(x, -26); g.lineTo(x + .1, -3); g.stroke(); } g.beginPath(); g.moveTo(-6.5, -20.2); g.lineTo(6.5, -20.4); g.stroke(); // vetas
  g.fillStyle = '#F4EEDC'; g.fillRect(-2.6, -18.4, 5.2, 3.2); g.fillStyle = 'rgba(60,40,30,.55)'; for (let k = 0; k < 3; k++) g.fillRect(-2, -17.6 + k * .9, k === 2 ? 2.4 : 4, .4); // la tablita con el nombre
  const lata = [4.6, -.6]; g.fillStyle = '#9AA0A4'; g.fillRect(lata[0] - 1.3, lata[1] - 2.6, 2.6, 2.6); flores(g, lata[0], lata[1] - 2.6);
  vela(g, -5, -.2, 3); vela(g, -3.2, .6, 2.4);
}
function sabana(g) {
  sombraSuelo(g, 2, 1.5, 15, 3.4, .2);
  // Cuerpo cubierto con una sábana blanca, de cabeza a pies a lo largo; asoman las botas.
  const pts = [[-14, .4], [-12.6, -2.6], [-10.6, -4.6], [-8.2, -4], [-6, -4.8], [0, -5.4], [5, -4.6], [9, -3.6], [12.4, -2.2], [13.6, .4], [9, 2.2], [0, 3], [-8, 2.6]];
  g.beginPath(); g.moveTo(...pts[0]); for (let k = 1; k < pts.length; k++) { const p = pts[k], q = pts[(k + 1) % pts.length]; g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } g.closePath();
  const gr = g.createLinearGradient(0, -5.4, 0, 3); gr.addColorStop(0, '#FBF8F0'); gr.addColorStop(.55, '#ECE6D8'); gr.addColorStop(1, '#C9C1B0'); g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(110,100,85,.5)'; g.lineWidth = .35; g.stroke();
  g.save(); g.clip(); g.strokeStyle = 'rgba(150,140,120,.45)'; g.lineWidth = .45; for (const [x0, x1] of [[-9, -7], [-3, -1.5], [2.5, 4], [7, 8.5]]) { g.beginPath(); g.moveTo(x0, -4.6); g.quadraticCurveTo((x0 + x1) / 2 - .6, -1, x1, 2.6); g.stroke(); } g.restore(); // pliegues
  for (const [x, y] of [[13.4, -1.6], [13.9, .3]]) { g.fillStyle = '#3A2E24'; g.beginPath(); g.ellipse(x, y, 1.3, .8, -.3, 0, 7); g.fill(); g.fillStyle = '#5A4632'; g.beginPath(); g.ellipse(x + .4, y - .3, .5, .3, 0, 0, 7); g.fill(); }
  vela(g, -16.6, -1.4, 3); vela(g, -16, 1.6, 2.4); flores(g, -11, 4.2, ['#F4F1E6', '#E7C76B', '#F4F1E6']);
}
function impactos(g) {
  for (const [x, y, s] of [[-7, -4, 1], [-2, -6, .8], [3, -2, 1.1], [6, -6, .7], [-4, 2, .9], [1, 3, .8], [8, 1, .7], [-9, 0, .6]]) {
    g.fillStyle = 'rgba(196,184,164,.95)'; g.beginPath(); for (let k = 0; k < 7; k++) { const an = k / 7 * Math.PI * 2, rr = (1.5 + (k % 2) * .6) * s; g.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr * .9); } g.closePath(); g.fill(); // la cal saltada, de borde irregular
    g.fillStyle = 'rgba(120,96,70,.6)'; g.beginPath(); g.arc(x + .2, y + .2, .95 * s, 0, 7); g.fill();
    g.fillStyle = '#231C17'; g.beginPath(); g.arc(x, y, .55 * s, 0, 7); g.fill();
    g.strokeStyle = 'rgba(60,45,35,.5)'; g.lineWidth = .2; g.beginPath(); g.moveTo(x + .6 * s, y - .3 * s); g.lineTo(x + 2.2 * s, y - 1.2 * s); g.moveTo(x - .5 * s, y + .5 * s); g.lineTo(x - 1.8 * s, y + 1.6 * s); g.stroke(); // grietas finas
  }
}
function mesaPaz(g) {
  sombraSuelo(g, 3, 3, 20, 6);
  // Toldo blanco sobre cuatro varas, la mesa con mantel, dos bancas enfrentadas y las banderas blancas.
  const T = [P(-.24, -.3, 15), P(-.24, .3, 15), P(.24, .3, 15), P(.24, -.3, 15)];
  const vara = (r, c) => { const a = P(r, c), b = P(r, c, 15); g.strokeStyle = K.maderaOsc; g.lineWidth = .8; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); };
  vara(-.24, -.3); vara(-.24, .3); // las de atrás, antes que la mesa
  const M = caras(.36, .18, 1.2, 0, 0, 5); muros(g, { ...M }, '#F7F3EA', null); rellena(g, [P(M.f, M.a, 6.2), P(M.f, M.b, 6.2), P(M.t, M.b, 6.2), P(M.t, M.a, 6.2)], '#FBF8F2');
  for (const [r, c] of [[M.f - .02, M.a + .03], [M.f - .02, M.b - .03], [M.t + .02, M.b - .03]]) { const a = P(r, c), b = P(r, c, 5); g.strokeStyle = K.madera; g.lineWidth = .8; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
  for (const [x, y] of [P(-.02, -.06, 6.2), P(.02, .08, 6.2)]) { g.fillStyle = '#F4EEE0'; g.save(); g.translate(x, y); g.rotate(.45); g.fillRect(-1.6, -1, 3.2, 2); g.fillStyle = 'rgba(60,40,30,.5)'; for (let k = 0; k < 3; k++) g.fillRect(-1.2, -.6 + k * .5, 2.4, .2); g.restore(); }
  const j = P(0, .14, 6.2); g.fillStyle = '#B5603A'; g.beginPath(); g.ellipse(j[0], j[1] - 1.4, 1, 1.5, 0, 0, 7); g.fill(); // jarra de agua
  for (const r of [-.2, .2]) { const B = caras(.3, .06, 3, r, 0); muros(g, B, K.madera, null); rellena(g, [P(B.f, B.a, 3), P(B.f, B.b, 3), P(B.t, B.b, 3), P(B.t, B.a, 3)], K.maderaLuz); }
  vara(.24, .3); vara(.24, -.3); // las de adelante
  rellena(g, T, 'rgba(250,247,240,.7)', 'rgba(120,110,95,.5)', .35); g.save(); g.strokeStyle = 'rgba(150,140,120,.35)'; g.lineWidth = .4; for (let k = 1; k < 4; k++) { const t = k / 4, a = [T[0][0] + (T[1][0] - T[0][0]) * t, T[0][1] + (T[1][1] - T[0][1]) * t], b = [T[3][0] + (T[2][0] - T[3][0]) * t, T[3][1] + (T[2][1] - T[3][1]) * t]; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } g.restore();
  for (const c of [-.42, .42]) { const q = P(.1, c); bandera(g, q[0], q[1], 22, ['#F7F4EC'], 10); }
}


// Segunda tanda de huellas con detalle: represa, obra grande, fábrica automatizada, planta eléctrica, imprenta,
// asentamiento, olla comunitaria y mural.
function poste2(g, x, y, h, cruceta = true) { g.strokeStyle = '#5A4632'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h); g.stroke(); if (cruceta) { g.lineWidth = .7; g.beginPath(); g.moveTo(x - 3, y - h + 1.4); g.lineTo(x + 3, y - h + 1.4); g.stroke(); g.fillStyle = '#E8E4DA'; for (const d of [-2.4, 0, 2.4]) { g.beginPath(); g.arc(x + d, y - h + .8, .45, 0, 7); g.fill(); } } }
function cables(g, a, b, comba = 3) { g.save(); g.strokeStyle = 'rgba(40,40,40,.65)'; g.lineWidth = .3; for (const d of [-2.4, 0, 2.4]) { g.beginPath(); g.moveTo(a[0] + d, a[1]); g.quadraticCurveTo((a[0] + b[0]) / 2 + d, (a[1] + b[1]) / 2 + comba, b[0] + d, b[1]); g.stroke(); } g.restore(); }
function represa(g, e) {
  // El embalse detrás, el muro de concreto en curva, el vertedero con agua blanca y la casa de máquinas.
  const emb = [P(-.5, -.75), P(-.5, .55), P(-.12, .7), P(-.08, -.7)];
  rellena(g, emb, grad(g, 0, emb[0][1], 0, emb[2][1], [[0, '#4F86A0'], [1, '#7FB0C2']]), 'rgba(40,60,70,.35)', .4);
  g.save(); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = .4; for (const [r, c] of [[-.4, -.4], [-.3, .1], [-.22, -.2]]) { g.beginPath(); g.moveTo(...P(r, c)); g.lineTo(...P(r, c + .14)); g.stroke(); } g.restore();
  const n = 10, top = [], bot = [];
  for (let k = 0; k <= n; k++) { const t = k / n, c = -.72 + t * 1.42, r = -.06 + Math.sin(t * Math.PI) * .1; top.push(P(r, c, 16)); bot.push(P(r + .06, c, 0)); }
  rellena(g, [...top, ...bot.slice().reverse()], grad(g, 0, top[5][1], 0, bot[5][1], [[0, '#D9D6CC'], [1, '#A9A69C']]), K.contorno, .5);
  g.save(); g.strokeStyle = 'rgba(90,90,85,.35)'; g.lineWidth = .35; for (let k = 1; k < n; k++) { g.beginPath(); g.moveTo(...top[k]); g.lineTo(...bot[k]); g.stroke(); } g.restore();
  rellena(g, top.map(([x, y]) => [x, y]).concat(top.slice().reverse().map(([x, y]) => [x + 1.6, y - .9])), '#ECE9E0', null); // corona
  // Vertedero: cortina de agua que cae y espuma al pie.
  const v0 = top[4], v1 = top[6], b0 = bot[4], b1 = bot[6];
  rellena(g, [v0, v1, b1, b0], grad(g, 0, v0[1], 0, b0[1], [[0, 'rgba(170,210,225,.95)'], [1, 'rgba(240,250,252,.95)']]), null);
  g.save(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = .4; for (let k = 0; k < 6; k++) { const t = (k + .5) / 6, x0 = v0[0] + (v1[0] - v0[0]) * t, y0 = v0[1] + (v1[1] - v0[1]) * t, y1 = b0[1] + (b1[1] - b0[1]) * t; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + .4, y1); g.stroke(); } g.restore();
  for (let k = 0; k < 7; k++) { const q = [b0[0] + (b1[0] - b0[0]) * (k / 6), b0[1] + (b1[1] - b0[1]) * (k / 6) + 1.4]; g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(q[0], q[1], 2, 1, 0, 0, 7); g.fill(); }
  const M = caras(.2, .16, 8, .26, .44); sombraCasa(g, M); muros(g, M, '#E4DED2', '#6E7A84'); fila(g, M, 'izq', 2, 3, .2, 3, { carp: '#5E6670', vent: { vidrio: '#7FA6BC', postigos: false } }); pretil(g, M, '#E4DED2');
  const t0 = P(.3, -.5); torreta(g, t0[0], t0[1], 20);
}
function torreta(g, x, y, h) { g.strokeStyle = '#7A7E84'; g.lineWidth = .6; g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x - .8, y - h); g.lineTo(x + .8, y - h); g.lineTo(x + 3, y); g.stroke(); for (let z = 3; z < h; z += 3.2) { const w = 3 - 2.2 * z / h, w2 = 3 - 2.2 * (z + 3.2) / h; g.beginPath(); g.moveTo(x - w, y - z); g.lineTo(x + w2, y - z - 3.2); g.moveTo(x + w, y - z); g.lineTo(x - w2, y - z - 3.2); g.stroke(); } g.beginPath(); g.moveTo(x - 4, y - h + 2); g.lineTo(x + 4, y - h + 2); g.stroke(); }
function megaobra(g, e) {
  // Obra grande en construcción: hueco excavado, estructura de concreto con columnas y placas, grúa torre y polisombra.
  rellena(g, [P(-.42, -.42), P(-.42, .42), P(.42, .42), P(.42, -.42)], '#B59A72', null);
  rellena(g, [P(-.3, -.3, -2), P(-.3, .3, -2), P(.3, .3, -2), P(.3, -.3, -2)], '#8E7452', 'rgba(70,50,30,.4)', .4);
  for (let p = 0; p < 4; p++) {
    const z = p * 8, F = caras(.5, .4, .9, -.04, 0, z + 7);
    for (const [r, c] of [[F.f, F.a], [F.f, F.b], [F.t, F.b], [F.f, (F.a + F.b) / 2], [(F.f + F.t) / 2, F.b]]) { if (p === 3 && c === F.b && r === F.t) continue; const a = P(r, c, z), b = P(r, c, z + 7); g.strokeStyle = '#B8B4AA'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
    if (p < 3) { muros(g, F, '#CFCBC2', null); rellena(g, [P(F.f, F.a, z + 7.9), P(F.f, F.b, z + 7.9), P(F.t, F.b, z + 7.9), P(F.t, F.a, z + 7.9)], '#DAD6CE'); }
  }
  for (const [r, c] of [[.2, -.24], [.2, .24]]) { const a = P(r, c, 32), b = P(r, c, 37); g.strokeStyle = '#6E737A'; g.lineWidth = .7; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } // hierros de espera
  const gr0 = P(-.36, .44); torreta(g, gr0[0], gr0[1], 52); g.strokeStyle = '#E2B13C'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(gr0[0] - 28, gr0[1] - 50); g.lineTo(gr0[0] + 8, gr0[1] - 50); g.stroke(); g.strokeStyle = '#4A4A4A'; g.lineWidth = .3; g.beginPath(); g.moveTo(gr0[0] - 20, gr0[1] - 50); g.lineTo(gr0[0] - 20, gr0[1] - 34); g.stroke(); g.fillStyle = '#7A7E84'; g.fillRect(gr0[0] - 21.5, gr0[1] - 34, 3, 2.4); g.fillStyle = '#5E6670'; g.fillRect(gr0[0] + 5, gr0[1] - 52.5, 4, 3); // grúa con su contrapeso
  const pz = P(.36, -.3); for (let k = 0; k < 3; k++) { g.fillStyle = ['#A8A498', '#C9B48A', '#B5654A'][k]; g.beginPath(); g.ellipse(pz[0] + k * 5, pz[1] + k * 1.5, 3.4, 1.8, 0, 0, 7); g.fill(); } // montones de material
  const cer = [P(.46, -.46), P(.46, .46)]; rellena(g, [cer[0], cer[1], [cer[1][0], cer[1][1] - 4], [cer[0][0], cer[0][1] - 4]], 'rgba(46,90,60,.85)', 'rgba(0,0,0,.3)', .3); // polisombra
}
function automatizacion(g, e) {
  const F = caras(.72, .5, 12, -.04);
  sombraCasa(g, F); muros(g, F, '#C9CED2', '#5E6670');
  for (const cara of ['izq', 'der']) rellena(g, [F.en(cara, .05, 4), F.en(cara, .95, 4), F.en(cara, .95, 9), F.en(cara, .05, 9)], cara === 'izq' ? '#86AEC4' : '#6E94AA', K.contorno, .3);
  hueco(g, F, 'izq', .62, .86, 0, 7.5, '#4A4E54');
  g.save(); g.strokeStyle = 'rgba(70,74,80,.6)'; g.lineWidth = .35; for (let z = .8; z < 7.5; z += .9) { const a = F.en('izq', .62, z), b = F.en('izq', .86, z); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } g.restore(); // persiana del muelle
  // Techo en diente de sierra con lucernarios y paneles solares.
  const H = F.H; for (let k = 0; k < 4; k++) { const c0 = F.a + (F.b - F.a) * k / 4, c1 = F.a + (F.b - F.a) * (k + 1) / 4;
    rellena(g, [P(F.f, c0, H), P(F.t, c0, H), P(F.t, c0, H + 6), P(F.f, c0, H + 6)], '#9FC0D0', K.contorno, .3);
    rellena(g, [P(F.f, c0, H + 6), P(F.t, c0, H + 6), P(F.t, c1, H), P(F.f, c1, H)], k % 2 ? '#8E969C' : '#9AA2A8', K.contorno, .3); }
  for (let k = 0; k < 3; k++) { const c = F.a + .06 + k * .2, A = [P(F.t + .1, c, H + 3), P(F.t + .1, c + .14, H + 1.6), P(F.t + .22, c + .14, H + 1.6), P(F.t + .22, c, H + 3)]; rellena(g, A, '#2E4A6E', 'rgba(200,210,220,.6)', .3); }
  const s = P(F.f + .14, F.a + .2); g.fillStyle = '#5E6670'; g.fillRect(s[0] - 9, s[1] - 2.6, 18, 1.6); g.fillStyle = '#C9A24A'; for (let k = 0; k < 3; k++) g.fillRect(s[0] - 7 + k * 5, s[1] - 5.2, 3.4, 2.6); // banda con cajas
  const cam = P(F.f + .26, F.b - .1); carro(g, cam[0], cam[1], '#E8ECE4', '#2F5D8A');
}
function electricidad(g, e) {
  const F = caras(.42, .32, 13, -.06, -.12);
  sombraCasa(g, F); muros(g, F, e >= 3 ? '#D8D4CA' : K.ladrillo, '#5A3A2A', { ladrillo: e < 3 }); fila(g, F, 'izq', 3, 4, .09, 6, { carp: '#2E2A28', vent: { marco: '#F4EEE2' } }); techoDe(g, F, 6, epoca(Math.max(1, e), { techo: 'zinc', techo2: 'zinc' }));
  if (e < 3) { const c = F.en('der', .7, F.H + 2); g.fillStyle = '#9E5A44'; g.fillRect(c[0] - 2, c[1] - 20, 4, 20); g.fillStyle = '#5A3A2C'; g.fillRect(c[0] - 2.4, c[1] - 21, 4.8, 1.6); }
  letreroAncho(g, F, .15, .85, F.H - 1, '#2F5D8A', 'PLANTA ELÉCTRICA');
  // Patio de transformadores con aisladores y la línea que sale.
  const T = caras(.3, .2, .6, .26, .26); rellena(g, [P(T.f, T.a), P(T.f, T.b), P(T.t, T.b), P(T.t, T.a)], '#A9A398', null);
  for (const [r, c] of [[.22, .16], [.22, .3], [.32, .23]]) { const q = P(r, c); cilindro(g, q[0], q[1], 1.8, 5, '#6E767E', '#5E666E'); for (const d of [-1, 1]) { g.fillStyle = '#B9442F'; g.fillRect(q[0] + d - .3, q[1] - 7.4, .6, 2.2); } }
  const p1 = P(.42, .46), p2 = P(.1, .48); poste2(g, p1[0], p1[1], 16); cables(g, [p1[0], p1[1] - 15.2], [p1[0] + 18, p1[1] - 22], 2);
  alambre(g, [P(.44, .1), P(.44, .44)], [2, 4]);
}
function imprenta(g, e) {
  const E = epoca(e, { muro: '#F1E9D6', zocalo: '#2E2A28', carp: '#2E2A28', techo: 'tejaVieja' });
  const F = caras(.46, .32, 11, -.06);
  sombraCasa(g, F); murosDe(g, F, E);
  puerta(g, F, 'izq', .3, .18, 8.4, E.carp, e < 2); ventana(g, F, 'izq', .72, 4, .16, 5, E.carp, E.vent); ventana(g, F, 'der', .5, 4, .18, 5, E.carp, E.vent);
  techoDe(g, F, 7, E);
  letreroAncho(g, F, .12, .88, F.H - 1.2, '#7A1E1E', e >= 2 ? 'EL PREGONERO' : 'IMPRENTA');
  // Pliegos que se secan colgados de una cuerda y paquetes de periódicos al frente.
  const a = P(F.f + .16, F.a - .04, 8), b = P(F.f + .16, F.b, 8); g.strokeStyle = 'rgba(60,40,30,.6)'; g.lineWidth = .3; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 2, ...b); g.stroke();
  for (let k = 1; k < 6; k++) { const t = k / 6, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t + Math.sin(t * Math.PI) * 1.6; g.fillStyle = '#F7F2E6'; g.fillRect(x - 1.4, y, 2.8, 3.6); g.fillStyle = 'rgba(40,30,25,.55)'; for (let j = 0; j < 3; j++) g.fillRect(x - 1, y + .7 + j * .9, 2, .3); }
  for (let k = 0; k < 3; k++) { const q = P(F.f + .24, F.b - .1 - k * .05, k === 2 ? 2 : 0); g.fillStyle = '#EDE6D4'; g.fillRect(q[0] - 2.6, q[1] - 2, 5.2, 2); g.strokeStyle = '#8A6A40'; g.lineWidth = .3; g.strokeRect(q[0] - 2.6, q[1] - 2, 5.2, 2); g.beginPath(); g.moveTo(q[0], q[1] - 2); g.lineTo(q[0], q[1]); g.stroke(); }
  const pz = P(F.f + .3, F.a + .2); personaM(g, pz[0], pz[1], '#E8DCC4', null, '#C98E62', false, '#5A4A3C');
}
function rancho(g, r, c, w, d, h, muro, techo, R) {
  const F = caras(w, d, h, r, c); sombraCasa(g, F); muros(g, F, muro, null);
  g.save(); g.strokeStyle = 'rgba(60,40,25,.45)'; g.lineWidth = .3; for (const cara of ['izq', 'der']) for (let u = .2; u < 1; u += .2) { const a = F.en(cara, u, 0), b = F.en(cara, u, h); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } g.restore(); // tablas
  hueco(g, F, 'izq', .35, .62, 0, h * .78, '#2A2018');
  const H = h, o = .04; rellena(g, [P(F.f + o, F.a - o, H + 1.2), P(F.f + o, F.b + o, H + .4), P(F.t - o, F.b + o, H + 2.6), P(F.t - o, F.a - o, H + 3.4)], techo, K.contorno, .4); // techo de zinc a una agua
  g.save(); g.strokeStyle = 'rgba(40,40,40,.3)'; g.lineWidth = .3; for (let k = 1; k < 6; k++) { const t = k / 6; g.beginPath(); g.moveTo(...P(F.f + o, F.a + (F.b - F.a) * t, H + 1.2 - .8 * t)); g.lineTo(...P(F.t - o, F.a + (F.b - F.a) * t, H + 3.4 - .8 * t)); g.stroke(); } g.restore();
  g.fillStyle = 'rgba(120,120,120,.8)'; const p = P(F.t, F.a + .03, H + 3.4); g.beginPath(); g.arc(p[0] + 2, p[1] + 1, .7, 0, 7); g.fill(); // piedra sobre el zinc
}
function asentamiento(g, e) {
  rancho(g, -.18, -.2, .26, .22, 7, '#8C6A48', '#9AA4A8');
  rancho(g, -.16, .2, .22, .2, 6.4, '#C9B48A', '#9C6A48');
  rancho(g, .2, -.02, .24, .2, 6.8, '#7A8C9A', '#A8443A');
  const a = P(.18, .28, 5), b = P(.36, .44, 4.6); g.strokeStyle = 'rgba(60,40,30,.6)'; g.lineWidth = .3; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 2, ...b); g.stroke();
  for (let k = 1; k < 5; k++) { const t = k / 5, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t + Math.sin(t * Math.PI) * 1.6; g.fillStyle = ['#B23A2E', '#2F6E8E', '#E7C76B', '#F4F1E6'][k % 4]; g.fillRect(x - 1, y, 2, 2.8); }
  const t = P(.4, -.32); cilindro(g, t[0], t[1], 2.6, 4.2, '#2E4A6E', '#3A5A7E'); // tanque plástico
  const pz = P(.34, .06); g.save(); g.translate(pz[0], pz[1]); g.scale(.75, .75); personaM(g, 0, 0, '#D0604A', null, '#A8704A'); g.restore();
}
function olla(g, e) {
  sombraSuelo(g, 2, 3, 20, 6);
  // Toldo, la olla grande sobre tres piedras con leña, la gente con sus platos y una mesa con canastos.
  for (const [r, c] of [[-.26, -.28], [-.26, .28], [.2, .28], [.2, -.28]]) { const a = P(r, c), b = P(r, c, 13); g.strokeStyle = K.maderaOsc; g.lineWidth = .8; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
  const T = [P(-.26, -.28, 13), P(-.26, .28, 13), P(.2, .28, 12), P(.2, -.28, 12)]; rellena(g, T, 'rgba(46,111,142,.85)', 'rgba(0,0,0,.3)', .3);
  const f = P(0, 0); for (let k = 0; k < 3; k++) { g.fillStyle = '#8A8478'; g.beginPath(); g.ellipse(f[0] + Math.cos(k * 2.1) * 4, f[1] + Math.sin(k * 2.1) * 2, 1.6, 1.1, 0, 0, 7); g.fill(); }
  const gr = g.createRadialGradient(f[0], f[1], 0, f[0], f[1], 4); gr.addColorStop(0, 'rgba(255,170,70,.95)'); gr.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = gr; g.fillRect(f[0] - 4, f[1] - 3, 8, 6);
  cilindro(g, f[0], f[1] - 1.6, 5, 5, '#3A3634', '#C9A24A');
  g.save(); g.globalAlpha = .45; g.fillStyle = '#E8E4DC'; for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(f[0] - 1 + k * 1.5, f[1] - 10 - k * 2.4, 2 + k, 1.4 + k * .4, 0, 0, 7); g.fill(); } g.restore(); // vapor
  const cu = P(-.02, .06, 8); g.strokeStyle = K.madera; g.lineWidth = .6; g.beginPath(); g.moveTo(cu[0], cu[1]); g.lineTo(cu[0] + 5, cu[1] - 6); g.stroke(); // cucharón
  for (const [r, c, col, s] of [[.26, -.14, '#B23A2E', '#F4EFE2'], [.3, .12, '#2F6E8E', null], [-.06, .34, '#C08A2A', '#F4EFE2'], [.18, .36, '#3E6B4A', null]]) { const q = P(r, c); personaM(g, q[0], q[1], col, s, '#A8704A'); g.fillStyle = '#F4F1E6'; g.beginPath(); g.ellipse(q[0] + 2.4, q[1] - 5.4, 1.4, .6, 0, 0, 7); g.fill(); }
}
function mural(g, e) {
  const F = caras(.66, .1, 12, -.1);
  sombraCasa(g, F); muros(g, F, '#F2EDE2', '#8A6A48');
  // El mural: cielo, montañas, el río, un sol y figuras de la gente del pueblo.
  const q = (u, z) => F.en('izq', u, z), zona = [q(.04, 2), q(.96, 2), q(.96, 11), q(.04, 11)];
  g.save(); poli(g, zona); g.clip();
  rellena(g, zona, grad(g, 0, zona[3][1], 0, zona[0][1], [[0, '#7FB6D0'], [1, '#F2D9A0']]), null);
  rellena(g, [q(.04, 5), q(.22, 9.4), q(.4, 6), q(.58, 10), q(.78, 6.4), q(.96, 8.6), q(.96, 2), q(.04, 2)], '#5E8B42', null);
  rellena(g, [q(.04, 3.4), q(.5, 4.4), q(.96, 3), q(.96, 2), q(.04, 2)], '#4F86A6', null);
  const sol = q(.8, 9.4); g.fillStyle = '#E7B23C'; g.beginPath(); g.arc(sol[0], sol[1], 1.8, 0, 7); g.fill();
  for (let k = 0; k < 5; k++) { const p = q(.12 + k * .17, 3.2); g.fillStyle = ['#B23A2E', '#F4F1E6', '#2F5D8A', '#E0A030', '#6A4A86'][k]; g.fillRect(p[0] - .8, p[1] - 4, 1.6, 3); g.fillStyle = '#A8704A'; g.beginPath(); g.arc(p[0], p[1] - 4.8, .8, 0, 7); g.fill(); }
  g.restore();
  rellena(g, [q(0, 12), q(1, 12), [q(1, 12)[0] + 1.6, q(1, 12)[1] - .9], [q(0, 12)[0] + 1.6, q(0, 12)[1] - .9]], '#C9C0AE', null);
  // La escalera y quien pinta, con sus tarros.
  const es = P(.06, .2); g.strokeStyle = K.madera; g.lineWidth = .6; g.beginPath(); g.moveTo(es[0] - 1.6, es[1]); g.lineTo(es[0] - .6, es[1] - 11); g.moveTo(es[0] + 1.6, es[1]); g.lineTo(es[0] + .6, es[1] - 11); g.stroke(); for (let k = 1; k < 6; k++) { g.beginPath(); g.moveTo(es[0] - 1.6 + k * .2, es[1] - k * 1.9); g.lineTo(es[0] + 1.6 - k * .2, es[1] - k * 1.9); g.stroke(); }
  const pz = P(.1, -.1); personaM(g, pz[0], pz[1], '#E8DCC4', null, '#C98E62', false, '#B23A2E');
  for (const [dx, col] of [[3, '#C0392B'], [5, '#2F5D8A'], [7, '#E7B23C']]) cilindro(g, pz[0] + dx, pz[1] + 1, .9, 1.6, '#9AA0A4', col);
}


// Muro de las fotos (memoria, tanda 3): mientras trabaja la Comisión de la Verdad, en la plaza un tablero de madera
// con las fotos de los desaparecidos, una cinta con «¿DÓNDE ESTÁN?», velas y flores al pie.
function muroFotos(g) {
  sombraSuelo(g, 3, 2, 18, 4);
  const F = caras(.62, .06, 13, 0, 0, 0);
  for (const c of [F.a + .03, F.b - .03]) { const a = P(F.f, c), b = P(F.f, c, 15); g.strokeStyle = K.maderaOsc; g.lineWidth = 1.2; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
  rellena(g, [F.en('izq', 0, 2), F.en('izq', 1, 2), F.en('izq', 1, 13), F.en('izq', 0, 13)], '#8A6A48', K.contorno, .4);
  rellena(g, [F.en('izq', .02, 2.6), F.en('izq', .98, 2.6), F.en('izq', .98, 12.4), F.en('izq', .02, 12.4)], '#A8865E', null);
  for (let fila = 0; fila < 3; fila++) for (let k = 0; k < 7; k++) {
    const u = .07 + k * .13 + (fila % 2) * .03, z = 3.4 + fila * 2.9, q = [F.en('izq', u, z), F.en('izq', u + .085, z), F.en('izq', u + .085, z + 2.4), F.en('izq', u, z + 2.4)];
    rellena(g, q, '#F2EDE0', 'rgba(60,45,30,.4)', .2);
    const c = F.en('izq', u + .042, z + 1.5); g.fillStyle = ['#6E6252', '#7E705E', '#5E5446'][(k + fila) % 3]; g.beginPath(); g.ellipse(c[0], c[1], .7, .8, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(c[0], c[1] + 1.1, 1.1, .5, 0, 0, 7); g.fill();
  }
  rellena(g, [F.en('izq', .1, 13.4), F.en('izq', .9, 13.4), F.en('izq', .9, 15.6), F.en('izq', .1, 15.6)], '#F4F1E6', 'rgba(60,45,30,.35)', .25);
  { const a = F.en('izq', .1, 14.5), b = F.en('izq', .9, 14.5); g.save(); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); g.transform(1, (b[1] - a[1]) / (b[0] - a[0]), 0, 1, 0, 0); g.fillStyle = '#8E2F22'; g.font = 'bold 1.9px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('¿DÓNDE ESTÁN?', 0, 0); g.restore(); }
  for (let k = 0; k < 5; k++) { const q = P(F.f + .08, F.a + .08 + k * .12); vela(g, q[0], q[1], 2 + (k % 2)); }
  const fl = P(F.f + .1, F.b - .1); flores(g, fl[0], fl[1], ['#F4F1E6', '#E7C76B', '#C0392B']);
}


// ---------- Seis épocas de la historia (fase visual, tanda A; pedido de Juan: «que cada edificio se vea como lo que
// es en cada época, lo más cercano posible»). h: 0 fundación, 1 café, 2 La Violencia, 3 modernización, 4 conflicto
// y paz, 5 era digital. Las tres primeras usan los dibujos de bahareque, tapia y ladrillo; la modernización y el
// conflicto tienen dibujo propio; la era digital usa el de concreto con lo nuevo (paneles solares, cámaras).
const ETERNIT = { tipo: 'lamina', teja: '#C9C7BF', luz: '#DEDCD4', osc: '#9C9A92', linea: '#86847C' }; // teja ondulada de asbesto-cemento
// Paneles solares inclinados sobre una azotea.
function solares(g, F, filas = 2) {
  const z = F.z0 + F.H + .6, c0 = F.a + .08, c1 = F.b - .08, n = Math.max(2, Math.round((c1 - c0) / .16));
  for (let k = 0; k < filas; k++) {
    const r = F.t + .1 + k * .14;
    for (let j = 0; j < n; j++) {
      const a = c0 + (c1 - c0) * j / n + .006, b = c0 + (c1 - c0) * (j + 1) / n - .006;
      const q = [P(r + .08, a, z), P(r + .08, b, z), P(r, b, z + 2.6), P(r, a, z + 2.6)];
      rellena(g, q, '#2C4A6E', 'rgba(30,40,55,.8)', .3);
      g.strokeStyle = 'rgba(140,180,215,.55)'; g.lineWidth = .25; g.beginPath(); const m1 = P(r + .04, a, z + 1.3), m2 = P(r + .04, b, z + 1.3); g.moveTo(...m1); g.lineTo(...m2); g.stroke();
      g.fillStyle = 'rgba(220,235,250,.35)'; const l = P(r + .02, a + .01, z + 2.2); g.fillRect(l[0], l[1], 1.6, .5);
    }
  }
}
// Tapia baja de concreto al frente con un mural de colores (escuelas y colegios de los años 80 y 90).
function tapiaMural(g, r, c0, c1, h = 4.5, puerta = .5) {
  const tramo = (a, b) => {
    const q = [P(r, a, 0), P(r, b, 0), P(r, b, h), P(r, a, h)]; rellena(g, q, '#ECE6D8', K.contorno, .4);
    rellena(g, [P(r, a, h), P(r, b, h), P(r - .03, b, h + .5), P(r - .03, a, h + .5)], '#D6CEBE', null);
    // mural: cielo, montaña, sol, una casa y gente de la mano
    const L = (u, z) => P(r, a + (b - a) * u, z);
    rellena(g, [L(0, .4), L(1, .4), L(1, h - .4), L(0, h - .4)], '#8EC3D6', null);
    rellena(g, [L(0, .4), L(.35, h - 1.2), L(.6, 1.8), L(.85, h - .9), L(1, 1.4), L(1, .4)], '#5E9A48', null);
    const sol = L(.75, h - 1.2); g.fillStyle = '#F2C531'; g.beginPath(); g.arc(sol[0], sol[1], .9, 0, 7); g.fill();
    for (let k = 0; k < 4; k++) { const p = L(.12 + k * .2, .5); g.fillStyle = ['#C0392B', '#2F5D8A', '#E7B23C', '#6A4A86'][k]; g.fillRect(p[0] - .4, p[1] - 2, .8, 1.6); g.fillStyle = '#8A5A3A'; g.beginPath(); g.arc(p[0], p[1] - 2.4, .45, 0, 7); g.fill(); }
  };
  const m = c0 + (c1 - c0) * puerta; tramo(c0, m - .07); tramo(m + .07, c1);
  g.strokeStyle = '#4A4E52'; g.lineWidth = .5; for (let k = 0; k <= 5; k++) { const c = m - .07 + .14 * k / 5, a = P(r, c, 0), b = P(r, c, h + 1); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } // reja de la entrada
}
// Rejas en una ventana (barras verticales y una horizontal).
function rejas(g, F, cara, u, z, ancho, alto) {
  g.strokeStyle = '#2E2A28'; g.lineWidth = .4;
  for (let k = 0; k <= 4; k++) { const a = F.en(cara, u - ancho / 2 + ancho * k / 4, z), b = F.en(cara, u - ancho / 2 + ancho * k / 4, z + alto); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
  const a = F.en(cara, u - ancho / 2, z + alto / 2), b = F.en(cara, u + ancho / 2, z + alto / 2); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke();
}
// Estructura de concreto a la vista (columnas y vigas) sobre muros de ladrillo: la construcción de los 70 a los 90.
function aporticado(g, F, pisos, cols = [0, .34, .67, 1]) {
  const gris = '#D9D4C8', gris2 = '#B9B3A6';
  for (const cara of ['izq', 'der']) {
    for (const u of cols) rellena(g, [F.en(cara, Math.max(0, u - .025), 0), F.en(cara, Math.min(1, u + .025), 0), F.en(cara, Math.min(1, u + .025), F.H), F.en(cara, Math.max(0, u - .025), F.H)], cara === 'izq' ? gris : gris2, null);
    for (let p = 1; p <= pisos; p++) { const z = F.H * p / pisos; rellena(g, [F.en(cara, 0, z - 1.4), F.en(cara, 1, z - 1.4), F.en(cara, 1, z), F.en(cara, 0, z)], cara === 'izq' ? gris : gris2, null); }
  }
}
// Cámara de seguridad en un poste o en una esquina.
function camara(g, x, y) { g.fillStyle = '#2E3238'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2.4, y + 1); g.lineTo(x + 2.4, y + 2.2); g.lineTo(x, y + 1.4); g.closePath(); g.fill(); g.fillStyle = '#C0392B'; g.fillRect(x + .3, y + .6, .5, .5); }
// Trinchera de sacos de arena con su malla anticilindros detrás (estaciones de policía en el conflicto).
function trinchera(g, r, c0, c1, malla = true) {
  const n = Math.round((c1 - c0) / .07);
  for (let fila = 0; fila < 3; fila++) for (let k = 0; k < n - fila; k++) { const q = P(r, c0 + (k + fila * .5 + .5) * (c1 - c0) / n, fila * 1.6); costal(g, q[0], q[1], k % 2 ? '#B8A27A' : '#A8926A', .46, 2.2, 1.2); }
  if (malla) { g.strokeStyle = 'rgba(80,86,90,.75)'; g.lineWidth = .3; const a = (c, z) => P(r - .14, c, z); for (let k = 0; k <= 12; k++) { const c = c0 + (c1 - c0) * k / 12; g.beginPath(); g.moveTo(...a(c, 0)); g.lineTo(...a(c, 20)); g.stroke(); } for (let z = 0; z <= 20; z += 2.5) { g.beginPath(); g.moveTo(...a(c0, z)); g.lineTo(...a(c1, z)); g.stroke(); } for (const c of [c0, c1]) { g.strokeStyle = '#4A4E52'; g.lineWidth = .8; g.beginPath(); g.moveTo(...a(c, 0)); g.lineTo(...a(c, 21)); g.stroke(); g.strokeStyle = 'rgba(80,86,90,.75)'; g.lineWidth = .3; } }
}

// Escuela de la modernización (años 60 y 70, Alianza para el Progreso): bloque largo de un piso, muros blancos con
// franja de color, ventanales de marco metálico en fila, corredor con columnas de concreto y teja de asbesto.
function escuelaBloque(g) {
  const F = caras(.94, .42, 12, -.06);
  sombraCasa(g, F); cancha(g, F.f + .12, F.a + .12);
  arbolito(g, ...P(F.t + .05, F.a - .06), 1, '#4E7A3A');
  muros(g, F, '#F4F1E8', '#2F6E8E'); aleroYdesgaste(g, F);
  for (const cara of ['izq', 'der']) rellena(g, [F.en(cara, 0, 0), F.en(cara, 1, 0), F.en(cara, 1, 4.2), F.en(cara, 0, 4.2)], cara === 'izq' ? '#3E7FA0' : '#2E6480', null);
  for (let k = 0; k < 5; k++) { const u = .1 + k * .2; if (k === 2) { puerta(g, F, 'izq', u, .1, 8.5, '#2F6E8E', false); continue; } vidrio(g, F, 'izq', u - .075, u + .075, 4.6, 9.6); g.strokeStyle = '#E8ECEE'; g.lineWidth = .35; for (let j = 1; j < 4; j++) { const a = F.en('izq', u - .075 + .15 * j / 4, 4.6), b = F.en('izq', u - .075 + .15 * j / 4, 9.6); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } }
  vidrio(g, F, 'der', .3, .7, 4.6, 9.6);
  const zf = dosAguas(g, F, 5, { ...ETERNIT, sale: .16, hastial: '#E6E2D8' });
  g.strokeStyle = '#D9D4C8'; g.lineWidth = 1.1; for (const u of [.02, .26, .5, .74, .98]) { const c = F.a + (F.b - F.a) * u, a = P(F.f + .16, c, 0), b = P(F.f + .16, c, zf); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
  letrero(g, F, .5, 10.6, '#2F6E8E', 'ESCUELA');
  const b = P(F.f + .3, F.a + .04); bandera(g, b[0], b[1], 22, TRICOLOR);
}
// Colegio del conflicto y la paz (años 80 a 2000): dos pisos de ladrillo con columnas y vigas de concreto, ventanas
// con rejas, tapia con mural y reja de entrada, teja de zinc.
function colegioLadrillo(g) {
  const F = caras(.9, .44, 22, -.08);
  sombraCasa(g, F); cancha(g, F.f + .2, F.a + .5);
  muros(g, F, K.ladrillo, null, { ladrillo: true }); aleroYdesgaste(g, F); aporticado(g, F, 2);
  for (const z of [3, 14]) for (const u of [.17, .5, .83]) { vidrio(g, F, 'izq', u - .1, u + .1, z, z + 5.5); rejas(g, F, 'izq', u, z, .2, 5.5); }
  vidrio(g, F, 'der', .3, .7, 3, 8.5); rejas(g, F, 'der', .5, 3, .4, 5.5); vidrio(g, F, 'der', .3, .7, 14, 19.5);
  dosAguas(g, F, 6, { ...MAT.zinc, hastial: '#C9C3B6' });
  letrero(g, F, .5, 11.2, '#3E6B4A', 'COLEGIO');
  tapiaMural(g, F.f + .3, F.a - .02, F.b + .02, 4.5, .62);
  const b = P(F.f + .26, F.a - .04); bandera(g, b[0], b[1], 26, TRICOLOR);
}

// Centro de salud de la modernización (años 60 y 70): bloque blanco de un piso con franja azul, marquesina de
// concreto sobre la entrada, cruz roja y una ambulancia de la época.
function centroSalud(g) {
  const F = caras(.9, .5, 13, -.06);
  sombraCasa(g, F); jardin(g, F);
  muros(g, F, '#F7F5EF', '#2F5D8A'); aleroYdesgaste(g, F);
  for (const cara of ['izq', 'der']) rellena(g, [F.en(cara, 0, 9.4), F.en(cara, 1, 9.4), F.en(cara, 1, 10.6), F.en(cara, 0, 10.6)], cara === 'izq' ? '#2F6E9E' : '#245A82', null);
  for (const u of [.12, .28, .72, .88]) vidrio(g, F, 'izq', u - .065, u + .065, 3.6, 8.4);
  for (const u of [.25, .5, .75]) vidrio(g, F, 'der', u - .08, u + .08, 3.6, 8.4);
  hueco(g, F, 'izq', .42, .58, 0, 8, '#4E7FA0');
  pretil(g, F, '#F2F0EA');
  // marquesina sobre la entrada
  const a = F.a + (F.b - F.a) * .36, b = F.a + (F.b - F.a) * .64, z = 9;
  rellena(g, [P(F.f, a, z), P(F.f, b, z), P(F.f + .16, b, z), P(F.f + .16, a, z)], '#E4E0D6'); rellena(g, [P(F.f + .16, a, z), P(F.f + .16, b, z), P(F.f + .16, b, z - 1), P(F.f + .16, a, z - 1)], '#C9C4B8');
  g.strokeStyle = '#D9D4C8'; g.lineWidth = 1; for (const c of [a + .02, b - .02]) { g.beginPath(); g.moveTo(...P(F.f + .14, c, 0)); g.lineTo(...P(F.f + .14, c, z - 1)); g.stroke(); }
  const c = F.en('izq', .5, 11.5); rellena(g, [[c[0] - 3, c[1] - 3], [c[0] + 3, c[1] - 3], [c[0] + 3, c[1] + 3], [c[0] - 3, c[1] + 3]], '#F4F1E8', K.contorno, .3); g.fillStyle = '#C0392B'; g.fillRect(c[0] - .8, c[1] - 2.4, 1.6, 4.8); g.fillRect(c[0] - 2.4, c[1] - .8, 4.8, 1.6);
  const p = P(F.f + .3, F.b - .1); carro(g, p[0], p[1], '#F4F1E8', '#C0392B');
}

// Casa de la cultura de los años 60 y 70: volumen de concreto con quiebrasoles verticales y un libro en relieve.
function casaCultura(g) {
  const F = caras(.66, .56, 20, -.04);
  sombraCasa(g, F); arbolito(g, ...P(F.f + .16, F.b + .04), .85, '#5E8B42'); bancoMadera(g, ...P(F.f + .2, F.a + .2));
  muros(g, F, '#E8E2D4', '#7A6A58'); aleroYdesgaste(g, F);
  for (const cara of ['izq', 'der']) { vidrio(g, F, cara, .04, .96, 4, 17); for (let k = 0; k <= 10; k++) { const u = .04 + .92 * k / 10; rellena(g, [F.en(cara, u - .012, 4), F.en(cara, u + .012, 4), F.en(cara, u + .012, 17), F.en(cara, u - .012, 17)], cara === 'izq' ? '#F2EEE4' : '#CFC9BC', null); } }
  hueco(g, F, 'izq', .4, .6, 0, 7, '#3A3A3A');
  pretil(g, F, '#E8E2D4');
  const l = F.en('izq', .5, 18.6); g.fillStyle = '#B9442F'; g.fillRect(l[0] - 6, l[1] - 1.4, 12, 2.6); g.save(); g.fillStyle = '#F7F1E3'; g.font = 'bold 2px sans-serif'; g.textAlign = 'center'; g.fillText('CASA DE LA CULTURA', l[0], l[1] + .6); g.restore();
}
// Biblioteca pública de los años 80 y 90: ladrillo y concreto, dos pisos con ventanales y un mural de lectura.
function bibliotecaPublica(g) {
  const F = caras(.66, .56, 22, -.04);
  sombraCasa(g, F); arbolito(g, ...P(F.f + .16, F.b + .04), .85, '#5E8B42');
  muros(g, F, K.ladrillo, null, { ladrillo: true }); aleroYdesgaste(g, F); aporticado(g, F, 2, [0, .5, 1]);
  for (const z of [3, 13.5]) { vidrio(g, F, 'izq', .06, .44, z, z + 6); if (z === 13.5) vidrio(g, F, 'izq', .56, .94, z, z + 6); vidrio(g, F, 'der', .1, .9, z, z + 6); }
  rellena(g, [F.en('izq', .56, 1), F.en('izq', .94, 1), F.en('izq', .94, 9.5), F.en('izq', .56, 9.5)], '#E7C76B', K.contorno, .3); // mural de un libro abierto
  const m = F.en('izq', .75, 5.2); g.fillStyle = '#F7F1E3'; g.beginPath(); g.moveTo(m[0] - 3.4, m[1] + 1); g.lineTo(m[0], m[1] + 2.2); g.lineTo(m[0] + 3.4, m[1] + 1); g.lineTo(m[0] + 3.4, m[1] - 2.6); g.lineTo(m[0], m[1] - 1.4); g.lineTo(m[0] - 3.4, m[1] - 2.6); g.closePath(); g.fill();
  hueco(g, F, 'izq', .2, .32, 0, 3, '#3A3A3A');
  dosAguas(g, F, 6, { ...MAT.zinc, hastial: '#C9C3B6' });
  letrero(g, F, .25, 11.4, '#2F5D8A', 'BIBLIOTECA');
}
// Universidad de la modernización (años 60 y 70): bloque de cinco pisos de ladrillo con franjas de ventanas, una
// plazoleta con escalinata y el bloque bajo de la biblioteca.
function universidadBloques(g, mural = false) {
  const B = caras(.42, .32, 14, .18, -.28); sombraCasa(g, B); muros(g, B, '#E8E2D4', null); vidrio(g, B, 'izq', .1, .9, 4, 10); vidrio(g, B, 'der', .1, .9, 4, 10); pretil(g, B, '#E8E2D4');
  const F = caras(.62, .5, 44, -.14, .16);
  sombraCasa(g, F); muros(g, F, K.ladrillo, null, { ladrillo: true }); aleroYdesgaste(g, F);
  for (let p = 0; p < 5; p++) for (const cara of ['izq', 'der']) vidrio(g, F, cara, .06, .94, 3 + p * 8.4, 8.2 + p * 8.4);
  for (let p = 0; p <= 5; p++) for (const cara of ['izq', 'der']) rellena(g, [F.en(cara, 0, p * 8.4), F.en(cara, 1, p * 8.4), F.en(cara, 1, p * 8.4 + 1.2), F.en(cara, 0, p * 8.4 + 1.2)], cara === 'izq' ? '#E2DCCE' : '#C2BCAE', null);
  pretil(g, F, '#E2DCCE');
  for (let k = 0; k < 3; k++) rellena(g, [P(.36 + k * .04, -.2, k * .8), P(.36 + k * .04, .2, k * .8), P(.36 + k * .04, .2, k * .8 + .8), P(.36 + k * .04, -.2, k * .8 + .8)], '#D8D2C4', K.contorno, .3); // escalinata
  if (mural) { // los años del conflicto: el muro pintado por los estudiantes y una pancarta colgada del bloque
    const L = (u, z) => F.en('izq', u, z);
    rellena(g, [L(.04, 1.2), L(.96, 1.2), L(.96, 15.6), L(.04, 15.6)], '#E8D49A', K.contorno, .3);
    rellena(g, [L(.04, 1.2), L(.4, 1.2), L(.28, 15.6), L(.04, 15.6)], '#B9442F', null);
    rellena(g, [L(.55, 1.2), L(.96, 1.2), L(.96, 9), L(.7, 15.6), L(.6, 15.6)], '#2F6E8E', null);
    const sol = L(.5, 9.5); g.fillStyle = '#F2C531'; g.beginPath(); g.arc(sol[0], sol[1], 3, 0, 7); g.fill(); // la cara de un sol, mural estudiantil
    const a = L(.15, 34), b = L(.85, 34); rellena(g, [a, b, [b[0], b[1] + 6], [a[0], a[1] + 6]], '#F4F1E8', K.contorno, .3);
    g.save(); g.fillStyle = '#B9442F'; g.font = 'bold 2.6px sans-serif'; g.textAlign = 'center'; g.fillText('EDUCACIÓN PÚBLICA', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 3.8); g.restore();
  }
  const bd = P(.4, .42); bandera(g, bd[0], bd[1], 22, TRICOLOR);
  const t = P(.4, -.42); bandera(g, t[0], t[1], 18, ['#F4F1E8', '#3E6B4A']); // la bandera de la universidad
}

// Estación de policía de la modernización: casa de bloque de dos pisos con franja verde y la patrulla.
function estacionBloque(g) {
  const F = caras(.62, .46, 18, -.08);
  sombraCasa(g, F); muros(g, F, '#EFF1EA', '#4E5A34'); aleroYdesgaste(g, F);
  for (const cara of ['izq', 'der']) rellena(g, [F.en(cara, 0, 8), F.en(cara, 1, 8), F.en(cara, 1, 9.6), F.en(cara, 0, 9.6)], '#4E5A34', null);
  puerta(g, F, 'izq', .4, .15, 7.6, '#4E5A34', false); for (const u of [.15, .75]) vidrio(g, F, 'izq', u - .07, u + .07, 3, 7); for (const u of [.15, .45, .75]) vidrio(g, F, 'izq', u - .07, u + .07, 11.4, 16); vidrio(g, F, 'der', .3, .7, 11.4, 16);
  pretil(g, F, '#EFF1EA'); letrero(g, F, .4, 10, '#2F5D8A', 'POLICÍA');
  const p = P(F.f + .26, F.a + .5); carro(g, p[0], p[1], '#E8ECE4', '#4E5A34');
}
// Estación de policía en los años del conflicto: el mismo edificio con trinchera de sacos, malla anticilindros,
// garita de concreto y ventanas tapiadas.
function estacionFortificada(g) {
  const F = caras(.62, .46, 18, -.12);
  sombraCasa(g, F); muros(g, F, '#E8EAE2', '#4E5A34'); aleroYdesgaste(g, F);
  for (const cara of ['izq', 'der']) rellena(g, [F.en(cara, 0, 8), F.en(cara, 1, 8), F.en(cara, 1, 9.6), F.en(cara, 0, 9.6)], '#4E5A34', null);
  for (const u of [.15, .75]) { hueco(g, F, 'izq', u - .07, u + .07, 3, 7, '#9A9488'); g.strokeStyle = 'rgba(60,55,45,.45)'; g.lineWidth = .3; for (let z = 4; z < 7; z += 1) { const a = F.en('izq', u - .07, z), b = F.en('izq', u + .07, z); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } } // ventanas tapiadas con bloque
  for (const u of [.15, .45, .75]) { hueco(g, F, 'izq', u - .07, u + .07, 11.4, 16, '#3A3A3A'); rejas(g, F, 'izq', u, 11.4, .14, 4.6); }
  puerta(g, F, 'izq', .45, .12, 7.6, '#3A3E36', false);
  pretil(g, F, '#E8EAE2'); letrero(g, F, .45, 10, '#2F5D8A', 'POLICÍA');
  g.save(); g.strokeStyle = '#3A3A3A'; g.lineWidth = .4; for (const [u, z] of [[.3, 5], [.62, 13], [.88, 6], [.22, 15]]) { const c = F.en('izq', u, z); g.beginPath(); g.arc(c[0], c[1], .5, 0, 7); g.stroke(); } g.restore(); // marcas de bala en la fachada
  trinchera(g, F.f + .3, F.a - .02, F.b + .02);
  const G = caras(.14, .14, 9, F.f + .22, F.b + .1); muros(g, G, '#B9B4A8', null); hueco(g, G, 'izq', .15, .85, 5, 7, '#2E2A28'); azotea(g, G, '#A8A398'); // garita de concreto
}
// CAI de la era digital: caseta de vidrio y concreto con cámaras, moto y patrulla eléctrica.
function caiDigital(g) {
  const F = caras(.5, .4, 13, -.06);
  sombraCasa(g, F); muros(g, F, '#EEF0EC', '#4E5A34'); aleroYdesgaste(g, F);
  for (const cara of ['izq', 'der']) vidrio(g, F, cara, .05, .95, 2, 10);
  rellena(g, [F.en('izq', 0, 10.5), F.en('izq', 1, 10.5), F.en('izq', 1, 12.4), F.en('izq', 0, 12.4)], '#3E8A4A', null);
  g.save(); g.fillStyle = '#F4F1E8'; g.font = 'bold 2.2px sans-serif'; g.textAlign = 'center'; const t = F.en('izq', .5, 11); g.fillText('CAI', t[0], t[1]); g.restore();
  pretil(g, F, '#E8EAE6'); solares(g, F, 1);
  const p0 = P(F.f + .02, F.a - .02, 12); camara(g, p0[0] - 2, p0[1]); const p1 = P(F.f + .02, F.b + .02, 12); camara(g, p1[0], p1[1]);
  const c = P(F.f + .3, F.a + .32); carro(g, c[0], c[1], '#F4F6F2', '#3E8A4A');
  const m = P(F.f + .24, F.b - .06); g.fillStyle = '#2E3238'; g.beginPath(); g.ellipse(m[0] - 2, m[1] - 1, 1.3, 1.3, 0, 0, 7); g.ellipse(m[0] + 2.4, m[1] + .4, 1.3, 1.3, 0, 0, 7); g.fill(); rellena(g, [[m[0] - 2, m[1] - 2], [m[0] + 2.4, m[1] - .6], [m[0] + 1.6, m[1] - 3.4], [m[0] - 1, m[1] - 4]], '#F4F6F2', K.contorno, .3); // moto
  const b = P(F.f + .2, F.a - .06); bandera(g, b[0], b[1], 20, TRICOLOR);
}

// Base militar de la modernización: barracas largas de teja de asbesto, torre de vigilancia, cerca y un camión.
function basaBarracas(g, helipuerto = false, radar = false) {
  const F = caras(.9, .56, 4, -.04, .02);
  for (const [r, c] of [[-.22, -.16], [.04, -.16]]) { const B = caras(.5, .18, 8, r, c); sombraCasa(g, B); muros(g, B, radar ? '#C8C6BC' : '#B9B48A', '#5A5A3A'); for (let k = 0; k < 4; k++) hueco(g, B, 'izq', .1 + k * .22, .2 + k * .22, 2.4, 5, '#3A3A3A'); dosAguas(g, B, 3.5, radar ? MAT.zinc : ETERNIT); }
  // cerca con alambre
  g.strokeStyle = '#5A5A5A'; g.lineWidth = .35; for (const [p, q] of [[[F.f, F.a], [F.f, F.b]], [[F.f, F.b], [F.t, F.b]]]) { for (let k = 0; k <= 14; k++) { const t = k / 14, r = p[0] + (q[0] - p[0]) * t, c = p[1] + (q[1] - p[1]) * t; poste(g, ...P(r, c), 6, '#6E6E6E'); } alambre(g, [P(...p), P(...q)], [2, 4, 5.6]); }
  const t = P(F.t + .14, F.b - .14); g.strokeStyle = '#6E6E6E'; g.lineWidth = .9; for (const dx of [-3, 3]) { g.beginPath(); g.moveTo(t[0] + dx, t[1]); g.lineTo(t[0] + dx * .5, t[1] - 26); g.stroke(); } rellena(g, [[t[0] - 4, t[1] - 26], [t[0] + 4, t[1] - 26], [t[0] + 4, t[1] - 31], [t[0] - 4, t[1] - 31]], '#8A8E92'); rellena(g, [[t[0] - 5, t[1] - 31], [t[0] + 5, t[1] - 31], [t[0], t[1] - 34]], '#5E6670');
  if (radar) { const a = P(F.t + .1, F.a + .2); g.strokeStyle = '#8A8E92'; g.lineWidth = 1; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[0], a[1] - 22); g.stroke(); g.fillStyle = '#E8ECEE'; g.beginPath(); g.ellipse(a[0], a[1] - 22, 4.4, 2, -.3, 0, 7); g.fill(); g.strokeStyle = K.contorno; g.lineWidth = .4; g.stroke(); antena(g, a[0] + 8, a[1] + 2, 20); }
  if (helipuerto) { trinchera(g, F.f - .04, F.a + .1, F.a + .4, false); }
  const c = P(F.f - .02, F.b - .16); carro(g, c[0], c[1], '#5E6A44', '#4E5A34');
  const b = P(F.f - .06, F.a + .06); bandera(g, b[0], b[1], 26, TRICOLOR);
}

// ---------- Tanda B: la economía en las seis épocas ----------
// Volqueta o camión de estacas (mismo trazo que carro, más alto y con carga).
function camion(g, x, y, cab = '#B9442F', carga = '#9E8A66', estacas = true) {
  g.save(); g.globalAlpha = .22; g.fillStyle = '#2A2A1E'; g.beginPath(); g.ellipse(x + 2, y + 1, 11, 3, 0, 0, 7); g.fill(); g.restore();
  rellena(g, [[x - 10, y - 3], [x + 2, y + 3], [x + 2, y - 4], [x - 10, y - 10]], mezcla(carga, '#000000', .2)); rellena(g, [[x - 10, y - 10], [x + 2, y - 4], [x + 5, y - 5.6], [x - 7, y - 11.6]], carga);
  if (estacas) { g.strokeStyle = '#6E4529'; g.lineWidth = .5; for (let k = 0; k <= 4; k++) { const t = k / 4; g.beginPath(); g.moveTo(x - 10 + 12 * t, y - 3 + 6 * t); g.lineTo(x - 10 + 12 * t, y - 10 + 6 * t); g.stroke(); } }
  rellena(g, [[x + 2, y + 3], [x + 7, y + 5.5], [x + 7, y - 2], [x + 2, y - 4.5]], cab); rellena(g, [[x + 2, y - 4.5], [x + 7, y - 2], [x + 9, y - 3], [x + 4, y - 5.6]], mezcla(cab, '#FFFFFF', .2));
  rellena(g, [[x + 3, y - 3.4], [x + 6.4, y - 1.6], [x + 6.4, y - 3.6], [x + 3, y - 5]], '#7FA6BC');
  g.fillStyle = '#1E1A18'; for (const [dx, dy] of [[-7, -1.2], [-2, 1.4], [5, 4.4]]) { g.beginPath(); g.ellipse(x + dx, y + dy, 1.5, 1.5, 0, 0, 7); g.fill(); }
}
function vagoneta(g, x, y, carga = '#8E8478') { rellena(g, [[x - 3.4, y - 1], [x + 3.4, y + 1.8], [x + 3.8, y - 2], [x - 3, y - 4.8]], '#5E5A54'); g.fillStyle = carga; g.beginPath(); g.ellipse(x + .2, y - 3.6, 3.4, 1.6, .38, 0, 7); g.fill(); g.fillStyle = '#2E2A28'; g.beginPath(); g.arc(x - 2, y + .4, .9, 0, 7); g.arc(x + 2.2, y + 2, .9, 0, 7); g.fill(); }
function rieles(g, a, b) { g.strokeStyle = '#5A4A3A'; g.lineWidth = .7; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.moveTo(a[0] + 2.4, a[1] - 1); g.lineTo(b[0] + 2.4, b[1] - 1); g.stroke(); g.strokeStyle = '#7A5A3A'; g.lineWidth = .6; for (let k = 0; k <= 8; k++) { const t = k / 8, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; g.beginPath(); g.moveTo(x - .6, y + .6); g.lineTo(x + 3, y - 1.4); g.stroke(); } }
// Boca de socavón en la ladera: monte de roca, marco de madera o de concreto y el hueco oscuro.
function socavon(g, x, y, marco = '#7A5A3A', concreto = false) {
  const R = mulberry(17);
  g.fillStyle = '#7A6E60'; g.beginPath(); g.moveTo(x - 20, y + 6); g.quadraticCurveTo(x - 18, y - 12, x - 4, y - 17); g.quadraticCurveTo(x + 10, y - 19, x + 18, y - 6); g.lineTo(x + 20, y + 6); g.closePath(); g.fill();
  g.fillStyle = '#9A8E7E'; g.beginPath(); g.moveTo(x - 18, y + 2); g.quadraticCurveTo(x - 16, y - 11, x - 4, y - 15.5); g.quadraticCurveTo(x - 1, y - 9, x - 8, y + 2); g.closePath(); g.fill(); // la cara iluminada del monte
  g.fillStyle = '#6E8A42'; for (let k = 0; k < 9; k++) { const px = x - 16 + R() * 32, py = y - 14 + R() * 6; g.beginPath(); g.moveTo(px - 1.4, py + 1); g.lineTo(px, py - 1.6); g.lineTo(px + 1.4, py + 1); g.closePath(); g.fill(); }
  g.fillStyle = '#1C1612'; g.beginPath(); g.moveTo(x - 5.5, y + 4); g.lineTo(x - 5.5, y - 5); g.quadraticCurveTo(x, y - 9, x + 5.5, y - 5); g.lineTo(x + 5.5, y + 4); g.closePath(); g.fill();
  if (concreto) { rellena(g, [[x - 7.5, y + 4], [x - 5.5, y + 4], [x - 5.5, y - 6], [x - 7.5, y - 7]], '#B8B2A6', null); rellena(g, [[x + 5.5, y + 4], [x + 7.5, y + 4], [x + 7.5, y - 7], [x + 5.5, y - 6]], '#9C968A', null); g.strokeStyle = '#B8B2A6'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 7, y - 6.5); g.quadraticCurveTo(x, y - 11.5, x + 7, y - 6.5); g.stroke(); }
  else { g.strokeStyle = marco; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x - 6.5, y + 4); g.lineTo(x - 6.5, y - 7); g.lineTo(x + 6.5, y - 7); g.lineTo(x + 6.5, y + 4); g.stroke(); g.lineWidth = .9; g.beginPath(); g.moveTo(x - 6.5, y - 4); g.lineTo(x - 3, y - 7); g.moveTo(x + 6.5, y - 4); g.lineTo(x + 3, y - 7); g.stroke(); }
}
// La mina en las seis épocas: socavón de barequeros con batea (fundación), socavón con rieles y vagoneta (café),
// castillete de madera y tolva (La Violencia), castillete de hierro, tolva y volqueta (modernización), mina con
// campamento, cerca y guardia (conflicto) y mina con banda transportadora y luces (era digital).
function mina6(g, e, h) {
  socavon(g, -6, 6, h >= 2 ? '#5E4A36' : '#7A5A3A', h >= 4);
  for (let k = 0; k < 6; k++) { const px = 14 + (k % 3) * 3.4, py = 10 - k * 1.1; g.fillStyle = k % 2 ? '#8E8478' : '#A39C92'; g.beginPath(); g.ellipse(px, py, 2.6, 1.6, 0, 0, 7); g.fill(); } // la escombrera
  if (h === 0) { // barequeras con batea en la quebrada
    rellena(g, [[-32, 16], [-14, 22], [-10, 19], [-28, 13]], '#7FA6B4', null);
    personaM(g, -22, 18, '#C9A86A', '#D9C48E', '#A8704A'); g.fillStyle = '#6E4529'; g.beginPath(); g.ellipse(-19, 16.4, 3.2, 1.1, 0, 0, 7); g.fill();
    personaM(g, 8, 12, '#E8E0CC', '#D9C48E', '#C98E62');
    return;
  }
  rieles(g, [-6, 9], [16, 20]); vagoneta(g, 4, 15, h === 5 ? '#6E6A62' : '#8E8478');
  if (h === 1) { personaM(g, 12, 16, '#E8E0CC', '#D9C48E', '#A8704A'); mulaCarga(g, 26, 22); return; }
  const tx = 14, ty = 2; // castillete sobre el pozo
  g.strokeStyle = h === 2 ? '#5E4A36' : '#5E6670'; g.lineWidth = h === 2 ? 1.4 : 1;
  for (const dx of [-5, 5]) { g.beginPath(); g.moveTo(tx + dx, ty); g.lineTo(tx + dx * .3, ty - 24); g.stroke(); }
  g.lineWidth = .6; for (let k = 1; k < 4; k++) { const z = k * 6; g.beginPath(); g.moveTo(tx - 5 + k * 1.2, ty - z); g.lineTo(tx + 5 - k * 1.2, ty - z); g.stroke(); }
  g.fillStyle = '#2E2A28'; g.beginPath(); g.arc(tx, ty - 25, 2.4, 0, 7); g.fill(); g.strokeStyle = '#C9C2B4'; g.lineWidth = .4; g.beginPath(); g.arc(tx, ty - 25, 1.6, 0, 7); g.stroke();
  const T = caras(.16, .14, 8, .02, .34, 0); muros(g, T, h === 2 ? '#8A6A4A' : '#9AA0A4', null); rellena(g, [T.en('izq', .1, 8), T.en('izq', .9, 8), [T.en('izq', .5, 3)[0], T.en('izq', .5, 3)[1]]], h === 2 ? '#6E5238' : '#7E868C'); // tolva
  if (h >= 3) { const c = P(.42, .5); camion(g, c[0], c[1], h === 5 ? '#E7B23C' : '#B9442F', '#8E8478', false); }
  if (h === 4) { const C = caras(.22, .16, 7, -.34, .4); muros(g, C, '#C8C6BC', null); dosAguas(g, C, 3, MAT.zinc); g.strokeStyle = '#5A5A5A'; g.lineWidth = .35; for (let k = 0; k <= 10; k++) { const q = P(.56, -.5 + k * .1); poste(g, q[0], q[1], 5, '#6E6E6E'); } alambre(g, [P(.56, -.5), P(.56, .5)], [2, 3.6, 4.8]); soldadoM(g, ...P(.5, -.3)); }
  if (h === 5) { // banda transportadora con su estructura y reflectores
    const a1 = P(.0, .1, 2), b1 = P(-.3, .5, 18); g.strokeStyle = '#7E868C'; g.lineWidth = 3; g.beginPath(); g.moveTo(...a1); g.lineTo(...b1); g.stroke(); g.strokeStyle = '#3A3A3A'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(...a1); g.lineTo(...b1); g.stroke();
    for (let k = 1; k < 4; k++) { const t = k / 4, x = a1[0] + (b1[0] - a1[0]) * t, y = a1[1] + (b1[1] - a1[1]) * t; g.strokeStyle = '#9AA0A4'; g.lineWidth = .6; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 18 * t); g.stroke(); }
    farol(g, -26, 10, 16); personaM(g, 4, 18, '#E7B23C', '#F4F1E8', '#C98E62');
  }
}

// Taller y fábricas: ramada con horno (fundación y café), taller de ladrillo con teja (La Violencia), fábrica de techo
// en dientes de sierra (modernización), bodega industrial de bloque y zinc (conflicto) y nave blanca con paneles
// solares (era digital). La chimenea alta y la nave de las fábricas con máquinas se añaden aparte.
function taller6(g, e, h) {
  if (h <= 1) return taller(g, h);
  const F = caras(.62, .5, h === 2 ? 13 : 15, .06, -.04);
  sombraCasa(g, F);
  const muro = h === 2 ? K.ladrillo : h === 3 ? '#B5654A' : h === 4 ? '#C8C4B8' : '#F2F2EE';
  muros(g, F, muro, h === 5 ? '#3E8A4A' : '#5A4A3C', { ladrillo: h <= 3 }); aleroYdesgaste(g, F);
  if (h === 2) { hueco(g, F, 'izq', .35, .65, 0, 9, '#3A2A1E', true); for (const u of [.15, .85]) ventana(g, F, 'izq', u, 4, .1, 5, '#2E2A28', { marco: '#F4EEE2' }); ventana(g, F, 'der', .5, 4, .2, 5, '#2E2A28', { marco: '#F4EEE2' }); dosAguas(g, F, 7, MAT.tejaParda); }
  else if (h === 3) { // dientes de sierra con su vidrio hacia la luz
    hueco(g, F, 'izq', .3, .7, 0, 10, '#4A4A4A'); for (const u of [.12, .88]) vidrio(g, F, 'izq', u - .08, u + .08, 4, 10);
    const n = 4; for (let k = 0; k < n; k++) { const c0 = F.a + (F.b - F.a) * k / n, c1 = F.a + (F.b - F.a) * (k + 1) / n, z = F.H; rellena(g, [P(F.f, c0, z), P(F.t, c0, z), P(F.t, c0, z + 6), P(F.f, c0, z + 6)], '#86AEC4', K.contorno, .3); rellena(g, [P(F.f, c0, z + 6), P(F.t, c0, z + 6), P(F.t, c1, z), P(F.f, c1, z)], k % 2 ? '#9AA4A8' : '#AEB6BA', K.contorno, .3); }
  } else if (h === 4) { hueco(g, F, 'izq', .25, .75, 0, 11, '#5E6670'); g.strokeStyle = 'rgba(40,40,40,.4)'; g.lineWidth = .35; for (let z = 1; z < 11; z += 1.2) { const a = F.en('izq', .25, z), b = F.en('izq', .75, z); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } vidrio(g, F, 'der', .2, .8, 9, 13); dosAguas(g, F, 4, { ...MAT.zinc, hastial: '#B8B4A8' }); const c = P(F.f + .24, F.b - .12); camion(g, c[0], c[1], '#2F5D8A', '#B8A27A'); }
  else { hueco(g, F, 'izq', .3, .7, 0, 11, '#7E868C'); vidrio(g, F, 'izq', .05, .25, 4, 12); vidrio(g, F, 'der', .1, .9, 8, 13); pretil(g, F, '#F2F2EE'); solares(g, F, 2); const c = P(F.f + .24, F.b - .12); carro(g, c[0], c[1], '#F4F6F2', '#3E8A4A'); }
}

// Energía: rueda hidráulica (fundación y café), planta hidroeléctrica municipal de ladrillo con su tubería de presión
// (La Violencia), casa de máquinas moderna (modernización), subestación con transformadores y torre de alta tensión
// (conflicto) y granja solar con su inversor (era digital).
// Tubería de presión: baja por la ladera desde la bocatoma (tanque de piedra) hasta la casa de máquinas, apoyada en
// silletas de concreto a ras del suelo (antes era una barra que flotaba en el aire).
function tuberia(g, F) {
  const r = (F.t + F.f) / 2, c0 = F.a - .42, c1 = F.a - .02, z0 = 7, z1 = 1.6;
  const B = P(r, c0 - .06); cajaPx(g, B[0], B[1], .18, .2, z0 + 2.4, '#A8A090', { izq: '#BCB4A4', top: '#5E8EA2' }); // bocatoma con agua
  for (const u of [.2, .5, .8]) { const c = c0 + (c1 - c0) * u, z = z0 + (z1 - z0) * u, q = P(r, c); cajaPx(g, q[0], q[1], .06, .08, z - .8, '#B8B2A6', { izq: '#CCC6BA' }); }
  const a = P(r, c0, z0), b = P(r, c1, z1); g.lineCap = 'butt';
  g.strokeStyle = '#3E4246'; g.lineWidth = 3.2; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke();
  g.strokeStyle = '#6E767C'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(a[0], a[1] - .7); g.lineTo(b[0], b[1] - .7); g.stroke();
  g.strokeStyle = 'rgba(220,226,230,.6)'; g.lineWidth = .5; g.beginPath(); g.moveTo(a[0], a[1] - 1.2); g.lineTo(b[0], b[1] - 1.2); g.stroke();
  g.strokeStyle = '#2E3236'; g.lineWidth = .5; for (const u of [.33, .66]) { const x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u; g.beginPath(); g.moveTo(x - .8, y - 1.6); g.lineTo(x + .8, y + 1.6); g.stroke(); } // bridas
}
function molino6(g, e, h) {
  if (h <= 1) return molino(g, h);
  if (h === 3) return molino(g, 3);
  if (h === 2) {
    const F = caras(.5, .44, 15, -.06, .1);
    tuberia(g, F);
    sombraCasa(g, F); muros(g, F, K.ladrillo, '#5A3A2A', { ladrillo: true }); aleroYdesgaste(g, F);
    for (const u of [.25, .75]) ventana(g, F, 'izq', u, 4, .12, 7, '#2E2A28', { marco: '#F4EEE2' }); ventana(g, F, 'der', .5, 4, .16, 7, '#2E2A28', { marco: '#F4EEE2' });
    dosAguas(g, F, 7, MAT.zinc); letrero(g, F, .5, 12.2, '#2F5D8A', 'PLANTA');
    const p1 = P(F.f + .2, F.b + .06); poste(g, p1[0], p1[1], 18, '#6E4529'); g.strokeStyle = '#3A3A3A'; g.lineWidth = .3; g.beginPath(); g.moveTo(p1[0], p1[1] - 17); g.quadraticCurveTo(p1[0] + 14, p1[1] - 10, p1[0] + 30, p1[1] - 14); g.stroke();
    return;
  }
  if (h === 4) { // subestación: transformadores tras la malla y torre de alta tensión
    const C = caras(.28, .2, 9, -.2, -.22); sombraCasa(g, C); muros(g, C, '#C8C6BC', '#7E868C'); aleroYdesgaste(g, C); hueco(g, C, 'izq', .35, .65, 0, 6.5, '#5E6670'); pretil(g, C, '#C8C6BC');
    for (const [r, c] of [[.0, .1], [.12, .26], [-.12, .3]]) { const q = P(r, c); cilindro(g, q[0], q[1], 3, 6, '#8E9498'); g.strokeStyle = '#5E6670'; g.lineWidth = .4; for (const dx of [-1.6, 0, 1.6]) { g.beginPath(); g.moveTo(q[0] + dx, q[1] - 6); g.lineTo(q[0] + dx, q[1] - 10); g.stroke(); } }
    g.strokeStyle = 'rgba(80,86,90,.75)'; g.lineWidth = .3; for (let k = 0; k <= 12; k++) { const q = P(.32, -.4 + k * .07); g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(q[0], q[1] - 7); g.stroke(); } alambre(g, [P(.32, -.4), P(.32, .44)], [0, 3.5, 7]);
    const t = P(-.3, .42); g.strokeStyle = '#7E868C'; g.lineWidth = .7; for (const dx of [-4, 4]) { g.beginPath(); g.moveTo(t[0] + dx, t[1]); g.lineTo(t[0] + dx * .2, t[1] - 32); g.stroke(); } for (let k = 1; k < 6; k++) { const z = k * 6, w = 4 - k * .65; g.beginPath(); g.moveTo(t[0] - w, t[1] - z); g.lineTo(t[0] + w, t[1] - z + 6); g.moveTo(t[0] + w, t[1] - z); g.lineTo(t[0] - w, t[1] - z + 6); g.stroke(); }
    g.lineWidth = 1; g.beginPath(); g.moveTo(t[0] - 7, t[1] - 26); g.lineTo(t[0] + 7, t[1] - 26); g.moveTo(t[0] - 5, t[1] - 30); g.lineTo(t[0] + 5, t[1] - 30); g.stroke();
    g.strokeStyle = '#3A3A3A'; g.lineWidth = .3; g.beginPath(); g.moveTo(t[0] - 7, t[1] - 26); g.quadraticCurveTo(t[0] - 20, t[1] - 16, t[0] - 34, t[1] - 22); g.moveTo(t[0] + 7, t[1] - 26); g.quadraticCurveTo(t[0] + 16, t[1] - 14, t[0] + 30, t[1] - 18); g.stroke();
    return;
  }
  // era digital: hileras de paneles solares sobre el suelo, inversor y una turbina de viento pequeña
  for (let fila = 0; fila < 3; fila++) for (let k = 0; k < 4; k++) { const r = -.36 + fila * .22, c = -.42 + k * .2, q = [P(r + .06, c, 1), P(r + .06, c + .17, 1), P(r - .02, c + .17, 5), P(r - .02, c, 5)]; g.strokeStyle = '#6E7378'; g.lineWidth = .6; g.beginPath(); g.moveTo(...P(r + .03, c + .08, 0)); g.lineTo(...P(r + .03, c + .08, 3)); g.stroke(); rellena(g, q, '#2C4A6E', 'rgba(30,40,55,.8)', .3); g.fillStyle = 'rgba(200,225,245,.35)'; g.fillRect(q[3][0] + 1, q[3][1] + .4, 3, .6); }
  const I = caras(.14, .12, 6, .36, .38); muros(g, I, '#E8EAE6', '#3E8A4A'); pretil(g, I, '#E8EAE6');
  const w = P(.36, -.4); g.strokeStyle = '#E8ECEE'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(w[0], w[1]); g.lineTo(w[0], w[1] - 30); g.stroke(); g.lineWidth = .9; for (const a of [-1.57, .52, 2.62]) { g.beginPath(); g.moveTo(w[0], w[1] - 30); g.lineTo(w[0] + Math.cos(a) * 11, w[1] - 30 + Math.sin(a) * 11); g.stroke(); }
}

// Mercado: toldos de lona (antes) o de plástico rayado (desde la modernización); plaza cubierta: ramada, galería de
// ladrillo, plaza de mercado de concreto con bóvedas (modernización), galpón de zinc (conflicto) y supermercado con
// su parqueadero (era digital).
function mercado2_6(g, e, h, vacio) {
  if (h <= 1) return mercadoCubierto(g, h, vacio);
  if (h === 2) return mercadoCubierto(g, 2, vacio);
  if (h === 4) return mercadoCubierto(g, 3, vacio);
  if (h === 3) {
    const F = caras(.92, .66, 13); sombraCasa(g, F); muros(g, F, '#E6E0D2', '#7A6A58'); aleroYdesgaste(g, F);
    arcada(g, F, 'izq', 5, 0, 8, .04, .96, '#3A3430'); arcada(g, F, 'der', 3, 0, 8, .06, .94, '#2E2824');
    for (let k = 0; k < 5; k++) { const p = F.en('izq', .04 + (k + .5) * .184, 1.4); canasto(g, p[0], p[1], k, vacio); }
    azotea(g, F, '#D2CCBE');
    const n = 3; for (let k = 0; k < n; k++) { const c0 = F.a + (F.b - F.a) * k / n, c1 = F.a + (F.b - F.a) * (k + 1) / n, cm = (c0 + c1) / 2; g.fillStyle = k % 2 ? '#CFC9BC' : '#DCD6C8'; g.beginPath(); g.moveTo(...P(F.f, c0, F.H)); g.quadraticCurveTo(...P(F.f, cm, F.H + 9), ...P(F.f, c1, F.H)); g.lineTo(...P(F.t, c1, F.H)); g.quadraticCurveTo(...P(F.t, cm, F.H + 9), ...P(F.t, c0, F.H)); g.closePath(); g.fill(); g.strokeStyle = K.contorno; g.lineWidth = .4; g.stroke(); } // bóvedas de concreto
    letreroAncho(g, F, .26, .74, 10.4, '#2F5D8A', 'PLAZA DE MERCADO');
    if (!vacio) vidaMercado(g, 2, true); return;
  }
  // era digital: supermercado
  const F = caras(.8, .56, 12, -.06); sombraCasa(g, F); muros(g, F, '#F2F2EE', '#C0392B'); aleroYdesgaste(g, F);
  vidrio(g, F, 'izq', .08, .92, 1, 9, { montantes: 7 }); vidrio(g, F, 'der', .1, .5, 3, 9);
  rellena(g, [F.en('izq', 0, 10), F.en('izq', 1, 10), F.en('izq', 1, 12), F.en('izq', 0, 12)], '#C0392B', null);
  g.save(); g.fillStyle = '#F4F1E8'; g.font = 'bold 2.2px sans-serif'; g.textAlign = 'center'; const t = F.en('izq', .5, 10.5); g.fillText('SUPERMERCADO', t[0], t[1]); g.restore();
  pretil(g, F, '#E8E8E2'); solares(g, F, 1);
  for (let k = 0; k < 4; k++) { const q = P(.36, -.4 + k * .16); g.strokeStyle = 'rgba(250,245,230,.85)'; g.lineWidth = .5; g.beginPath(); g.moveTo(q[0] - 4, q[1] - 2); g.lineTo(q[0] + 4, q[1] + 2); g.stroke(); }
  carro(g, ...P(.44, -.3), '#2F5D8A', '#E7C76B'); carro(g, ...P(.44, .14), '#F4F1E8', '#2E2A28');
  personaM(g, ...P(.3, .38), '#C0392B', null, '#A8704A', true);
}

// Banco: casa de cambio (fundación), banco clásico (café), Banco de la República con cúpula (La Violencia), Caja
// Agraria con su aviso verde (modernización), banco de ladrillo y vidrio con cajero automático y guarda (conflicto) y
// torre de vidrio (era digital).
function cajaAgraria(g) {
  const F = caras(.74, .56, 18, -.06); sombraCasa(g, F); muros(g, F, '#E8E4D8', '#3E6B4A'); aleroYdesgaste(g, F);
  for (const z of [3, 11]) { vidrio(g, F, 'izq', .06, .46, z, z + 5); if (z === 11) vidrio(g, F, 'izq', .54, .94, z, z + 5); vidrio(g, F, 'der', .1, .9, z, z + 5); }
  hueco(g, F, 'izq', .58, .9, 0, 8, '#4A4E52');
  pretil(g, F, '#E0DCD0');
  rellena(g, [F.en('izq', .04, 18.4), F.en('izq', .96, 18.4), F.en('izq', .96, 22), F.en('izq', .04, 22)], '#2E7D4F', K.contorno, .3);
  g.save(); g.fillStyle = '#F4F1E8'; g.font = 'bold 2.4px sans-serif'; g.textAlign = 'center'; const t = F.en('izq', .5, 19.6); g.fillText('CAJA AGRARIA', t[0], t[1]); g.restore();
  personaM(g, ...P(.4, -.2), '#C9A86A', '#D9C48E', '#A8704A'); mulaCarga(g, ...P(.44, .28));
}
function bancoConflicto(g) {
  const F = caras(.66, .56, 26, -.04); sombraCasa(g, F); muros(g, F, K.ladrillo, null, { ladrillo: true }); aporticado(g, F, 3, [0, .5, 1]); aleroYdesgaste(g, F);
  for (let p = 0; p < 3; p++) { vidrio(g, F, 'izq', .06, .44, 2.6 + p * 8.4, 7 + p * 8.4); vidrio(g, F, 'izq', .56, .94, 2.6 + p * 8.4, 7 + p * 8.4); vidrio(g, F, 'der', .1, .9, 2.6 + p * 8.4, 7 + p * 8.4); }
  pretil(g, F, '#D9D4C8');
  rellena(g, [F.en('izq', .1, 8.2), F.en('izq', .4, 8.2), F.en('izq', .4, 10.4), F.en('izq', .1, 10.4)], '#C9A24A', K.contorno, .3);
  g.save(); g.fillStyle = '#3A2A1E'; g.font = 'bold 1.8px sans-serif'; g.textAlign = 'center'; const t = F.en('izq', .25, 9); g.fillText('BANCO', t[0], t[1]); g.restore();
  const B = caras(.1, .08, 8, .34, -.3); muros(g, B, '#2E3A44', null); rellena(g, [B.en('izq', .15, 4), B.en('izq', .85, 4), B.en('izq', .85, 7), B.en('izq', .15, 7)], '#8FD0A0', K.contorno, .3); // cajero
  soldadoM(g, ...P(.4, .2)); camara(g, ...P(F.f, F.a, 24));
}
function banco6(g, e, h) {
  if (h === 3) return cajaAgraria(g);
  if (h === 4) return bancoConflicto(g);
  if (h === 5) return torreBanco(g);
  const ee = [0, 1, 2, 3, 3, 3][h];
  if (ee === 1 || ee === 2) { g.save(); g.scale(1.18, 1.18); bancoClasico(g, ee); bancoVida(g, ee); g.restore(); } else { bancoEdificio(g, ee); bancoVida(g, ee); }
}

// Puerto: embarcadero de guadua y champán, bodega de tapia, muelle del vapor, muelle de concreto con grúa, muelle de
// lanchas con contenedores (conflicto) y la misma con grúa, contenedores y paneles (era digital).
function contenedor(g, r, c, col, z = 0) { caja(g, .26, .1, 5, r, c, z, col); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = .3; for (let k = 1; k < 8; k++) { const a = P(r + .05, c - .13 + k * .033, z), b = P(r + .05, c - .13 + k * .033, z + 5); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } }
function puerto6(g, e, h) {
  const ee = [0, 1, 2, 3, 3, 3][h];
  puerto(g, ee);
  if (h >= 4) { contenedor(g, -.32, -.34, '#B9442F'); contenedor(g, -.32, -.34, '#2F6E8E', 5); contenedor(g, -.2, -.42, '#E7B23C'); const c = P(.44, -.1); lancha(g, c[0], c[1]); }
  if (h === 5) { solares(g, caras(.5, .42, 14, -.16, .16), 1); camara(g, ...P(-.37, .37, 14)); }
}

// Aserradero: sierra a mano (fundación, café), aserrío de motor (La Violencia), galpón de zinc (modernización), con
// camión maderero y pila de bloques (conflicto) y con estibas, montacargas y paneles (era digital).
function aserradero6(g, e, h) {
  aserradero(g, [0, 1, 2, 3, 3, 3][h]);
  if (h >= 4) { const c = P(.44, .3); camion(g, c[0], c[1], h === 5 ? '#3E8A4A' : '#8E2F22', '#8A5A36'); for (let k = 0; k < 3; k++) rollizo(g, c[0] - 9 + k * .6, c[1] - 11 - k * 2, 12, 2.2, k % 2 ? '#7A5536' : '#8A5A36'); }
  if (h === 5) { for (let k = 0; k < 3; k++) caja(g, .14, .14, 1.4, -.34 + k * .002, .38, k * 1.4, '#C9A86A'); const m = P(-.2, .3); rellena(g, [[m[0] - 3, m[1]], [m[0] + 3, m[1] + 1.6], [m[0] + 3, m[1] - 4], [m[0] - 3, m[1] - 5.6]], '#E7B23C', K.contorno, .3); g.strokeStyle = '#3A3A3A'; g.lineWidth = .8; g.beginPath(); g.moveTo(m[0] - 3.4, m[1] - 8); g.lineTo(m[0] - 3.4, m[1] + 1); g.stroke(); } // estibas y montacargas
}

// Estudio de suelos: caseta del agrimensor (fundación a La Violencia), torre de perforación de madera
// (modernización), torre de perforación metálica con su camioneta (conflicto) y estación con antena, panel y dron
// (era digital).
function estudio6(g, e, h) {
  if (h <= 2) return estudio(g, h);
  const F = caras(.32, .3, 8, -.16, -.14); sombraCasa(g, F); muros(g, F, h === 5 ? '#EEF0EC' : '#D6D2CA', '#7E868C'); aleroYdesgaste(g, F); vidrio(g, F, 'der', .2, .8, 3, 6); hueco(g, F, 'izq', .45, .75, 0, 6, '#5E6670');
  if (h === 5) { pretil(g, F, '#E8EAE6'); solares(g, F, 1); } else dosAguas(g, F, 4, MAT.zinc);
  const t = P(.14, .26); g.strokeStyle = h === 3 ? '#6E4529' : '#7E868C'; g.lineWidth = h === 3 ? 1.1 : .8;
  for (const dx of [-4, 4]) { g.beginPath(); g.moveTo(t[0] + dx, t[1]); g.lineTo(t[0], t[1] - 26); g.stroke(); }
  g.lineWidth = .5; for (let k = 1; k < 5; k++) { const z = k * 5, w = 4 * (1 - z / 26); g.beginPath(); g.moveTo(t[0] - w, t[1] - z); g.lineTo(t[0] + w, t[1] - z); g.stroke(); }
  g.strokeStyle = '#3A3A3A'; g.lineWidth = .9; g.beginPath(); g.moveTo(t[0], t[1] - 24); g.lineTo(t[0], t[1] + 1); g.stroke();
  for (let k = 0; k < 4; k++) { const q = P(.36, -.06 + k * .06); g.fillStyle = ['#8A6A48', '#A0805A', '#6E5238', '#B8946A'][k]; g.fillRect(q[0] - 3, q[1] - 1.2, 6, 1.2); } // muestras de suelo por capas
  if (h === 4) { const c = P(.42, -.3); carro(g, c[0], c[1], '#F4F1E8', '#2F5D8A'); }
  if (h === 5) { antena(g, ...P(F.t + .06, F.a + .06, 8), 16); const d = P(.0, .0, 30); g.fillStyle = '#2E3238'; g.fillRect(d[0] - 2, d[1] - .6, 4, 1.2); g.strokeStyle = '#2E3238'; g.lineWidth = .4; for (const dx of [-3, 3]) { g.beginPath(); g.moveTo(d[0], d[1]); g.lineTo(d[0] + dx, d[1] - 1); g.stroke(); g.beginPath(); g.ellipse(d[0] + dx, d[1] - 1.2, 1.6, .4, 0, 0, 7); g.stroke(); } } // dron
}
// Recaudo: casa del recaudador (fundación), de tapia (café), de ladrillo (La Violencia), tesorería de bloque con la
// fila de contribuyentes (modernización), oficina de concreto (conflicto) y con paneles solares (era digital).
function recaudo6(g, e, h) {
  if (h === 4) return alcaldiaPorticos(g);
  if (h === 5) return centroAtencion(g);
  if (h === 3) {
    const F = caras(.6, .46, 16, -.06); sombraCasa(g, F); muros(g, F, '#E8E2D4', '#2F5D8A'); aleroYdesgaste(g, F);
    for (const u of [.2, .5, .8]) vidrio(g, F, 'izq', u - .1, u + .1, 9.6, 14); for (const u of [.2, .8]) vidrio(g, F, 'izq', u - .1, u + .1, 2.6, 7); hueco(g, F, 'izq', .42, .58, 0, 7, '#4A4E52'); vidrio(g, F, 'der', .1, .9, 3, 7);
    pretil(g, F, '#E0DCD0'); letreroAncho(g, F, .2, .8, 7.8, '#2F5D8A', 'TESORERÍA');
    for (let k = 0; k < 4; k++) personaM(g, ...P(.3 + k * .07, -.04 + k * .05), ['#2F5D8A', '#C9A86A', '#B9442F', '#3E6B4A'][k], k % 2 ? null : '#D9C48E', ['#C98E62', '#A8704A'][k % 2]); // la fila
    return;
  }
  recaudo(g, [0, 1, 2, 3, 3, 3][h]);
  if (h === 5) solares(g, caras(.5, .44, 26, -.04), 1);
}

// ---------- Tanda C: cementerio, cancha y acueducto en las seis épocas ----------
// Cementerio: cruces de madera sobre la tierra (fundación), tapia de cal con portada y capilla (café), bóvedas de
// ladrillo en la tapia (La Violencia, cuando se llenó), mausoleos de familia (modernización), muro de nichos con flores
// y una cruz blanca por los desaparecidos (conflicto) y cementerio parque con lápidas en el pasto (era digital).
function lapida(g, x, y, col = '#D8D2C4', s = 1) { rellena(g, [[x - 1.6 * s, y], [x + 1.6 * s, y + .8 * s], [x + 1.6 * s, y - 3.2 * s], [x, y - 4.4 * s], [x - 1.6 * s, y - 4]], col, K.contorno, .3); g.fillStyle = mezcla(col, '#000000', .2); g.fillRect(x - .6 * s, y - 3 * s, 1.2 * s, .3); }
function cruzMadera(g, x, y, s = 1, col = '#5E4A36') { g.strokeStyle = col; g.lineWidth = .8 * s; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 6 * s); g.moveTo(x - 2 * s, y - 4.4 * s); g.lineTo(x + 2 * s, y - 4.4 * s); g.stroke(); g.fillStyle = 'rgba(80,60,40,.5)'; g.beginPath(); g.ellipse(x + .3, y + .2, 2.2 * s, .7 * s, 0, 0, 7); g.fill(); }
function tapiaBaja(g, pts, h, col) { for (let k = 0; k < pts.length - 1; k++) { const [a, b] = [pts[k], pts[k + 1]], frente = a[0] === b[0]; rellena(g, [P(...a), P(...b), P(...b, h), P(...a, h)], frente ? col : mezcla(col, '#000000', .15), K.contorno, .4); rellena(g, [P(...a, h), P(...b, h), P(b[0] - .03, b[1] - .03, h + .6), P(a[0] - .03, a[1] - .03, h + .6)], mezcla(col, '#FFFFFF', .15), null); } }
function boveda(g, r, c0, c1, h, filas, col) {
  rellena(g, [P(r, c0), P(r, c1), P(r, c1, h), P(r, c0, h)], col, K.contorno, .4);
  const n = Math.round((c1 - c0) / .07);
  for (let f = 0; f < filas; f++) for (let k = 0; k < n; k++) { const a = c0 + (c1 - c0) * (k + .12) / n, b = c0 + (c1 - c0) * (k + .88) / n, z0 = .6 + f * (h - .6) / filas, z1 = z0 + (h - .6) / filas - .6; rellena(g, [P(r, a, z0), P(r, b, z0), P(r, b, z1), P(r, a, z1)], (k + f) % 3 ? '#EDE8DC' : '#E2DCCE', 'rgba(70,55,40,.35)', .25); if ((k * 3 + f) % 5 === 0) { const q = P(r, (a + b) / 2, z0 + .4); flores(g, q[0], q[1] + 1, ['#C0392B', '#F4F1E6', '#E7B23C']); } }
}
function cementerio6(g, e, h) {
  if (h === 0) { for (const [r, c] of [[-.3, -.3], [-.3, .05], [-.05, -.2], [-.05, .2], [.2, -.05], [.2, .3], [.0, -.42]]) cruzMadera(g, ...P(r, c), 1.1); const q = P(.3, -.3); cruzMadera(g, q[0], q[1], 1.8, '#4A3A2A'); return; }
  const col = h >= 4 ? '#E8E4DA' : '#EDE6D6', L = .44;
  tapiaBaja(g, [[-L, L], [-L, -L], [L, -L]], 5, col); // tapias de atrás
  if (h >= 2) boveda(g, -L + .04, -L + .06, L - .06, 5, h >= 4 ? 3 : 2, col); // bóvedas en la tapia del fondo
  if (h === 1) { const C = caras(.2, .16, 8, -.24, .26); muros(g, C, K.cal, '#8A6A48'); hueco(g, C, 'izq', .3, .7, 0, 6, '#4A3A2E', true); dosAguas(g, C, 5, MAT.tejaVieja); cruz(g, ...C.en('izq', .5, 13), .7); }
  const tumbas = h === 5 ? [] : [[-.2, -.24], [-.2, .02], [.04, -.3], [.04, -.04], [.2, .18], [-.04, .22]];
  for (const [r, c] of tumbas) { if (h === 1) cruzMadera(g, ...P(r, c), .9, '#6E5A46'); else lapida(g, ...P(r, c), h >= 4 ? '#C9C5BC' : '#D8D2C4'); }
  if (h === 3 || h === 4) { const M = caras(.16, .14, 9, .14, -.3); muros(g, M, '#E4DED0', null); hueco(g, M, 'izq', .3, .7, 0, 6, '#5E5A54', true); azotea(g, M, '#D2CCBE'); const t = M.en('izq', .5, 9); rellena(g, [[t[0] - 3.4, t[1]], [t[0] + 3.4, t[1]], [t[0], t[1] - 4]], '#D2CCBE', K.contorno, .3); cruz(g, t[0], t[1] - 3.6, .6, '#8A8478'); } // mausoleo de familia
  if (h === 4) { const q = P(.24, -.32); g.strokeStyle = '#F4F1E8'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(q[0], q[1] - 12); g.moveTo(q[0] - 3.4, q[1] - 8.6); g.lineTo(q[0] + 3.4, q[1] - 8.6); g.stroke(); vela(g, q[0] - 3, q[1] + 1); vela(g, q[0] + 3, q[1] + 2); } // la cruz blanca de los desaparecidos
  if (h === 5) { for (let f = 0; f < 3; f++) for (let k = 0; k < 4; k++) { const q = P(-.22 + f * .16, -.3 + k * .17); rellena(g, [[q[0] - 2.2, q[1]], [q[0], q[1] + 1.1], [q[0] + 2.2, q[1]], [q[0], q[1] - 1.1]], '#CFC9BC', K.contorno, .25); if ((f + k) % 3 === 0) flores(g, q[0], q[1] - .4); } } // lápidas en el pasto
  tapiaBaja(g, [[L, -L], [L, -.08]], 5, col); tapiaBaja(g, [[L, .08], [L, L], [-L, L]], 5, col); // el frente con la portada
  const p = P(L, 0); rellena(g, [[p[0] - 5, p[1] + 2.4], [p[0] + 5, p[1] - 2.4], [p[0] + 5, p[1] - 12], [p[0], p[1] - 15], [p[0] - 5, p[1] - 9.6]], col, K.contorno, .4);
  g.fillStyle = '#4A3A2E'; g.beginPath(); g.moveTo(p[0] - 3, p[1] + 1.4); g.lineTo(p[0] + 3, p[1] - 1.4); g.lineTo(p[0] + 3, p[1] - 7); g.quadraticCurveTo(p[0], p[1] - 10, p[0] - 3, p[1] - 5.6); g.closePath(); g.fill();
  cruz(g, p[0], p[1] - 14.6, .7, '#7A6A58');
}

// Cancha: de tejo con sus bocines y mechas (fundación y café: el deporte de los campesinos), de fútbol en tierra con
// arcos de madera (La Violencia), de microfútbol en cemento con su aro (modernización), polideportivo con malla y
// luces (conflicto) y cancha sintética con cubierta y graderías (era digital).
function cancha6(g, e, h) {
  if (h >= 4 && h !== 5) return canchaN(g);
  const z = 0;
  if (h <= 1) { // cancha de tejo
    rellena(g, [P(-.12, -.46, z), P(-.12, .46, z), P(.12, .46, z), P(.12, -.46, z)], '#C2A878', null);
    for (const c of [-.38, .38]) { const B = caras(.16, .16, 2.4, 0, c); muros(g, B, '#8A6A48', null); rellena(g, [P(B.f, B.a, 2.4), P(B.f, B.b, 2.4), P(B.t, B.b, 2.4), P(B.t, B.a, 2.4)], '#9E8058', null); const m = P(0, c, 2.4); g.strokeStyle = '#4A3A2A'; g.lineWidth = .5; g.beginPath(); g.ellipse(m[0], m[1], 2.6, 1.3, 0, 0, 7); g.stroke(); for (const [dx, dy, col] of [[-2.2, -.2, '#F4F1E8'], [2.2, .2, '#C0392B'], [0, -1.3, '#F4F1E8'], [0, 1.3, '#C0392B']]) { g.fillStyle = col; g.beginPath(); g.moveTo(m[0] + dx - .8, m[1] + dy); g.lineTo(m[0] + dx + .8, m[1] + dy); g.lineTo(m[0] + dx, m[1] + dy - 1.4); g.closePath(); g.fill(); } } // bocín con sus mechas
    personaM(g, ...P(.08, .2), '#E8E0CC', '#D9C48E', '#A8704A'); personaM(g, ...P(.2, .3), '#8E3B2E', '#D9C48E', '#C98E62'); personaM(g, ...P(.24, -.2), '#3E6B4A', '#D9C48E', '#8A5A3A');
    caja(g, .1, .14, 2, .3, -.36, 0, '#B9442F'); // la caja de las botellas
    const b = P(-.26, .0); bancoMadera(g, b[0], b[1]);
    return;
  }
  if (h === 2) { // fútbol en tierra
    rellena(g, [P(-.4, -.46, z), P(-.4, .46, z), P(.4, .46, z), P(.4, -.46, z)], '#B9A27C', null);
    g.save(); g.strokeStyle = 'rgba(250,245,230,.7)'; g.lineWidth = .5; g.beginPath(); g.moveTo(...P(0, -.46, z)); g.lineTo(...P(0, .46, z)); g.stroke(); g.restore();
    for (const c of [-.42, .42]) { const a = P(-.12, c, z), b = P(.12, c, z); g.strokeStyle = '#6E4529'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[0], a[1] - 8); g.lineTo(b[0], b[1] - 8); g.lineTo(b[0], b[1]); g.stroke(); }
    for (const [r, c, col] of [[-.1, -.1, '#F4F1E8'], [.1, .14, '#B9442F'], [-.2, .24, '#F4F1E8'], [.2, -.2, '#B9442F']]) personaM(g, ...P(r, c), col, null, '#A8704A');
    return;
  }
  if (h === 3) { // microfútbol en cemento
    rellena(g, [P(-.36, -.42, z), P(-.36, .42, z), P(.36, .42, z), P(.36, -.42, z)], '#BDB8AC', null);
    g.save(); g.strokeStyle = 'rgba(250,245,230,.85)'; g.lineWidth = .5; g.beginPath(); g.moveTo(...P(-.3, -.38, z)); g.lineTo(...P(-.3, .38, z)); g.lineTo(...P(.3, .38, z)); g.lineTo(...P(.3, -.38, z)); g.closePath(); g.moveTo(...P(0, -.38, z)); g.lineTo(...P(0, .38, z)); g.stroke(); g.restore();
    for (const c of [-.38, .38]) { const a = P(-.08, c, z), b = P(.08, c, z); g.strokeStyle = '#E8ECEC'; g.lineWidth = 1; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[0], a[1] - 6); g.lineTo(b[0], b[1] - 6); g.lineTo(b[0], b[1]); g.stroke(); }
    const t = P(-.36, .0); g.strokeStyle = '#6E7378'; g.lineWidth = 1; g.beginPath(); g.moveTo(t[0], t[1]); g.lineTo(t[0], t[1] - 16); g.stroke(); rellena(g, [[t[0] - 3, t[1] - 20], [t[0] + 3, t[1] - 18], [t[0] + 3, t[1] - 14], [t[0] - 3, t[1] - 16]], '#F4F1E8', K.contorno, .3); g.strokeStyle = '#E2832B'; g.lineWidth = .6; g.beginPath(); g.ellipse(t[0] + 1.6, t[1] - 14, 1.8, .7, 0, 0, 7); g.stroke(); // aro de baloncesto
    for (const [r, c, col] of [[-.1, -.12, '#2F5D8A'], [.12, .12, '#E7B23C'], [.0, .26, '#2F5D8A']]) personaM(g, ...P(r, c), col, null, '#C98E62');
    return;
  }
  // era digital: sintética con cubierta en arco y graderías
  canchaN(g);
  for (let k = 0; k < 3; k++) caja(g, .08, .9, 1.4, -.5 - k * .06, 0, k * 1.4, '#B8B2A6'); // graderías
  g.strokeStyle = 'rgba(110,116,120,.9)'; g.lineWidth = 1; for (const c of [-.5, 0, .5]) for (const r of [-.46, .46]) { const a = P(r, c); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[0], a[1] - 18); g.stroke(); }
  g.fillStyle = 'rgba(200,210,215,.55)'; g.beginPath(); const A = P(-.46, -.5, 18), B = P(-.46, .5, 18), C = P(.46, .5, 18), D = P(.46, -.5, 18); g.moveTo(...A); g.quadraticCurveTo((A[0] + D[0]) / 2, (A[1] + D[1]) / 2 - 8, ...D); g.lineTo(...C); g.quadraticCurveTo((B[0] + C[0]) / 2, (B[1] + C[1]) / 2 - 8, ...B); g.closePath(); g.fill(); g.strokeStyle = '#8A9094'; g.lineWidth = .5; g.stroke(); // cubierta en arco, translúcida
}

// Acueducto: canal de guadua (fundación, café), arcos de ladrillo (La Violencia), tanque elevado (modernización),
// planta de tratamiento con sus tanques de decantación (conflicto) y la misma con paneles y medidor (era digital).
function acueducto6(g, e, h) {
  if (h <= 3) return acueducto(g, [0, 1, 2, 3][h]);
  for (const [r, c, R] of [[-.18, -.24, 9], [.12, -.2, 8]]) { const q = P(r, c); cilindro(g, q[0], q[1], R, 4, '#C8C4B8', '#6E9EAE'); }
  const C = caras(.26, .2, 9, -.06, .3); sombraCasa(g, C); muros(g, C, '#E8E4DA', '#2F6E8E'); aleroYdesgaste(g, C); vidrio(g, C, 'izq', .15, .85, 3, 7); pretil(g, C, '#E0DCD0');
  g.strokeStyle = '#2F6E8E'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(...P(-.1, -.12, 2)); g.lineTo(...P(-.1, .18, 2)); g.stroke();
  const q = P(.36, -.36); cilindro(g, q[0], q[1], 3.4, 14, '#9AA4A8'); // tanque de agua tratada
  if (h === 5) solares(g, C, 1);
  letrero(g, C, .5, 7.6, '#2F6E8E', 'AGUA');
}

// Envoltorios: cada obra de servicio según la época de la historia.
function escuela6(g, e, h) { if (h === 3) return escuelaPabellon(g); if (h === 4) return colegioPorticos(g); if (h === 5) return megacolegio(g); escuela(g, Math.min(h, 3)); }
// Variedad (pedido de Juan: que las obras repetidas no se vean iguales). Cada escuela, hospital o taller del pueblo
// toma una de tres formas según su casilla. En las épocas antiguas hay una escuela nueva en L; en las modernas,
// conviven obras de la época con las de épocas anteriores que siguen en pie (como en cualquier pueblo real).
function escuelaVariante(g, e, h, k) {
  if (k === 1) return [() => escuelaL(g, 0), () => escuelaL(g, 1), () => escuelaL(g, 2), () => escuelaBloque(g), () => colegioLadrillo(g), () => colegioPorticos(g)][h]();
  return [() => escuelita(g, 0), () => escuelita(g, 1), () => escuela(g, 1), () => escuela(g, 2), () => escuelaPabellon(g), () => colegioLadrillo(g)][h]();
}
// Escuela de niñas en L (fundación, café y La Violencia): cuerpo largo al fondo y un ala hacia adelante, corredor
// de horcones, patio de tierra con su árbol, campana y huerta escolar.
function escuelaL(g, e) {
  const E = epoca(e, { muro: '#F4EEE2', zocalo: '#8A3A2E', carp: '#6A3A22', techo: 'tejaVieja', techo0: 'paja', muro2: '#EFD9B0', zocalo2: '#7A3A2A', techo2: 'teja' });
  const H = e === 2 ? 19 : 11;
  rellena(g, [P(-.12, -.46), P(-.12, .22), P(.46, .22), P(.46, -.46)], '#CDB48A', 'rgba(90,70,45,.25)', .3); // patio de tierra
  for (let k = 0; k < 3; k++) { const r = .3 + k * .05; rellena(g, [P(r, -.44), P(r, -.22), P(r + .03, -.22), P(r + .03, -.44)], '#6E5034', null); for (let j = 0; j < 4; j++) { const p = P(r + .015, -.42 + j * .06); for (let a = 0; a < 3; a++) hojaP(g, p[0], p[1], -Math.PI / 2 + (a - 1) * .5, 2.2, .7, '#5E8B42', false); } } // huerta escolar
  arbolito(g, ...P(.08, -.3), .9, '#4E7A3A');
  const A = caras(.78, .24, H, -.3, -.08); sombraCasa(g, A); murosDe(g, A, E);
  for (const u of [.12, .36, .62, .86]) ventana(g, A, 'izq', u, 3.6, .1, 5, E.carp, E.vent);
  if (e === 2) for (const u of [.12, .36, .62, .86]) ventana(g, A, 'izq', u, 12, .1, 5, E.carp, E.vent);
  ventana(g, A, 'der', .5, 3.6, .3, 5, E.carp, E.vent);
  techoDe(g, A, 6, E, false, { sale: .16 });
  const B = caras(.24, .44, H, .12, .4); sombraCasa(g, B); murosDe(g, B, E);
  puerta(g, B, 'izq', .5, .4, 8, E.carp, e < 2); ventana(g, B, 'der', .3, 3.6, .14, 5, E.carp, E.vent); ventana(g, B, 'der', .72, 3.6, .14, 5, E.carp, E.vent);
  if (e === 2) { ventana(g, B, 'izq', .5, 12, .3, 5, E.carp, E.vent); ventana(g, B, 'der', .5, 12, .3, 5, E.carp, E.vent); }
  techoDe(g, B, 6, E, false, { sale: .14 });
  g.strokeStyle = K.maderaOsc; g.lineWidth = 1.1; for (const u of [.04, .3, .56]) { const c = A.a + (A.b - A.a) * u, p = P(A.f + .16, c, 0), q = P(A.f + .16, c, 9.4); g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); } // horcones del corredor
  letrero(g, B, .5, e === 2 ? 10.6 : 9, '#8A3A2E', e === 2 ? 'ESCUELA' : 'NIÑAS');
  { const p = P(.02, -.4); g.strokeStyle = K.maderaOsc; g.lineWidth = 1; g.beginPath(); g.moveTo(p[0] - 3, p[1]); g.lineTo(p[0] - 3, p[1] - 12); g.lineTo(p[0] + 3, p[1] - 12); g.lineTo(p[0] + 3, p[1]); g.stroke(); g.fillStyle = '#C9A24A'; g.beginPath(); g.moveTo(p[0] - 1.6, p[1] - 8); g.quadraticCurveTo(p[0], p[1] - 12.4, p[0] + 1.6, p[1] - 8); g.fill(); } // campana
  genteM(g, [[.14, -.34], [.2, -.26], [.12, -.18]]);
  const b = P(.46, -.18); bandera(g, b[0], b[1], 22, TRICOLOR);
}
function hospitalVariante(g, e, h, k) {
  const viejo = ee => { hospital(g, ee); hospitalExtra(g, ee); };
  if (k === 1) return [() => hospital(g, 0), () => viejo(0), () => viejo(1), () => viejo(2), () => centroSalud(g), () => hospitalH(g)][h]();
  return [() => viejo(0), () => hospital(g, 1), () => hospital(g, 2), () => hospital(g, 1), () => hospitalRegional(g), () => { hospitalRegional(g); }][h]();
}
function tallerVariante(g, e, h, k) {
  const t = k === 1 ? Math.max(0, h - 1) : Math.max(0, h - 2);
  if (h === 5 && k === 2) return taller6(g, e, 5);
  return taller6(g, e, t);
}
// Parques: además de la fuente, una pérgola con veranera y bancas, o una jardinera con su farol.
function pergolaV(g) {
  sombraPie(g, 0, 1, 15, 6, .18);
  rellena(g, [[-15, 0], [0, -7.5], [15, 0], [0, 7.5]], '#D2C3A2', 'rgba(90,70,45,.3)', .3); // piso de gravilla
  const post = (x, y) => cajaPx(g, x, y, .03, .03, 13, '#6E4A2E', { borde: null });
  const pts = [[-11, -1], [0, -6.5], [11, -1], [0, 4.5]];
  post(...pts[1]); post(...pts[0]); post(...pts[2]);
  g.strokeStyle = '#5A3A22'; g.lineWidth = 1.2; g.beginPath(); for (let k = 0; k <= 4; k++) { const p = pts[k % 4]; (k ? g.lineTo : g.moveTo).call(g, p[0], p[1] - 13); } g.stroke(); // vigas
  const R = mulberry(77);
  for (let k = 0; k < 70; k++) { const a = R() * Math.PI * 2, rr = Math.sqrt(R()), x = Math.cos(a) * 13 * rr, y = Math.sin(a) * 6.4 * rr - 14 - R() * 2.4; hojaP(g, x, y, R() * 6.3, 2.6, 1.1, ['#4E7A3A', '#5E8B42', '#3E6A34'][k % 3], false); }
  for (let k = 0; k < 22; k++) { const a = R() * Math.PI * 2, rr = Math.sqrt(R()); g.fillStyle = ['#C2368A', '#D94E9E', '#A82E78'][k % 3]; g.beginPath(); g.arc(Math.cos(a) * 12 * rr, Math.sin(a) * 6 * rr - 15 - R() * 2, .9, 0, 7); g.fill(); } // flores de veranera
  for (let k = 0; k < 8; k++) { const x = -10 + R() * 4, y = -10 + k * 1.3; g.fillStyle = '#C2368A'; g.beginPath(); g.arc(x, y, .7, 0, 7); g.fill(); } // la veranera que baja por el horcón
  post(...pts[3]);
  bancoMadera(g, -5, 2.4); bancoMadera(g, 6, 2.6);
}
function jardineraV(g) {
  const R = mulberry(31);
  sombraPie(g, 0, 1, 14, 5.5, .16);
  rellena(g, [[-14, 0], [0, -7], [14, 0], [0, 7]], '#B9A27C', 'rgba(80,60,40,.3)', .3); // sendero
  rellena(g, [[-9, 0], [0, -4.5], [9, 0], [0, 4.5]], '#9E5A44', null); rellena(g, [[-9, -1.6], [0, -6.1], [9, -1.6], [0, 2.9]], '#6E5034', 'rgba(80,40,25,.5)', .3); // cantero de ladrillo con tierra
  for (let k = 0; k < 40; k++) { const x = (R() - .5) * 14, y = (R() - .5) * 5 - 1.6; if (Math.abs(x) / 9 + Math.abs(y + 1.6) / 4.5 > .9) continue; hojaP(g, x, y, -Math.PI / 2 + (R() - .5), 2.4, .8, '#4E7A3A', false); g.fillStyle = ['#E7B23C', '#D9483A', '#F4F1E8', '#C2368A'][k % 4]; g.beginPath(); g.arc(x + (R() - .5), y - 2.2, .8, 0, 7); g.fill(); }
  farol(g, 0, -1, 14);
  bancoMadera(g, -8, 4.4); bancoMadera(g, 8, 4.6);
}
// Hospital regional de los años 80 y 90: tres pisos de ladrillo con estructura de concreto, franjas de ventanas,
// la cruz grande, ambulancia y la planta eléctrica de emergencia.
function hospitalRegional(g) {
  const F = caras(.86, .44, 30, -.06);
  sombraCasa(g, F); jardin(g, F);
  muros(g, F, K.ladrillo, null, { ladrillo: true }); aporticado(g, F, 3, [0, .25, .5, .75, 1]);
  for (let p = 0; p < 3; p++) for (const cara of ['izq', 'der']) for (let k = 0; k < (cara === 'izq' ? 4 : 2); k++) { const n = cara === 'izq' ? 4 : 2, u0 = k / n + .04, u1 = (k + 1) / n - .04; hueco(g, F, cara, u0, u1, 2.6 + p * 10, 7.2 + p * 10, cara === 'izq' ? '#7FA6BC' : '#6E94AA'); }
  hueco(g, F, 'izq', .4, .6, 0, 6, '#4E7FA0');
  pretil(g, F, '#D9D4C8');
  const c = F.en('izq', .5, 29); rellena(g, [[c[0] - 3.4, c[1] - 1], [c[0] + 3.4, c[1] - 1], [c[0] + 3.4, c[1] + 5], [c[0] - 3.4, c[1] + 5]], '#F4F1E8', K.contorno, .3); g.fillStyle = '#C0392B'; g.fillRect(c[0] - .9, c[1] - .4, 1.8, 4.8); g.fillRect(c[0] - 2.6, c[1] + 1.2, 5.2, 1.6);
  const p = P(F.f + .26, F.b - .12); carro(g, p[0], p[1], '#F4F1E8', '#C0392B');
  const q = P(F.t + .04, F.b + .12); cilindro(g, q[0], q[1], 3, 5, '#6E7A52'); // planta eléctrica
}
function hospital6(g, e, h) {
  if (h === 3) return centroSalud(g);
  if (h === 4) return hospitalH(g);
  if (h === 5) return hospitalTorre(g);
  const ee = h >= 4 ? 3 : h; hospital(g, ee); hospitalExtra(g, ee);
  if (h === 5) solares(g, caras(.86, .42, 32, -.06), 1);
}
function biblioteca6(g, e, h) {
  if (h === 3) { casaCultura(g); bibliotecaVida(g, 2); return; }
  if (h === 4) { bibliotecaPublica(g); bibliotecaExtra(g, 3); bibliotecaVida(g, 2); return; }
  if (h === 5) return parqueBiblioteca(g);
  const ee = Math.min(h, 3); biblioteca(g, ee); bibliotecaExtra(g, ee); bibliotecaVida(g, ee);
}
// Universidad de mediados del siglo XX (la del Tolima se fundó en 1945): edificio blanco de tres pisos con
// pilastras, azotea, torre central con reloj y escalinata, la arquitectura moderna de esos años.
function universidadDeco(g) {
  const F = caras(.92, .5, 26, -.06);
  sombraCasa(g, F); muros(g, F, '#EEE8DA', '#7A6A58');
  for (const cara of ['izq', 'der']) for (let k = 0; k <= (cara === 'izq' ? 8 : 4); k++) { const n = cara === 'izq' ? 8 : 4, u = k / n; rellena(g, [F.en(cara, Math.max(0, u - .012), 0), F.en(cara, Math.min(1, u + .012), 0), F.en(cara, Math.min(1, u + .012), 26), F.en(cara, Math.max(0, u - .012), 26)], cara === 'izq' ? '#F8F4EA' : '#D2CCBE', null); }
  for (let p = 0; p < 3; p++) { for (let k = 0; k < 8; k++) if (!(p === 0 && (k === 3 || k === 4))) hueco(g, F, 'izq', k / 8 + .03, (k + 1) / 8 - .03, 2.6 + p * 8, 7 + p * 8, '#6E94AA'); for (let k = 0; k < 4; k++) hueco(g, F, 'der', k / 4 + .04, (k + 1) / 4 - .04, 2.6 + p * 8, 7 + p * 8, '#5E84A0'); }
  azotea(g, F, '#DED8CA');
  const T = caras(.2, .16, 14, F.f - .06, 0, 26); muros(g, T, '#F4F0E6', null); reloj(g, ...T.en('izq', .5, 8), 3); azotea(g, T, '#DED8CA');
  hueco(g, F, 'izq', .4, .6, 0, 8, '#4A3A2C', true);
  for (let k = 0; k < 3; k++) rellena(g, [P(F.f + .04 + k * .04, -.16, k * .8), P(F.f + .04 + k * .04, .16, k * .8), P(F.f + .04 + k * .04, .16, k * .8 + .8), P(F.f + .04 + k * .04, -.16, k * .8 + .8)], '#D8D2C4', K.contorno, .3);
  const b = P(F.f - .06, 0, 40); bandera(g, b[0], b[1], 14, TRICOLOR);
  arbolito(g, ...P(F.f + .2, F.a + .06), .9, '#4E7A3A'); arbolito(g, ...P(F.f + .2, F.b - .06), .9, '#5E8B42');
}
function universidad6(g, e, h) { if (h <= 1) return claustroU(g, h); if (h === 2) return universidadClasica(g); return universidadVerde(g, h); } // épocas modernas: campus bajo y verde (aprobado por Juan)
function policia6(g, e, h) { if (h === 3) return estacionModerna(g); if (h === 4) return estacionFortificada(g); if (h === 5) return caiNuevo(g); policia(g, h, h); }
function cuartel6(g, e, h) {
  if (h === 3) { basaBarracas(g, false, false); for (let k = 0; k < 5; k++) soldadoM(g, ...P(.46, -.34 + k * .15)); personaM(g, ...P(.56, .0), '#2F3E24', '#2E2A28', '#C98E62'); const q = P(.2, .46, 0); g.strokeStyle = '#2E2A28'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(q[0] - 5, q[1] - 2); g.lineTo(q[0] + 4, q[1] - 5.4); g.stroke(); return; } // base con su formación
  if (h >= 4) { basaBarracas(g, h === 4, h === 5); cuartelVida(g, 3); return; } // helipuerto (y radar en la era digital)
  cuartel(g, h); cuartelExtra(g, h); cuartelVida(g, h);
}

// ---------- Maravillas, memoria e infraestructura redibujadas (pedido de Juan: «sigue con los dibujos») ----------
// Techo plano sin tanque ni antena (para los edificios patrimoniales y la torre de control), con su remate.
function techoPlano(g, F, col) {
  const H = F.z0 + F.H, o = .015; rellena(g, [P(F.f + o, F.a - o, H), P(F.f + o, F.b + o, H), P(F.t - o, F.b + o, H), P(F.t - o, F.a - o, H)], col, K.contorno, .3);
  rellena(g, [P(F.f + o, F.a - o, H), P(F.f + o, F.b + o, H), P(F.f + o, F.b + o, H - .8), P(F.f + o, F.a - o, H - .8)], mezcla(col, '#FFFFFF', .2), null);
}
// Jardín Botánico Mutis: invernadero de hierro y vidrio con bóveda, palmas adentro, eras de flores, sendero de
// gravilla, una pila pequeña y el letrero.
function jardinBotanico(g) {
  const R = mulberry(77);
  sombraPie(g, 4, 2, 34, 12, .2);
  // Eras de flores y sendero.
  for (const [r, c, col] of [[.32, -.3, '#D8433A'], [.32, .3, '#E7B23C'], [-.3, -.36, '#C2407A'], [.1, .42, '#F4EFE4']]) { const q = P(r, c); cajaPx(g, q[0], q[1], .22, .14, 1, '#7A5A3A', { top: '#5E8B42', borde: null }); for (let k = 0; k < 8; k++) { const u = (k + .5) / 8 - .5; g.fillStyle = col; g.beginPath(); g.arc(q[0] + u * 6, q[1] - 1.4 + u * 3 + (R() - .5), .55, 0, 7); g.fill(); } }
  { const a = P(.46, 0), b = P(.06, 0); g.strokeStyle = 'rgba(214,200,170,.9)'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
  // Invernadero: zócalo de ladrillo, armazón de hierro con vidrios y bóveda de cañón a lo largo de c.
  const F = caras(.56, .34, 9, -.08, 0, 2.4);
  const Z = caras(.58, .36, 2.4, -.08, 0, 0); muros(g, Z, K.ladrillo, null, { ladrillo: true });
  rellena(g, F.izq, 'rgba(190,225,230,.55)', 'rgba(40,50,50,.7)', .4); rellena(g, F.der, 'rgba(150,190,200,.55)', 'rgba(40,50,50,.7)', .4);
  // Palmas adentro, vistas a través del vidrio.
  for (const [u, h] of [[.25, 12], [.62, 15]]) { const b = F.en('izq', u, 0), t = [b[0] - 2, b[1] - h]; g.strokeStyle = '#8A7A5A'; g.lineWidth = .9; g.beginPath(); g.moveTo(b[0] - 2, b[1] - 1); g.lineTo(...t); g.stroke(); for (let k = 0; k < 7; k++) hojaP(g, t[0], t[1], -Math.PI / 2 + (k - 3) * .5, 4.6, 1, k % 2 ? '#4E7A3A' : '#6F9C4C'); }
  g.strokeStyle = '#2E3A34'; g.lineWidth = .45;
  for (let k = 0; k <= 8; k++) { const a = F.en('izq', k / 8, 0), b = F.en('izq', k / 8, 9); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
  for (let k = 0; k <= 4; k++) { const a = F.en('der', k / 4, 0), b = F.en('der', k / 4, 9); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
  for (const z of [3, 6]) { g.beginPath(); g.moveTo(...F.en('izq', 0, z)); g.lineTo(...F.en('izq', 1, z)); g.lineTo(...F.en('der', 1, z)); g.stroke(); }
  // Bóveda: arcos de hierro a lo largo y vidrios curvos.
  const H = F.z0 + F.H, arco = (c, u) => { const r = F.f + (F.t - F.f) * u; return P(r, c, H + Math.sin(u * Math.PI) * 6); };
  const lomo = []; for (let k = 0; k <= 12; k++) lomo.push(arco(F.b, k / 12));
  g.beginPath(); g.moveTo(...P(F.f, F.a, H)); for (let k = 0; k <= 12; k++) g.lineTo(...arco(F.a, k / 12)); for (let k = 12; k >= 0; k--) g.lineTo(...arco(F.b, k / 12)); g.closePath(); g.fillStyle = 'rgba(205,232,236,.65)'; g.fill(); g.stroke();
  g.beginPath(); lomo.forEach((q, k) => k ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.fillStyle = 'rgba(170,205,215,.6)'; g.fill(); g.stroke();
  for (let k = 1; k < 8; k++) { const c = F.a + (F.b - F.a) * k / 8; g.beginPath(); for (let q = 0; q <= 12; q++) { const pt = arco(c, q / 12); q ? g.lineTo(...pt) : g.moveTo(...pt); } g.stroke(); }
  g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = .6; g.beginPath(); g.moveTo(...arco(F.a + .05, .3)); g.lineTo(...arco(F.b - .1, .3)); g.stroke(); // reflejo
  puerta(g, F, 'izq', .5, .1, 6.5, '#2E3A34', true);
  { const q = P(.34, -.04); cilindroV(g, q[0], q[1], 2.6, 1.6, '#B4AC9C', { tapa: '#6E9FB4' }); } // pila
  { const a = P(.5, -.36), lt = [a[0], a[1]]; cajaPx(g, lt[0], lt[1], .02, .02, 5, K.maderaOsc, { borde: null }); rellena(g, [[lt[0] - 6, lt[1] - 8.6], [lt[0] + 6, lt[1] - 5.6], [lt[0] + 6, lt[1] - 3], [lt[0] - 6, lt[1] - 6]], '#3E6B4A', K.contorno, .3); g.save(); g.translate(lt[0], lt[1] - 5.8); g.transform(1, .25, 0, 1, 0, 0); g.fillStyle = '#F4F1E8'; g.font = 'bold 1.7px Georgia, serif'; g.textAlign = 'center'; g.fillText('JARDÍN BOTÁNICO', 0, -.3); g.fillText('JOSÉ C. MUTIS', 0, 1.7); g.restore(); }
  arbolito(g, ...P(-.38, .4), 1.1, '#4E7A3A');
}
// Conservatorio del Tolima: edificio republicano de dos pisos con pórtico de columnas, frontón con la lira, ventanas
// de arco, balaustrada en la azotea, escalinata y faroles.
function conservatorio(g) {
  const F = caras(.74, .5, 22, -.04); sombraCasa(g, F); muros(g, F, '#EDE0C4', '#B9A27A'); aleroYdesgaste(g, F);
  for (let k = 0; k < 5; k++) { const u = .1 + k * .2; if (k !== 2) ventana(g, F, 'izq', u, 3.4, .09, 6.5, '#3E6B4A', { marco: '#F4EEE2' }); ventana(g, F, 'izq', u, 13, .09, 6, '#3E6B4A', { marco: '#F4EEE2' }); }
  for (const u of [.3, .7]) { ventana(g, F, 'der', u, 3.4, .14, 6.5, '#3E6B4A', { marco: '#F4EEE2' }); ventana(g, F, 'der', u, 13, .14, 6, '#3E6B4A', { marco: '#F4EEE2' }); }
  rellena(g, [F.en('izq', 0, 10.6), F.en('izq', 1, 10.6), F.en('izq', 1, 11.6), F.en('izq', 0, 11.6)], '#F4EEE2', K.contorno, .25); // cornisa del primer piso
  techoPlano(g, F, '#E4D6B8');
  for (let k = 0; k <= 14; k++) { const a = F.en('izq', k / 14, 22), b = F.en('izq', k / 14, 24.2); g.strokeStyle = '#F4EEE2'; g.lineWidth = .7; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } // balaustrada
  // Pórtico: cuatro columnas, entablamento y frontón con la lira.
  const fr = F.f + .1, a = -.14, b = .14;
  for (const c of [-.13, -.045, .045, .13]) { const p = P(fr, c); cilindroV(g, p[0], p[1], 1.1, 15, '#F4EEE2', { tapa: '#E4D6B8' }); cajaPx(g, p[0], p[1], .04, .04, 1, '#D8CCB0', { borde: null }); }
  rellena(g, [P(fr, a, 15), P(fr, b, 15), P(fr, b, 17.4), P(fr, a, 17.4)], '#F4EEE2', K.contorno, .3);
  rellena(g, [P(fr, a, 17.4), P(fr, b, 17.4), P(fr, 0, 22.6)], '#E9DCC0', K.contorno, .3);
  { const m = P(fr, 0, 19.2); g.strokeStyle = '#B8964A'; g.lineWidth = .5; g.beginPath(); g.moveTo(m[0] - 1.2, m[1] + 1.2); g.quadraticCurveTo(m[0] - 1.6, m[1] - 1.6, m[0], m[1] - 1.8); g.quadraticCurveTo(m[0] + 1.6, m[1] - 1.6, m[0] + 1.2, m[1] + 1.2); g.stroke(); for (const dx of [-.5, 0, .5]) { g.beginPath(); g.moveTo(m[0] + dx, m[1] + 1); g.lineTo(m[0] + dx, m[1] - 1.4); g.stroke(); } } // la lira
  puerta(g, F, 'izq', .5, .1, 9, '#5A3A22', true);
  for (let k = 0; k < 3; k++) { const p = P(fr + .05 + k * .03, 0, 0); cajaPx(g, p[0], p[1] + k * .3, .3, .03, .7, '#CFC6B4', { top: '#DDD6C8', borde: 'rgba(60,50,40,.3)' }); } // escalinata
  for (const c of [-.24, .24]) farol(g, ...P(F.f + .12, c), 11);
  { const t = F.en('izq', .5, 20.6); g.save(); g.fillStyle = '#7A5A30'; g.font = 'bold 1.6px Georgia, serif'; g.textAlign = 'center'; g.fillText('CONSERVATORIO DEL TOLIMA', t[0], t[1]); g.restore(); }
}
// Túnel de La Línea: la montaña de roca con monte encima, el portal de concreto con su visera, luces adentro, la
// carretera que entra, el letrero y un camión que sale.
function tunel(g) {
  const R = mulberry(31);
  sombraPie(g, 0, 2, 40, 10, .18);
  // Montaña en facetas, con luz a la izquierda.
  const cima = [[-44, 2], [-32, -18], [-18, -30], [-2, -34], [14, -28], [30, -16], [44, 2]];
  rellena(g, cima, '#8A8070', null);
  rellena(g, [[-44, 2], [-32, -18], [-18, -30], [-2, -34], [-6, -8], [-20, 2]], '#A89E8C', null);
  rellena(g, [[14, -28], [30, -16], [44, 2], [20, 2], [10, -10]], '#6E665A', null);
  for (let k = 0; k < 40; k++) { const x = -38 + R() * 76, y = -30 + R() * 22; if (y > -34 + Math.abs(x) * .5 + 4) for (let q = 0; q < 3; q++) hojaP(g, x + q, y, -Math.PI / 2 + (q - 1) * .5, 2.6 + R() * 2, .9, R() < .5 ? '#4E7A3A' : '#6F9C4C', false); } // monte encima
  // Carretera que entra.
  rellena(g, [[-10, 2], [10, 2], [5, -6], [-5, -6]], '#4A4E52', null); g.strokeStyle = '#E8D27A'; g.lineWidth = .5; g.setLineDash([1.6, 1.4]); g.beginPath(); g.moveTo(0, 2); g.lineTo(0, -6); g.stroke(); g.setLineDash([]);
  // Portal: marco de concreto en arco con visera.
  rellena(g, [[-11, -4], [11, -4], [11, -18], [-11, -18]], '#C8C4BA', K.contorno, .4);
  g.fillStyle = '#1E1C1A'; g.beginPath(); g.moveTo(-7.4, -4); g.lineTo(-7.4, -10); g.quadraticCurveTo(0, -18.6, 7.4, -10); g.lineTo(7.4, -4); g.closePath(); g.fill();
  for (let k = 0; k < 4; k++) { const x = -3 + k * 2, y = -11 + Math.abs(k - 1.5) * .6; g.fillStyle = '#F2D98A'; g.beginPath(); g.arc(x, y, .5, 0, 7); g.fill(); g.fillStyle = 'rgba(255,230,160,.25)'; g.beginPath(); g.arc(x, y, 1.2, 0, 7); g.fill(); } // luces de adentro
  rellena(g, [[-12.4, -18], [12.4, -18], [12.4, -20], [-12.4, -20]], '#DAD6CC', K.contorno, .3); // visera
  g.save(); g.fillStyle = '#3A3A3E'; g.font = 'bold 1.7px sans-serif'; g.textAlign = 'center'; g.fillText('TÚNEL DE LA LÍNEA', 0, -15.4); g.restore();
  // Letrero verde de carretera y un camión que sale.
  cajaPx(g, -16, 1, .02, .02, 7, '#8A8E92', { borde: null }); rellena(g, [[-21, -11], [-11, -9], [-11, -5.6], [-21, -7.6]], '#2E7D4F', K.contorno, .3);
  g.save(); g.translate(-16, -8); g.transform(1, .2, 0, 1, 0, 0); g.fillStyle = '#F4F1E8'; g.font = 'bold 1.5px sans-serif'; g.textAlign = 'center'; g.fillText('ARMENIA', 0, 0); g.restore();
}
// Parque Natural de Los Nevados: el nevado con su glaciar al fondo, la laguna, frailejones, la cabaña de los
// guardaparques y el letrero de madera.
function parqueNevados(g) {
  const R = mulberry(53);
  sombraPie(g, 0, 2, 38, 10, .16);
  rellena(g, [[-40, 0], [-22, -22], [-8, -34], [4, -36], [18, -26], [40, 0]], '#7E7468', null); // el volcán
  rellena(g, [[-40, 0], [-22, -22], [-8, -34], [4, -36], [-2, -10], [-18, 0]], '#9A9084', null);
  rellena(g, [[-14, -27], [-8, -34], [4, -36], [12, -30], [6, -27], [0, -29], [-6, -25]], '#F4F6F8', 'rgba(150,170,190,.6)'); // glaciar
  rellena(g, [[4, -36], [12, -30], [6, -27], [2, -31]], '#C8D4DE', null);
  { g.fillStyle = '#4E7FA0'; g.beginPath(); g.ellipse(-12, -2, 11, 3.4, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(200,225,240,.5)'; g.beginPath(); g.ellipse(-14, -2.6, 5, 1, 0, 0, 7); g.fill(); } // laguna
  for (let k = 0; k < 14; k++) { // frailejones: tronco peludo y roseta de hojas plateadas
    const x = -32 + R() * 64, y = -1 + R() * 6; if (Math.abs(x + 12) < 11 && y < 2) continue;
    const h = 3 + R() * 3; g.fillStyle = '#6E5A3E'; g.fillRect(x - .6, y - h, 1.2, h); for (let q = 0; q < 9; q++) hojaP(g, x, y - h, -Math.PI / 2 + (q - 4) * .38, 2.2, .7, q % 2 ? '#A8B48A' : '#C4CCA4', false);
  }
  // Cabaña de los guardaparques.
  const F = caras(.18, .14, 6, .26, .3); sombraCasa(g, F); muros(g, F, '#8A5A36', null); puerta(g, F, 'izq', .5, .3, 4.4, '#4A2E1C', false); dosAguas(g, F, 3.4, { teja: '#5E646C', luz: '#747A82', osc: '#454A52', tipo: 'lamina' });
  { const a = P(.4, -.3); cajaPx(g, a[0], a[1], .02, .02, 4.4, K.maderaOsc, { borde: null }); cajaPx(g, a[0] + 3, a[1] + 1.5, .02, .02, 4.4, K.maderaOsc, { borde: null }); rellena(g, [[a[0] - 1, a[1] - 7.6], [a[0] + 4.4, a[1] - 5], [a[0] + 4.4, a[1] - 2.6], [a[0] - 1, a[1] - 5.2]], '#8A5A36', K.contorno, .3); g.save(); g.translate(a[0] + 1.7, a[1] - 4.6); g.transform(1, .48, 0, 1, 0, 0); g.fillStyle = '#F4E8C8'; g.font = 'bold 1.1px Georgia, serif'; g.textAlign = 'center'; g.fillText('LOS NEVADOS', 0, 0); g.restore(); }
}
// Monumento a las víctimas: obelisco de piedra en su pedestal de gradas, placa de bronce con los nombres, flores,
// velas y una corona.
function monumentoVictimas(g) {
  sombraPie(g, 2, 1, 9, 3, .24);
  for (const [lc, h, z] of [[.3, 1.2, 0], [.22, 1.2, 1.2], [.16, 3.6, 2.4]]) { const t = cajaPx(g, 0, 0, lc, lc, h, '#B4AC9C', { z0: z, izq: '#C8C0B0', top: '#D4CCBC' }); void t; }
  { const a = P(.08, -.05, 2.9), b = P(.08, .05, 2.9); rellena(g, [a, b, [b[0], b[1] - 2.4], [a[0], a[1] - 2.4]], '#A07A3A', 'rgba(60,40,20,.6)', .3); g.strokeStyle = 'rgba(255,230,160,.6)'; g.lineWidth = .2; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(a[0] + .4, a[1] - .7 - k * .6); g.lineTo(b[0] - .4, b[1] - .7 - k * .6); g.stroke(); } } // placa con los nombres
  // Obelisco de cuatro caras que se adelgaza, con punta.
  const base = 6, alto = 34, w0 = 2.6, w1 = 1.4;
  rellena(g, [[-w0, -base], [0, -base + w0 * .5], [0, -alto + w1 * .5], [-w1, -alto]], '#D8D0C0', 'rgba(60,50,40,.4)', .3);
  rellena(g, [[0, -base + w0 * .5], [w0, -base], [w1, -alto], [0, -alto + w1 * .5]], '#ABA394', 'rgba(60,50,40,.4)', .3);
  rellena(g, [[-w1, -alto], [0, -alto + w1 * .5], [w1, -alto], [0, -alto - 3]], '#E4DCCC', 'rgba(60,50,40,.4)', .3);
  g.strokeStyle = 'rgba(80,70,60,.35)'; g.lineWidth = .25; for (let k = 1; k < 9; k++) { const y = -base - k * 3.2, w = w0 + (w1 - w0) * (k * 3.2) / (alto - base); g.beginPath(); g.moveTo(-w, y); g.lineTo(0, y + w * .5); g.lineTo(w, y); g.stroke(); } // hiladas
  // Corona de flores, velas y flores sueltas al pie.
  { const p = P(.2, .1); g.strokeStyle = '#3E6B3A'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(p[0], p[1] - 3, 2.2, 2.4, 0, 0, 7); g.stroke(); for (let k = 0; k < 8; k++) { const t = k / 8 * Math.PI * 2; g.fillStyle = k % 2 ? '#F4EFE4' : '#D8433A'; g.beginPath(); g.arc(p[0] + Math.cos(t) * 2.2, p[1] - 3 + Math.sin(t) * 2.4, .55, 0, 7); g.fill(); } }
  for (const [r, c] of [[.22, -.12], [.26, -.02], [.2, .22]]) { const p = P(r, c); cilindroV(g, p[0], p[1], .5, 2.2, '#F4EFE4', { tapa: '#E8E0CC' }); g.fillStyle = '#FFB040'; g.beginPath(); g.ellipse(p[0], p[1] - 3, .35, .7, 0, 0, 7); g.fill(); } // velas
}
// Mojón del tratado: piedra labrada en la raya con la placa del tratado y las banderas de las dos partes.
function mojonTratado(g) {
  sombraPie(g, 1, 1, 6, 2, .24);
  cajaPx(g, 0, 0, .14, .14, 1, '#A39A88', { izq: '#B4AC9C', top: '#C2BAAA' });
  const M = cajaPx(g, 0, 0, .08, .08, 8, '#C8C0B0', { z0: 1, izq: '#D8D0C0', top: '#E0D8C8' });
  rellena(g, [[M.izq[0][0] + .5, M.izq[0][1] - 4], [M.izq[1][0] - .5, M.izq[1][1] - 4], [M.izq[1][0] - .5, M.izq[1][1] - 7], [M.izq[0][0] + .5, M.izq[0][1] - 7]], '#A07A3A', 'rgba(60,40,20,.6)', .3);
  bandera(g, ...P(.1, -.24), 15, TRICOLOR, 6); bandera(g, ...P(-.06, .22), 15, ['#F4F1E8', '#3E6B4A'], 6);
}
// Estación del ferrocarril: edificio de dos pisos con alero sobre el andén, el reloj, el letrero, bancas, bultos y
// los rieles con sus durmientes.
function estacionTren(g) {
  { const a = P(.46, -.5), b = P(.46, .5); g.strokeStyle = '#6E5236'; g.lineWidth = 1.4; for (let k = 0; k <= 12; k++) { const p = P(.46, -.5 + k / 12, 0); g.beginPath(); g.moveTo(p[0] - 2.4, p[1] - 1.2); g.lineTo(p[0] + 2.4, p[1] + 1.2); g.stroke(); } for (const d of [-.05, .05]) { const p = P(.46 + d, -.5), q = P(.46 + d, .5); g.strokeStyle = '#6A6E74'; g.lineWidth = .6; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); } void a; void b; } // rieles
  { const a = P(.3, -.42), b = P(.3, .42), c = P(.38, .42), d = P(.38, -.42); rellena(g, [a, b, c, d], '#B4AC9C', 'rgba(60,50,40,.4)', .3); } // andén
  const F = caras(.6, .3, 16, -.06); sombraCasa(g, F); muros(g, F, '#EAD9A8', '#8E2F22');
  for (const u of [.15, .35, .65, .85]) { ventana(g, F, 'izq', u, 3, .08, 6, '#8E2F22'); ventana(g, F, 'izq', u, 10.4, .08, 4.4, '#8E2F22'); }
  puerta(g, F, 'izq', .5, .1, 7.6, '#5A3A22', true);
  dosAguas(g, F, 6, { sale: .12 });
  for (const c of [-.25, 0, .25]) { const p = P(F.f + .14, c); cajaPx(g, p[0], p[1], .015, .015, 8, K.madera, { borde: null }); } // pies del alero
  // El reloj y el letrero van en el costado (cara der), que el alero no tapa.
  { const t = F.en('der', .5, 12); g.fillStyle = '#F4F1E8'; g.beginPath(); g.arc(t[0], t[1] - 1.4, 1.6, 0, 7); g.fill(); g.strokeStyle = '#3A2A1E'; g.lineWidth = .3; g.stroke(); g.beginPath(); g.moveTo(t[0], t[1] - 1.4); g.lineTo(t[0], t[1] - 2.6); g.moveTo(t[0], t[1] - 1.4); g.lineTo(t[0] + .8, t[1] - 1.2); g.stroke(); } // reloj
  { const q = [F.en('der', .12, 6.4), F.en('der', .88, 6.4), F.en('der', .88, 9), F.en('der', .12, 9)]; rellena(g, q, '#3E6B4A', K.contorno, .3); g.save(); const m = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2]; g.translate(m[0], m[1]); g.transform(1, (q[1][1] - q[0][1]) / (q[1][0] - q[0][0]), 0, 1, 0, 0); g.fillStyle = '#F4F1E8'; g.font = 'bold 1.6px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ESTACIÓN', 0, 0); g.restore(); }
  bancoMadera(g, ...P(.32, -.22)); { const p = P(.34, .28); for (const [dx, col] of [[0, '#C9B48A'], [2.2, '#BFA87C']]) { g.fillStyle = col; g.beginPath(); g.ellipse(p[0] + dx, p[1] - 1.6, 1.7, 1.4, 0, 0, 7); g.fill(); } } // bultos esperando el tren
}
// Aeropuerto: pista de asfalto con sus marcas, la torre de control con su cabina de vidrio, el hangar de lámina y la
// manga de viento.
function aeropuerto(g) {
  const a = P(.3, -.5), b = P(.3, .5), c = P(.02, .5), d = P(.02, -.5); rellena(g, [a, b, c, d], '#4A4E52', null);
  g.strokeStyle = '#F4F1E8'; g.lineWidth = .7; g.setLineDash([3, 2.4]); g.beginPath(); g.moveTo(...P(.16, -.46)); g.lineTo(...P(.16, .46)); g.stroke(); g.setLineDash([]);
  for (let k = 0; k < 4; k++) { const p = P(.06 + k * .065, -.44), q = P(.06 + k * .065, -.36); g.strokeStyle = '#F4F1E8'; g.lineWidth = .9; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); } // cebra de la cabecera
  // Hangar de lámina en arco.
  const H = caras(.32, .22, 6, -.28, -.2); sombraCasa(g, H); muros(g, H, '#B8BCC0', null); hueco(g, H, 'izq', .15, .85, 0, 5, '#3A3E42');
  { const top = H.z0 + H.H; g.beginPath(); g.moveTo(...P(H.f, H.a, top)); for (let k = 0; k <= 10; k++) { const r = H.f + (H.t - H.f) * k / 10; g.lineTo(...P(r, H.a, top + Math.sin(k / 10 * Math.PI) * 4)); } g.lineTo(...P(H.t, H.b, top)); for (let k = 10; k >= 0; k--) { const r = H.f + (H.t - H.f) * k / 10; g.lineTo(...P(r, H.b, top + Math.sin(k / 10 * Math.PI) * 4)); } g.closePath(); g.fillStyle = '#C8CCD0'; g.fill(); g.strokeStyle = 'rgba(60,64,70,.6)'; g.lineWidth = .3; g.stroke(); }
  // Torre de control.
  const T = caras(.08, .08, 16, -.3, .3); sombraCasa(g, T); muros(g, T, '#E8E4D8', null);
  const V = caras(.12, .12, 3.6, -.3, .3, 16); rellena(g, V.izq, 'rgba(150,200,220,.85)', 'rgba(30,40,50,.6)', .3); rellena(g, V.der, 'rgba(110,160,190,.85)', 'rgba(30,40,50,.6)', .3); capturarQuad(g, V.izq);
  techoPlano(g, V, '#D8D4C8'); { const c = P(-.3, .3, V.z0 + V.H); g.strokeStyle = '#6A6E74'; g.lineWidth = .4; g.beginPath(); g.moveTo(c[0], c[1]); g.lineTo(c[0], c[1] - 5); g.stroke(); g.fillStyle = '#C8283A'; g.beginPath(); g.arc(c[0], c[1] - 5, .5, 0, 7); g.fill(); } // antena con su luz roja
  // Manga de viento.
  { const p = P(-.02, .44); cajaPx(g, p[0], p[1], .01, .01, 8, '#8A8E92', { borde: null }); for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? '#F4F1E8' : '#E86A2A'; g.beginPath(); g.moveTo(p[0] + k * 1.4, p[1] - 8 + k * .15); g.lineTo(p[0] + (k + 1) * 1.4, p[1] - 7.8 + (k + 1) * .2); g.lineTo(p[0] + (k + 1) * 1.4, p[1] - 6.8 + (k + 1) * .1); g.lineTo(p[0] + k * 1.4, p[1] - 6.4); g.closePath(); g.fill(); } }
}

// ---------- Huellas pequeñas redibujadas con volumen (pedido de Juan: «sigue con los dibujos») ----------
const posteV = (g, x, y, h, col = K.madera, w = .022) => cajaPx(g, x, y, w, w, h, col, { izq: mezcla(col, '#FFFFFF', .14), borde: null });
const texto = (g, x, y, t, tam = 1.8, col = '#F4F1E8', incl = 0) => { g.save(); g.translate(x, y); if (incl) g.transform(1, incl, 0, 1, 0, 0); g.fillStyle = col; g.font = `bold ${tam}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 0, 0); g.restore(); };
// Tablero en el plano de c (de cara al jugador por la izquierda): cuatro puntos desde el centro p, ancho w y alto h.
const tablero = (g, p, w, h, col, borde = 'rgba(50,35,20,.6)') => { const pts = [[p[0] - w / 2, p[1] - h / 2 - w * .25], [p[0] + w / 2, p[1] - h / 2 + w * .25], [p[0] + w / 2, p[1] + h / 2 + w * .25], [p[0] - w / 2, p[1] + h / 2 - w * .25]]; rellena(g, pts, col, borde, .35); return pts; };
function estandarte(g) {
  sombraPie(g, 1, 1, 6, 2, .24);
  cajaPx(g, 0, 0, .14, .14, 1.4, '#A39A88', { izq: '#B4AC9C', top: '#C2BAAA' }); cajaPx(g, 0, 0, .08, .08, 2, '#B4AC9C', { z0: 1.4, izq: '#C8C0B0', top: '#D0C8B8' });
  bandera(g, 0, -3.2, 24, ['#9C2F25'], 11);
  { const c = [4.8, -24]; g.fillStyle = '#E8C23A'; g.beginPath(); g.arc(c[0], c[1], 1.4, 0, 7); g.fill(); g.strokeStyle = '#7A1E16'; g.lineWidth = .3; g.stroke(); } // el emblema
}
function valla(g) {
  sombraPie(g, 2, 1, 12, 3, .22);
  for (const c of [-.16, .16]) { const q = P(0, c); posteV(g, q[0], q[1], 9, K.maderaOsc); }
  const m = P(0, 0, 15), T = tablero(g, m, 24, 10, '#F2E8CC');
  rellena(g, [[T[0][0] + 1.4, T[0][1] + 1.6], [T[0][0] + 11, T[0][1] + 4.1], [T[0][0] + 11, T[0][1] + 10], [T[0][0] + 1.4, T[0][1] + 7.6]], '#C9A24A', null); // la imagen pintada
  for (let k = 0; k < 3; k++) { g.fillStyle = '#E8C23A'; g.beginPath(); g.ellipse(T[0][0] + 6 + k * .3, T[0][1] + 7 - k * 1.2, 2.2, .9, 0, 0, 7); g.fill(); g.strokeStyle = '#9A7A2A'; g.lineWidth = .3; g.stroke(); } // monedas
  texto(g, m[0] + 5.6, m[1] - .4, 'PROGRESO', 2, '#8E2F22', .5); texto(g, m[0] + 5.6, m[1] + 2.4, 'para todos', 1.4, '#3A2A1E', .5);
  g.strokeStyle = 'rgba(60,40,20,.35)'; g.lineWidth = .25; g.beginPath(); g.moveTo(T[3][0], T[3][1]); g.lineTo(T[2][0], T[2][1]); g.stroke();
}
function placaConmemorativa(g) {
  sombraPie(g, 1, 1, 5, 1.8, .24);
  cajaPx(g, 0, 0, .14, .12, 1.2, '#A39A88', { izq: '#B4AC9C', top: '#C2BAAA' });
  const S2 = cajaPx(g, 0, 0, .12, .07, 12, '#B8B0A0', { z0: 1.2, izq: '#CCC4B4', top: '#DAD2C2' });
  const q = S2.izq; rellena(g, [[q[0][0] + .6, q[0][1] - 4], [q[1][0] - .6, q[1][1] - 4], [q[1][0] - .6, q[1][1] - 10.6], [q[0][0] + .6, q[0][1] - 10.6]], '#A07A3A', 'rgba(60,40,20,.6)', .3);
  g.strokeStyle = 'rgba(255,230,160,.6)'; g.lineWidth = .2; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(q[0][0] + 1.2, q[0][1] - 5 - k); g.lineTo(q[1][0] - 1.2, q[1][1] - 5 - k); g.stroke(); }
  materas(g, [P(.12, .1)]);
}
function pancartas(g) {
  sombraPie(g, 0, 1, 14, 3, .2);
  const a = P(.06, -.24), b = P(.06, .24); posteV(g, a[0], a[1], 12); posteV(g, b[0], b[1], 12);
  { const pts = [[a[0], a[1] - 12], [b[0], b[1] - 12], [b[0], b[1] - 7], [a[0], a[1] - 7]]; rellena(g, pts, '#F4EFE4', 'rgba(60,40,20,.5)', .3); texto(g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 9.5, 'JUSTICIA', 2.2, '#B83A2E', (b[1] - a[1]) / (b[0] - a[0])); } // la tela
  for (const [r, c, col, t, ropa] of [[.34, -.3, '#E8C23A', 'NO MÁS', '#5C7C9A'], [.4, .1, '#F4EFE4', 'TIERRA', '#8A5A3A']]) { const p = P(r, c); personaM(g, p[0], p[1], ropa, '#3A3A3A'); linea2(g, [p[0] + 2, p[1] - 4], [p[0] + 2, p[1] - 12], .45); tablero(g, [p[0] + 2, p[1] - 13], 7, 3.8, col); texto(g, p[0] + 2, p[1] - 13, t, 1.3, '#3A2A1E', .5); }
}
function linea2(g, a, b, w = .5, col = K.maderaOsc) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
function vivero(g) {
  const R = mulberry(17);
  sombraPie(g, 2, 1, 18, 5, .18);
  for (const [r, c] of [[-.12, -.12], [.14, -.12], [-.12, .16], [.14, .16]]) { const q = P(r, c); cajaPx(g, q[0], q[1], .22, .2, 1.4, '#7A5A3A', { top: '#5E4228' }); for (let k = 0; k < 9; k++) { const p = P(r - .07 + (k % 3) * .07, c - .07 + Math.floor(k / 3) * .07, 1.4); cilindroV(g, p[0], p[1], .7, 1.2, '#2A2A2E', { tapa: '#4A3A2A' }); for (let h = 0; h < 4; h++) hojaP(g, p[0], p[1] - 1.4, -Math.PI / 2 + (h - 1.5) * .6, 1.6 + R(), .6, R() < .5 ? '#4E7A3A' : '#6F9C4C'); } } // eras con plántulas en bolsas
  const pts = [P(-.3, -.3), P(-.3, .34), P(.32, .34), P(.32, -.3)]; for (const p of pts) posteV(g, p[0], p[1], 9, '#9A8A4E', .015);
  g.fillStyle = 'rgba(30,40,30,.22)'; g.beginPath(); pts.forEach((p, k) => k ? g.lineTo(p[0], p[1] - 9) : g.moveTo(p[0], p[1] - 9)); g.closePath(); g.fill(); g.strokeStyle = 'rgba(30,40,30,.4)'; g.lineWidth = .3; g.stroke(); // polisombra
  const v = P(.3, -.1); cilindroV(g, v[0], v[1], 1, 1.6, '#3E7A5A', { tapa: '#5E9A7A' }); // regadera
}
function sinCaminoNuevo(g) {
  const p = [0, 0];
  for (const [dx, dy] of [[-2, .5], [1.6, .8], [.2, 1.4]]) { g.fillStyle = '#8E8676'; g.beginPath(); g.ellipse(dx, dy, 1.2, .7, 0, 0, 7); g.fill(); g.fillStyle = '#B4AC9C'; g.beginPath(); g.ellipse(dx - .3, dy - .3, .6, .3, 0, 0, 7); g.fill(); } // piedras al pie
  posteV(g, p[0], p[1], 12, K.maderaOsc, .02);
  const T = tablero(g, [p[0] + 1, p[1] - 12.4], 12, 5.4, '#E8D9B0'); void T;
  linea2(g, [p[0] - 3, p[1] - 10.4], [p[0] + 5, p[1] - 12.4], 1.4, '#9A7A52'); // el camino pintado
  linea2(g, [p[0] - 2, p[1] - 14.6], [p[0] + 4.4, p[1] - 9.4], .9, '#B0402C'); linea2(g, [p[0] + 4.4, p[1] - 13.4], [p[0] - 2, p[1] - 10.6], .9, '#B0402C'); // la X
}
// Rancho de colono: bahareque con techo de paja, el maizal, la cerca y el hacha en el tocón. tipo: 'colono',
// 'arriendo' (letrero de se arrienda y alambre) o 'sorteo' (estacas numeradas de los lotes).
function ranchoColono(g, tipo) {
  const R = mulberry(tipo.length * 13);
  sombraPie(g, 4, 1, 22, 6, .18);
  for (let k = 0; k < 18; k++) { const r = -.34 + (k % 6) * .06, c = -.4 + Math.floor(k / 6) * .07, p = P(r, c); linea2(g, p, [p[0], p[1] - 5 - R() * 2], .5, '#7A9A3A'); for (let h = 0; h < 3; h++) hojaP(g, p[0], p[1] - 2 - h * 1.4, h % 2 ? -.5 : -2.6, 2.2, .45, '#6F9C4C', false); if (k % 3 === 0) { g.fillStyle = '#E8C23A'; g.fillRect(p[0] - .3, p[1] - 6.6, .6, 1.4); } } // maizal
  const F = caras(.3, .22, 6.4, .06, .16); sombraCasa(g, F); muros(g, F, '#C9AA84', null); puerta(g, F, 'izq', .4, .2, 5, '#4A2E1C', false); ventana(g, F, 'der', .5, 2.6, .2, 2.4, '#6B4A2B');
  dosAguas(g, F, 4.6, { teja: '#C2A15E', luz: '#D6B874', osc: '#94763E', tipo: 'paja' });
  const t = P(.3, -.06); cilindroV(g, t[0], t[1], 1.4, 1.4, '#8A6A44', { tapa: '#C9AA7A' }); linea2(g, [t[0] - .2, t[1] - 1.4], [t[0] + 2.2, t[1] - 4.4], .5, K.madera); g.fillStyle = '#8A8E94'; g.beginPath(); g.moveTo(t[0] + 1.6, t[1] - 4.8); g.lineTo(t[0] + 3.2, t[1] - 4); g.lineTo(t[0] + 2.6, t[1] - 3.4); g.closePath(); g.fill(); // tocón con el hacha
  const cerca = (a, b) => { const n = 6; for (let k = 0; k <= n; k++) { const p = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]; linea2(g, p, [p[0], p[1] - 3.4], .5, tipo === 'arriendo' ? '#5A5A5E' : '#8A6A44'); } for (const z of [1.4, 2.8]) linea2(g, [a[0], a[1] - z], [b[0], b[1] - z], .3, tipo === 'arriendo' ? '#7A7E84' : '#9A7A52'); };
  cerca(P(.46, -.46), P(.46, .46)); cerca(P(-.46, .46), P(.46, .46));
  if (tipo === 'arriendo') { const p = P(.4, .3); posteV(g, p[0], p[1], 6); tablero(g, [p[0], p[1] - 7], 7, 2.8, '#F4EFE4'); texto(g, p[0], p[1] - 7, 'SE ARRIENDA', .9, '#8E2F22', .5); }
  if (tipo === 'sorteo') for (const [r, c, n] of [[-.4, -.4, '1'], [-.4, .4, '2'], [.4, .4, '3'], [.4, -.4, '4']]) { const p = P(r, c); posteV(g, p[0], p[1], 4, '#F4EFE4', .015); texto(g, p[0] + 1.6, p[1] - 4.4, n, 1.6, '#8E2F22'); }
}
// Bohío pijao del resguardo: muro redondo de bahareque, techo cónico de paja en capas con su remate, el humo del fogón,
// un cultivo de maíz y una tinaja de barro.
function bohio(g) {
  const R = mulberry(9);
  sombraPie(g, 4, 1, 18, 6, .2);
  for (let k = 0; k < 10; k++) { const p = P(.34 - (k % 5) * .05, -.38 + Math.floor(k / 5) * .08); linea2(g, p, [p[0], p[1] - 5], .5, '#7A9A3A'); for (let h = 0; h < 3; h++) hojaP(g, p[0], p[1] - 2 - h * 1.2, h % 2 ? -.5 : -2.6, 2, .45, '#6F9C4C', false); }
  cilindroV(g, 2, 0, 9, 6, '#B89A72', { tapa: '#A08462' });
  { const pd = P(.18, .04); rellena(g, [[pd[0] - 1.4, pd[1]], [pd[0] + 1.4, pd[1] + .2], [pd[0] + 1.4, pd[1] - 4.6], [pd[0] - 1.4, pd[1] - 4.8]], '#4A2E1C', 'rgba(30,20,10,.5)', .3); } // puerta
  const cono = (rx, z0, z1, col, luz) => { g.fillStyle = col; g.beginPath(); g.moveTo(2 - rx, -z0); g.quadraticCurveTo(2, -z0 + rx * .32, 2 + rx, -z0); g.lineTo(2, -z1); g.closePath(); g.fill(); g.fillStyle = luz; g.beginPath(); g.moveTo(2 - rx, -z0); g.quadraticCurveTo(2 - rx * .4, -z0 + rx * .24, 2 - rx * .1, -z0 + rx * .3); g.lineTo(2, -z1); g.closePath(); g.fill(); g.strokeStyle = 'rgba(110,80,40,.35)'; g.lineWidth = .25; for (let k = 1; k < 14; k++) { const u = k / 14, x = 2 - rx + u * rx * 2, y = -z0 + Math.sin(u * Math.PI) * rx * .32; g.beginPath(); g.moveTo(x, y); g.lineTo(2 + (x - 2) * .25, y + (-z1 - y) * .75); g.stroke(); } g.strokeStyle = 'rgba(90,60,30,.55)'; g.lineWidth = .4; g.beginPath(); g.moveTo(2 - rx, -z0); g.quadraticCurveTo(2, -z0 + rx * .32, 2 + rx, -z0); g.stroke(); };
  cono(11.8, 5, 20, '#B89652', '#D2B272'); cono(7.4, 12.6, 20.4, '#C2A15E', '#DABC7E');
  linea2(g, [2, -19.6], [2, -22], .7, '#5A3A22'); // remate
  g.strokeStyle = 'rgba(225,220,210,.45)'; g.lineWidth = .8; g.beginPath(); g.moveTo(2, -22); g.bezierCurveTo(0, -25, 4, -27, 1.6, -31); g.stroke(); // humo
  { const p = P(.3, .32); cilindroV(g, p[0], p[1], 1.6, 2.6, '#A85E3A', { arriba: 1, tapa: '#5A3020' }); } // tinaja
  void R;
}
function trincheraNueva(g) {
  sombraPie(g, 0, 1, 20, 5, .2);
  { const a = P(-.12, -.42), b = P(-.12, .42); g.strokeStyle = '#4A3A2A'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } // la zanja
  for (let fila = 0; fila < 2; fila++) for (let k = 0; k < 9; k++) { const p = P(.02 - fila * .02, -.4 + k * .1 + (fila ? .05 : 0), fila * 1.6); g.fillStyle = k % 2 ? '#B8A880' : '#A8986E'; g.beginPath(); g.ellipse(p[0], p[1] - 1, 3, 1.5, .46, 0, 7); g.fill(); g.strokeStyle = 'rgba(80,60,30,.5)'; g.lineWidth = .3; g.stroke(); g.strokeStyle = 'rgba(80,60,30,.35)'; g.beginPath(); g.moveTo(p[0] - 1.2, p[1] - 1.4); g.lineTo(p[0] + 1.6, p[1] - .2); g.stroke(); } // sacos de arena
  for (let k = 0; k < 5; k++) { const p = P(.3, -.4 + k * .2); posteV(g, p[0], p[1], 4, '#5A4A3A', .012); } // estacas del alambre de púas
  g.strokeStyle = 'rgba(90,90,96,.85)'; g.lineWidth = .3; for (const z of [1.6, 3]) { g.beginPath(); for (let k = 0; k <= 16; k++) { const p = P(.3, -.4 + k * .05, z + Math.sin(k * 1.7) * .4); k ? g.lineTo(...p) : g.moveTo(...p); } g.stroke(); }
}
function madrevieja(g) {
  const R = mulberry(41);
  const borde = []; for (let k = 0; k < 24; k++) { const t = k / 24 * Math.PI * 2, rr = .3 + Math.sin(t * 2) * .06 + (R() - .5) * .04, c = Math.cos(t) * rr * 1.3, r = Math.sin(t) * rr * .7; borde.push(P(r, c)); }
  g.fillStyle = '#7A6A4A'; g.beginPath(); borde.forEach((p, k) => k ? g.lineTo(p[0], p[1] + 1) : g.moveTo(p[0], p[1] + 1)); g.closePath(); g.fill(); // orilla de lodo
  const gr = g.createLinearGradient(0, -10, 0, 10); gr.addColorStop(0, '#5E8EA8'); gr.addColorStop(1, '#3E6E88'); g.fillStyle = gr; g.beginPath(); borde.forEach((p, k) => k ? g.lineTo(p[0] * .9, p[1] * .9) : g.moveTo(p[0] * .9, p[1] * .9)); g.closePath(); g.fill();
  g.fillStyle = 'rgba(220,240,250,.4)'; g.beginPath(); g.ellipse(-4, -2, 6, 1, 0, 0, 7); g.fill(); // reflejo
  for (let k = 0; k < 9; k++) { const p = [(R() - .5) * 16, (R() - .5) * 6]; g.fillStyle = '#5E8A3E'; g.beginPath(); g.ellipse(p[0], p[1], 1.2, .5, 0, 0, 7); g.fill(); } // buchón de agua
  for (let k = 0; k < 14; k++) { const p = borde[(k * 5) % borde.length]; for (let h = 0; h < 3; h++) hojaP(g, p[0], p[1], -Math.PI / 2 + (h - 1) * .25, 3 + R() * 2, .35, '#6F8A3E', false); } // juncos
  { const p = [6, -1]; linea2(g, p, [p[0], p[1] - 3], .3, '#2A2420'); g.fillStyle = '#FBF8F2'; g.beginPath(); g.ellipse(p[0] - .4, p[1] - 4.2, 1.6, .9, -.2, 0, 7); g.fill(); linea2(g, [p[0] + .8, p[1] - 4.6], [p[0] + 1.2, p[1] - 7], .5, '#FBF8F2'); linea2(g, [p[0] + 1.2, p[1] - 7], [p[0] + 2.8, p[1] - 6.8], .3, '#E3B23C'); } // una garza
}
function telegrafo(g) {
  const pts = [P(.3, -.4), P(0, 0), P(-.3, .4)];
  for (const p of pts) { sombraPie(g, p[0], p[1], 1.6, .6, .25); posteV(g, p[0], p[1], 14, '#6E4529', .02); linea2(g, [p[0] - 3, p[1] - 12.6], [p[0] + 3, p[1] - 13.6], .7, '#5A3A22'); for (const dx of [-2.4, 2.4]) { g.fillStyle = '#F4F1E8'; g.beginPath(); g.ellipse(p[0] + dx, p[1] - 13.6 - dx * .17, .45, .6, 0, 0, 7); g.fill(); } } // postes con cruceta y aisladores
  g.strokeStyle = 'rgba(40,40,44,.85)'; g.lineWidth = .3; for (const dx of [-2.4, 2.4]) { g.beginPath(); for (let k = 0; k < pts.length - 1; k++) { const a = [pts[k][0] + dx, pts[k][1] - 14 - dx * .17], b = [pts[k + 1][0] + dx, pts[k + 1][1] - 14 - dx * .17]; if (!k) g.moveTo(...a); g.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 2.6, ...b); } g.stroke(); } // alambres con su comba
}
function torreRadio(g) {
  sombraPie(g, 2, 1, 6, 2, .24);
  const h = 44, base = 4;
  for (const [s, col] of [[-1, '#B83A2E'], [1, '#8E2F22']]) linea2(g, [s * base, 0], [s * .6, -h], .8, col);
  for (let k = 0; k < 11; k++) { const z = k * h / 11, w = base - (base - .6) * z / h, w2 = base - (base - .6) * (z + h / 11) / h; g.strokeStyle = k % 2 ? '#F4F1E8' : '#B83A2E'; g.lineWidth = .4; g.beginPath(); g.moveTo(-w, -z); g.lineTo(w2, -z - h / 11); g.moveTo(w, -z); g.lineTo(-w2, -z - h / 11); g.moveTo(-w2, -z - h / 11); g.lineTo(w2, -z - h / 11); g.stroke(); } // celosía de rojo y blanco
  g.fillStyle = '#C8283A'; g.beginPath(); g.arc(0, -h - 1, .8, 0, 7); g.fill(); g.fillStyle = 'rgba(255,80,60,.3)'; g.beginPath(); g.arc(0, -h - 1, 2, 0, 7); g.fill(); // luz roja
  g.strokeStyle = 'rgba(80,80,84,.5)'; g.lineWidth = .2; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, -h * .7); g.lineTo(s * 14, 3); g.stroke(); } // tensores
  const F = caras(.14, .12, 5, .2, .2); sombraCasa(g, F); muros(g, F, '#E8E4D8', null); puerta(g, F, 'izq', .5, .3, 3.6, '#4A4E52', false); techoPlano(g, F, '#D4D0C4'); // caseta
}
function antenaInternet(g) {
  sombraPie(g, 2, 1, 6, 2, .24);
  cilindroV(g, 0, 0, 1.3, 34, '#B8BCC0', { arriba: .9, tapa: '#D8DCE0' });
  for (const [z, dx] of [[30, -2.6], [30, 2.6], [24, -2.4]]) { const p = [dx, -z]; rellena(g, [[p[0] - 1, p[1] - 2.6], [p[0] + 1, p[1] - 2.2], [p[0] + 1, p[1] + 2.2], [p[0] - 1, p[1] + 1.8]], '#F4F4F2', 'rgba(60,64,70,.6)', .3); } // paneles
  { g.fillStyle = '#E8E8EA'; g.beginPath(); g.ellipse(1.8, -20, 2, 2.4, -.3, 0, 7); g.fill(); g.strokeStyle = 'rgba(60,64,70,.6)'; g.lineWidth = .3; g.stroke(); } // parabólica
  g.strokeStyle = 'rgba(70,140,200,.7)'; g.lineWidth = .4; for (const r of [2.4, 4, 5.6]) { g.beginPath(); g.arc(0, -35, r, -2.4, -.7); g.stroke(); } // señal
  const F = caras(.14, .1, 4, .22, .2); sombraCasa(g, F); muros(g, F, '#D8DCE0', null); techoPlano(g, F, '#C8CCD0'); // gabinete
  for (let k = 0; k < 6; k++) { const p = P(.36, -.1 + k * .08); posteV(g, p[0], p[1], 3.6, '#8A8E92', .008); } g.strokeStyle = 'rgba(120,124,130,.6)'; g.lineWidth = .25; for (const z of [1.2, 2.4, 3.4]) { g.beginPath(); g.moveTo(...P(.36, -.1, z)); g.lineTo(...P(.36, .3, z)); g.stroke(); } // malla
}
function actaPiedra(g) {
  sombraPie(g, 1, 1, 8, 2.6, .24);
  rellena(g, [[-7, 0], [-7.6, -6], [-4, -11], [2, -12], [7, -8], [7.4, -1], [0, .8]], '#A8A094', 'rgba(60,50,40,.5)');
  rellena(g, [[-7.6, -6], [-4, -11], [2, -12], [-1, -6]], '#C4BCB0', null); rellena(g, [[2, -12], [7, -8], [7.4, -1], [3, -2], [-1, -6]], '#8E867A', null); // facetas con luz y sombra
  rellena(g, [[-5.4, -8.6], [1.2, -9.6], [1.4, -3.6], [-5, -2.8]], '#D0C8BA', 'rgba(60,50,40,.4)', .3); // cara labrada
  g.strokeStyle = 'rgba(60,50,40,.6)'; g.lineWidth = .3; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(-4.4, -7.6 + k * 1.3); g.lineTo(.4, -8.2 + k * 1.3); g.stroke(); }
  g.fillStyle = '#7E9A5A'; g.beginPath(); g.ellipse(5, -1, 2.4, 1, 0, 0, 7); g.fill(); materas(g, [[-6, 2]]);
}

// ---------- Arquitectura moderna con relieve (Juan: «en las eras actuales todos los edificios se parecen… solo
// cambian colores») ----------
// Herramientas: losas que sobresalen, columnas, quiebrasoles, marquesinas, fachadas de vidrio con antepechos,
// aires acondicionados, cuartos de máquinas, bóvedas, helipuerto. Cada edificio con su silueta propia.
const LUZ = (c, k) => mezcla(c, '#FFFFFF', k), SOM = (c, k) => mezcla(c, '#000000', k);
const pretil = (g, F, col) => terraza(g, F, col, { limpio: true }); // (definida aquí; las demás obras públicas también la usan)
// Losa de entrepiso que sobresale e de la fachada, con su canto, su filo de luz y su sombra en el muro de abajo.
function losas(g, F, zs, col, e = .028, h = 1.4) {
  for (const z0 of zs) {
    const z = F.z0 + z0;
    for (const cara of ['izq', 'der']) { const a = F.en(cara, 0, z0), b = F.en(cara, 1, z0), gr = g.createLinearGradient(0, a[1], 0, a[1] + 2.6); gr.addColorStop(0, 'rgba(30,24,18,.38)'); gr.addColorStop(1, 'rgba(30,24,18,0)'); rellena(g, [a, b, F.en(cara, 1, z0 - 2.6), F.en(cara, 0, z0 - 2.6)], gr, null); }
    const f = F.f + e, t = F.t - e, a = F.a - e, b = F.b + e;
    rellena(g, [P(f, a, z + h), P(f, b, z + h), P(F.f, b, z + h), P(F.f, a, z + h)], LUZ(col, .32), null);
    rellena(g, [P(f, b, z + h), P(t, b, z + h), P(t, F.b, z + h), P(f, F.b, z + h)], LUZ(col, .14), null);
    rellena(g, [P(f, a, z), P(f, b, z), P(f, b, z + h), P(f, a, z + h)], LUZ(col, .06), 'rgba(50,40,30,.45)', .3);
    rellena(g, [P(f, b, z), P(t, b, z), P(t, b, z + h), P(f, b, z + h)], SOM(col, .24), 'rgba(50,40,30,.45)', .3);
  }
}
// Columnas o aletas que salen de la fachada (izq: a lo largo de c; der: a lo largo de r), con su costado.
function pilares(g, F, cara, us, col, w = .022, e = .03, z0 = 0, z1 = F.H) {
  const Z0 = F.z0 + z0, Z1 = F.z0 + z1;
  for (const u of us) {
    if (cara === 'izq') {
      const c = F.a + (F.b - F.a) * u, r = F.f;
      rellena(g, [P(r + e, c + w, Z0), P(r, c + w, Z0), P(r, c + w, Z1), P(r + e, c + w, Z1)], SOM(col, .28), null);
      rellena(g, [P(r + e, c - w, Z0), P(r + e, c + w, Z0), P(r + e, c + w, Z1), P(r + e, c - w, Z1)], LUZ(col, .08), 'rgba(50,40,30,.35)', .25);
      rellena(g, [P(r + e, c - w, Z1), P(r + e, c + w, Z1), P(r, c + w, Z1), P(r, c - w, Z1)], LUZ(col, .3), null);
    } else {
      const r = F.f + (F.t - F.f) * u, c = F.b;
      rellena(g, [P(r + w, c, Z0), P(r + w, c + e, Z0), P(r + w, c + e, Z1), P(r + w, c, Z1)], LUZ(col, .02), null);
      rellena(g, [P(r + w, c + e, Z0), P(r - w, c + e, Z0), P(r - w, c + e, Z1), P(r + w, c + e, Z1)], SOM(col, .2), 'rgba(50,40,30,.35)', .25);
      rellena(g, [P(r + w, c, Z1), P(r + w, c + e, Z1), P(r - w, c + e, Z1), P(r - w, c, Z1)], LUZ(col, .22), null);
    }
  }
}
// Marquesina de concreto en voladizo sobre la fachada izq (de u0 a u1), con dos columnas delgadas.
function marquesina(g, F, u0, u1, z, prof, col, cols = true) {
  const a = F.a + (F.b - F.a) * u0, b = F.a + (F.b - F.a) * u1, f = F.f, Z = F.z0 + z, h = 1.6;
  { const gr = g.createLinearGradient(0, F.en('izq', u0, z)[1], 0, F.en('izq', u0, z)[1] + 4); gr.addColorStop(0, 'rgba(30,24,18,.35)'); gr.addColorStop(1, 'rgba(30,24,18,0)'); rellena(g, [F.en('izq', u0, z), F.en('izq', u1, z), F.en('izq', u1, z - 4), F.en('izq', u0, z - 4)], gr, null); }
  if (cols) for (const c of [a + .03, b - .03]) cajaPx(g, ...P(f + prof - .03, c), .045, .045, Z, LUZ(col, .05), { izq: LUZ(col, .1) });
  rellena(g, [P(f, a, Z + h), P(f, b, Z + h), P(f + prof, b, Z + h), P(f + prof, a, Z + h)], LUZ(col, .22), 'rgba(50,40,30,.4)', .3);
  rellena(g, [P(f + prof, a, Z), P(f + prof, b, Z), P(f + prof, b, Z + h), P(f + prof, a, Z + h)], col, 'rgba(50,40,30,.45)', .3);
  rellena(g, [P(f, b, Z), P(f + prof, b, Z), P(f + prof, b, Z + h), P(f, b, Z + h)], SOM(col, .25), 'rgba(50,40,30,.45)', .3);
}
// Fachada de vidrio con antepechos por piso, montantes, y el cielo y una nube reflejados.
function cortina(g, F, cara, pisos, hp, ante = '#3E4E5C', z0 = 0) {
  const q = [F.en(cara, 0, z0), F.en(cara, 1, z0), F.en(cara, 1, z0 + pisos * hp), F.en(cara, 0, z0 + pisos * hp)], sombra = cara === 'der';
  const gr = g.createLinearGradient(q[3][0], q[3][1], q[1][0], q[1][1]);
  gr.addColorStop(0, sombra ? '#5A7A92' : '#9CC4DA'); gr.addColorStop(.5, sombra ? '#3E5A70' : '#6E9AB6'); gr.addColorStop(1, sombra ? '#2E4658' : '#4E7894');
  rellena(g, q, gr, 'rgba(30,40,50,.6)', .4);
  g.save(); poli(g, q); g.clip();
  if (!sombra) { g.fillStyle = 'rgba(255,255,255,.28)'; const c = F.en(cara, .32, z0 + pisos * hp * .72); g.beginPath(); g.ellipse(c[0], c[1], 9, 2.6, -.46, 0, 7); g.ellipse(c[0] + 6, c[1] + 1, 6, 2, -.46, 0, 7); g.fill(); } // nube reflejada
  for (let p = 0; p <= pisos; p++) { const z = z0 + p * hp; rellena(g, [F.en(cara, 0, z - .6), F.en(cara, 1, z - .6), F.en(cara, 1, z + 1), F.en(cara, 0, z + 1)], sombra ? SOM(ante, .2) : ante, null); }
  g.strokeStyle = sombra ? 'rgba(20,30,40,.55)' : 'rgba(225,235,240,.7)'; g.lineWidth = .35; const n = Math.max(3, Math.round(((cara === 'izq' ? F.b - F.a : F.f - F.t)) / .07));
  for (let k = 1; k < n; k++) { const a = F.en(cara, k / n, z0), b = F.en(cara, k / n, z0 + pisos * hp); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
  g.restore();
}
// Ventanas en fila por piso, con viseras de concreto encima y, a veces, un aire acondicionado.
function filaVentanas(g, F, cara, pisos, hp, us, ancho, col, op = {}) {
  const R = mulberry(Math.round(F.H * 13 + us.length * 7 + (cara === 'izq' ? 1 : 2)));
  for (let p = 0; p < pisos; p++) { const z = (op.z0 || 0) + p * hp + 2.4;
    for (const u of us) { vidrio(g, F, cara, u - ancho / 2, u + ancho / 2, z, z + hp - 4.4, { montantes: op.montantes ?? 2 });
      if (op.visera) visera(g, F, cara, u - ancho / 2 - .01, u + ancho / 2 + .01, z + hp - 4.2, col);
      if (op.aires && R() < .28) aire(g, F, cara, u + ancho / 2 + .05, z + 1);
      if (op.rejas) rejas(g, F, cara, u, z, ancho, hp - 4.4);
    } }
}
function visera(g, F, cara, u0, u1, z, col, e = .04) {
  const Z = F.z0 + z;
  if (cara === 'izq') { const a = F.a + (F.b - F.a) * u0, b = F.a + (F.b - F.a) * u1; rellena(g, [P(F.f, a, Z + .9), P(F.f, b, Z + .9), P(F.f + e, b, Z + .9), P(F.f + e, a, Z + .9)], LUZ(col, .3), null); rellena(g, [P(F.f + e, a, Z), P(F.f + e, b, Z), P(F.f + e, b, Z + .9), P(F.f + e, a, Z + .9)], col, 'rgba(50,40,30,.35)', .25); }
  else { const a = F.f + (F.t - F.f) * u0, b = F.f + (F.t - F.f) * u1; rellena(g, [P(a, F.b, Z + .9), P(b, F.b, Z + .9), P(b, F.b + e, Z + .9), P(a, F.b + e, Z + .9)], LUZ(col, .14), null); rellena(g, [P(a, F.b + e, Z), P(b, F.b + e, Z), P(b, F.b + e, Z + .9), P(a, F.b + e, Z + .9)], SOM(col, .22), 'rgba(50,40,30,.35)', .25); }
}
// Aire acondicionado de ventana: caja gris con rejilla y el chorreón que deja.
function aire(g, F, cara, u, z) {
  const p = F.en(cara, u, z), s = cara === 'der';
  rellena(g, [[p[0] - 1.6, p[1] + (s ? -.8 : .8)], [p[0] + 1.6, p[1] + (s ? .8 : -.8)], [p[0] + 1.6, p[1] + (s ? -1.6 : -3.2)], [p[0] - 1.6, p[1] + (s ? -3.2 : -1.6)]], s ? '#A8ACAE' : '#D6D8D6', 'rgba(40,40,40,.5)', .25);
  g.strokeStyle = 'rgba(60,60,60,.5)'; g.lineWidth = .2; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(p[0] - 1.2, p[1] + (s ? -1.2 : .2) - k * .6 * 1); g.lineTo(p[0] + 1.2, p[1] + (s ? 0 : -1) - k * .6); g.stroke(); }
  g.fillStyle = 'rgba(70,64,56,.18)'; g.fillRect(p[0] - .3, p[1] + .6, .6, 3);
}
// Cuarto de máquinas o de escaleras sobre la azotea.
function cuartoTecho(g, F, r, c, w, d, h, col) { const B = caras(w, d, h, r, c, F.z0 + F.H + 2.4); muros(g, B, col, null); aleroYdesgaste(g, B, 1.4); pretil(g, B, col); return B; }
// Bóveda de lámina (coliseo, polideportivo): arcos a lo largo de r sobre muros bajos, con su testero en la cara der.
function bovedaLamina(g, r0, c0, w, d, zb, alto, col, muro = '#E8E4DA') {
  const F = caras(w, d, zb, r0, c0); sombraCasa(g, F); muros(g, F, muro, SOM(muro, .3)); aleroYdesgaste(g, F, 1.6);
  for (const u of [.1, .3, .5, .7, .9]) vidrio(g, F, 'izq', u - .07, u + .07, zb * .45, zb * .9, { montantes: 1 });
  const n = 14, Rr = k => F.t + (F.f - F.t) * k / n, Zk = k => zb + alto * Math.sin(Math.PI * k / n), e = .03;
  for (let k = 0; k < n; k++) { const sl = Zk(k + 1) - Zk(k), col2 = sl > 0 ? SOM(col, .18 - k * .01) : LUZ(col, .05 + (k - n / 2) * .025);
    rellena(g, [P(Rr(k), F.a - e, Zk(k)), P(Rr(k), F.b + e, Zk(k)), P(Rr(k + 1), F.b + e, Zk(k + 1)), P(Rr(k + 1), F.a - e, Zk(k + 1))], col2, null);
    g.strokeStyle = 'rgba(40,40,40,.18)'; g.lineWidth = .25; for (let j = 1; j < 10; j++) { const c = F.a + (F.b - F.a) * j / 10; g.beginPath(); g.moveTo(...P(Rr(k), c, Zk(k))); g.lineTo(...P(Rr(k + 1), c, Zk(k + 1))); g.stroke(); } }
  const testero = []; for (let k = 0; k <= n; k++) testero.push(P(Rr(k), F.b + e, Zk(k))); testero.push(P(F.f, F.b + e, zb), P(F.t, F.b + e, zb));
  rellena(g, testero, SOM(col, .3), 'rgba(40,40,40,.5)', .35);
  g.save(); poli(g, testero); g.clip(); g.strokeStyle = 'rgba(200,215,225,.4)'; g.lineWidth = .3; for (let k = 1; k < 8; k++) { const r = F.t + (F.f - F.t) * k / 8; g.beginPath(); g.moveTo(...P(r, F.b + e, zb)); g.lineTo(...P(r, F.b + e, zb + alto * 1.2)); g.stroke(); } g.restore(); // calados del testero
  g.strokeStyle = LUZ(col, .4); g.lineWidth = .5; g.beginPath(); for (let k = 0; k <= n; k++) { const p = P(Rr(k), F.a - e, Zk(k)); k ? g.lineTo(...p) : g.moveTo(...p); } g.stroke(); // borde con luz
  return F;
}
function helipuerto(g, F) {
  const c = P((F.f + F.t) / 2, (F.a + F.b) / 2, F.z0 + F.H + .2), rx = (F.b - F.a) * 13;
  g.fillStyle = '#5A5E62'; g.beginPath(); g.ellipse(c[0], c[1], rx, rx / 2, 0, 0, 7); g.fill();
  g.strokeStyle = '#E8C23A'; g.lineWidth = .8; g.beginPath(); g.ellipse(c[0], c[1], rx * .82, rx * .41, 0, 0, 7); g.stroke();
  g.save(); g.translate(c[0], c[1]); g.transform(1, .5, -1, .5, 0, 0); g.fillStyle = '#F4F1E8'; g.font = `bold ${rx * .7}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('H', 0, 0); g.restore();
}
function letreroTecho(g, F, texto, col, u0 = .1, u1 = .9) { // letras sueltas sobre el pretil, con su estructura
  const a = F.en('izq', u0, F.H + 2.6), b = F.en('izq', u1, F.H + 2.6);
  g.strokeStyle = '#6E7276'; g.lineWidth = .3; for (let k = 0; k <= 4; k++) { const x = a[0] + (b[0] - a[0]) * k / 4, y = a[1] + (b[1] - a[1]) * k / 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 3.6); g.stroke(); }
  g.save(); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 2.4); g.transform(1, (b[1] - a[1]) / (b[0] - a[0]), 0, 1, 0, 0);
  g.font = 'bold 10px sans-serif'; const L = Math.abs(b[0] - a[0]), t = Math.min(3.4, 10 * L / g.measureText(texto).width); g.font = `bold ${t}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillText(texto, .4, .4); g.fillStyle = col; g.fillText(texto, 0, 0); g.restore();
}
function baranda(g, F, cara, z, col = '#5E6670', e = .03) { // baranda metálica de un corredor exterior
  const Z = F.z0 + z, pts = cara === 'izq' ? [P(F.f + e, F.a, Z), P(F.f + e, F.b, Z)] : [P(F.f, F.b + e, Z), P(F.t, F.b + e, Z)];
  g.strokeStyle = col; g.lineWidth = .5; g.beginPath(); g.moveTo(pts[0][0], pts[0][1] - 3.4); g.lineTo(pts[1][0], pts[1][1] - 3.4); g.stroke();
  g.lineWidth = .25; for (let k = 0; k <= 24; k++) { const x = pts[0][0] + (pts[1][0] - pts[0][0]) * k / 24, y = pts[0][1] + (pts[1][1] - pts[0][1]) * k / 24; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 3.4); g.stroke(); }
}
function genteM(g, pts) { const ropas = ['#2F5D8A', '#C9A86A', '#B9442F', '#3E6B4A', '#E8E4DA', '#7A4E8A']; pts.forEach(([r, c], k) => personaM(g, ...P(r, c), ropas[k % ropas.length], null, ['#C98E62', '#A8704A', '#8A5A3A'][k % 3])); }

// --- Escuela ---
// Modernización (Escuela Nueva, años 60 y 70): dos pabellones de un piso en L con corredor de columnas, celosías,
// puertas azules por salón, teja ondulada, patio de cemento con aro y la campana.
function escuelaPabellon(g) {
  const pab = (w, d, r0, c0) => { const F = caras(w, d, 10, r0, c0); sombraCasa(g, F); muros(g, F, '#F2EEE2', '#2F6E8E'); aleroYdesgaste(g, F);
    const n = Math.round(w / .2); for (let k = 0; k < n; k++) { const u = (k + .5) / n; if (k % 2) { puerta(g, F, 'izq', u, .1, 7.4, '#2F6E8E', false); } else { hueco(g, F, 'izq', u - .07, u + .07, 4, 8.6, '#55606A'); g.strokeStyle = 'rgba(240,240,232,.9)'; g.lineWidth = .4; for (let z = 4.6; z < 8.6; z += .9) { g.beginPath(); g.moveTo(...F.en('izq', u - .07, z)); g.lineTo(...F.en('izq', u + .07, z)); g.stroke(); } } } // celosías
    hueco(g, F, 'der', .3, .7, 4, 8.6, '#55606A'); return F; };
  const A = pab(.8, .26, -.28, -.08);
  rellena(g, [P(A.f, A.a, 0), P(A.f, A.b, 0), P(A.f + .14, A.b, 0), P(A.f + .14, A.a, 0)], '#CFC8B8', null); rellena(g, [P(A.f + .14, A.a, 0), P(A.f + .14, A.b, 0), P(A.f + .14, A.b, -1), P(A.f + .14, A.a, -1)], '#A8A090', null); // andén
  for (let k = 0; k <= 6; k++) cajaPx(g, ...P(A.f + .12, A.a + (A.b - A.a) * k / 6), .03, .03, 10, '#E4E0D6');
  dosAguas(g, A, 4, { ...ETERNIT, sale: .17, hastial: '#E6E2D8' });
  const B = pab(.26, .5, .12, .36); dosAguas(g, B, 4, { ...ETERNIT, sale: .06, hastial: '#E6E2D8' });
  // patio de cemento con aro de baloncesto y la campana colgada de un marco
  rellena(g, [P(-.08, -.46), P(-.08, .2), P(.44, .2), P(.44, -.46)], '#C9C3B4', 'rgba(80,70,60,.3)', .3);
  g.strokeStyle = 'rgba(250,250,245,.8)'; g.lineWidth = .4; g.beginPath(); g.moveTo(...P(.18, -.46)); g.lineTo(...P(.18, .2)); g.stroke(); g.beginPath(); { const c = P(.18, -.13); g.ellipse(c[0], c[1], 5, 2.5, 0, 0, 7); } g.stroke();
  { const p = P(.42, -.3); cajaPx(g, p[0], p[1], .02, .02, 14, '#C9C3B6'); rellena(g, [[p[0] - 3, p[1] - 15], [p[0] + 1, p[1] - 13], [p[0] + 1, p[1] - 10.4], [p[0] - 3, p[1] - 12.4]], '#F4F1E8', 'rgba(40,40,40,.5)', .3); g.strokeStyle = '#C0392B'; g.lineWidth = .5; g.beginPath(); g.ellipse(p[0] - .2, p[1] - 11, 1.2, .5, 0, 0, 7); g.stroke(); }
  { const p = P(-.02, .3); for (const dx of [-3, 3]) { g.strokeStyle = '#4A4E52'; g.lineWidth = .6; g.beginPath(); g.moveTo(p[0] + dx, p[1]); g.lineTo(p[0] + dx, p[1] - 9); g.stroke(); } g.beginPath(); g.moveTo(p[0] - 3.4, p[1] - 9); g.lineTo(p[0] + 3.4, p[1] - 9); g.stroke(); g.fillStyle = '#B08A3A'; g.beginPath(); g.moveTo(p[0] - 1.2, p[1] - 8.6); g.lineTo(p[0] + 1.2, p[1] - 8.6); g.lineTo(p[0] + 1.6, p[1] - 5.8); g.lineTo(p[0] - 1.6, p[1] - 5.8); g.closePath(); g.fill(); } // campana
  letreroAncho(g, A, .3, .7, 8.4, '#2F6E8E', 'ESCUELA RURAL MIXTA');
  genteM(g, [[.22, -.36], [.26, -.3], [.3, -.38], [.12, -.02]]);
  const b = P(.38, .12); bandera(g, b[0], b[1], 22, TRICOLOR);
}
// Conflicto y paz (colegio de los 80 y 90): dos pisos de pórticos de concreto con ladrillo, corredor de arriba con
// baranda, torre de escaleras con su tanque, rejas abajo, cubierta de zinc y tapia con mural.
function colegioPorticos(g) {
  const T = caras(.16, .2, 30, -.16, -.4); sombraCasa(g, T); muros(g, T, '#D8D2C4', null); aleroYdesgaste(g, T);
  for (let k = 0; k < 3; k++) { hueco(g, T, 'der', .2, .8, 4 + k * 8, 6 + k * 8, '#3A3E42'); }
  pretil(g, T, '#D8D2C4'); { const q = P(T.f - .1, T.a + .08, 32.4); cilindroV(g, q[0], q[1], 3, 5, '#2A2A2E', { arriba: 3, aros: 2, tapa: '#3A3A3E' }); }
  const F = caras(.74, .4, 22, -.12, .1);
  sombraCasa(g, F); muros(g, F, K.ladrillo, null, { ladrillo: true }); aleroYdesgaste(g, F);
  pilares(g, F, 'izq', [0, .2, .4, .6, .8, 1], '#E4E0D6', .02, .025); pilares(g, F, 'der', [0, .5, 1], '#E4E0D6', .02, .025); losas(g, F, [10.6], '#E4E0D6', .12, 1.4);
  for (const z of [2.6, 13.4]) for (const u of [.1, .3, .5, .7, .9]) { if (z < 5 && u === .5) { puerta(g, F, 'izq', u, .08, 7.6, '#3E6B4A', false); continue; } vidrio(g, F, 'izq', u - .065, u + .065, z, z + 5.4, { montantes: 2 }); if (z < 5) rejas(g, F, 'izq', u, z, .13, 5.4); }
  vidrio(g, F, 'der', .2, .8, 2.6, 8); vidrio(g, F, 'der', .2, .8, 13.4, 18.8);
  baranda(g, F, 'izq', 12, '#3E6B4A', .12);
  dosAguas(g, F, 5, { ...MAT.zinc, sale: .14, hastial: '#C9C3B6' });
  letreroAncho(g, F, .3, .7, 20, '#3E6B4A', 'COLEGIO DEPARTAMENTAL');
  tapiaMural(g, F.f + .34, F.a - .1, F.b + .06, 4.5, .62);
  const b = P(.44, -.44); bandera(g, b[0], b[1], 26, TRICOLOR);
}
// Era digital (megacolegio): barra de tres pisos con paneles de color por piso y franjas de ventanas con viseras,
// entrada de vidrio con marquesina, paneles solares, y el coliseo cubierto con bóveda de lámina.
function megacolegio(g) {
  const F = caras(.7, .3, 30, -.24, -.08);
  sombraCasa(g, F); muros(g, F, '#F2F0EA', null); aleroYdesgaste(g, F);
  const colores = ['#E7B23C', '#D9783A', '#6FA04A'];
  for (let p = 0; p < 3; p++) { const z = p * 10; for (const [u0, u1] of [[0, .14], [.86, 1]]) rellena(g, [F.en('izq', u0, z + 1.4), F.en('izq', u1, z + 1.4), F.en('izq', u1, z + 9), F.en('izq', u0, z + 9)], colores[p], null); rellena(g, [F.en('der', 0, z + 1.4), F.en('der', .22, z + 1.4), F.en('der', .22, z + 9), F.en('der', 0, z + 9)], SOM(colores[p], .2), null);
    vidrio(g, F, 'izq', .16, .84, z + 3, z + 8, { montantes: 8 }); visera(g, F, 'izq', .15, .85, z + 8.4, '#E8E6DE', .05); vidrio(g, F, 'der', .3, .9, z + 3, z + 8, { montantes: 3 }); }
  losas(g, F, [10, 20], '#E8E6DE', .03, 1.2);
  pretil(g, F, '#ECEAE4'); solares(g, F, 2);
  marquesina(g, F, .02, .3, 9.4, .16, '#E8E6DE');
  letreroTecho(g, F, 'INSTITUCIÓN EDUCATIVA', '#2F5D8A', .2, .8);
  arbolito(g, ...P(.3, -.4), .9, '#4E7A3A'); arbolito(g, ...P(-.02, -.46), .8, '#5E8B42');
  bovedaLamina(g, .22, .24, .46, .4, 9, 8, '#3E7A8E');
  genteM(g, [[.12, -.24], [.16, -.2], [.1, -.14]]);
  const b = P(.0, -.46); bandera(g, b[0], b[1], 30, TRICOLOR);
}
// --- Hospital ---
// Conflicto y paz: hospital regional en H, dos alas de cuatro pisos de pórticos blancos y ladrillo unidas por un
// cuerpo de vidrio; urgencias con marquesina roja, ambulancias y la chimenea del incinerador.
function hospitalH(g) {
  { const q = P(-.44, .02); cajaPx(g, q[0], q[1], .05, .05, 44, '#A8A094', { izq: '#BCB4A8' }); g.fillStyle = 'rgba(80,76,72,.3)'; g.beginPath(); g.arc(q[0] + 2, q[1] - 48, 3, 0, 7); g.arc(q[0] + 5, q[1] - 52, 4, 0, 7); g.fill(); } // chimenea del incinerador
  const ala = (c0) => { const F = caras(.28, .66, 36, -.04, c0); sombraCasa(g, F); muros(g, F, K.ladrillo, null, { ladrillo: true }); aleroYdesgaste(g, F);
    pilares(g, F, 'izq', [0, .5, 1], '#F2F0EA', .02, .025); pilares(g, F, 'der', [0, .25, .5, .75, 1], '#F2F0EA', .02, .025); losas(g, F, [9, 18, 27], '#F2F0EA', .03, 1.3);
    for (let p = 0; p < 4; p++) { const z = p * 9 + 2.6; for (const u of [.25, .75]) vidrio(g, F, 'izq', u - .14, u + .14, z, z + 4.6, { montantes: 3 }); for (const u of [.125, .375, .625, .875]) { vidrio(g, F, 'der', u - .08, u + .08, z, z + 4.6, { montantes: 1 }); if ((p + u * 8) % 3 < 1) aire(g, F, 'der', u + .1, z + .6); } }
    pretil(g, F, '#E8E4DA'); return F; };
  const A = ala(-.3);
  const C = caras(.34, .3, 27, -.2, 0); muros(g, C, '#E8ECEE', null); cortina(g, C, 'izq', 3, 9, '#E8ECEE'); pretil(g, C, '#E8E4DA');
  const B = ala(.3);
  cuartoTecho(g, B, B.t + .14, .3, .16, .16, 5, '#E4E0D6');
  { const c = A.en('izq', .5, 31); rellena(g, [[c[0] - 4, c[1] - 4], [c[0] + 4, c[1] - 2], [c[0] + 4, c[1] + 6], [c[0] - 4, c[1] + 4]], '#F4F1E8', 'rgba(60,40,30,.4)', .3); g.fillStyle = '#C0392B'; g.fillRect(c[0] - 1, c[1] - 2.4, 2, 7); g.save(); g.translate(c[0], c[1] + 1); g.transform(1, .25, 0, 1, 0, 0); g.fillRect(-3, -1, 6, 2); g.restore(); } // la cruz roja
  marquesina(g, B, .1, .9, 8, .2, '#C0392B'); letreroAncho(g, B, .15, .85, 7.4, '#C0392B', 'URGENCIAS');
  const p = P(.42, .2); carro(g, p[0], p[1], '#F4F1E8', '#C0392B'); const q = P(.4, -.1); carro(g, q[0], q[1], '#F4F1E8', '#C0392B');
  genteM(g, [[.3, -.3], [.34, -.26]]);
}
// Era digital: torre de hospital sobre un zócalo de vidrio de dos pisos, franjas horizontales con aletas azules,
// helipuerto en la azotea, marquesina de entrada y ambulancias.
function hospitalTorre(g) {
  const Z = caras(.86, .64, 14, 0, 0); sombraCasa(g, Z); muros(g, Z, '#E6E8EA', null); cortina(g, Z, 'izq', 2, 7, '#D8DCE0'); cortina(g, Z, 'der', 2, 7, '#D8DCE0'); pretil(g, Z, '#DDE0E2');
  arbolito(g, ...P(-.02, -.46, 16.8), .6, '#4E8A4A'); arbolito(g, ...P(.2, -.42, 16.8), .5, '#5E9A52'); // terraza verde sobre el zócalo
  const T = caras(.44, .34, 40, -.12, .12, 16.8);
  sombraCasa(g, T); muros(g, T, '#F4F6F6', null); aleroYdesgaste(g, T);
  for (let p = 0; p < 5; p++) { const z = p * 8; vidrio(g, T, 'izq', .04, .96, z + 2.2, z + 6.4, { montantes: 6 }); vidrio(g, T, 'der', .06, .94, z + 2.2, z + 6.4, { montantes: 4 }); }
  losas(g, T, [8, 16, 24, 32], '#F4F6F6', .025, 1.2);
  pilares(g, T, 'izq', [.25, .5, .75], '#9CC0DA', .008, .04); pilares(g, T, 'der', [.33, .66], '#9CC0DA', .008, .04); // aletas azules
  pretil(g, T, '#ECEEEE'); helipuerto(g, T);
  { const c = T.en('izq', .1, 36); g.fillStyle = '#C0392B'; g.fillRect(c[0] - 1, c[1] - 3, 2, 6); g.fillRect(c[0] - 3, c[1] - 1, 6, 2); }
  marquesina(g, Z, .52, .92, 6, .24, '#E8E6DE'); letreroAncho(g, Z, .55, .9, 5.6, '#2F6E9E', 'HOSPITAL');
  const p = P(.46, .26); carro(g, p[0], p[1], '#F4F1E8', '#C0392B'); genteM(g, [[.38, -.1], [.42, -.06], [.36, .02]]);
}
// --- Biblioteca ---
// Era digital: parque biblioteca (como los de los años 2000): tres volúmenes oscuros como rocas sobre una plataforma
// de madera, con ranuras de luz, una terraza verde y bancas.
function parqueBiblioteca(g) {
  rellena(g, [P(-.44, -.46), P(-.44, .46), P(.46, .46), P(.46, -.46)], '#B8946A', 'rgba(70,50,30,.35)', .3); // plataforma de madera
  g.strokeStyle = 'rgba(90,62,36,.35)'; g.lineWidth = .3; for (let k = 1; k < 18; k++) { const r = -.44 + k * .05; g.beginPath(); g.moveTo(...P(r, -.46)); g.lineTo(...P(r, .46)); g.stroke(); }
  const roca = (w, d, H, r0, c0, col) => { const F = caras(w, d, H, r0, c0); sombraCasa(g, F); muros(g, F, col, null); aleroYdesgaste(g, F, 1.4);
    const R = mulberry(Math.round(H * 7 + c0 * 100)); for (const cara of ['izq', 'der']) for (let k = 0; k < 5; k++) { const u = .08 + R() * .84, z0 = 2 + R() * (H - 10), h = 4 + R() * 5; rellena(g, [F.en(cara, u - .012, z0), F.en(cara, u + .012, z0), F.en(cara, u + .012, z0 + h), F.en(cara, u - .012, z0 + h)], cara === 'izq' ? '#F2DCA0' : '#C8B07C', null); } // ranuras de luz
    g.save(); poli(g, F.izq); g.clip(); g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = .4; for (let z = 3; z < H; z += 3.4) { g.beginPath(); g.moveTo(...F.en('izq', 0, z)); g.lineTo(...F.en('izq', 1, z)); g.stroke(); } g.restore(); // juntas de la piedra
    pretil(g, F, LUZ(col, .1)); return F; };
  roca(.34, .3, 30, -.22, -.22, '#3E3E44'); roca(.28, .28, 38, -.2, .18, '#34343A'); const C = roca(.3, .26, 22, .16, -.04, '#46464C');
  arbolito(g, ...P(C.t + .1, C.a + .1, 24.4), .5, '#4E8A4A');
  for (const [r, c] of [[.36, .3], [.38, -.34]]) bancoMadera(g, ...P(r, c));
  genteM(g, [[.3, .1], [.32, .16], [.4, -.18]]);
  arbolito(g, ...P(.38, .42), .9, '#4E7A3A');
}
// --- Universidad ---
// Era digital: torre de concreto a la vista con una caja de vidrio en voladizo, auditorio cilíndrico con costillas y
// la plazoleta con estudiantes.
function campusModerno(g) {
  const T = caras(.36, .34, 44, -.18, -.2);
  sombraCasa(g, T); muros(g, T, '#B8B4AC', null); aleroYdesgaste(g, T);
  g.save(); for (const cara of ['izq', 'der']) { poli(g, T[cara]); g.clip(); g.fillStyle = 'rgba(60,56,50,.4)'; for (let z = 4; z < 44; z += 4) for (let u = .08; u < 1; u += .16) { const p = T.en(cara, u, z); g.fillRect(p[0], p[1], .5, .5); } } g.restore(); // huecos del encofrado
  for (let p = 0; p < 5; p++) { vidrio(g, T, 'izq', .1, .5, p * 8.6 + 2.6, p * 8.6 + 7, { montantes: 3 }); vidrio(g, T, 'der', .5, .9, p * 8.6 + 2.6, p * 8.6 + 7, { montantes: 3 }); }
  pretil(g, T, '#C4C0B8');
  const V = caras(.34, .3, 12, -.2, .1, 28);
  { const p = P(V.f, V.a + .04, 28), q = P(V.f, V.a + .3, 28); const b = P(V.f, V.a + .02, 14); g.strokeStyle = '#8A8680'; g.lineWidth = 1; g.beginPath(); g.moveTo(...b); g.lineTo(...q); g.stroke(); void p; } // tornapunta de acero
  muros(g, V, '#E8ECEE', null); cortina(g, V, 'izq', 1, 12, '#2E3A44'); cortina(g, V, 'der', 1, 12, '#2E3A44'); pretil(g, V, '#D8DCE0'); // voladizo de vidrio
  { const a = V.en('izq', 0, 0), b = V.en('izq', 1, 0); const gr = g.createLinearGradient(0, a[1], 0, a[1] + 8); gr.addColorStop(0, 'rgba(30,24,18,.25)'); gr.addColorStop(1, 'rgba(30,24,18,0)'); rellena(g, [a, b, [b[0], b[1] + 8], [a[0], a[1] + 8]], gr, null); }
  { const A = caras(.4, .34, 10, .18, .22); sombraCasa(g, A); muros(g, A, K.ladrillo, null, { ladrillo: true }); aleroYdesgaste(g, A); cortina(g, A, 'izq', 1, 4, '#5E4A3A'); // auditorio: ladrillo con banda de vidrio y cubierta inclinada
    const z = 10, h = 7, e = .03; rellena(g, [P(A.f + e, A.a - e, z), P(A.f + e, A.b + e, z), P(A.t - e, A.b + e, z + h), P(A.t - e, A.a - e, z + h)], '#7E9A6A', 'rgba(40,50,30,.5)', .35); rellena(g, [P(A.f + e, A.b + e, z), P(A.t - e, A.b + e, z + h), P(A.t - e, A.b + e, z)], SOM(K.ladrillo, .2), 'rgba(40,30,20,.4)', .3); rellena(g, [P(A.t - e, A.a - e, z + h), P(A.t - e, A.b + e, z + h), P(A.t - e, A.b + e, z + h - 1.2), P(A.t - e, A.a - e, z + h - 1.2)], '#5E7A4A', null);
    g.strokeStyle = 'rgba(40,60,30,.35)'; g.lineWidth = .3; for (let k = 1; k < 8; k++) { const c = A.a + (A.b - A.a) * k / 8; g.beginPath(); g.moveTo(...P(A.f + e, c, z)); g.lineTo(...P(A.t - e, c, z + h)); g.stroke(); } }
  rellena(g, [P(.2, -.46), P(.2, .0), P(.46, .0), P(.46, -.46)], '#D0C8B8', 'rgba(80,70,60,.3)', .3);
  for (let k = 0; k < 3; k++) rellena(g, [P(.2 + k * .03, -.3, k * .8), P(.2 + k * .03, -.04, k * .8), P(.2 + k * .03, -.04, k * .8 + .8), P(.2 + k * .03, -.3, k * .8 + .8)], '#C4BCAC', 'rgba(80,70,60,.3)', .25);
  letreroTecho(g, T, 'UNIVERSIDAD', '#3E6B4A', .1, .9);
  genteM(g, [[.3, -.36], [.34, -.32], [.38, -.2], [.32, -.1], [.42, -.4]]);
  const bd = P(.44, .44); bandera(g, bd[0], bd[1], 22, TRICOLOR);
}
// --- Policía ---
// Modernización: estación de dos pisos con franja verde, losa que vuela sobre la entrada, garita y reja.
function estacionModerna(g) {
  const F = caras(.62, .44, 20, -.1);
  sombraCasa(g, F); muros(g, F, '#EFF1EA', '#4E5A34'); aleroYdesgaste(g, F);
  rellena(g, [F.en('izq', 0, 9.6), F.en('izq', 1, 9.6), F.en('izq', 1, 11.2), F.en('izq', 0, 11.2)], '#4E5A34', null); rellena(g, [F.en('der', 0, 9.6), F.en('der', 1, 9.6), F.en('der', 1, 11.2), F.en('der', 0, 11.2)], SOM('#4E5A34', .2), null);
  for (const u of [.15, .75]) vidrio(g, F, 'izq', u - .08, u + .08, 3, 7.6, { montantes: 2 }); puerta(g, F, 'izq', .45, .14, 7.6, '#4E5A34', false);
  filaVentanas(g, F, 'izq', 1, 9, [.15, .45, .75], .14, '#E4E6DE', { z0: 11, visera: true, aires: true });
  vidrio(g, F, 'der', .2, .8, 3, 7.6); vidrio(g, F, 'der', .2, .8, 13.4, 17.6);
  marquesina(g, F, .3, .6, 9, .14, '#E4E6DE');
  pretil(g, F, '#E8EAE2'); cuartoTecho(g, F, F.t + .1, F.b - .12, .14, .12, 4, '#E4E6DE'); antena(g, ...P(F.t + .1, F.a + .1, 22.4), 14);
  letreroAncho(g, F, .25, .65, 12.4, '#2F5D8A', 'POLICÍA NACIONAL');
  const G = caras(.12, .12, 8, F.f + .26, F.b - .04); muros(g, G, '#E4E6DE', '#4E5A34'); hueco(g, G, 'izq', .1, .9, 4.6, 6.6, '#2E2A28'); pretil(g, G, '#DCDED6');
  g.strokeStyle = '#3A3E36'; g.lineWidth = .35; for (let k = 0; k <= 16; k++) { const c = -.46 + k * .045, a = P(.46, c), b = P(.46, c, 4.4); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } g.lineWidth = .5; g.beginPath(); g.moveTo(...P(.46, -.46, 4.4)); g.lineTo(...P(.46, .26, 4.4)); g.stroke(); // reja
  const p = P(F.f + .2, F.a + .2); carro(g, p[0], p[1], '#E8ECE4', '#4E5A34');
}
// Era digital: CAI de vidrio con techo plano que vuela, columna de cámaras, moto y patrulla.
function caiNuevo(g) {
  const F = caras(.46, .38, 12, -.06, -.04);
  sombraCasa(g, F); muros(g, F, '#EEF0EC', null); cortina(g, F, 'izq', 1, 12, '#3E8A4A'); cortina(g, F, 'der', 1, 12, '#3E8A4A');
  { const R = caras(.62, .54, 1.6, -.04, -.04, 12); const z = 12; rellena(g, [P(R.f, R.a, z + 1.6), P(R.f, R.b, z + 1.6), P(R.t, R.b, z + 1.6), P(R.t, R.a, z + 1.6)], '#F4F6F2', 'rgba(50,50,50,.4)', .3); rellena(g, R.izq, '#3E8A4A', 'rgba(30,40,30,.5)', .3); rellena(g, R.der, '#2E6A3A', 'rgba(30,40,30,.5)', .3); solares(g, caras(.5, .44, 1.6, -.04, -.04, 12), 1);
    g.save(); g.fillStyle = '#F4F1E8'; g.font = 'bold 1.4px sans-serif'; const a = R.en('izq', .5, .5); g.translate(a[0], a[1]); g.transform(1, .5, 0, 1, 0, 0); g.textAlign = 'center'; g.fillText('CAI', 0, 0); g.restore(); }
  { const c = P(.3, -.38); cajaPx(g, c[0], c[1], .03, .03, 26, '#8A8E92'); for (const [dx, dy] of [[-2.4, -24], [2, -22]]) camara(g, c[0] + dx, c[1] + dy); }
  const c = P(.36, .2); carro(g, c[0], c[1], '#F4F6F2', '#3E8A4A'); moto(g, ...P(.3, -.16), '#3E8A4A');
  genteM(g, [[.26, .0]]);
  const b = P(.24, -.46); bandera(g, b[0], b[1], 20, TRICOLOR);
}
// --- Banco ---
// Era digital: torre de vidrio con escalonamientos, zócalo de granito con cajeros, logo en la corona.
function torreBanco(g) {
  const Z = caras(.8, .6, 10, .02, 0); sombraCasa(g, Z); muros(g, Z, '#5E5A56', null); cortina(g, Z, 'izq', 1, 10, '#3A3632'); pretil(g, Z, '#6E6A64');
  for (const u of [.14, .26]) { const p = Z.en('izq', u, 2); rellena(g, [[p[0] - 1.6, p[1]], [p[0] + 1.6, p[1] + .8], [p[0] + 1.6, p[1] - 4.6], [p[0] - 1.6, p[1] - 5.4]], '#2E3A44', null); g.fillStyle = '#8FD0E0'; g.fillRect(p[0] - .8, p[1] - 4.2, 1.6, 1.4); } // cajeros
  const T = caras(.5, .4, 62, -.06, .04, 12.4); sombraCasa(g, T); muros(g, T, '#C8D4DC', null); cortina(g, T, 'izq', 8, 7.8, '#2E4A5E'); cortina(g, T, 'der', 8, 7.8, '#2E4A5E');
  pilares(g, T, 'izq', [0, 1], '#D8DCE0', .03, .02); pilares(g, T, 'der', [0, 1], '#C8CCD0', .03, .02);
  const C = caras(.34, .26, 8, -.1, .04, 12.4 + 62); muros(g, C, '#C8D4DC', null); cortina(g, C, 'izq', 1, 8, '#2E4A5E'); cortina(g, C, 'der', 1, 8, '#2E4A5E'); pretil(g, C, '#D8DCE0'); // corona escalonada
  pretil(g, T, '#D8DCE0');
  { const q = P(C.t + .06, C.b - .06, C.z0 + C.H + 2.4); g.strokeStyle = '#8A8E92'; g.lineWidth = .5; g.beginPath(); g.moveTo(...q); g.lineTo(q[0], q[1] - 12); g.stroke(); g.fillStyle = '#E03A2E'; g.beginPath(); g.arc(q[0], q[1] - 12, .7, 0, 7); g.fill(); }
  letreroAncho(g, C, .15, .85, 4, '#B08A2E', 'BANCO');
  genteM(g, [[.42, -.3], [.44, -.24]]); camara(g, ...P(Z.f, Z.a, 9));
}
// --- Recaudo ---
// Conflicto y paz: palacio municipal de tres pisos con balcón corrido, escudo, rejas y la fila de la ventanilla.
function alcaldiaPorticos(g) {
  const F = caras(.76, .48, 30, -.06);
  sombraCasa(g, F); muros(g, F, '#E8E0D0', '#7A6A58'); aleroYdesgaste(g, F);
  pilares(g, F, 'izq', [0, .25, .5, .75, 1], '#F2ECE0', .024, .04, 0, 10);
  losas(g, F, [10, 20], '#F2ECE0', .08, 1.4); baranda(g, F, 'izq', 11.4, '#4A4E52', .08); baranda(g, F, 'izq', 21.4, '#4A4E52', .08);
  for (const u of [.12, .37, .63, .88]) { vidrio(g, F, 'izq', u - .08, u + .08, 2.6, 8, { montantes: 2 }); rejas(g, F, 'izq', u, 2.6, .16, 5.4); }
  filaVentanas(g, F, 'izq', 2, 10, [.12, .37, .63, .88], .14, '#F2ECE0', { z0: 10, aires: true });
  vidrio(g, F, 'der', .15, .85, 3, 8); vidrio(g, F, 'der', .15, .85, 13, 18); vidrio(g, F, 'der', .15, .85, 23, 28);
  pretil(g, F, '#E8E0D0'); cuartoTecho(g, F, F.t + .1, F.a + .12, .16, .12, 4, '#E8E0D0');
  { const c = F.en('izq', .5, 26.6); g.fillStyle = '#E8C23A'; g.beginPath(); g.moveTo(c[0] - 2.4, c[1] - 2); g.lineTo(c[0] + 2.4, c[1]); g.lineTo(c[0] + 2.4, c[1] + 3); g.quadraticCurveTo(c[0], c[1] + 5.4, c[0] - 2.4, c[1] + 1); g.closePath(); g.fill(); g.strokeStyle = '#7A5A22'; g.lineWidth = .3; g.stroke(); } // escudo
  letreroAncho(g, F, .2, .8, 8.8, '#2F5D8A', 'TESORERÍA MUNICIPAL');
  genteM(g, [[.34, -.3], [.38, -.25], [.42, -.2], [.46, -.15]]);
  const b = P(.4, .4); bandera(g, b[0], b[1], 26, TRICOLOR);
}
// Era digital: centro de atención: primer piso todo de vidrio con turnero, segundo piso con lamas de madera y
// terraza verde, rampa con baranda.
function centroAtencion(g) {
  const F = caras(.8, .5, 22, -.06);
  sombraCasa(g, F); muros(g, F, '#ECEAE4', null); aleroYdesgaste(g, F);
  cortina(g, F, 'izq', 1, 10, '#3A3E42'); cortina(g, F, 'der', 1, 10, '#3A3E42');
  losas(g, F, [10], '#F2F0EA', .06, 1.6);
  rellena(g, [F.en('izq', 0, 11.6), F.en('izq', 1, 11.6), F.en('izq', 1, 22), F.en('izq', 0, 22)], '#A8784A', null); rellena(g, [F.en('der', 0, 11.6), F.en('der', 1, 11.6), F.en('der', 1, 22), F.en('der', 0, 22)], '#7E5A36', null);
  for (const cara of ['izq', 'der']) { g.save(); poli(g, F[cara]); g.clip(); g.strokeStyle = cara === 'izq' ? '#C8986A' : '#9A7448'; g.lineWidth = .7; const n = cara === 'izq' ? 34 : 22; for (let k = 0; k < n; k++) { const u = (k + .5) / n; g.beginPath(); g.moveTo(...F.en(cara, u, 11.6)); g.lineTo(...F.en(cara, u, 22)); g.stroke(); } g.restore(); } // lamas de madera
  pretil(g, F, '#E2E0D8');
  for (let k = 0; k < 6; k++) arbolito(g, ...P(F.t + .1 + (k % 2) * .16, F.a + .1 + k * .1, 24.4), .34, '#5E9A52'); // terraza verde
  { const p = F.en('izq', .7, 6); rellena(g, [[p[0] - 2.6, p[1] - 1.2], [p[0] + 2.6, p[1] + 1.4], [p[0] + 2.6, p[1] - 1.4], [p[0] - 2.6, p[1] - 4]], '#14181C', null); g.fillStyle = '#E03A2E'; g.font = 'bold 1.6px sans-serif'; g.fillText('A12', p[0] - 1.4, p[1] - 1); } // turnero
  marquesina(g, F, .1, .4, 10, .12, '#F2F0EA', false);
  rellena(g, [P(F.f, F.a + .1), P(F.f, F.a + .4), P(F.f + .16, F.a + .4), P(F.f + .16, F.a + .1)], '#C8C4BA', null); baranda(g, caras(.3, .16, 0, F.f + .08, F.a + .25), 'izq', 0, '#6E7276', .08); // rampa
  letreroTecho(g, F, 'ATENCIÓN AL CIUDADANO', '#2F5D8A', .1, .9);
  genteM(g, [[.36, -.1], [.4, .1], [.42, .2]]);
}

// --- Economía, servicios y cultura en las épocas modernas (tanda 2) ---
let HIST = 0; // época de la historia que se está horneando (la usan las sedes del gobierno)
// Era digital: nave industrial de pórticos metálicos con lámina nervada, lucernario en la cumbrera, dos muelles de
// carga con portón enrollable, oficinas de vidrio en la esquina, silo y camión.
function naveIndustrial(g) {
  { const q = P(-.36, .34); cilindroV(g, q[0], q[1], 5, 26, '#D8DCDE', { arriba: 4, aros: 3, tapa: '#B8BCC0' }); } // silo
  const F = caras(.74, .5, 15, -.08, -.06);
  sombraCasa(g, F); muros(g, F, '#C8CED2', '#5E6670'); aleroYdesgaste(g, F, 1.6);
  for (const cara of ['izq', 'der']) { g.save(); poli(g, F[cara]); g.clip(); const n = cara === 'izq' ? 40 : 28; for (let k = 0; k < n; k++) { const u = (k + .5) / n; g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = .35; g.beginPath(); g.moveTo(...F.en(cara, u, 0)); g.lineTo(...F.en(cara, u, F.H)); g.stroke(); g.strokeStyle = 'rgba(40,50,60,.25)'; g.beginPath(); g.moveTo(...F.en(cara, u + .4 / n, 0)); g.lineTo(...F.en(cara, u + .4 / n, F.H)); g.stroke(); } g.restore(); } // lámina nervada
  pilares(g, F, 'izq', [0, .33, .66, 1], '#3E5A7A', .015, .02);
  for (const u of [.22, .5]) { hueco(g, F, 'izq', u - .1, u + .1, 0, 9, '#6E767C'); g.strokeStyle = 'rgba(40,46,52,.5)'; g.lineWidth = .3; for (let z = 1; z < 9; z += .8) { g.beginPath(); g.moveTo(...F.en('izq', u - .1, z)); g.lineTo(...F.en('izq', u + .1, z)); g.stroke(); } rellena(g, [P(F.f, F.a + (F.b - F.a) * (u - .12), 1.4), P(F.f, F.a + (F.b - F.a) * (u + .12), 1.4), P(F.f + .08, F.a + (F.b - F.a) * (u + .12), 1.4), P(F.f + .08, F.a + (F.b - F.a) * (u - .12), 1.4)], '#9A9E9C', 'rgba(40,40,40,.4)', .3); } // portones enrollables y muelles
  marquesina(g, F, .08, .64, 10.4, .12, '#3E5A7A', false);
  vidrio(g, F, 'der', .1, .9, 4, 11, { montantes: 5 });
  const zf = dosAguas(g, F, 3.6, { ...MAT.zinc, sale: .04, hastial: '#B8BEC2' }); void zf;
  { const a = P((F.f + F.t) / 2 + .04, F.a + .06, F.H + 3.2), b = P((F.f + F.t) / 2 + .04, F.b - .06, F.H + 3.2); rellena(g, [a, b, [b[0], b[1] - 1.4], [a[0], a[1] - 1.4]], '#9CC4DA', 'rgba(40,50,60,.5)', .3); } // lucernario
  const O = caras(.22, .2, 10, F.f - .06, F.b + .02); muros(g, O, '#E8ECEE', null); cortina(g, O, 'izq', 2, 5, '#3E5A7A'); cortina(g, O, 'der', 2, 5, '#3E5A7A'); pretil(g, O, '#DDE0E2'); // oficinas
  letreroAncho(g, F, .66, .96, 12, '#3E5A7A', 'INDUSTRIAS');
  const c = P(.42, -.1); camion(g, c[0], c[1], '#2F5D8A', '#C8C4B8', false);
}
// Era digital: supermercado de una planta con fachada de vidrio, letrero en la azotea, aires en el techo, parqueadero
// con líneas, carros y carritos.
// Variedad de mercados (pedido de Juan: «en la era digital todos se dibujan como el mismo supermercado»): desde la
// modernización, cada mercado del pueblo es uno de tres: el de siempre, otra forma de plaza de mercado y la tienda
// de barrio (granero o minimercado). Se reparten por casilla.
function tiendaBarrio(g, h, vacio) {
  const F = caras(.66, .5, 18, -.08), moderno = h >= 5, col = ['#E8C86A', '#9CCBB4', '#E7A98A'][h % 3];
  sombraCasa(g, F); muros(g, F, col, '#5E5A54'); aleroYdesgaste(g, F);
  // el local abierto: estantes con productos de colores al fondo
  hueco(g, F, 'izq', .06, .7, 0, 8.4, '#3E3430');
  g.save(); poli(g, [F.en('izq', .06, 0), F.en('izq', .7, 0), F.en('izq', .7, 8.4), F.en('izq', .06, 8.4)]); g.clip();
  const PR = ['#C0392B', '#E7B23C', '#2F7EC0', '#3E9A5A', '#F4F1E8', '#8A5A36'];
  for (let z = 1.5; z < 8; z += 2.1) { const a = F.en('izq', .07, z), b = F.en('izq', .69, z); g.strokeStyle = '#7A5A3E'; g.lineWidth = .4; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); if (!vacio) for (let k = 0; k < 11; k++) { const q = F.en('izq', .09 + k * .055, z + .3); g.fillStyle = PR[(k + Math.round(z)) % PR.length]; g.fillRect(q[0] - .5, q[1] - 1.5, 1, 1.5); } }
  g.restore();
  // mostrador y persiana enrollada arriba
  { const a = F.en('izq', .06, 8.4), b = F.en('izq', .7, 8.4); rellena(g, [a, b, [b[0], b[1] - 1.2], [a[0], a[1] - 1.2]], '#8A8E92', K.contorno, .3); }
  puerta(g, F, 'izq', .85, .13, 8.4, '#4A5058', false);
  // en la acera: bultos, canastos con frutas y, en la era digital, la nevera de gaseosas y las sillas plásticas
  if (!vacio) { sacos(g, ...P(F.f + .14, F.a + .12)); const c1 = P(F.f + .12, F.a + .36), c2 = P(F.f + .12, F.a + .5); canasto(g, c1[0], c1[1], 1, false); canasto(g, c2[0], c2[1], 3, false); }
  if (moderno) { const n = caras(.08, .07, 7, F.f + .1, F.b - .06); muros(g, n, '#C0392B', null); rellena(g, [n.en('izq', .15, 1.5), n.en('izq', .85, 1.5), n.en('izq', .85, 6), n.en('izq', .15, 6)], 'rgba(200,230,240,.8)', K.contorno, .3); }
  // la vivienda arriba
  ventana(g, F, 'izq', .3, 11.5, .2, 4.5, null, { vidrio: '#7FA6BC', marco: '#F4F1E8', postigos: false }); ventana(g, F, 'izq', .72, 11.5, .2, 4.5, null, { vidrio: '#7FA6BC', marco: '#F4F1E8', postigos: false }); ventana(g, F, 'der', .5, 11.5, .24, 4.5, null, { vidrio: '#7FA6BC', marco: '#F4F1E8', postigos: false });
  ventana(g, F, 'der', .5, 3, .26, 4.5, null, { vidrio: '#7FA6BC', marco: '#F4F1E8', postigos: false });
  // toldo de lona sobre la puerta del local
  { const f = F.f, a = F.a + (F.b - F.a) * .03, b = F.a + (F.b - F.a) * .74, z = 9.6, n = 8, cA = moderno ? '#C0392B' : '#3E6B4A', cB = '#F4F1E8';
    for (let j = 0; j < n; j++) { const c0 = a + (b - a) * j / n, c1 = a + (b - a) * (j + 1) / n; rellena(g, [P(f, c0, z + 1.6), P(f, c1, z + 1.6), P(f + .12, c1, z), P(f + .12, c0, z)], j % 2 ? cB : cA, null); }
    g.strokeStyle = K.contorno; g.lineWidth = .35; poli(g, [P(f, a, z + 1.6), P(f, b, z + 1.6), P(f + .12, b, z), P(f + .12, a, z)]); g.stroke(); }
  letreroAncho(g, F, .08, .7, 16.6, moderno ? '#C0392B' : '#2F5D8A', moderno ? 'MINIMERCADO' : h === 4 ? 'GRANERO EL PROGRESO' : 'GRANERO LA ESPERANZA');
  if (moderno) pretil(g, F, col); else dosAguas(g, F, 6, { ...MAT.tejaNueva, hastial: col });
  if (!vacio) genteM(g, [[F.f + .3, F.a + .3], [F.f + .32, F.a + .5]]);
}
// Mercado campesino de la era digital: carpas blancas de feria sobre la plaza dura, con letrero.
function mercadoCampesino(g, vacio) {
  mercadoToldos(g, 3, vacio);
  const a = P(-.4, -.42), b = P(-.4, .42); g.strokeStyle = '#5E6670'; g.lineWidth = .7; for (const p of [a, b]) { g.beginPath(); g.moveTo(...p); g.lineTo(p[0], p[1] - 16); g.stroke(); }
  rellena(g, [[a[0], a[1] - 16], [b[0], b[1] - 16], [b[0], b[1] - 12], [a[0], a[1] - 12]], '#3E9A5A', K.contorno, .35);
  g.save(); const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 14]; g.translate(...m); g.transform(1, (b[1] - a[1]) / (b[0] - a[0]), 0, 1, 0, 0); g.fillStyle = '#F7F1E3'; g.font = 'bold 2.4px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MERCADO CAMPESINO', 0, 0); g.restore();
}
function mercadoVariante(g, e, h, k, vacio) {
  if (h < 3) { mercado2_6(g, e, h, vacio); if (!vacio && h !== 3) vidaMercado(g, [0, 1, 2, 3, 3, 3][h], true); return; } // antes de la modernización, un solo tipo
  if (k === 2) return tiendaBarrio(g, h, vacio);
  if (h === 3) return mercadoCubierto(g, 3, vacio); // galpón de mercado
  if (h === 4) return mercado2_6(g, e, 3, vacio); // plaza de mercado de bóvedas
  return mercadoCampesino(g, vacio);
}
function supermercado(g, vacio) {
  rellena(g, [P(.1, -.5), P(.1, .5), P(.5, .5), P(.5, -.5)], '#5E6266', 'rgba(30,30,30,.3)', .3); // parqueadero
  g.strokeStyle = 'rgba(240,240,230,.8)'; g.lineWidth = .4; for (let k = 0; k <= 8; k++) { const c = -.46 + k * .115; g.beginPath(); g.moveTo(...P(.28, c)); g.lineTo(...P(.46, c)); g.stroke(); }
  const F = caras(.9, .5, 14, -.2, 0);
  sombraCasa(g, F); muros(g, F, '#F4F2EC', null); aleroYdesgaste(g, F);
  rellena(g, [F.en('izq', 0, 10.4), F.en('izq', 1, 10.4), F.en('izq', 1, 14), F.en('izq', 0, 14)], '#C0392B', null); rellena(g, [F.en('der', 0, 10.4), F.en('der', 1, 10.4), F.en('der', 1, 14), F.en('der', 0, 14)], '#962A20', null);
  cortina(g, F, 'izq', 1, 9, '#E8E6DE'); vidrio(g, F, 'der', .1, .5, 2, 8, { montantes: 3 });
  marquesina(g, F, .02, .98, 9.4, .1, '#E8E6DE', false);
  pretil(g, F, '#ECEAE4'); for (const [r, c] of [[F.t + .12, -.2], [F.t + .12, .05], [F.t + .26, .3]]) cajaPx(g, ...P(r, c, F.H + 2.4), .1, .08, 2.4, '#C8CCCE');
  letreroTecho(g, F, 'SUPERMERCADO', '#C0392B', .15, .85);
  if (!vacio) { const a = P(.36, -.3); carro(g, a[0], a[1], '#2F5D8A', '#2F5D8A'); const b = P(.38, .1); carro(g, b[0], b[1], '#E8E4DA', '#B9442F'); genteM(g, [[.14, -.2], [.16, .3], [.22, .4]]); }
  for (const c of [-.42, -.38]) { const p = P(.12, c); g.strokeStyle = '#8A8E92'; g.lineWidth = .4; g.strokeRect(p[0] - 1, p[1] - 3, 2.4, 1.8); } // carritos
}
// Conflicto y era digital: aserrío con nave metálica, horno de secado de ladrillo, rollizos, tablas en estibas y el
// montacargas (era digital).
function aserraderoModerno(g, h) {
  const K2 = caras(.26, .22, 9, -.26, -.26); sombraCasa(g, K2); muros(g, K2, K.ladrillo, null, { ladrillo: true }); aleroYdesgaste(g, K2); for (const u of [.3, .7]) { hueco(g, K2, 'izq', u - .14, u + .14, 0, 7, '#6E767C'); } pretil(g, K2, '#B8A898'); { const q = P(K2.t + .06, K2.b - .06, 11.4); cajaPx(g, q[0], q[1], .04, .04, 6, '#7E868C'); } // horno de secado
  const F = caras(.5, .4, 12, -.06, .16); sombraCasa(g, F);
  for (const [r, c] of [[F.f, F.a], [F.f, F.b], [F.t, F.b], [F.f, (F.a + F.b) / 2]]) cajaPx(g, ...P(r, c), .03, .03, 12, '#5E6670');
  rellena(g, [P(F.f, F.a), P(F.f, F.b), P(F.t, F.b), P(F.t, F.a)], '#C8A878', null); g.fillStyle = 'rgba(230,200,140,.6)'; for (let k = 0; k < 30; k++) { const p = P(F.t + (F.f - F.t) * ((k * 37 % 100) / 100), F.a + (F.b - F.a) * ((k * 61 % 100) / 100)); g.fillRect(p[0], p[1], 1, .5); } // aserrín
  { const B = caras(.3, .1, 3, (F.f + F.t) / 2, (F.a + F.b) / 2); muros(g, B, '#7E868C', null); pretil(g, B, '#8A9094'); const s = P((F.f + F.t) / 2, (F.a + F.b) / 2, 4); g.fillStyle = '#C8CCD0'; g.beginPath(); g.ellipse(s[0], s[1], 2.4, 1.2, 0, 0, 7); g.fill(); } // banco de sierra
  dosAguas(g, F, 3.4, { ...MAT.zinc, sale: .05, hastial: 'rgba(0,0,0,0)' });
  for (let k = 0; k < 4; k++) rollizo(g, ...P(.36 - k * .02, -.36 + k * .01, k * 1.6), 14, 2.2, k % 2 ? '#7A5536' : '#8A5A36');
  for (let k = 0; k < 3; k++) caja(g, .16, .12, 1.4, .3, .1 + k * .002, k * 1.4, '#D8B878');
  if (h === 5) { const m = P(.3, .34); rellena(g, [[m[0] - 3, m[1]], [m[0] + 3, m[1] + 1.6], [m[0] + 3, m[1] - 4], [m[0] - 3, m[1] - 5.6]], '#E7B23C', K.contorno, .3); g.strokeStyle = '#2E3238'; g.lineWidth = .6; g.beginPath(); g.moveTo(m[0] - 3, m[1] - 5.6); g.lineTo(m[0] - 3, m[1] - 11); g.stroke(); }
  else { const c = P(.44, .26); camion(g, c[0], c[1], '#8E2F22', '#8A5A36'); }
}
// Era digital: cementerio parque (sin tapias): prado con lápidas al ras, senderos, árboles, y la sala de velación de
// vidrio con su cruz.
function cementerioParque(g) {
  rellena(g, [P(-.46, -.46), P(-.46, .46), P(.46, .46), P(.46, -.46)], '#86A85E', null);
  g.strokeStyle = '#D8D0BE'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(...P(.46, -.04)); g.lineTo(...P(-.1, -.04)); g.lineTo(...P(-.1, .3)); g.stroke(); // senderos
  for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { const r = -.36 + i * .13, c = -.42 + j * .07; if (c > -.08 && c < .0) continue; const p = P(r, c); rellena(g, [[p[0] - 1.4, p[1]], [p[0], p[1] + .7], [p[0] + 1.4, p[1]], [p[0], p[1] - .7]], '#C8C4BC', 'rgba(60,60,50,.4)', .2); if ((i + j) % 3 === 0) { g.fillStyle = ['#E04A5A', '#F2D04A', '#F4F1E8'][j % 3]; g.beginPath(); g.arc(p[0] + .6, p[1] - .4, .5, 0, 7); g.fill(); } }
  const S2 = caras(.3, .24, 9, .16, .26); sombraCasa(g, S2); muros(g, S2, '#ECEAE4', null); cortina(g, S2, 'izq', 1, 9, '#E8E6DE'); cortina(g, S2, 'der', 1, 9, '#E8E6DE');
  { const R = caras(.38, .32, 1.2, .16, .26, 9); rellena(g, [P(R.f, R.a, 10.2), P(R.f, R.b, 10.2), P(R.t, R.b, 10.2), P(R.t, R.a, 10.2)], '#F4F2EC', 'rgba(50,50,50,.35)', .3); rellena(g, R.izq, '#D8D4CC', null); rellena(g, R.der, '#B8B4AC', null); }
  { const c = P(.06, .36, 0); cajaPx(g, c[0], c[1], .02, .02, 16, '#F4F2EC'); cajaPx(g, c[0], c[1] - 11, .1, .02, 1.4, '#F4F2EC'); } // cruz blanca
  for (const [r, c] of [[-.3, .3], [.3, -.36], [-.42, -.1]]) arbolito(g, ...P(r, c), .8, '#4E7A3A');
  genteM(g, [[.36, .1], [.4, .16]]);
}
// Era digital: planta de tratamiento: tanques rectangulares de sedimentación con agua, filtros, edificio de control
// con fachada de vidrio, tanque elevado y paneles solares.
function plantaAgua(g, h) {
  for (const [r, c] of [[-.26, -.22], [-.02, -.22]]) { const T = caras(.4, .18, 3.4, r, c); muros(g, T, '#C8C4B8', null); const z = 3.4; rellena(g, [P(T.f - .02, T.a + .02, z), P(T.f - .02, T.b - .02, z), P(T.t + .02, T.b - .02, z), P(T.t + .02, T.a + .02, z)], '#6E9EAE', null); g.strokeStyle = 'rgba(230,245,250,.5)'; g.lineWidth = .3; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(...P(T.f - .03, T.a + k * .1, z)); g.lineTo(...P(T.t + .03, T.a + k * .1 + .04, z)); g.stroke(); } baranda(g, T, 'izq', 3.4, '#5E6670', .0); } // sedimentadores
  { const q = P(.3, -.34); for (const dx of [-2.4, 2.4]) { g.strokeStyle = '#7E868C'; g.lineWidth = .7; g.beginPath(); g.moveTo(q[0] + dx, q[1]); g.lineTo(q[0] + dx * .6, q[1] - 16); g.stroke(); } cilindroV(g, q[0], q[1] - 16, 5, 7, '#D8DCDE', { tapa: '#B8BCC0' }); } // tanque elevado
  const C = caras(.34, .3, 13, -.1, .26); sombraCasa(g, C); muros(g, C, '#ECEEEE', '#2F6E8E'); aleroYdesgaste(g, C); cortina(g, C, 'izq', 1, 9, '#2F6E8E', 2.6); vidrio(g, C, 'der', .2, .8, 4, 10); losas(g, C, [11.4], '#E8ECEE', .03, 1.2); pretil(g, C, '#E0E4E6');
  if (h === 5) solares(g, C, 1);
  g.strokeStyle = '#2F6E8E'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(...P(-.1, -.02, 2)); g.lineTo(...P(-.1, .1, 2)); g.stroke();
  letreroAncho(g, C, .2, .8, 10.6, '#2F6E8E', h === 5 ? 'EMPRESA DE ACUEDUCTO' : 'PLANTA DE AGUA');
}
// Era digital: batallón moderno: edificio de mando de dos pisos de concreto con losas, muro perimetral con garitas,
// domo del radar, helipuerto con helicóptero y vehículos.
function batallonModerno(g) {
  const F = caras(.56, .34, 20, -.22, -.12); sombraCasa(g, F); muros(g, F, '#B8B48E', '#4E5A34'); aleroYdesgaste(g, F);
  losas(g, F, [10], '#C8C4A0', .05, 1.4); filaVentanas(g, F, 'izq', 2, 10, [.15, .38, .62, .85], .14, '#C8C4A0', { visera: true }); vidrio(g, F, 'der', .2, .8, 3, 8); vidrio(g, F, 'der', .2, .8, 13, 18); pretil(g, F, '#B8B48E');
  { const q = P(F.t + .12, F.b - .12, F.H + 2.4); g.fillStyle = '#F2F2EE'; g.beginPath(); g.arc(q[0], q[1] - 4, 5, Math.PI, 0); g.lineTo(q[0] + 5, q[1] - 2); g.lineTo(q[0] - 5, q[1] - 2); g.closePath(); g.fill(); g.strokeStyle = 'rgba(80,80,80,.4)'; g.lineWidth = .3; g.stroke(); g.fillStyle = 'rgba(0,0,0,.1)'; g.beginPath(); g.arc(q[0] + 1, q[1] - 4, 4.4, -.2, .8); g.fill(); } // radar
  const H = caras(.36, .36, .4, .18, .24); rellena(g, [P(H.f, H.a, .4), P(H.f, H.b, .4), P(H.t, H.b, .4), P(H.t, H.a, .4)], '#6E7266', null); helipuerto(g, H);
  { const c = P(.18, .24, 1.6); rellena(g, [[c[0] - 7, c[1] - 1], [c[0] + 5, c[1] + 3], [c[0] + 6, c[1] + 1], [c[0] - 5, c[1] - 3]], '#4E5A34', 'rgba(20,20,20,.5)', .3); rellena(g, [[c[0] - 3, c[1] - 1], [c[0] + 3, c[1] + 1.6], [c[0] + 3, c[1] - 3], [c[0] - 2, c[1] - 4.4]], '#5E6A44', 'rgba(20,20,20,.5)', .3); g.strokeStyle = '#2E3228'; g.lineWidth = .5; g.beginPath(); g.moveTo(c[0] - 12, c[1] - 6); g.lineTo(c[0] + 12, c[1] - 2); g.stroke(); } // helicóptero
  g.strokeStyle = '#8A8676'; for (const [p, q] of [[P(.48, -.48), P(.48, .48)], [P(-.48, .48), P(.48, .48)]]) { rellena(g, [p, q, [q[0], q[1] - 4], [p[0], p[1] - 4]], '#C8C4A8', 'rgba(60,60,40,.4)', .3); }
  for (const [r, c] of [[.48, -.48], [.48, .48]]) { const G = caras(.1, .1, 9, r, c); muros(g, G, '#B8B48E', null); hueco(g, G, 'izq', .1, .9, 5.6, 7.6, '#2E2A28'); pretil(g, G, '#A8A47E'); }
  for (let k = 0; k < 4; k++) soldadoM(g, ...P(.08, -.36 + k * .08));
  const b = P(.0, -.46); bandera(g, b[0], b[1], 26, TRICOLOR);
}
// Era digital: teatro con caja escénica alta, vestíbulo de vidrio de doble altura con marquesina y carteleras.
function teatroModerno(g) {
  const C = caras(.4, .36, 34, -.22, .12); sombraCasa(g, C); muros(g, C, '#8A3A2E', null); aleroYdesgaste(g, C); g.save(); for (const cara of ['izq', 'der']) { poli(g, C[cara]); g.clip(); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = .4; for (let z = 3; z < 34; z += 3) { g.beginPath(); g.moveTo(...C.en(cara, 0, z)); g.lineTo(...C.en(cara, 1, z)); g.stroke(); } } g.restore(); pretil(g, C, '#9A4A3E'); // caja escénica de lámina vino tinto
  const S2 = caras(.6, .42, 18, .1, -.04); sombraCasa(g, S2); muros(g, S2, '#2E2A28', null); cortina(g, S2, 'izq', 2, 9, '#2E2A28'); cortina(g, S2, 'der', 2, 9, '#2E2A28'); pretil(g, S2, '#E8E4DA'); // vestíbulo
  marquesina(g, S2, .06, .94, 9, .14, '#E8E4DA', false);
  letreroTecho(g, S2, 'TEATRO', '#E8C23A', .15, .85);
  for (const c of [-.4, .36]) { const p = P(.44, c); cilindroV(g, p[0], p[1], 1.8, 9, '#E8E4DA', { tapa: '#C8C4BA' }); rellena(g, [[p[0] - 1.5, p[1] - 2], [p[0] + 1.5, p[1] - 1.2], [p[0] + 1.5, p[1] - 7.4], [p[0] - 1.5, p[1] - 8.2]], c < 0 ? '#C0392B' : '#2F5D8A', null); } // carteleras
  genteM(g, [[.36, -.2], [.4, -.14], [.34, .12], [.42, .2]]);
}
// Era digital: el estadio con cubierta sobre la tribuna de fondo y pantalla gigante.
function estadioModerno(g) {
  estadioN(g, 3);
  const z = 24, sup = [-.6, -.2, .2, .6];
  for (const c of sup) { const p = P(-.76, c); g.strokeStyle = '#8A8E92'; g.lineWidth = 1; g.beginPath(); g.moveTo(...p); g.lineTo(...P(-.76, c, z)); g.stroke(); g.lineWidth = .5; g.beginPath(); g.moveTo(...P(-.76, c, z)); g.lineTo(...P(-.38, c, z - 3)); g.stroke(); }
  rellena(g, [P(-.78, -.74, z), P(-.78, .74, z), P(-.36, .74, z - 3), P(-.36, -.74, z - 3)], 'rgba(235,238,240,.92)', 'rgba(60,64,70,.5)', .4);
  rellena(g, [P(-.36, -.74, z - 3), P(-.36, .74, z - 3), P(-.36, .74, z - 4.4), P(-.36, -.74, z - 4.4)], '#B8BCC0', null);
  { const p = P(.0, -.76); for (const dc of [-.08, .08]) { g.strokeStyle = '#5E6266'; g.lineWidth = .8; g.beginPath(); g.moveTo(...P(0, -.76 + dc)); g.lineTo(...P(0, -.76 + dc, 22)); g.stroke(); } rellena(g, [P(0, -.88, 14), P(0, -.64, 14), P(0, -.64, 24), P(0, -.88, 24)], '#1E2226', 'rgba(20,20,20,.7)', .4); rellena(g, [P(0, -.86, 15), P(0, -.66, 15), P(0, -.66, 23), P(0, -.86, 23)], '#3E8A4A', null); g.fillStyle = '#F4F1E8'; void p; const t = P(0, -.76, 19); g.font = 'bold 2.2px sans-serif'; g.textAlign = 'center'; g.fillText('2 - 1', t[0], t[1]); } // pantalla
}
// La sede de gobierno moderna: losas que salen, pilares en la planta baja, marquesina; en la era digital, fachada de
// vidrio y paneles solares.
function sedeModerna2(g, muro, zocalo) {
  const F = caras(.84, .56, 34, -.04);
  sombraCasa(g, F); muros(g, F, muro, zocalo); aleroYdesgaste(g, F);
  if (HIST >= 5) { cortina(g, F, 'izq', 3, 11.3, muro, 0); cortina(g, F, 'der', 3, 11.3, muro, 0); pilares(g, F, 'izq', [.2, .4, .6, .8], LUZ(muro, .1), .012, .05, 11.3, 34); }
  else { pilares(g, F, 'izq', [0, .2, .4, .6, .8, 1], LUZ(muro, .12), .02, .03); filaVentanas(g, F, 'izq', 3, 11.3, [.1, .3, .5, .7, .9], .14, muro, { visera: true, aires: HIST === 4 }); filaVentanas(g, F, 'der', 3, 11.3, [.25, .75], .3, muro, {}); }
  losas(g, F, [11.3, 22.6], LUZ(muro, .1), .04, 1.4);
  puerta(g, F, 'izq', .5, .2, 8, '#4E7FA0', false); marquesina(g, F, .3, .7, 9.6, .16, LUZ(muro, .1));
  pretil(g, F, muro); if (HIST >= 5) solares(g, F, 2); else cuartoTecho(g, F, F.t + .12, F.b - .16, .2, .14, 5, muro);
  return F;
}

// ---------- Universidad en las seis épocas (Juan: «parece de todo menos una universidad») ----------
// Lo que la hace reconocible: el claustro o el campus (varias alas alrededor de un patio o un prado), el pórtico de
// columnas con frontón, la torre del reloj, la portería con el nombre y los estudiantes con libros.
function estudiantesU(g, pts, h) {
  const ropas = h <= 1 ? ['#2A2624', '#3A3430', '#2A2624'] : h === 2 ? ['#3E4A5E', '#E8E4DA', '#5E4A3A', '#2F3E5A'] : ['#2F5D8A', '#C0392B', '#E8C23A', '#3E6B4A', '#E8E4DA', '#7A4E8A'];
  pts.forEach(([r, c], k) => { const q = P(r, c); g.save(); g.translate(q[0], q[1]); g.scale(.72, .72); const p = [0, 0]; personaM(g, p[0], p[1], ropas[k % ropas.length], h <= 1 && k % 2 ? '#1E1A18' : null, ['#C98E62', '#A8704A', '#8A5A3A'][k % 3]); g.fillStyle = ['#8E2F22', '#2F5D8A', '#3E6B4A'][k % 3]; g.fillRect(p[0] + 1.2, p[1] - 6.4, 1.6, 2); g.fillStyle = '#F4F1E8'; g.fillRect(p[0] + 1.3, p[1] - 6.3, .3, 1.8); g.restore(); }); // con su libro (a la escala de la gente del mapa)
}
// Pórtico de columnas con frontón sobre la fachada izq (de u0 a u1), con escalinata.
function porticoU(g, F, u0, u1, n, alto, col, frontis = true) {
  const e = .09, a = F.a + (F.b - F.a) * u0, b = F.a + (F.b - F.a) * u1, f = F.f, Z = F.z0;
  for (let k = 0; k < 3; k++) rellena(g, [P(f + e + .05 - k * .02, a - .03, Z + k * .9), P(f + e + .05 - k * .02, b + .03, Z + k * .9), P(f + e + .05 - k * .02, b + .03, Z + k * .9 + .9), P(f + e + .05 - k * .02, a - .03, Z + k * .9 + .9)], LUZ(col, .1 - k * .03), 'rgba(60,50,40,.35)', .25); // escalinata
  rellena(g, [P(f, a, Z + alto), P(f, b, Z + alto), P(f + e, b, Z + alto), P(f + e, a, Z + alto)], SOM(col, .2), null); // sombra del techo del pórtico
  for (let k = 0; k <= n; k++) { const c = a + (b - a) * k / n; cajaPx(g, ...P(f + e - .02, c, Z + 2.7), .045, .045, alto - 2.7, LUZ(col, .06), { izq: LUZ(col, .16), borde: 'rgba(60,50,40,.3)' }); }
  rellena(g, [P(f + e, a, Z + alto), P(f + e, b, Z + alto), P(f + e, b, Z + alto + 2.4), P(f + e, a, Z + alto + 2.4)], LUZ(col, .1), 'rgba(60,50,40,.4)', .3); // entablamento
  rellena(g, [P(f, b, Z + alto), P(f + e, b, Z + alto), P(f + e, b, Z + alto + 2.4), P(f, b, Z + alto + 2.4)], SOM(col, .2), null);
  if (frontis) { const m = (a + b) / 2; rellena(g, [P(f + e, a, Z + alto + 2.4), P(f + e, b, Z + alto + 2.4), P(f + e, m, Z + alto + 2.4 + (b - a) * 14)], LUZ(col, .14), 'rgba(60,50,40,.45)', .35); rellena(g, [P(f + e, a + .06, Z + alto + 3.2), P(f + e, b - .06, Z + alto + 3.2), P(f + e, m, Z + alto + 2.4 + (b - a) * 11)], SOM(col, .08), null); }
}
// Torre del reloj con cúpula pequeña o remate, sobre el punto (r, c) del techo a la altura z.
function torreReloj(g, r, c, z, alto, col, remate = 'cupula') {
  const T = caras(.14, .14, alto, r, c, z); muros(g, T, col, null); aleroYdesgaste(g, T, 1.2);
  hueco(g, T, 'izq', .25, .75, alto * .25, alto * .55, '#3A2A1E', true); reloj(g, ...T.en('izq', .5, alto * .78), 2.4); reloj(g, ...T.en('der', .5, alto * .78), 2);
  const top = P(r, c, z + alto);
  if (remate === 'cupula') { g.fillStyle = '#B9552F'; g.beginPath(); g.ellipse(top[0], top[1], 4.6, 2.3, 0, Math.PI, 0); g.lineTo(top[0] + 4.6, top[1]); g.quadraticCurveTo(top[0] + 4, top[1] - 6, top[0], top[1] - 7); g.quadraticCurveTo(top[0] - 4, top[1] - 6, top[0] - 4.6, top[1]); g.fill(); g.fillStyle = 'rgba(255,220,180,.35)'; g.beginPath(); g.ellipse(top[0] - 1.6, top[1] - 3.6, 1.2, 2.2, -.3, 0, 7); g.fill(); g.strokeStyle = '#5A3A22'; g.lineWidth = .5; g.beginPath(); g.moveTo(top[0], top[1] - 7); g.lineTo(top[0], top[1] - 10); g.stroke(); }
  else pretil(g, T, col);
  return T;
}
// Portería con el nombre: dos pilares y el dintel con letras, de c0 a c1 sobre la fila r.
// Portería de entrada (pedido de Juan: antes eran tres rectángulos mal puestos). Dos pilares de mampostería con
// zócalo, cornisa y remate de bola, un arco de hierro con el letrero colgado y tapias bajas a los lados; con
// op.rustico, la portada de un parque natural: dos troncos con corteza, travesaño de madera y el letrero tallado
// bajo un tejadillo.
function letreroPorteria(g, a, b, alto, texto, fondo, tinta) {
  rellena(g, [a, b, [b[0], b[1] - alto], [a[0], a[1] - alto]], fondo, 'rgba(40,28,18,.7)', .4);
  poli(g, [[a[0] + .6, a[1] - .5], [b[0] - .6, b[1] - .5], [b[0] - .6, b[1] - alto + .5], [a[0] + .6, a[1] - alto + .5]]); g.strokeStyle = 'rgba(255,240,215,.35)'; g.lineWidth = .3; g.stroke();
  g.save(); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - alto / 2); g.transform(1, (b[1] - a[1]) / (b[0] - a[0]), 0, 1, 0, 0);
  g.font = 'bold 10px Georgia, serif'; const L = Math.abs(b[0] - a[0]) * .86, t = Math.min(alto * .62, 10 * L / g.measureText(texto).width); g.font = `bold ${t}px Georgia, serif`;
  g.fillStyle = tinta; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(texto, 0, .25); g.restore();
}
function porteriaU(g, r, c0, c1, texto, col, alto = 12, op = {}) {
  const w = c1 - c0, ci = c0 + w * .14, cd = c1 - w * .14; // los pilares van un poco adentro: a los lados, tapias
  if (op.rustico) {
    const tronco = c => { const q = P(r, c); sombraPie(g, q[0], q[1], 2.6, 1, .25); cilindroV(g, q[0], q[1], 1.5, alto + 3, '#6B4A2E', { arriba: 1.3 });
      g.strokeStyle = 'rgba(40,26,14,.55)'; g.lineWidth = .3; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(q[0] - 1 + k * .5, q[1] - 1 - k * 2.4); g.lineTo(q[0] - .6 + k * .5, q[1] - 3.6 - k * 2.4); g.stroke(); } };
    tronco(ci); tronco(cd);
    const a = P(r, ci - w * .1, alto + 3), b = P(r, cd + w * .1, alto + 3); // travesaño que sobresale
    g.strokeStyle = '#5A3E26'; g.lineWidth = 2.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); g.strokeStyle = 'rgba(200,160,110,.5)'; g.lineWidth = .6; g.beginPath(); g.moveTo(a[0], a[1] - .7); g.lineTo(b[0], b[1] - .7); g.stroke();
    const s0 = P(r, ci + w * .08, alto - 1.4), s1 = P(r, cd - w * .08, alto - 1.4);
    g.strokeStyle = '#3A3A3A'; g.lineWidth = .3; for (const q of [s0, s1]) { g.beginPath(); g.moveTo(q[0], q[1] - 4.4); g.lineTo(q[0], q[1] + .2); g.stroke(); } // cadenas
    letreroPorteria(g, [s0[0], s0[1] + 1.6], [s1[0], s1[1] + 1.6], 4.4, texto, '#8A6440', '#F2E6CC');
    return;
  }
  // Tapias bajas a los lados, con su caballete.
  for (const [u0, u1] of [[c0, ci], [cd, c1]]) { const F = caras(u1 - u0, .04, 5, r, (u0 + u1) / 2); muros(g, F, col, SOM(col, .3)); rellena(g, [P(F.f + .02, F.a, 5), P(F.f + .02, F.b, 5), P(F.t - .02, F.b, 5), P(F.t - .02, F.a, 5)], SOM(col, .12), 'rgba(50,40,30,.4)', .3); }
  // Pilares: zócalo, fuste, cornisa y bola.
  for (const c of [ci, cd]) { const q = P(r, c); sombraPie(g, q[0], q[1], 3.4, 1.2, .25);
    cajaPx(g, q[0], q[1], .09, .09, 2.2, SOM(col, .15)); cajaPx(g, q[0], q[1], .07, .07, alto - 1.2, col, { z0: 2.2, izq: LUZ(col, .12) });
    cajaPx(g, q[0], q[1], .095, .095, 1.4, LUZ(col, .05), { z0: alto + 1 }); cajaPx(g, q[0], q[1], .05, .05, 1, col, { z0: alto + 2.4 });
    g.fillStyle = SOM(col, .1); g.beginPath(); g.arc(q[0], q[1] - alto - 5, 1.5, 0, 7); g.fill(); g.fillStyle = LUZ(col, .3); g.beginPath(); g.arc(q[0] - .5, q[1] - alto - 5.5, .6, 0, 7); g.fill(); }
  // Arco de hierro con volutas y el letrero colgado.
  const a = P(r, ci, alto + 1), b = P(r, cd, alto + 1), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 1.5];
  g.strokeStyle = '#2E3230'; g.lineWidth = .8; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(m[0], m[1] - 3, ...b); g.stroke();
  g.lineWidth = .4; g.beginPath(); g.moveTo(a[0], a[1] - 1.4); g.quadraticCurveTo(m[0], m[1] - 3.6, b[0], b[1] - 1.4); g.stroke(); // arco doble
  const s0 = P(r, ci + w * .06, alto - 1), s1 = P(r, cd - w * .06, alto - 1);
  letreroPorteria(g, [s0[0], s0[1] + 1], [s1[0], s1[1] + 1], 4, texto, LUZ(col, .2), '#3A2A1E');
}
function prado(g, r0, r1, c0, c1, col = '#8AAE62') {
  rellena(g, [P(r0, c0), P(r0, c1), P(r1, c1), P(r1, c0)], col, null);
  g.strokeStyle = '#D8CDB4'; g.lineWidth = 1.2; const rm = (r0 + r1) / 2, cm = (c0 + c1) / 2; g.beginPath(); g.moveTo(...P(r0, cm)); g.lineTo(...P(r1, cm)); g.moveTo(...P(rm, c0)); g.lineTo(...P(rm, c1)); g.stroke(); // senderos en cruz
}
// Fundación: Colegio Mayor, claustro colonial de una planta con corredor de arcos alrededor del patio, capilla con
// espadaña, pila y naranjo en el patio, portada con el nombre; estudiantes de manteo negro.
// Café: Colegio de San Simón (Ibagué, 1822): el mismo claustro de dos plantas, con galería de balaustres arriba y torre
// del reloj con cúpula.
function claustroU(g, h) {
  const dos = h === 1, H = dos ? 19 : 11, muro = K.cal, zoc = h === 0 ? '#8A6A48' : '#7A2E2A';
  const B = caras(.76, .22, H, -.36, -.06); sombraCasa(g, B); muros(g, B, muro, zoc); aleroYdesgaste(g, B);
  arcada(g, B, 'izq', 6, 0, 7.4, .04, .96, '#4A3A2C');
  if (dos) { balcon(g, B, .04, .96, 10.4, .05, K.maderaLuz); fila(g, B, 'izq', 6, 11.4, .07, 5.6, { carp: K.madera, vent: {} }, .04, .96); fila(g, B, 'der', 2, 11.4, .14, 5.6, { carp: K.madera, vent: {} }); }
  dosAguas(g, B, dos ? 7 : 6, MAT.tejaVieja);
  if (dos) torreReloj(g, -.36, -.06, H + 4, 10, muro, 'cupula');
  const L = caras(.22, .58, H, .05, -.33); sombraCasa(g, L); muros(g, L, muro, zoc); aleroYdesgaste(g, L);
  arcada(g, L, 'der', 4, 0, 7.4, .06, .94, '#4A3A2C'); if (dos) { fila(g, L, 'der', 4, 11.4, .1, 5.6, { carp: K.madera, vent: {} }, .06, .94); } ventana(g, L, 'izq', .5, 4, .3, 5, K.madera, {});
  dosAguasR(g, L, dos ? 6 : 5, MAT.tejaVieja);
  if (!dos) { const C = caras(.18, .22, 16, -.36, .4); sombraCasa(g, C); muros(g, C, muro, zoc); puerta(g, C, 'izq', .5, .3, 8, K.madera); dosAguas(g, C, 5, MAT.tejaVieja); espadana(g, C, .5, 16 + 4, 9); } // capilla
  prado(g, -.2, .34, -.18, .42, h === 0 ? '#A8A06A' : '#8AAE62');
  { const p = P(.07, .12); cilindroV(g, p[0], p[1], 3.4, 2.2, '#C8C0B0', { tapa: '#6E9EAE' }); cilindroV(g, p[0], p[1] - 2.2, .8, 3, '#D8D0C0'); }
  arbolito(g, ...P(-.12, .3), .8, '#4E7A3A'); arbolito(g, ...P(.24, -.06), .75, '#5E8B42');
  estudiantesU(g, [[.14, .02], [.17, .06], [-.04, .2], [.2, .24], [.0, -.06]], h);
  { const T = caras(.4, .04, 5, .44, .2); muros(g, T, muro, zoc); hueco(g, T, 'izq', .3, .7, 0, 4.4, '#3A2A1E', true); rellena(g, [T.en('izq', .26, 5), T.en('izq', .74, 5), T.en('izq', .5, 8)], muro, 'rgba(60,50,40,.4)', .3); } // tapia con portada
  { const T = caras(.04, .4, 5, .2, .44); muros(g, T, muro, zoc); } // tapia del costado
  { const a = P(.44, .08, 9.4), b = P(.44, .32, 9.4); rellena(g, [a, b, [b[0], b[1] - 3], [a[0], a[1] - 3]], '#F2ECE0', 'rgba(60,50,40,.5)', .3); g.save(); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 1.5); g.transform(1, (b[1] - a[1]) / (b[0] - a[0]), 0, 1, 0, 0); g.fillStyle = '#3A2A1E'; g.font = 'bold 1.7px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(dos ? 'COLEGIO DE SAN SIMÓN' : 'COLEGIO MAYOR', 0, .1); g.restore(); } // letrero sobre la portada
  const b = P(.42, -.2); bandera(g, b[0], b[1], 20, h === 0 ? ['#F4F1E8', '#B9442F'] : TRICOLOR);
}
// La Violencia: la Universidad del Tolima (fundada en 1945): edificio blanco de tres pisos con pilastras, pórtico de
// columnas y torre del reloj; un ala de aulas al lado, prado con senderos, palmas, portería con el nombre.
function universidadClasica(g) {
  const B = caras(.78, .26, 24, -.34, -.04); sombraCasa(g, B); muros(g, B, '#EEE8DA', '#7A6A58'); aleroYdesgaste(g, B);
  pilares(g, B, 'izq', [0, .14, .28, .72, .86, 1], '#F6F2E8', .016, .02);
  for (let p = 0; p < 3; p++) for (const u of [.07, .21, .79, .93]) hueco(g, B, 'izq', u - .05, u + .05, 2.6 + p * 7.6, 6.6 + p * 7.6, '#6E94AA');
  for (let p = 0; p < 3; p++) for (const u of [.25, .5, .75]) hueco(g, B, 'der', u - .1, u + .1, 2.6 + p * 7.6, 6.6 + p * 7.6, '#5E8498');
  hueco(g, B, 'izq', .4, .6, 0, 9, '#4A3A2C', true); pretil(g, B, '#E4DED0');
  porticoU(g, B, .32, .68, 4, 15, '#F2ECE0');
  torreReloj(g, -.4, -.04, 26.4, 12, '#F4F0E6', 'plano');
  const L = caras(.22, .46, 16, .12, -.37); sombraCasa(g, L); muros(g, L, '#EEE8DA', '#7A6A58'); aleroYdesgaste(g, L); for (let p = 0; p < 2; p++) for (const u of [.2, .5, .8]) hueco(g, L, 'der', u - .1, u + .1, 2.6 + p * 7.6, 6.6 + p * 7.6, '#6E94AA'); pretil(g, L, '#E4DED0');
  prado(g, -.08, .46, -.22, .46);
  for (const [r, c] of [[-.12, .42], [.42, -.18]]) arbolito(g, ...P(r, c), .85, '#4E7A3A');
  estudiantesU(g, [[.1, .06], [.13, .1], [.2, .24], [.04, .3], [.26, .0]], 2);
  porteriaU(g, .47, .12, .42, 'UNIVERSIDAD DEL TOLIMA', '#E8E2D4');
  const b = P(-.4, -.04, 46); bandera(g, b[0], b[1], 10, TRICOLOR);
}

// ---------- Universidad baja y verde para las épocas modernas (aprobada por Juan) ----------
// Edificios de 2 y 3 pisos alrededor de un prado grande con árboles, corredores cubiertos que los unen, auditorio con
// cubierta plegada (años 60), y nada de torres.
function samán(g, r, c, s = 1) { arbolito(g, ...P(r, c), 1.15 * s, '#4E7A3A'); }
function corredorCubierto(g, r0, c0, r1, c1, col = '#E2DCCE') { // marquesina larga sobre columnas, de (r0,c0) a (r1,c1)
  const n = Math.max(2, Math.round(Math.hypot(r1 - r0, c1 - c0) / .1)), z = 7;
  for (let k = 0; k <= n; k++) { const r = r0 + (r1 - r0) * k / n, c = c0 + (c1 - c0) * k / n; cajaPx(g, ...P(r, c), .025, .025, z, '#D8D2C4', { izq: '#E8E2D4' }); }
  const dr = (c1 - c0) ? .06 : 0, dc = (r1 - r0) ? .06 : 0;
  rellena(g, [P(r0 - dr, c0 - dc, z + 1.4), P(r1 - dr, c1 - dc, z + 1.4), P(r1 + dr, c1 + dc, z + 1.4), P(r0 + dr, c0 + dc, z + 1.4)], LUZ(col, .1), 'rgba(60,50,40,.4)', .3);
  rellena(g, [P(r0 + dr, c0 + dc, z), P(r1 + dr, c1 + dc, z), P(r1 + dr, c1 + dc, z + 1.4), P(r0 + dr, c0 + dc, z + 1.4)], SOM(col, .12), null);
}
function bloqueAulas(g, w, d, pisos, r0, c0, h) { // aulas de ladrillo a la vista con losas de concreto y ventanas corridas
  const H = pisos * 8.4, F = caras(w, d, H, r0, c0); sombraCasa(g, F);
  const verde = h === 5;
  muros(g, F, verde ? '#ECE8DE' : K.ladrillo, null, { ladrillo: !verde }); aleroYdesgaste(g, F);
  for (let p = 0; p < pisos; p++) for (const cara of ['izq', 'der']) vidrio(g, F, cara, .05, .95, p * 8.4 + 2.6, p * 8.4 + 6.6, { montantes: cara === 'izq' ? Math.round(w * 14) : Math.round(d * 14) });
  if (verde) for (const cara of ['izq', 'der']) { g.save(); poli(g, F[cara]); g.clip(); g.strokeStyle = cara === 'izq' ? '#B88A5A' : '#8E6A44'; g.lineWidth = .6; const n = Math.round((cara === 'izq' ? w : d) * 50); for (let k = 0; k < n; k++) { const u = (k + .5) / n; if (k % 3 === 0) continue; g.beginPath(); g.moveTo(...F.en(cara, u, 2.4)); g.lineTo(...F.en(cara, u, H - .6)); g.stroke(); } g.restore(); } // lamas de madera
  losas(g, F, Array.from({ length: pisos - 1 }, (_, k) => (k + 1) * 8.4), verde ? '#F2F0EA' : '#E8E2D4', .03, 1.3);
  if (verde) { pretil(g, F, '#E8E6DE'); const z = F.H + 2.4; rellena(g, [P(F.f - .03, F.a + .03, z), P(F.f - .03, F.b - .03, z), P(F.t + .03, F.b - .03, z), P(F.t + .03, F.a + .03, z)], '#7EA05A', null); for (let k = 0; k < Math.round(w * 10); k++) arbolito(g, ...P(F.t + .06 + (k % 2) * (d - .12), F.a + .06 + k * .1, z), .3, '#5E9A52'); } // techo verde
  else dosAguas(g, F, 4, { ...ETERNIT, sale: .04, hastial: '#D8D2C4' });
  return F;
}
function auditorioPlegado(g, w, d, r0, c0, col = '#E8E2D4') { // muros bajos y cubierta plegada en zigzag (años 60)
  const F = caras(w, d, 8, r0, c0); sombraCasa(g, F); muros(g, F, col, SOM(col, .3)); aleroYdesgaste(g, F); hueco(g, F, 'izq', .35, .65, 0, 6, '#4A4E52');
  const n = 5, z = 8, e = .04; for (let k = 0; k < n; k++) { const c0b = F.a - e + (F.b - F.a + 2 * e) * k / n, c1b = F.a - e + (F.b - F.a + 2 * e) * (k + 1) / n, cm = (c0b + c1b) / 2;
    rellena(g, [P(F.f + e, c0b, z), P(F.f + e, cm, z + 4), P(F.t - e, cm, z + 4), P(F.t - e, c0b, z)], LUZ(col, .12), 'rgba(60,50,40,.35)', .3);
    rellena(g, [P(F.f + e, cm, z + 4), P(F.f + e, c1b, z), P(F.t - e, c1b, z), P(F.t - e, cm, z + 4)], SOM(col, .14), 'rgba(60,50,40,.35)', .3);
    rellena(g, [P(F.f + e, c0b, z), P(F.f + e, cm, z + 4), P(F.f + e, c1b, z)], SOM(col, .05), 'rgba(60,50,40,.4)', .3); }
  letreroAncho(g, F, .15, .85, 7, '#7A4E2E', 'AUDITORIO');
}
function universidadVerde(g, h) {
  rellena(g, [P(-.48, -.48), P(-.48, .48), P(.48, .48), P(.48, -.48)], '#8AB062', null); // todo el campus es prado
  { g.strokeStyle = '#D8CDB4'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(...P(.48, .3)); g.lineTo(...P(.06, .06)); g.lineTo(...P(-.12, .06)); g.moveTo(...P(.06, .06)); g.lineTo(...P(.06, -.2)); g.stroke(); } // senderos
  // fondo: bloque largo de aulas; izquierda: bloque de laboratorios; unidos por un corredor cubierto
  const A = bloqueAulas(g, .56, .18, h === 5 ? 2 : 3, -.39, .1, h);
  const B = bloqueAulas(g, .18, .3, 2, -.1, -.39, h);
  corredorCubierto(g, -.22, -.29, -.22, -.17, h === 5 ? '#C8A878' : '#E2DCCE');
  if (h === 4) { const Lp = (u, z) => A.en('izq', u, z); rellena(g, [Lp(.55, .8), Lp(.95, .8), Lp(.95, 7.6), Lp(.55, 7.6)], '#E8D49A', null); rellena(g, [Lp(.55, .8), Lp(.72, .8), Lp(.66, 7.6), Lp(.55, 7.6)], '#B9442F', null); rellena(g, [Lp(.8, .8), Lp(.95, .8), Lp(.95, 7.6), Lp(.86, 7.6)], '#2F6E8E', null); const s = Lp(.76, 4.2); g.fillStyle = '#F2C531'; g.beginPath(); g.arc(s[0], s[1], 2, 0, 7); g.fill(); // mural
    const a = A.en('izq', .1, 22), b = A.en('izq', .5, 22); rellena(g, [a, b, [b[0], b[1] + 4.4], [a[0], a[1] + 4.4]], '#F4F1E8', 'rgba(60,40,30,.4)', .3); g.save(); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 2.2); g.transform(1, (b[1] - a[1]) / (b[0] - a[0]), 0, 1, 0, 0); g.fillStyle = '#B9442F'; g.font = 'bold 1.8px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('EDUCACIÓN PÚBLICA', 0, 0); g.restore(); }
  if (h === 5) { const Bi = caras(.26, .24, 11, .32, -.34); sombraCasa(g, Bi); muros(g, Bi, '#ECEEEE', null); cortina(g, Bi, 'izq', 1, 11, '#B88A5A'); cortina(g, Bi, 'der', 1, 11, '#B88A5A'); pretil(g, Bi, '#E0E4E6'); letreroAncho(g, Bi, .1, .9, 9.4, '#3E6B4A', 'BIBLIOTECA');
    { const p = [P(-.12, .26, 7), P(-.12, .44, 7), P(.02, .44, 7), P(.02, .26, 7)]; for (const q of [P(-.12, .26), P(-.12, .44), P(.02, .44), P(.02, .26)]) cajaPx(g, q[0], q[1], .02, .02, 7, '#8A8E92'); rellena(g, p, '#2C4A6E', 'rgba(30,40,55,.7)', .3); g.strokeStyle = 'rgba(140,180,215,.5)'; g.lineWidth = .25; for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(...P(-.12, .26 + k * .036, 7)); g.lineTo(...P(.02, .26 + k * .036, 7)); g.stroke(); } } } // biblioteca de vidrio y pérgola solar
  else auditorioPlegado(g, .28, .24, .32, -.34, h === 4 ? '#DCD4C4' : '#E8E2D4');
  // árboles grandes alrededor del prado
  for (const [r, c, s] of h === 5 ? [[.16, .44, .75], [.36, .44, .7]] : [[-.1, .42, .75], [.16, .44, .75], [.36, .44, .7]]) samán(g, r, c, s);
  // estudiantes en el prado: grupos sentados y caminando
  estudiantesU(g, h === 4 ? [[.1, .04], [.13, .08], [.07, .1], [.2, .2], [.0, .0], [.24, .0]] : [[.1, .04], [.13, .08], [.2, .2], [.0, .0], [.24, .0]], h);
  if (h === 4) { const p = P(.11, .06); g.strokeStyle = '#5E4A36'; g.lineWidth = .4; g.beginPath(); g.moveTo(p[0] - 3, p[1] - 2); g.lineTo(p[0] - 3, p[1] - 9); g.moveTo(p[0] + 3, p[1]); g.lineTo(p[0] + 3, p[1] - 7); g.stroke(); rellena(g, [[p[0] - 3, p[1] - 9], [p[0] + 3, p[1] - 7], [p[0] + 3, p[1] - 4.6], [p[0] - 3, p[1] - 6.6]], '#F4F1E8', 'rgba(60,40,30,.4)', .3); }
  for (const [r, c] of [[.3, .26], [.0, .2]]) { const q = P(r, c); g.save(); g.translate(q[0], q[1]); g.scale(.6, .6); bancoMadera(g, 0, 0); g.restore(); }
  if (h === 5) for (let k = 0; k < 4; k++) { const p = P(.44, -.04 + k * .04); g.strokeStyle = '#3A3E42'; g.lineWidth = .4; g.beginPath(); g.ellipse(p[0], p[1] - 1.4, 1.3, 1.3, 0, 0, 7); g.stroke(); } // bicicletas
  porteriaU(g, .48, .2, .4, 'UNIVERSIDAD', h === 5 ? '#B88A5A' : '#D8D2C4', 9);
  const b = P(.06, .46); bandera(g, b[0], b[1], 22, TRICOLOR);
}

// ---------- Obras de varias casillas (estadio, universidad y cuartel de 2×2; cementerio de 1×2) ----------
// El centro del dibujo es el centro de su huella: en 2×2, filas y columnas van de -1 a 1. Solo se dibujan las épocas en
// que la obra se puede construir (regla aprobada por Juan); las anteriores usan la primera que hay.
const chico = (g, r, c, fn, s = .72) => { const q = P(r, c); g.save(); g.translate(q[0], q[1]); g.scale(s, s); fn(0, 0); g.restore(); };
const soldadoG = (g, r, c) => chico(g, r, c, (x, y) => soldadoM(g, x, y));
function cipresG(g, r, c, s = 1) { const q = P(r, c); g.save(); g.translate(q[0], q[1]); g.scale(s, s); g.fillStyle = 'rgba(30,40,25,.25)'; g.beginPath(); g.ellipse(3, .6, 4, 1.4, 0, 0, 7); g.fill(); g.fillStyle = '#5A4430'; g.fillRect(-.6, -3, 1.2, 3); for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? '#2E4A33' : '#3A5A3C'; g.beginPath(); g.ellipse(Math.sin(k) * .4, -6 - k * 3.6, 3.2 - k * .4, 3.6, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(160,200,140,.25)'; g.beginPath(); g.ellipse(-1 + Math.sin(k) * .4, -6.6 - k * 3.6, 1.2, 1.6, 0, 0, 7); g.fill(); } g.restore(); }
function sombraHuella(g, R, Cc) { g.save(); g.globalAlpha = .18; g.fillStyle = '#26301E'; poli(g, [P(-R, -Cc), P(-R, Cc), P(R + .06, Cc + .08), P(R + .08, -Cc + .02)]); g.fill(); g.restore(); }

// --- Estadio (Ciudad: desde La Violencia) ---
function estadioGrande(g, h) {
  h = Math.max(2, h);
  const sf = .56, dep = .36, so = sf + dep, filas = h >= 3 ? 6 : 4, d = dep / filas, zc = 1.2;
  const fondo = ['', '', '#BCA67A', '#BDB8AC', '#C9C6BE', '#D8D6D0'][h];
  sombraHuella(g, so, so); caja(g, 2 * so, 2 * so, 1.2, 0, 0, 0, fondo);
  suelo(g, sf, zc, h === 5 ? '#5E9E4E' : '#7FA35C');
  g.save(); for (let k = 0; k < 8; k++) { if (k % 2) continue; rellena(g, [P(-sf + k * sf / 4, -sf, zc), P(-sf + (k + 1) * sf / 4, -sf, zc), P(-sf + (k + 1) * sf / 4, sf, zc), P(-sf + k * sf / 4, sf, zc)], 'rgba(255,255,255,.07)', null); } g.restore(); // franjas del césped
  g.save(); g.strokeStyle = 'rgba(250,245,230,.9)'; g.lineWidth = .6; const L = sf - .05;
  g.beginPath(); g.moveTo(...P(-L, -L, zc)); g.lineTo(...P(-L, L, zc)); g.lineTo(...P(L, L, zc)); g.lineTo(...P(L, -L, zc)); g.closePath(); g.stroke();
  g.beginPath(); g.moveTo(...P(0, -L, zc)); g.lineTo(...P(0, L, zc)); g.stroke(); { const cc = P(0, 0, zc); g.beginPath(); g.ellipse(cc[0], cc[1], 9, 4.5, 0, 0, 7); g.stroke(); }
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(...P(-.22, s * L, zc)); g.lineTo(...P(-.22, s * (L - .16), zc)); g.lineTo(...P(.22, s * (L - .16), zc)); g.lineTo(...P(.22, s * L, zc)); g.stroke(); const a = P(-.07, s * L, zc), b = P(.07, s * L, zc); g.strokeStyle = '#F4F4F0'; g.lineWidth = .9; g.beginPath(); g.moveTo(...a); g.lineTo(a[0], a[1] - 4); g.lineTo(b[0], b[1] - 4); g.lineTo(...b); g.stroke(); g.strokeStyle = 'rgba(250,245,230,.9)'; g.lineWidth = .6; } // áreas y arcos
  g.restore();
  for (const [r, c, col] of [[-.2, -.1, '#C0392B'], [.1, .2, '#C0392B'], [.2, -.2, '#2F5D8A'], [-.1, .25, '#2F5D8A'], [0, .05, '#F4F1E8']]) chico(g, r, c, (x, y) => personaM(g, x, y, col, null), .6); // jugadores
  const cols = h === 2 ? ['#B9B6AE', '#A8A59D'] : h === 5 ? ['#D8D6D0', '#C8C6C0'] : ['#C9C6BE', '#B3B0A8'];
  const asientos = h === 5 ? ['#2F6E9E', '#E8C23A', '#C0392B'] : ['#C0392B', '#E7C76B', '#2D5D72', '#F4F1E6'];
  const gente = (r, c, z, k) => { const q = P(r, c, z); g.fillStyle = asientos[k % asientos.length]; g.globalAlpha = .9; g.beginPath(); g.arc(q[0], q[1] - 1.2, 1, 0, 7); g.fill(); g.globalAlpha = 1; };
  for (let k = filas - 1; k >= 0; k--) { const c = -sf - d * (k + .5), hh = 2.6 * (k + 1); caja(g, d, 2 * so - .02, hh, 0, c, zc - 1.2, cols[k % 2]); for (let j = 0; j < 14; j++) if ((j * 7 + k * 3) % 5) gente(-so + .08 + j * (2 * so - .16) / 13, c + d * .1, zc - 1.2 + hh, j + k * 3); }
  for (let k = filas - 1; k >= 0; k--) { const r = -sf - d * (k + .5), hh = 2.6 * (k + 1); caja(g, 2 * so - .02, d, hh, r, 0, zc - 1.2, cols[(k + 1) % 2]); for (let j = 0; j < 14; j++) if ((j * 5 + k) % 4) gente(r + d * .1, -so + .08 + j * (2 * so - .16) / 13, zc - 1.2 + hh, j + k * 5); }
  if (h >= 4) { const zt = 2.6 * filas + 10; for (const c of [-.8, -.3, .2, .7]) { cajaPx(g, ...P(-so + .03, c), .03, .03, zt, '#8A8E92'); }
    rellena(g, [P(-so - .04, -so, zt), P(-so - .04, so, zt), P(-sf + .02, so, zt - 2), P(-sf + .02, -so, zt - 2)], h === 5 ? 'rgba(236,240,242,.9)' : '#C9C6BE', K.contorno, .4);
    rellena(g, [P(-sf + .02, -so, zt - 2), P(-sf + .02, so, zt - 2), P(-sf + .02, so, zt - 3.2), P(-sf + .02, -so, zt - 3.2)], '#9A9E9C', null);
    if (h === 5) rellena(g, [P(-so, -so - .04, zt), P(-sf + .02, -so - .04, zt - 2), P(-sf + .02, -sf, zt - 2), P(-so, -sf, zt)], 'rgba(226,230,232,.9)', K.contorno, .4); } // cubierta
  // Tribunas bajas de adelante (desde la modernización) o la cerca con arcos (La Violencia).
  if (h >= 3) { for (let k = 1; k >= 0; k--) { const c = sf + d * (k + .5), hh = 2.2 * (k + 1); caja(g, d, 2 * so - .02, hh, 0, c, 0, cols[k % 2]); for (let j = 0; j < 14; j++) if ((j + k) % 3) gente(-so + .08 + j * (2 * so - .16) / 13, c + d * .1, hh, j + k); }
    for (let k = 1; k >= 0; k--) { const r = sf + d * (k + .5), hh = 2.2 * (k + 1); caja(g, 2 * so - .02, d, hh, r, 0, 0, cols[(k + 1) % 2]); for (let j = 0; j < 14; j++) if ((j + 2 * k) % 3) gente(r + d * .1, -so + .08 + j * (2 * so - .16) / 13, hh, j + k * 2); }
    const FR = caras(2 * so, .04, 3, so + .02, 0), FD = caras(.04, 2 * so, 3, 0, so + .02); const col = h === 5 ? '#2F6E9E' : h === 4 ? '#E4E0D6' : '#D8D2C4';
    rellena(g, FR.izq, col); rellena(g, FD.der, SOM(col, .2)); if (h === 4) for (let k = 0; k < 6; k++) { rellena(g, [FR.en('izq', k / 6 + .01, .4), FR.en('izq', (k + 1) / 6 - .01, .4), FR.en('izq', (k + 1) / 6 - .01, 2.6), FR.en('izq', k / 6 + .01, 2.6)], ['#C0392B', '#2F5D8A', '#E8C23A', '#3E8A4A', '#F4F1E8', '#E86A2A'][k], null); } } // vallas publicitarias
  else { const FR = caras(2 * so, .05, 4.4, so, 0, 0); rellena(g, FR.izq, K.ladrillo); hiladas(g, FR); arcada(g, FR, 'izq', 10, 0, 3.4, .04, .96, '#5A4A3C'); const FD = caras(.05, 2 * so, 4.4, 0, so, 0); rellena(g, FD.der, SOM(K.ladrillo, .22)); }
  { const pt = P(so - .02, -.1); rellena(g, [[pt[0] - 7, pt[1] + 1], [pt[0] + 7, pt[1] + 4.5], [pt[0] + 7, pt[1] - 5], [pt[0] - 7, pt[1] - 8.5]], h === 5 ? '#2E3A44' : '#4A3A2C', K.contorno, .4); } // entrada
  if (h >= 3) for (const [r, c] of [[so, so], [so, -so], [-so, so], [-so, -so]]) { const a = P(r, c, 0), b = P(r, c, 34); g.strokeStyle = '#6B6E70'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); rellena(g, [[b[0] - 6, b[1] - 1], [b[0] + 6, b[1] - 1], [b[0] + 6, b[1] - 5], [b[0] - 6, b[1] - 5]], '#F2EEDC', 'rgba(40,40,40,.6)', .4); g.fillStyle = 'rgba(255,250,220,.6)'; for (let k = 0; k < 4; k++) g.fillRect(b[0] - 5 + k * 2.8, b[1] - 4.4, 1.8, 1.4); } // torres de luz
  if (h === 3) { const p = P(-so, 0, 2.6 * filas + 2); rellena(g, [[p[0] - 8, p[1]], [p[0] + 8, p[1] + 4], [p[0] + 8, p[1] - 3], [p[0] - 8, p[1] - 7]], '#2E3228', 'rgba(20,20,20,.6)', .3); g.fillStyle = '#F4F1E8'; g.font = 'bold 2.4px sans-serif'; g.fillText('LOCAL 1  VISIT. 0', p[0] - 7, p[1] - 1.4); } // marcador
  if (h === 5) { const p = P(-so, -so, 2.6 * filas + 6); rellena(g, [[p[0] - 1, p[1] - 12], [p[0] + 14, p[1] - 4.5], [p[0] + 14, p[1] + 3.5], [p[0] - 1, p[1] - 4]], '#14181C', 'rgba(20,20,20,.7)', .4); rellena(g, [[p[0], p[1] - 11], [p[0] + 13, p[1] - 4.5], [p[0] + 13, p[1] + 2.5], [p[0], p[1] - 4]], '#2E6A3A', null); } // pantalla
  const bb = P(so - .04, so - .04); bandera(g, bb[0], bb[1], 26, TRICOLOR);
}

// --- Universidad (Polis: desde la modernización) ---
function universidadGrande(g, h) {
  h = Math.max(3, h);
  sombraHuella(g, .96, .96);
  rellena(g, [P(-.96, -.96), P(-.96, .96), P(.96, .96), P(.96, -.96)], '#8AB062', null);
  g.strokeStyle = '#D8CDB4'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(...P(.96, .66)); g.lineTo(...P(.2, .2)); g.lineTo(...P(-.4, .2)); g.moveTo(...P(.2, .2)); g.lineTo(...P(.2, -.4)); g.moveTo(...P(.2, .2)); g.lineTo(...P(-.2, .72)); g.stroke(); // senderos
  const A = bloqueAulas(g, 1.24, .26, h === 5 ? 2 : 3, -.76, .12, h);
  const B = bloqueAulas(g, .26, .9, h === 5 ? 2 : 3, -.06, -.76, h);
  corredorCubierto(g, -.48, -.6, -.48, -.48, h === 5 ? '#C8A878' : '#E2DCCE');
  if (h === 4) { const Lp = (u, z) => A.en('izq', u, z); rellena(g, [Lp(.55, .8), Lp(.95, .8), Lp(.95, 7.6), Lp(.55, 7.6)], '#E8D49A', null); rellena(g, [Lp(.55, .8), Lp(.7, .8), Lp(.64, 7.6), Lp(.55, 7.6)], '#B9442F', null); rellena(g, [Lp(.82, .8), Lp(.95, .8), Lp(.95, 7.6), Lp(.88, 7.6)], '#2F6E8E', null); const s = Lp(.76, 4.2); g.fillStyle = '#F2C531'; g.beginPath(); g.arc(s[0], s[1], 2.4, 0, 7); g.fill();
    const a = A.en('izq', .08, 22), b = A.en('izq', .45, 22); rellena(g, [a, b, [b[0], b[1] + 4.6], [a[0], a[1] + 4.6]], '#F4F1E8', 'rgba(60,40,30,.4)', .3); g.save(); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 2.3); g.transform(1, (b[1] - a[1]) / (b[0] - a[0]), 0, 1, 0, 0); g.fillStyle = '#B9442F'; g.font = 'bold 2.4px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('EDUCACIÓN PÚBLICA', 0, 0); g.restore(); }
  if (h === 5) { const Bi = caras(.36, .44, 12, -.2, .72); sombraCasa(g, Bi); muros(g, Bi, '#ECEEEE', null); cortina(g, Bi, 'izq', 1, 12, '#B88A5A'); cortina(g, Bi, 'der', 1, 12, '#B88A5A'); pretil(g, Bi, '#E0E4E6'); letreroAncho(g, Bi, .1, .9, 10.4, '#3E6B4A', 'BIBLIOTECA');
    const pr = [[.36, .4], [.36, .72], [.58, .72], [.58, .4]]; for (const [r, c] of pr) cajaPx(g, ...P(r, c), .025, .025, 8, '#8A8E92'); rellena(g, pr.map(([r, c]) => P(r, c, 8)), '#2C4A6E', 'rgba(30,40,55,.7)', .3); g.strokeStyle = 'rgba(140,180,215,.5)'; g.lineWidth = .25; for (let k = 1; k < 8; k++) { g.beginPath(); g.moveTo(...P(.36, .4 + k * .04, 8)); g.lineTo(...P(.58, .4 + k * .04, 8)); g.stroke(); } // pérgola solar
    auditorioPlegado(g, .42, .34, .64, -.62, '#ECE8DE'); }
  else { auditorioPlegado(g, .34, .5, -.16, .72, h === 4 ? '#DCD4C4' : '#E8E2D4'); const Cf = caras(.3, .24, 7, .62, -.62); sombraCasa(g, Cf); muros(g, Cf, '#F2EEE2', '#B9442F'); for (const u of [.25, .75]) hueco(g, Cf, 'izq', u - .12, u + .12, 2.4, 5.6, '#4A3A2C'); dosAguas(g, Cf, 3, { ...ETERNIT, sale: .06, hastial: '#E2DCCE' }); letreroAncho(g, Cf, .1, .9, 6.6, '#B9442F', 'CAFETERÍA'); for (const c of [-.4, -.24]) chico(g, .82, c, (x, y) => { g.fillStyle = '#E8E4DA'; g.beginPath(); g.ellipse(x, y - 3, 3, 1.4, 0, 0, 7); g.fill(); g.fillStyle = '#8A8E92'; g.fillRect(x - .3, y - 3, .6, 3); }, 1); }
  for (const [r, c, s] of [[-.2, .96, .9], [.24, .96, .95], [.66, .96, .85], [.96, .24, .9], [.96, -.24, .85], [.2, -.4, .8], [-.36, .28, .75]]) samán(g, r, c, s);
  estudiantesU(g, h === 4 ? [[.3, .3], [.34, .36], [.26, .4], [.42, .46], [.1, .1], [.5, .06], [.36, -.1], [.6, .3]] : [[.3, .3], [.34, .36], [.42, .46], [.1, .1], [.5, .06], [.36, -.1], [.6, .3]], h);
  if (h === 4) { const p = P(.32, .34); g.strokeStyle = '#5E4A36'; g.lineWidth = .4; g.beginPath(); g.moveTo(p[0] - 3, p[1] - 1); g.lineTo(p[0] - 3, p[1] - 8); g.moveTo(p[0] + 3, p[1] + 1); g.lineTo(p[0] + 3, p[1] - 6); g.stroke(); rellena(g, [[p[0] - 3, p[1] - 8], [p[0] + 3, p[1] - 6], [p[0] + 3, p[1] - 3.6], [p[0] - 3, p[1] - 5.6]], '#F4F1E8', 'rgba(60,40,30,.4)', .3); }
  for (const [r, c] of [[.58, .6], [.1, .44], [.44, -.2]]) chico(g, r, c, (x, y) => bancoMadera(g, x, y), .6);
  if (h === 5) for (let k = 0; k < 6; k++) { const p = P(.9, -.1 + k * .05); g.strokeStyle = '#3A3E42'; g.lineWidth = .4; g.beginPath(); g.ellipse(p[0], p[1] - 1.4, 1.3, 1.3, 0, 0, 7); g.stroke(); }
  porteriaU(g, .97, .38, .86, 'UNIVERSIDAD', h === 5 ? '#B88A5A' : '#D8D2C4', 11);
  const b = P(.6, .96); bandera(g, b[0], b[1], 26, TRICOLOR);
}

// --- Cuartel (Ciudad: desde La Violencia) ---
function cuartelGrande(g, h) {
  h = Math.max(2, h);
  sombraHuella(g, .96, .96);
  rellena(g, [P(-.94, -.94), P(-.94, .94), P(.94, .94), P(.94, -.94)], h === 2 ? '#C8B08A' : '#A8A89C', null); // patio de armas
  const muro = h === 2 ? K.ladrillo : h === 5 ? '#C8C4A8' : '#C8C6BC';
  tapiaBaja(g, [[.94, -.94], [-.94, -.94], [-.94, .94]], h === 2 ? 6 : 4.4, muro); // muro de atrás
  if (h === 2) { // cuartel de ladrillo en L con corredor, techo de teja y torreón
    const A = caras(1.2, .3, 16, -.7, .12); sombraCasa(g, A); muros(g, A, K.ladrillo, '#5A4A3C', { ladrillo: true }); aleroYdesgaste(g, A); arcada(g, A, 'izq', 8, 0, 6, .04, .96, '#3A2E26'); fila(g, A, 'izq', 8, 9, .05, 4.6, { carp: K.madera, vent: {} }, .04, .96); fila(g, A, 'der', 2, 9, .12, 4.6, { carp: K.madera, vent: {} }); dosAguas(g, A, 6, MAT.tejaVieja);
    const B = caras(.3, .8, 16, .1, -.7); sombraCasa(g, B); muros(g, B, K.ladrillo, '#5A4A3C', { ladrillo: true }); aleroYdesgaste(g, B); arcada(g, B, 'der', 5, 0, 6, .04, .96, '#3A2E26'); fila(g, B, 'der', 5, 9, .06, 4.6, { carp: K.madera, vent: {} }, .04, .96); dosAguasR(g, B, 6, MAT.tejaVieja);
    const T = caras(.22, .22, 26, -.7, -.7); muros(g, T, K.ladrillo, null, { ladrillo: true }); hueco(g, T, 'izq', .3, .7, 18, 22, '#2E2A28'); pretil(g, T, '#A8604A'); // torreón
  } else { // barracas largas, galpón y edificio de mando
    for (const [r, c] of [[-.72, .2], [-.38, .2]]) { const Bk = caras(1.1, .22, 9, r, c); sombraCasa(g, Bk); muros(g, Bk, h === 5 ? '#C8C4A8' : '#B9B48A', '#5A5A3A'); aleroYdesgaste(g, Bk); for (let k = 0; k < 8; k++) hueco(g, Bk, 'izq', .06 + k * .118, .14 + k * .118, 3, 6.4, '#3A3E36'); dosAguas(g, Bk, 4, { ...(h === 3 ? ETERNIT : MAT.zinc), sale: .04, hastial: '#B8B48E' }); }
    if (h === 5) { const M = caras(.36, .5, 20, .0, -.7); sombraCasa(g, M); muros(g, M, '#B8B48E', '#4E5A34'); aleroYdesgaste(g, M); losas(g, M, [10], '#C8C4A0', .04, 1.4); filaVentanas(g, M, 'der', 2, 10, [.2, .5, .8], .16, '#C8C4A0', { visera: true }); pretil(g, M, '#B8B48E'); const q = P(M.t + .14, M.a + .12, 22.4); g.fillStyle = '#F2F2EE'; g.beginPath(); g.arc(q[0], q[1] - 4, 5.4, Math.PI, 0); g.lineTo(q[0] + 5.4, q[1] - 2); g.lineTo(q[0] - 5.4, q[1] - 2); g.closePath(); g.fill(); g.strokeStyle = 'rgba(80,80,80,.4)'; g.lineWidth = .3; g.stroke(); } // edificio de mando y radar
    else { const M = caras(.3, .44, 13, .02, -.72); sombraCasa(g, M); muros(g, M, '#C8C4B4', '#4E5A34'); aleroYdesgaste(g, M); fila(g, M, 'der', 3, 4, .1, 5, { carp: '#4E5A34', vent: {} }); pretil(g, M, '#C8C4B4'); }
    { const q = P(-.8, .8); for (const dx of [-3, 3]) { g.strokeStyle = '#6E6E6E'; g.lineWidth = .9; g.beginPath(); g.moveTo(q[0] + dx, q[1]); g.lineTo(q[0] + dx * .5, q[1] - 30); g.stroke(); } caja(g, .1, .1, 4, -.8, .8, 30, '#8A8676'); } // torre de vigilancia
  }
  if (h >= 4) { const H2 = caras(.5, .5, .4, .5, .48); rellena(g, [P(H2.f, H2.a, .4), P(H2.f, H2.b, .4), P(H2.t, H2.b, .4), P(H2.t, H2.a, .4)], '#6E7266', null); helipuerto(g, H2);
    const c = P(.5, .48, 1.6); rellena(g, [[c[0] - 8, c[1] - 1], [c[0] + 6, c[1] + 3.4], [c[0] + 7, c[1] + 1], [c[0] - 6, c[1] - 3.4]], '#4E5A34', 'rgba(20,20,20,.5)', .3); rellena(g, [[c[0] - 3.4, c[1] - 1], [c[0] + 3.4, c[1] + 1.8], [c[0] + 3.4, c[1] - 3.4], [c[0] - 2.2, c[1] - 5]], '#5E6A44', 'rgba(20,20,20,.5)', .3); g.strokeStyle = '#2E3228'; g.lineWidth = .5; g.beginPath(); g.moveTo(c[0] - 14, c[1] - 7); g.lineTo(c[0] + 14, c[1] - 2); g.stroke(); } // helipuerto y helicóptero
  if (h === 4) { trinchera(g, .9, -.5, .1); for (let k = 0; k <= 20; k++) { const a = P(.95, -.95 + k * .095), b = P(.95, -.95 + k * .095, 4); g.strokeStyle = 'rgba(80,80,80,.6)'; g.lineWidth = .3; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } }
  // formación en el patio, mástil y garita de la entrada
  for (let f = 0; f < 3; f++) for (let k = 0; k < 6; k++) soldadoG(g, .12 + f * .1, -.4 + k * .1);
  { const m = P(.5, -.1); g.strokeStyle = '#6E6E6E'; g.lineWidth = .7; g.beginPath(); g.moveTo(...m); g.lineTo(m[0], m[1] - 30); g.stroke(); bandera(g, m[0], m[1], 30, TRICOLOR); }
  { const G = caras(.14, .14, 9, .86, .86); muros(g, G, muro, null); hueco(g, G, 'izq', .1, .9, 5.4, 7.6, '#2E2A28'); pretil(g, G, SOM(muro, .1)); soldadoG(g, .98, .72); }
  if (h >= 3) { const c = P(.7, -.7); camion(g, c[0], c[1], h === 5 ? '#4E5A34' : '#5E6A44', '#4E5A34', false); }
}

// --- Cementerio (1×2: desde la fundación) ---
function cementerioLargo(g, h) {
  const R = .46, Cc = .94; sombraHuella(g, R, Cc);
  if (h === 5) { // cementerio parque: prado con lápidas al ras, senderos, árboles y sala de velación de vidrio
    rellena(g, [P(-R, -Cc), P(-R, Cc), P(R, Cc), P(R, -Cc)], '#86A85E', null);
    g.strokeStyle = '#D8D0BE'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(...P(R, .1)); g.lineTo(...P(-.1, .1)); g.lineTo(...P(-.1, -.9)); g.stroke();
    for (let i = 0; i < 4; i++) for (let j = 0; j < 9; j++) { const r = -.36 + i * .18, c = -.84 + j * .11; if (Math.abs(r + .1) < .06 || (c > .02 && c < .16)) continue; const p = P(r, c); rellena(g, [[p[0] - 1.4, p[1]], [p[0], p[1] + .7], [p[0] + 1.4, p[1]], [p[0], p[1] - .7]], '#C8C4BC', 'rgba(60,60,50,.4)', .2); if ((i + j) % 3 === 0) { g.fillStyle = ['#E04A5A', '#F2D04A', '#F4F1E8'][j % 3]; g.beginPath(); g.arc(p[0] + .6, p[1] - .4, .5, 0, 7); g.fill(); } }
    const S2 = caras(.4, .3, 9, -.1, .66); sombraCasa(g, S2); muros(g, S2, '#ECEAE4', null); cortina(g, S2, 'izq', 1, 9, '#E8E6DE'); cortina(g, S2, 'der', 1, 9, '#E8E6DE'); { const Rf = caras(.5, .4, 1.2, -.1, .66, 9); rellena(g, [P(Rf.f, Rf.a, 10.2), P(Rf.f, Rf.b, 10.2), P(Rf.t, Rf.b, 10.2), P(Rf.t, Rf.a, 10.2)], '#F4F2EC', 'rgba(50,50,50,.35)', .3); rellena(g, Rf.izq, '#D8D4CC', null); rellena(g, Rf.der, '#B8B4AC', null); }
    { const c = P(.3, .4); cajaPx(g, c[0], c[1], .02, .02, 16, '#F4F2EC'); cajaPx(g, c[0], c[1] - 11, .1, .02, 1.4, '#F4F2EC'); }
    for (const [r, c] of [[-.4, -.5], [.36, -.9], [-.4, .3]]) arbolito(g, ...P(r, c), .8, '#4E7A3A');
    genteM(g, [[.36, .1], [.4, .16]]); return;
  }
  rellena(g, [P(-R, -Cc), P(-R, Cc), P(R, Cc), P(R, -Cc)], h === 0 ? '#B8A878' : '#A8A47C', null);
  if (h === 0) { for (let k = 0; k < 14; k++) { const r = -.34 + (k % 3) * .3, c = -.84 + Math.floor(k / 3) * .36 + (k % 2) * .08; cruzMadera(g, ...P(r, c), 1.1); } const q = P(.3, -.8); cruzMadera(g, q[0], q[1], 1.6); for (const [r, c] of [[-.4, -.9], [-.4, .8]]) cipresG(g, r, c, .9); return; }
  const col = h >= 3 ? '#E8E4DA' : '#EDE6D6';
  tapiaBaja(g, [[R, -Cc], [-R, -Cc], [-R, Cc]], 5, col);
  if (h >= 2) boveda(g, -R + .04, -Cc + .06, Cc - .06, 5.4, h >= 4 ? 3 : 2, col); // bóvedas en la tapia del fondo
  { const C2 = caras(.24, .2, 9, -.22, .72); muros(g, C2, K.cal, '#8A6A48'); hueco(g, C2, 'izq', .3, .7, 0, 6.4, '#4A3A2E', true); dosAguas(g, C2, 5, MAT.tejaVieja); cruz(g, ...C2.en('izq', .5, 14.6), .9); } // capilla
  const tumbas = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 7; j++) tumbas.push([-.26 + i * .2, -.84 + j * .2]);
  for (const [r, c] of tumbas) { if (c > .45) continue; if (h === 1) cruzMadera(g, ...P(r, c), .95, '#6E5A46'); else lapida(g, ...P(r, c), h >= 4 ? '#C9C5BC' : '#D8D2C4'); }
  if (h === 3) for (const [r, c] of [[-.1, -.3], [.12, .1]]) { const M = caras(.14, .12, 9, r, c); muros(g, M, '#D8D2C4', null); hueco(g, M, 'izq', .25, .75, 0, 6, '#3A3E42', true); rellena(g, [M.en('izq', 0, 9), M.en('izq', 1, 9), M.en('izq', .5, 12)], '#E8E4DA', 'rgba(60,50,40,.4)', .3); } // mausoleos
  if (h === 4) { const c = P(.1, .3); cajaPx(g, c[0], c[1], .02, .02, 14, '#F4F2EC'); cajaPx(g, c[0], c[1] - 10, .1, .02, 1.4, '#F4F2EC'); for (let k = 0; k < 5; k++) { const v = P(.18, .22 + k * .04); g.fillStyle = '#F4EEDC'; g.fillRect(v[0] - .3, v[1] - 1.6, .6, 1.6); g.fillStyle = '#F2B84A'; g.beginPath(); g.arc(v[0], v[1] - 2, .5, 0, 7); g.fill(); } } // cruz de los desaparecidos con velas
  for (const [r, c, s] of [[-.4, -.92, .95], [-.4, -.4, .85], [.36, -.92, .9]]) cipresG(g, r, c, s);
  // reja o tapia baja de adelante con la portada
  const fr = h >= 3 ? '#3A3E42' : col;
  if (h >= 3) { g.strokeStyle = fr; g.lineWidth = .35; for (let k = 0; k <= 30; k++) { const c = -Cc + k * 2 * Cc / 30, a = P(R, c), b = P(R, c, 4.4); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } g.lineWidth = .6; g.beginPath(); g.moveTo(...P(R, -Cc, 4.4)); g.lineTo(...P(R, Cc, 4.4)); g.stroke(); }
  else tapiaBaja(g, [[R, -Cc], [R, Cc], [-R, Cc]], 3.4, col);
  { const a = P(R, .02, 0), b = P(R, .26, 0); for (const p of [a, b]) cajaPx(g, p[0], p[1], .05, .05, 9, col); rellena(g, [P(R, .02, 9), P(R, .26, 9), P(R, .14, 12)], col, 'rgba(60,50,40,.4)', .3); cruz(g, ...P(R, .14, 12), .7); } // portada
}

// --- Huellas grandes de 2×2: aeropuerto (Polis), Jardín Botánico y Parque de Los Nevados (Ciudad) ---
function genteC(g, pts) { const ropas = ['#2F5D8A', '#C9A86A', '#B9442F', '#3E6B4A', '#E8E4DA']; pts.forEach(([r, c], k) => chico(g, r, c, (x, y) => personaM(g, x, y, ropas[k % ropas.length], null, ['#C98E62', '#A8704A', '#8A5A3A'][k % 3]), .72)); }
function pastoHuella(g, col) { rellena(g, [P(-.96, -.96), P(-.96, .96), P(.96, .96), P(.96, -.96)], col, null); }
function aeropuertoGrande(g, h) {
  h = Math.max(3, h); // sin base verde: se ve el suelo natural del mapa (pedido de Juan)
  // pista a lo largo, al frente
  rellena(g, [P(.24, -.96), P(.24, .96), P(.5, .96), P(.5, -.96)], '#4A4E52', 'rgba(30,30,30,.4)', .3);
  g.strokeStyle = '#F4F1E8'; g.lineWidth = .8; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(...P(.37, -.86)); g.lineTo(...P(.37, .86)); g.stroke(); g.setLineDash([]);
  for (const c0 of [-.92, .82]) for (let k = 0; k < 5; k++) { const r = .27 + k * .045; g.lineWidth = 1; g.beginPath(); g.moveTo(...P(r, c0)); g.lineTo(...P(r, c0 + .08)); g.stroke(); } // umbrales
  for (let k = 0; k <= 16; k++) for (const r of [.25, .49]) { const p = P(r, -.94 + k * .1175); g.fillStyle = k % 2 ? '#F2D04A' : '#F4F1E8'; g.beginPath(); g.arc(p[0], p[1], .6, 0, 7); g.fill(); } // luces de borde
  rellena(g, [P(-.22, -.34), P(-.22, .62), P(.06, .62), P(.06, -.34)], '#6A6E72', 'rgba(30,30,30,.3)', .3); // plataforma
  rellena(g, [P(.06, .12), P(.06, .24), P(.24, .24), P(.24, .12)], '#5A5E62', null); // calle de rodaje
  g.strokeStyle = '#E8C23A'; g.lineWidth = .5; g.beginPath(); g.moveTo(...P(.3, .18)); g.lineTo(...P(-.08, .18)); g.lineTo(...P(-.08, .4)); g.stroke();
  // terminal
  const Te = caras(.86, .26, 11, -.42, .14); sombraCasa(g, Te); muros(g, Te, h === 5 ? '#ECEEEE' : '#E8E4DA', null); aleroYdesgaste(g, Te);
  if (h === 5) { cortina(g, Te, 'izq', 1, 11, '#3E6E8E'); cortina(g, Te, 'der', 1, 11, '#3E6E8E'); const z = 11; for (let k = 0; k < 10; k++) { const c0 = Te.a + (Te.b - Te.a) * k / 10, c1 = Te.a + (Te.b - Te.a) * (k + 1) / 10; rellena(g, [P(Te.f + .04, c0, z), P(Te.f + .04, c1, z), P(Te.t - .04, c1, z + 3.4), P(Te.t - .04, c0, z + 3.4)], k % 2 ? '#D8DCE0' : '#C8CCD0', 'rgba(60,60,60,.35)', .25); } } // cubierta ondulada
  else { pilares(g, Te, 'izq', [0, .2, .4, .6, .8, 1], '#F2EEE6', .016, .03); vidrio(g, Te, 'izq', .03, .97, 2.4, 8.6, { montantes: 14 }); vidrio(g, Te, 'der', .1, .9, 2.4, 8.6, { montantes: 3 }); pretil(g, Te, '#E0DCD0'); }
  marquesina(g, Te, .05, .95, 8.8, .1, h === 5 ? '#D8DCE0' : '#E8E4DA', false);
  letreroTecho(g, Te, 'AEROPUERTO PERALES', '#2F5D8A', .15, .85);
  // torre de control
  { const S0 = caras(.1, .1, 30, -.62, -.66); sombraCasa(g, S0); muros(g, S0, '#E8E4D8', null); for (let z = 4; z < 28; z += 6) hueco(g, S0, 'izq', .3, .7, z, z + 2, '#5E6670');
    const V = caras(.18, .18, 5, -.62, -.66, 30); rellena(g, V.izq, 'rgba(150,200,220,.9)', 'rgba(30,40,50,.6)', .3); rellena(g, V.der, 'rgba(110,160,190,.9)', 'rgba(30,40,50,.6)', .3);
    const R = caras(.22, .22, 1.2, -.62, -.66, 35); rellena(g, [P(R.f, R.a, 36.2), P(R.f, R.b, 36.2), P(R.t, R.b, 36.2), P(R.t, R.a, 36.2)], '#D8D4C8', 'rgba(60,60,60,.4)', .3); rellena(g, R.izq, '#C8C4B8', null); rellena(g, R.der, '#A8A498', null);
    const c = P(-.62, -.66, 36.2); g.strokeStyle = '#6A6E74'; g.lineWidth = .5; g.beginPath(); g.moveTo(...c); g.lineTo(c[0], c[1] - 7); g.stroke(); g.fillStyle = '#E03A2E'; g.beginPath(); g.arc(c[0], c[1] - 7, .6, 0, 7); g.fill(); }
  // hangar y avioneta guardada
  bovedaLamina(g, -.58, .72, .36, .4, 6, 7, h === 5 ? '#B8C4CC' : '#A8B0B4');
  // camión de combustible y manga de viento
  { const c = P(.08, -.12); g.save(); g.translate(c[0], c[1]); g.scale(.6, .6); camion(g, 0, 0, '#E8C23A', '#D8DCDE', false); g.restore(); }
  { const p = P(.6, .9); cajaPx(g, p[0], p[1], .012, .012, 10, '#8A8E92', { borde: null }); for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? '#F4F1E8' : '#E86A2A'; g.beginPath(); g.moveTo(p[0] + k * 2, p[1] - 10 + k * .3); g.lineTo(p[0] + (k + 1) * 2, p[1] - 10 + (k + 1) * .3); g.lineTo(p[0] + (k + 1) * 2, p[1] - 8 - (k + 1) * .1); g.lineTo(p[0] + k * 2, p[1] - 8 - k * .1); g.closePath(); g.fill(); } }
  genteC(g, [[-.1, .3], [-.08, .36]]);
  const b = P(-.3, -.86); bandera(g, b[0], b[1], 22, TRICOLOR);
}
function frailejon(g, r, c, s = 1) {
  const q = P(r, c); g.save(); g.translate(q[0], q[1]); g.scale(s, s);
  g.fillStyle = 'rgba(30,40,25,.22)'; g.beginPath(); g.ellipse(2, .4, 3, 1, 0, 0, 7); g.fill();
  g.fillStyle = '#6E5A40'; g.fillRect(-.9, -8, 1.8, 8); g.fillStyle = '#9A8462'; for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(-.2 + (k % 2 ? .6 : -.6), -1.4 - k * 1.2, 1.5, .8, k % 2 ? .4 : -.4, 0, 7); g.fill(); } // la falda de hojas secas
  for (let k = 0; k < 9; k++) { const a = -Math.PI / 2 + (k - 4) * .34; hojaP(g, 0, -8.4, a, 4.2, .9, k % 2 ? '#A8B48A' : '#C0C8A0', false); } // la roseta lanuda
  g.fillStyle = '#E8C23A'; g.beginPath(); g.arc(.6, -12.4, .7, 0, 7); g.arc(-1.2, -11.8, .6, 0, 7); g.fill(); g.restore();
}
function jardinGrande(g, h) {
  h = Math.max(2, h);
  g.strokeStyle = '#D8CDB4'; g.lineWidth = 2; { const c = P(.1, .1); g.beginPath(); g.ellipse(c[0], c[1], 34, 17, 0, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(...P(.96, .3)); g.lineTo(...P(.5, .3)); g.stroke(); // sendero en anillo
  bovedaLamina(g, -.56, -.12, .9, .4, 7, 8, '#B8DCD4', '#E8ECE8'); // invernadero de vidrio y hierro
  { const c = P(.16, .44); g.fillStyle = '#5E8EA2'; g.beginPath(); g.ellipse(c[0], c[1], 16, 7, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(80,70,50,.5)'; g.lineWidth = .8; g.stroke(); for (let k = 0; k < 8; k++) { g.fillStyle = '#5E8A3E'; g.beginPath(); g.ellipse(c[0] - 10 + k * 3, c[1] - 2 + (k % 3) * 1.6, 1.4, .6, 0, 0, 7); g.fill(); if (k % 3 === 0) { g.fillStyle = '#F4C0D0'; g.beginPath(); g.arc(c[0] - 10 + k * 3, c[1] - 2.6 + (k % 3) * 1.6, .6, 0, 7); g.fill(); } }
    rellena(g, [P(.06, .36, 1.4), P(.06, .52, 1.4), P(.12, .52, 1.4), P(.12, .36, 1.4)], '#8A6A44', 'rgba(50,35,20,.5)', .3); } // laguna con lotos y puentecito
  // Eras de flores (antes tres rectángulos sueltos): canteros ovalados con borde de ladrillo, tierra y matas en flor.
  const flores = ['#E04A5A', '#F2D04A', '#B864C8', '#F08A3A', '#F4F1E8'];
  [[-.3, -.66, 0], [.18, -.7, 1], [.64, -.42, 2]].forEach(([r, c, k]) => { const q = P(r, c), R = mulberry(k * 37 + 5);
    g.fillStyle = 'rgba(30,40,25,.2)'; g.beginPath(); g.ellipse(q[0] + 1.4, q[1] + .7, 8.4, 3.9, 0, 0, 7); g.fill();
    g.fillStyle = '#A0583E'; g.beginPath(); g.ellipse(q[0], q[1], 8.4, 4, 0, 0, 7); g.fill(); g.fillStyle = '#B86A4A'; g.beginPath(); g.ellipse(q[0], q[1] - .6, 8.4, 4, 0, 0, 7); g.fill(); // borde de ladrillo
    g.fillStyle = '#6E5238'; g.beginPath(); g.ellipse(q[0], q[1] - .8, 7.2, 3.3, 0, 0, 7); g.fill(); // tierra
    for (let n = 0; n < 18; n++) { const a = R() * Math.PI * 2, rr = Math.sqrt(R()), x = q[0] + Math.cos(a) * rr * 6.2, y = q[1] - .8 + Math.sin(a) * rr * 2.7;
      for (let h = 0; h < 3; h++) hojaP(g, x, y, -Math.PI / 2 + (h - 1) * .6, 2.2, .7, h % 2 ? '#4E7A3A' : '#6E9A4A', false);
      g.fillStyle = flores[(k + (n % 3 === 0 ? 1 : 0)) % 5]; g.beginPath(); g.arc(x, y - 2.2, .9, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.arc(x - .3, y - 2.5, .35, 0, 7); g.fill(); } });
  for (const [r, c, s] of [[-.1, -.7, .9], [.3, -.6, .8], [-.3, .78, .9], [.72, .74, .85], [-.05, .2, .75]]) arbolito(g, ...P(r, c), s, '#4E7A3A');
  for (const [r, c] of [[.0, -.4], [-.2, .5]]) { const q = P(r, c); g.strokeStyle = '#8A8478'; g.lineWidth = 1; g.beginPath(); g.moveTo(...q); g.lineTo(q[0] + 1, q[1] - 26); g.stroke(); for (let k = 0; k < 7; k++) hojaP(g, q[0] + 1, q[1] - 26, -Math.PI / 2 + (k - 3) * .5, 7, 1.2, k % 2 ? '#5E8B42' : '#7EA05A', false); } // palmas de cera
  { const p = P(.5, .0); cajaPx(g, p[0], p[1], .08, .08, 4, '#B8B0A0', { izq: '#CCC4B4' }); chico(g, .5, .0, (x, y) => personaM(g, x, y - 4 / .8, '#7A5A3A', '#2E2A28'), .8); } // Mutis en su pedestal
  genteC(g, [[.36, .1], [.4, .16], [.66, .3]]);
  porteriaU(g, .97, .1, .5, 'JARDÍN BOTÁNICO MUTIS', '#C8B896', 10);
}
function parqueNevadosGrande(g, h) {
  h = Math.max(2, h);
  for (let k = 0; k < 40; k++) { const r = -.9 + ((k * 29) % 100) / 100 * 1.8, c = -.9 + ((k * 53) % 100) / 100 * 1.8, p = P(r, c); for (let h2 = 0; h2 < 4; h2++) hojaP(g, p[0], p[1], -Math.PI / 2 + (h2 - 1.5) * .35, 2.4, .4, h2 % 2 ? '#B8A86A' : '#9A9A5A', false); } // pajonal del páramo
  { const c = P(.0, .3), forma = (s, dy = 0) => { g.beginPath(); for (let k = 0; k <= 24; k++) { const a = k / 24 * Math.PI * 2, rr = 1 + .12 * Math.sin(a * 3 + 1) + .07 * Math.cos(a * 5); const x = c[0] + Math.cos(a) * 20 * s * rr, y = c[1] + dy + Math.sin(a) * 9 * s * rr; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); };
    g.save(); g.globalAlpha = .35; forma(1.22, .6); g.fillStyle = '#7A6E50'; g.fill(); g.globalAlpha = .55; forma(1.1, .3); g.fillStyle = '#6E6448'; g.fill(); g.restore(); // orilla de turba que se funde con el pajonal
    const gr = g.createRadialGradient(c[0] - 4, c[1] - 1, 2, c[0], c[1], 22); gr.addColorStop(0, '#2A5670'); gr.addColorStop(.7, '#3E7088'); gr.addColorStop(1, '#6E9AA2'); forma(1); g.fillStyle = gr; g.fill();
    g.fillStyle = 'rgba(220,240,250,.32)'; g.beginPath(); g.ellipse(c[0] - 6, c[1] - 2, 8, 1.4, 0, 0, 7); g.ellipse(c[0] + 5, c[1] + 2, 5, .9, 0, 0, 7); g.fill(); // cielo reflejado
    for (let k = 0; k < 14; k++) { const a = .3 + k / 14 * 2.6, x = c[0] + Math.cos(a) * 21, y = c[1] + Math.sin(a) * 9.6; for (let j = 0; j < 3; j++) hojaP(g, x + j * .6, y, -Math.PI / 2 + (j - 1) * .3, 3 + (k % 3), .4, j % 2 ? '#6E7A42' : '#8A8E52', false); } } // juncos de la orilla de adelante
  for (let k = 0; k < 16; k++) { const r = -.5 + ((k * 37) % 100) / 100 * 1.3, c = -.5 + ((k * 61) % 100) / 100 * 1.4; if (Math.hypot(r - .0, c - .3) < .3) continue; frailejon(g, r, c, 1 + ((k * 13) % 5) * .1); }
  for (const [r, c] of [[.4, -.6], [-.2, .7], [.7, .2]]) { const p = P(r, c); rellena(g, [[p[0] - 4, p[1]], [p[0] - 2, p[1] - 3.4], [p[0] + 2, p[1] - 4], [p[0] + 4.4, p[1] - .6], [p[0] + 1, p[1] + 1.4]], '#9A9488', 'rgba(50,45,40,.5)', .3); } // piedras
  for (const [w, col] of [[3.2, 'rgba(200,180,140,.25)'], [1.6, 'rgba(196,176,134,.55)']]) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(...P(.96, .5)); g.quadraticCurveTo(...P(.5, .0), ...P(-.3, -.2)); g.stroke(); } // sendero pisado, de borde suave
  { const Ca = caras(.24, .2, 7, .56, .6); sombraCasa(g, Ca); muros(g, Ca, '#8A6A44', null); hueco(g, Ca, 'izq', .35, .65, 0, 5, '#3A2A1E'); ventana(g, Ca, 'der', .5, 3, .3, 2.6, '#5A3A22', {}); dosAguas(g, Ca, 4, MAT.zinc); letreroAncho(g, Ca, .05, .95, 6.2, '#3E6B4A', 'GUARDAPARQUES'); } // cabaña
  for (const [r, c] of [[.3, .2], [.34, .26]]) chico(g, r, c, (x, y) => { personaM(g, x, y, '#C0392B', null); g.fillStyle = '#2F5D8A'; g.fillRect(x - 2.6, y - 9, 2, 3.4); }, .72); // caminantes con morral
  porteriaU(g, .97, .1, .48, 'PARQUE NACIONAL LOS NEVADOS', '#8A6A44', 9, { rustico: true });
}

// ---------- Detalles pequeños redibujados con volumen (andamio, cimientos, material, ruina, tumba, velas, fuente,
// maleza, chimenea, nave, cargas de las fábricas, ciprés y banderas del régimen) ----------
function sacoV(g, x, y, col, s = 1) { // bulto de fique o costal con volumen: cuerpo, luz arriba a la izquierda, amarre
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = 'rgba(30,24,18,.25)'; g.beginPath(); g.ellipse(1.4, .4, 4.4, 1.4, 0, 0, 7); g.fill();
  g.fillStyle = SOM(col, .18); g.beginPath(); g.ellipse(0, -2.6, 4, 3, 0, 0, 7); g.fill();
  g.fillStyle = col; g.beginPath(); g.ellipse(-.4, -3, 3.4, 2.6, 0, 0, 7); g.fill();
  g.fillStyle = LUZ(col, .25); g.beginPath(); g.ellipse(-1.4, -4, 1.6, 1, -.4, 0, 7); g.fill();
  g.fillStyle = SOM(col, .3); g.beginPath(); g.moveTo(-1, -5.4); g.lineTo(0, -7); g.lineTo(1, -5.4); g.closePath(); g.fill(); // la boca amarrada
  g.strokeStyle = SOM(col, .35); g.lineWidth = .25; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(k, -5); g.lineTo(k * 1.2, -.6); g.stroke(); } // trama del fique
  g.restore();
}
function andamioV(g) {
  const M = '#B89A5A', cols = [[-.42, -.42], [-.42, .42], [.42, .42], [.42, -.42], [0, -.42], [0, .42], [.42, 0]];
  for (const [r, c] of cols) cajaPx(g, ...P(r, c), .025, .025, 52, M, { izq: LUZ(M, .14), borde: 'rgba(60,45,25,.35)' }); // guaduas de pie
  for (const z of [14, 28, 42]) { // plataformas de tablas con su travesaño
    for (const [a, b] of [[[.42, -.42], [.42, .42]], [[-.42, .42], [.42, .42]]]) { const p = P(a[0], a[1], z), q = P(b[0], b[1], z); g.strokeStyle = '#8A6A3A'; g.lineWidth = 1; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); }
    rellena(g, [P(.3, -.42, z + .6), P(.3, .42, z + .6), P(.46, .42, z + .6), P(.46, -.42, z + .6)], '#C8A870', 'rgba(70,50,25,.45)', .3);
    g.strokeStyle = 'rgba(90,65,35,.45)'; g.lineWidth = .25; for (let k = 1; k < 8; k++) { g.beginPath(); g.moveTo(...P(.3, -.42 + k * .105, z + .6)); g.lineTo(...P(.46, -.42 + k * .105, z + .6)); g.stroke(); }
    rellena(g, [P(.46, -.42, z + .6), P(.46, .42, z + .6), P(.46, .42, z - .4), P(.46, -.42, z - .4)], '#A88850', null);
  }
  g.strokeStyle = '#9A7A44'; g.lineWidth = .6; for (const [a, b] of [[P(.42, -.42, 0), P(.42, 0, 28)], [P(.42, 0, 14), P(.42, .42, 42)], [P(-.42, .42, 0), P(.42, .42, 28)]]) { g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } // riostras
  g.strokeStyle = 'rgba(60,45,30,.6)'; g.lineWidth = .3; for (const z of [14, 28, 42]) for (const [r, c] of cols) { const p = P(r, c, z); g.beginPath(); g.arc(p[0], p[1], .7, 0, 7); g.stroke(); } // amarres
}
function cimientosV(g) {
  const L = .46, z = 1.4;
  rellena(g, [P(-L, -L), P(-L, L), P(L, L), P(L, -L)], '#8A7458', null); // tierra removida
  for (const [a, b] of [[[-L + .08, -L + .08], [-L + .08, L - .08]], [[-L + .08, L - .08], [L - .08, L - .08]], [[L - .08, L - .08], [L - .08, -L + .08]], [[L - .08, -L + .08], [-L + .08, -L + .08]], [[0, -L + .08], [0, L - .08]]]) { // vigas de cimiento
    const rr = [a[0], b[0]], cc = [a[1], b[1]], w = .035; const pts = rr[0] === rr[1] ? [P(rr[0] - w, cc[0], z), P(rr[0] - w, cc[1], z), P(rr[0] + w, cc[1], z), P(rr[0] + w, cc[0], z)] : [P(rr[0], cc[0] - w, z), P(rr[1], cc[0] - w, z), P(rr[1], cc[0] + w, z), P(rr[0], cc[0] + w, z)];
    rellena(g, pts, '#B8B2A6', 'rgba(60,55,50,.45)', .3); }
  g.strokeStyle = '#7A4E2E'; g.lineWidth = .35; for (let k = 0; k < 9; k++) { const p = P(-L + .08 + (k % 3) * (L - .08), -L + .08 + Math.floor(k / 3) * (L - .08), z); g.beginPath(); g.moveTo(...p); g.lineTo(p[0], p[1] - 5); g.stroke(); } // hierros de las columnas
  for (const [r, c] of [[-L, -L], [-L, L], [L, L], [L, -L]]) { const p = P(r - .02, c - .02); g.strokeStyle = '#8A6A44'; g.lineWidth = .7; g.beginPath(); g.moveTo(...p); g.lineTo(p[0], p[1] - 5); g.stroke(); } // estacas
  g.strokeStyle = 'rgba(240,240,230,.8)'; g.lineWidth = .25; g.beginPath(); g.moveTo(...P(-L - .02, -L - .02, 4)); g.lineTo(...P(-L - .02, L - .02, 4)); g.lineTo(...P(L - .02, L - .02, 4)); g.stroke(); // el hilo del maestro
}
function materialV(g) {
  for (let f = 0; f < 3; f++) for (let k = 0; k < 4 - f; k++) cajaPx(g, -6 + k * 2.6 + f * 1.3, 1 - f * 1.6, .07, .035, 1.5, '#B5654A', { z0: f * 1.5, izq: '#C4785A', borde: 'rgba(80,40,25,.5)' }); // ladrillos
  for (let k = 0; k < 3; k++) cajaPx(g, 5 - k * .2, -1 + k * .1, .3, .04, .8, '#B89A5A', { z0: k * .8, izq: '#C8AA6A', borde: 'rgba(70,50,25,.45)' }); // tablas
  g.fillStyle = '#C8B48A'; g.beginPath(); g.ellipse(3, 4, 5, 2, 0, Math.PI, 0); g.lineTo(8, 4); g.quadraticCurveTo(3, -1.5, -2, 4); g.fill(); g.fillStyle = 'rgba(255,240,200,.35)'; g.beginPath(); g.ellipse(1.6, 2.4, 1.6, .7, -.3, 0, 7); g.fill(); // arena
  sacoV(g, -8, 4, '#D8D4C8', .7); // cemento
}
function ruinaV(g) {
  const R = mulberry(7);
  for (let k = 0; k < 24; k++) { const p = P((R() - .5) * .8, (R() - .5) * .8); rellena(g, [[p[0] - 1.6, p[1]], [p[0], p[1] - 1], [p[0] + 1.6, p[1] - .2], [p[0] + .4, p[1] + .8]], R() < .5 ? '#B5654A' : '#C8BCA6', 'rgba(60,40,25,.4)', .2); } // escombros
  const muro = (pts, col) => { rellena(g, pts, col, 'rgba(60,45,30,.5)', .35); };
  muro([P(-.3, -.36, 0), P(-.3, .1, 0), P(-.3, .1, 6), P(-.3, -.04, 11), P(-.3, -.2, 8), P(-.3, -.36, 14)], '#E2D6BE'); // muro roto con la cal caída
  muro([P(-.3, .1, 0), P(.1, .1, 0), P(.1, .1, 4), P(-.1, .1, 7), P(-.3, .1, 6)], '#BFB09A');
  for (const [r, c, z] of [[-.2, -.3, 9], [-.24, -.1, 6]]) { const p = P(r, c, z); g.fillStyle = '#B5654A'; g.fillRect(p[0], p[1], 2.2, 1); } // ladrillo a la vista
  g.strokeStyle = '#5A3A22'; g.lineWidth = 1.2; for (const [a, b] of [[P(-.28, -.3, 10), P(.24, .2, 0)], [P(-.28, .06, 6), P(.3, -.2, 0)]]) { g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } // vigas caídas
  for (let k = 0; k < 8; k++) { const p = P(.1 + (k % 4) * .06, -.1 + Math.floor(k / 4) * .12); rellena(g, [[p[0] - 1.6, p[1]], [p[0] + 1.6, p[1] + .8], [p[0] + 1.6, p[1] - .6], [p[0] - 1.6, p[1] - 1.4]], k % 2 ? '#B9552F' : '#A04A2E', 'rgba(60,30,20,.4)', .2); } // tejas
  for (let k = 0; k < 5; k++) hojaP(g, ...P(.3, -.3 + k * .12), -Math.PI / 2 + (k - 2) * .3, 3, .5, '#7E8F4A', false); // maleza
}
function tumbaV(g) { cajaPx(g, 0, 0, .1, .06, 1.2, '#B8B0A0', { izq: '#CCC4B4' }); cajaPx(g, 0, -1.2, .06, .03, 7, '#D8D2C4', { izq: '#E8E2D6' }); const p = [0, -8.2]; g.fillStyle = '#E8E2D6'; g.fillRect(p[0] - 2, p[1] + 1.6, 4, 1); g.fillStyle = '#C04A5A'; g.beginPath(); g.arc(1.8, -.6, .6, 0, 7); g.fill(); }
function velasV(g) {
  for (const [x, y, h] of [[-8, 1, 6], [-4, 3, 4], [0, 0, 7], [4, 2.6, 5], [8, .6, 4.4]]) { cilindroV(g, x, y, .7, h, '#F4EEDC', { tapa: '#FBF6E8' }); g.fillStyle = 'rgba(255,200,90,.35)'; g.beginPath(); g.arc(x, y - h - 1.4, 2.6, 0, 7); g.fill(); g.fillStyle = '#F2B84A'; g.beginPath(); g.ellipse(x, y - h - 1.2, .55, 1.1, 0, 0, 7); g.fill(); g.fillStyle = '#FFF4C8'; g.beginPath(); g.ellipse(x, y - h - .9, .25, .5, 0, 0, 7); g.fill(); }
  for (const [x, y, c] of [[-10, 4, '#E04A5A'], [10, 4, '#F2D04A'], [2, 5, '#F4F1E8']]) { for (let k = 0; k < 5; k++) { g.fillStyle = c; g.beginPath(); g.arc(x + Math.cos(k * 1.26) * .9, y - .6 + Math.sin(k * 1.26) * .5, .6, 0, 7); g.fill(); } hojaP(g, x, y, 0, 2, .5, '#5E8B42', false); }
}
function fuenteV(g) {
  cilindroV(g, 0, 2, 14, 3, '#C8BCA6', { tapa: '#6E9EB4' }); // pila baja con agua
  g.strokeStyle = 'rgba(230,245,250,.5)'; g.lineWidth = .3; for (const r of [4, 8, 11]) { g.beginPath(); g.ellipse(0, -1, r, r / 2, 0, 0, 7); g.stroke(); }
  cilindroV(g, 0, -1, 1.6, 6, '#D8CDB6'); cilindroV(g, 0, -7, 5, 1.4, '#D8CDB6', { tapa: '#7EAEC4' }); cilindroV(g, 0, -8.4, .8, 3, '#E2D8C2');
  g.strokeStyle = 'rgba(220,240,250,.8)'; g.lineWidth = .5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, -11.4); g.quadraticCurveTo(s * 3, -14, s * 4.4, -8.6); g.stroke(); g.beginPath(); g.moveTo(s * 4.6, -8.4); g.quadraticCurveTo(s * 7, -9, s * 8.4, -1.8); g.stroke(); } // chorros
}
function malezaV(g) { const cols = ['#7E8F4A', '#93A052', '#6E7E40', '#A8A060']; for (let k = 0; k < 7; k++) { const x = -7 + k * 2.3, y = (k % 2) * 1.2; for (let h = 0; h < 4; h++) hojaP(g, x, y, -Math.PI / 2 + (h - 1.5) * .4, 3 + (k % 3), .5, cols[(k + h) % 4], false); } }
function chimeneaV(g) {
  cilindroV(g, 0, 0, 4.4, 4, '#A8604A', { tapa: '#8A4E3A' }); cilindroV(g, 0, -4, 3.4, 40, '#B5654A', { arriba: 2.6, tapa: '#2A2220' });
  g.strokeStyle = 'rgba(80,40,25,.35)'; g.lineWidth = .3; for (let z = 7; z < 42; z += 2.2) { g.beginPath(); g.ellipse(0, -z, 3.2 - z * .015, 1, 0, 0, Math.PI); g.stroke(); } // hiladas de ladrillo
  for (const z of [16, 30]) { g.strokeStyle = '#4A4E52'; g.lineWidth = .9; g.beginPath(); g.ellipse(0, -z, 3.2, 1.1, 0, 0, Math.PI); g.stroke(); } // zunchos de hierro
  cilindroV(g, 0, -44, 3.4, 2.2, '#8A4E3A', { tapa: '#1E1A18' }); g.fillStyle = 'rgba(30,24,20,.35)'; g.fillRect(-1.6, -46.6, 3.2, 3); // corona con hollín
}
function naveV(g) {
  const F = caras(.6, .3, 10, 0, 0); sombraCasa(g, F); muros(g, F, '#A7ADB0', '#5E6670'); aleroYdesgaste(g, F, 1.4); for (const u of [.2, .5, .8]) vidrio(g, F, 'izq', u - .1, u + .1, 3, 7.4, { montantes: 2 }); hueco(g, F, 'der', .3, .7, 0, 7, '#4A4E52');
  for (let k = 0; k < 4; k++) { const c0 = F.a + (F.b - F.a) * k / 4, c1 = F.a + (F.b - F.a) * (k + 1) / 4, z = 10; rellena(g, [P(F.f, c0, z), P(F.f, c1, z), P(F.t, c1, z + 5), P(F.t, c0, z + 5)], '#9AA4A8', 'rgba(50,55,60,.5)', .3); rellena(g, [P(F.t, c0, z + 5), P(F.t, c1, z + 5), P(F.t, c1, z), P(F.t, c0, z)], '#8FB8CC', null); } // techo en dientes de sierra
}
function cargaV(g, pr) {
  const sacos = (cols) => cols.forEach(([x, y, c, s]) => sacoV(g, x, y, c, s || 1));
  if (pr === 'trilladora' || pr === 'molino') return sacos([[-5, 2, pr === 'molino' ? '#F2EEE4' : '#A88A5E'], [2, 2, pr === 'molino' ? '#E8E2D6' : '#9C7E54'], [-1.6, -1.6, pr === 'molino' ? '#F4F1EA' : '#B0946A', .9]]);
  if (pr === 'trapiche') { for (const [x, y, z] of [[-5, 1, 0], [0, 1, 0], [5, 1, 0], [-2.4, -.6, 2.2], [2.4, -.6, 2.2]]) cajaPx(g, x, y, .1, .07, 2.2, '#8A5A2E', { z0: z, izq: '#A06A36', top: '#B07A40', borde: 'rgba(60,35,15,.5)' }); return; } // panelas envueltas
  if (pr === 'cigarreria') { for (const [x, y, z] of [[-4, 1, 0], [3, 1, 0], [-.5, -.6, 2.6]]) { cajaPx(g, x, y, .16, .1, 2.6, '#7A5A36', { z0: z, izq: '#8A6A42', top: '#C9A86A', borde: 'rgba(60,35,15,.5)' }); } return; } // cajas de cigarros
  if (pr === 'chocolate') return sacos([[-4, 2, '#5A3A22'], [3, 2, '#6A4A2E'], [-.5, -1.6, '#4E3220', .9]]);
  if (pr === 'textiles') { for (const [x, y, c] of [[-5, 1, '#B9442F'], [0, 1, '#2F5D8A'], [5, 1, '#E8C23A'], [-2.6, -1.6, '#3E8A4A'], [2.6, -1.6, '#F4F1E8']]) { g.save(); g.translate(x, y); cilindroV(g, 0, 0, 2.2, 3, c, { tapa: LUZ(c, .2) }); g.restore(); } return; } // rollos de tela
  if (pr === 'fundicion') { for (const [x, y, z] of [[-5, 1, 0], [0, 1, 0], [5, 1, 0], [-2.5, 1, 1.4], [2.5, 1, 1.4]]) cajaPx(g, x, y, .18, .05, 1.4, '#6E7276', { z0: z, izq: '#8A8E92', top: '#A8ACB0', borde: 'rgba(30,30,30,.5)' }); return; } // lingotes
  sacos([[-3, 2, '#C9A86A'], [3, 2, '#B89A5A']]);
}
function cipresV(g) { cipresG(g, 0, 0, 1.15); }

export function recetasGrandes(e = 1, h = [0, 1, 2, 5][e]) {
  return [
    ['estadioG', 156, 150, 78, 108, g => estadioGrande(g, h)],
    ['universidadG', 156, 150, 78, 108, g => universidadGrande(g, h)],
    ['cuartelG', 156, 150, 78, 108, g => cuartelGrande(g, h)],
    ['cementerioG', 128, 96, 64, 64, g => cementerioLargo(g, h)],
    ['m_aeropuertoG', 156, 150, 78, 108, g => aeropuertoGrande(g, h)],
    ['m_mv_jardinG', 156, 150, 78, 108, g => jardinGrande(g, h)],
    ['m_mv_parqueG', 156, 150, 78, 108, g => parqueNevadosGrande(g, h)],
  ];
}

// ── Lugares de entretenimiento (pedido de Juan): cada uno se dibuja solo en las épocas en que existe; si sigue en pie
// después, conserva el dibujo de su última época (`epocaOcio`).
const EP_OCIO = { chicheria: [0, 2], gallera: [0, 3], kiosco: [1, 5], circo: [1, 3], cine: [2, 5], billar: [2, 5], feria: [3, 5], balneario: [3, 5], centroComercial: [4, 5], discoteca: [4, 5], ecoparque: [5, 5], parqueTematico: [5, 5] };
const epocaOcio = (k, h) => Math.max(EP_OCIO[k][0], Math.min(EP_OCIO[k][1], h));
function patioOcio(g, col = '#CDBF9E', s = .48) {
  g.save(); g.globalAlpha = .18; g.fillStyle = '#26301E'; poli(g, [P(-.5, -.5), P(-.5, .5), P(.56, .58), P(.58, -.46)]); g.fill(); g.restore();
  suelo(g, s, 0, col);
}
// Cuerpo redondo (polígono de n lados) con techo cónico: gallera, kiosco, carpa del circo, carrusel. Las caras se
// sombrean según miren al sol (arriba a la izquierda) y se pintan de atrás hacia adelante.
function redondo(g, r0, c0, rad, H, n, colMuro, op = {}) {
  const pt = (a, rr, z) => P(r0 + rr * Math.sin(a), c0 + rr * Math.cos(a), z), A = k => k / n * Math.PI * 2;
  const luzDe = a => (Math.sin(a) - Math.cos(a)) * .5; // +r (izq) con luz, +c (der) en sombra
  const caraCol = (k, base) => { const a = (A(k) + A(k + 1)) / 2, l = luzDe(a); const c = typeof base === 'function' ? base(k) : base; return l >= 0 ? LUZ(c, l * .16) : SOM(c, -l * .3); };
  if (H > 0) {
    const vis = []; for (let k = 0; k < n; k++) { const a = (A(k) + A(k + 1)) / 2; if (Math.sin(a) + Math.cos(a) > -.05) vis.push(k); }
    vis.sort((x, y) => { const ax = (A(x) + A(x + 1)) / 2, ay = (A(y) + A(y + 1)) / 2; return (Math.sin(ax) + Math.cos(ax)) - (Math.sin(ay) + Math.cos(ay)); });
    for (const k of vis) {
      const q = [pt(A(k), rad, op.z0 || 0), pt(A(k + 1), rad, op.z0 || 0), pt(A(k + 1), rad, (op.z0 || 0) + H), pt(A(k), rad, (op.z0 || 0) + H)];
      rellena(g, q, caraCol(k, colMuro), 'rgba(50,34,22,.45)', .3);
      if (op.cara) op.cara(k, q, (A(k) + A(k + 1)) / 2);
    }
  }
  if (op.techo) { // cono: todos los triángulos, de atrás hacia adelante
    const Z = (op.z0 || 0) + H, R2 = op.alero || rad * 1.12, ap = P(r0, c0, Z + op.techo), ord = [...Array(n).keys()];
    ord.sort((x, y) => { const ax = (A(x) + A(x + 1)) / 2, ay = (A(y) + A(y + 1)) / 2; return (Math.sin(ax) + Math.cos(ax)) - (Math.sin(ay) + Math.cos(ay)); });
    for (const k of ord) rellena(g, [pt(A(k), R2, Z - (op.caida || 0)), pt(A(k + 1), R2, Z - (op.caida || 0)), ap], caraCol(k, op.colTecho), 'rgba(50,34,22,.4)', .3);
    if (op.remate) op.remate(ap);
  }
  return { pt, A };
}
function gallo(g, x, y, s = 1, col = '#B9442F') {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = '#2A1E14'; g.fillRect(-.6, -1.4, .3, 1.4); g.fillRect(.3, -1.4, .3, 1.4);
  g.fillStyle = col; g.beginPath(); g.ellipse(0, -2.6, 2, 1.4, -.2, 0, 7); g.fill();
  g.fillStyle = '#1E3A2A'; g.beginPath(); g.moveTo(-1.6, -3); g.quadraticCurveTo(-3.4, -5.6, -2.2, -6); g.quadraticCurveTo(-2.4, -4.4, -1, -3.2); g.fill(); // cola
  g.fillStyle = '#D8A040'; g.beginPath(); g.ellipse(1.5, -4.2, .9, 1.1, 0, 0, 7); g.fill();
  g.fillStyle = '#D23A2A'; g.beginPath(); g.arc(1.6, -5.4, .6, 0, 7); g.fill();
  g.fillStyle = '#E8C060'; g.beginPath(); g.moveTo(2.3, -4.3); g.lineTo(3, -4); g.lineTo(2.3, -3.8); g.fill();
  g.restore();
}
function jaula(g, x, y) { // guacal de los gallos
  cajaPx(g, x, y, .1, .1, 3.4, '#9A7A4A');
  g.strokeStyle = 'rgba(40,26,14,.6)'; g.lineWidth = .3; for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(x - 3.2 + k * .64 * 1, y + 1.6 - k * .32 * 0 + (k - 2.5) * .05); g.lineTo(x - 3.2 + k * .64, y - 1.8); g.stroke(); }
}

// Chichería: casa de bahareque con techo de paja (luego teja), banca a la puerta, múcuras de barro y la vara con el
// trapo rojo que avisaba que había chicha.
function chicheria(g, e, h) {
  h = epocaOcio('chicheria', h);
  patioOcio(g, '#C9B68E');
  const F = caras(.6, .34, 13, -.12, -.04);
  sombraCasa(g, F); muros(g, F, h === 0 ? '#D9C49A' : '#EADDBE', h === 2 ? '#3E6B4A' : '#8E2F22');
  puerta(g, F, 'izq', .3, .13, 9.4, '#5A3A24', false);
  ventana(g, F, 'izq', .72, 5, .12, 3.4, '#3E6B4A');
  dosAguasR(g, F, 7, h === 0 ? MAT.paja : MAT.tejaVieja);
  // Banca y múcuras.
  const b = P(.18, -.22); cajaPx(g, b[0], b[1], .22, .03, 3, '#8A5A36');
  for (const [r, c, s] of [[.26, .2, 1], [.3, .28, .8], [.22, .32, .9]]) { const q = P(r, c); sombraPie(g, q[0], q[1], 2.4 * s, .9 * s); cilindroV(g, q[0], q[1], 1.8 * s, 4.2 * s, '#A0583A', { arriba: 1 * s }); }
  // Vara con el trapo rojo.
  const v = P(.2, -.4); g.strokeStyle = '#6B4A2E'; g.lineWidth = .9; g.beginPath(); g.moveTo(...v); g.lineTo(v[0] + 1, v[1] - 24); g.stroke();
  g.fillStyle = '#C0302A'; g.beginPath(); g.moveTo(v[0] + 1, v[1] - 24); g.quadraticCurveTo(v[0] + 5, v[1] - 22, v[0] + 7, v[1] - 23); g.lineTo(v[0] + 6.4, v[1] - 17); g.quadraticCurveTo(v[0] + 4, v[1] - 16.4, v[0] + 1, v[1] - 18); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(80,10,10,.5)'; g.lineWidth = .3; g.stroke();
  chico(g, .2, -.1, (x, y) => personaM(g, x, y, '#E8E4DA', '#C9A86A'));
  chico(g, .26, .04, (x, y) => personaM(g, x, y, '#6E4A3A', '#C9A86A', '#A8704A'));
}

// Gallera: palenque redondo de bahareque con techo cónico, la puerta, guacales con gallos y el gallero con el suyo.
function gallera(g, e, h) {
  h = epocaOcio('gallera', h);
  patioOcio(g, '#C9B68E');
  const muro = h <= 1 ? '#D9C49A' : '#E8DCC0', techo = h <= 1 ? '#B8964E' : h === 2 ? '#A04A2E' : '#9AA4A8';
  redondo(g, -.06, 0, .34, 11, 12, muro, {
    cara: (k, q, a) => { if (k === 2) { const m = [(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2]; rellena(g, [[m[0] - 2.4, m[1] - .6], [m[0] + 2.4, m[1] + .6], [m[0] + 2.4, m[1] - 7.4], [m[0] - 2.4, m[1] - 8.6]], '#3A2618', K.contorno, .4); }
      if (k === 0 || k === 4) { const m = [(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2 - 7]; rellena(g, [[m[0] - 1.6, m[1]], [m[0] + 1.6, m[1] + .4], [m[0] + 1.6, m[1] - 2], [m[0] - 1.6, m[1] - 2.4]], '#2A1E14', null); } },
    techo: 13, colTecho: techo, alero: .4, caida: 1,
    remate: ap => { g.strokeStyle = '#5A3A24'; g.lineWidth = .8; g.beginPath(); g.moveTo(...ap); g.lineTo(ap[0], ap[1] - 4); g.stroke(); gallo(g, ap[0] - .5, ap[1] - 4, .6, '#7A3A28'); }
  });
  for (const [r, c] of [[.32, -.36], [.36, -.2]]) { const q = P(r, c); jaula(g, q[0], q[1]); gallo(g, q[0], q[1] - 1, .55, ['#B9442F', '#C9A86A'][Math.round(c * 10) % 2 ? 1 : 0]); }
  chico(g, .34, .2, (x, y) => { personaM(g, x, y, '#E8E4DA', '#C9A86A'); gallo(g, x + 2.4, y - 6.4, .5, '#8E2F22'); });
  chico(g, .4, .32, (x, y) => personaM(g, x, y, '#3E6B4A', '#C9A86A', '#A8704A'));
}

// Kiosco de la retreta: templete octogonal sobre su basa, columnas de hierro, techo de lámina con remate y la banda
// tocando adentro; en las épocas recientes, de concreto blanco.
function kiosco(g, e, h) {
  h = epocaOcio('kiosco', h);
  patioOcio(g, '#C8C4B4'); if (h >= 2) empedrado(g, .48, 0, .12, 'rgba(90,76,56,.22)');
  for (const [r, c] of [[-.36, -.36], [.36, .38], [-.36, .36]]) arbolito(g, ...P(r, c), .72, '#4E7A3A');
  const moderno = h >= 4, colBasa = moderno ? '#D8D4CA' : '#C9B89A', colTecho = moderno ? '#E8E4DA' : h === 1 ? '#5E7A52' : '#6E8A9A', n = 8, R0 = .3;
  redondo(g, 0, 0, R0 + .04, 4, n, colBasa);
  { const pts = []; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; pts.push(P(Math.sin(a) * (R0 + .04), Math.cos(a) * (R0 + .04), 4)); } rellena(g, pts, LUZ(colBasa, .25), 'rgba(50,40,30,.4)', .3); }
  const col = (k, z1) => { const a = k / n * Math.PI * 2, p = P(Math.sin(a) * R0, Math.cos(a) * R0, 4), q = P(Math.sin(a) * R0, Math.cos(a) * R0, z1); g.strokeStyle = moderno ? '#F2EEE6' : '#2E3A2E'; g.lineWidth = moderno ? 1.6 : .9; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); };
  const atras = [], adelante = []; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; (Math.sin(a) + Math.cos(a) > .1 ? adelante : atras).push(k); }
  atras.forEach(k => col(k, 18));
  // La banda: tuba, trompeta, tambor.
  [[-.1, -.06, '#2F3E5C'], [-.08, .1, '#2F3E5C'], [.06, -.1, '#2F3E5C'], [.08, .06, '#8E2F22']].forEach(([r, c, ropa], k) => chico(g, r, c, (x, y) => {
    personaM(g, x, y - 5.6, ropa, k === 3 ? null : '#1E1E24');
    g.fillStyle = '#D8B04A'; if (k === 0) { g.beginPath(); g.ellipse(x + 2.6, y - 13.4, 2.4, 2.4, 0, 0, 7); g.fill(); } else if (k !== 3) { g.fillRect(x + 1.4, y - 12, 4, .8); } else { g.fillStyle = '#E8E4DA'; g.beginPath(); g.ellipse(x, y - 8.6, 2.4, 1.2, 0, 0, 7); g.fill(); }
  }, .66));
  adelante.forEach(k => col(k, 18));
  // Barandilla calada entre columnas del frente.
  g.strokeStyle = moderno ? '#E8E4DA' : '#2E3A2E'; g.lineWidth = .4;
  for (const k of adelante) { const a = k / n * Math.PI * 2, b = (k + 1) / n * Math.PI * 2; for (const z of [6.4, 8.6]) { g.beginPath(); g.moveTo(...P(Math.sin(a) * R0, Math.cos(a) * R0, z)); g.lineTo(...P(Math.sin(b) * R0, Math.cos(b) * R0, z)); g.stroke(); } }
  redondo(g, 0, 0, R0, 0, n, colTecho, { z0: 18, techo: moderno ? 5 : 10, colTecho, alero: R0 + .08, caida: 1.4, remate: ap => { g.strokeStyle = moderno ? '#B8B4AA' : '#2E3A2E'; g.lineWidth = .8; g.beginPath(); g.moveTo(...ap); g.lineTo(ap[0], ap[1] - 4); g.stroke(); g.fillStyle = '#C9A24A'; g.beginPath(); g.arc(ap[0], ap[1] - 4.4, 1, 0, 7); g.fill(); } });
  // Lambrequín (borde calado del alero).
  if (!moderno) { g.fillStyle = '#E8E0C8'; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; if (Math.sin(a) + Math.cos(a) < -.2) continue; const p = P(Math.sin(a) * (R0 + .08), Math.cos(a) * (R0 + .08), 16.6); g.beginPath(); g.arc(p[0], p[1], .8, 0, 7); g.fill(); } }
  for (const [r, c] of [[.42, -.12], [.44, .14]]) { const q = P(r, c); farol(g, q[0], q[1], 10); }
  genteC(g, [[.4, -.3], [.36, .3], [.3, .42]]);
}

// Circo: carpa a rayas con su mástil y banderines, la entrada recogida y la casa rodante pintada.
function circo(g, e, h) {
  h = epocaOcio('circo', h);
  patioOcio(g, '#C9C08E');
  const roja = h === 1 ? '#B9442F' : '#C8302E', clara = '#F2E8D2', n = 16;
  // Vientos (cuerdas) a estacas.
  g.strokeStyle = 'rgba(80,60,40,.6)'; g.lineWidth = .3; for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; g.beginPath(); g.moveTo(...P(Math.sin(a) * .34 - .04, Math.cos(a) * .34, 8)); g.lineTo(...P(Math.sin(a) * .47 - .04, Math.cos(a) * .47, 0)); g.stroke(); }
  redondo(g, -.04, 0, .34, 8, n, k => k % 2 ? roja : clara, {
    cara: (k, q) => { if (k === 3) { const m = [(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2]; rellena(g, [[m[0] - 2.6, m[1]], [m[0] + 2.6, m[1] + .3], [m[0], m[1] - 7.6]], '#2A1E1A', null); rellena(g, [[m[0] - 2.6, m[1]], [m[0] - 4, m[1] - .4], [m[0], m[1] - 7.6]], roja, 'rgba(60,20,10,.5)', .3); } },
    techo: 16, colTecho: k => k % 2 ? roja : clara, alero: .38, caida: .6,
    remate: ap => { g.strokeStyle = '#5A4A3A'; g.lineWidth = .9; g.beginPath(); g.moveTo(...ap); g.lineTo(ap[0], ap[1] - 8); g.stroke(); g.fillStyle = '#E8C23A'; g.beginPath(); g.moveTo(ap[0], ap[1] - 8); g.lineTo(ap[0] + 5, ap[1] - 7); g.lineTo(ap[0], ap[1] - 5.6); g.fill(); }
  });
  // Festón del alero.
  { const pts = []; for (let k = 0; k <= 10; k++) { const a = -.2 + k / 10 * 1.9; pts.push(P(-.04 + Math.sin(a) * .38, Math.cos(a) * .38, 7.4)); }
    g.strokeStyle = '#E8C23A'; g.lineWidth = .5; g.beginPath(); pts.forEach((p, i) => { if (!i) g.moveTo(...p); else { const q = pts[i - 1]; g.quadraticCurveTo((p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + 1.4, ...p); } }); g.stroke(); }
  // Casa rodante.
  const w = P(.3, -.36); cajaPx(g, w[0], w[1], .12, .06, 7, '#2F5D8A', { z0: 1.6 }); ruedaIso(g, w[0] - 2, w[1] + 1.2, 1.4, {}); ruedaIso(g, w[0] + 2.6, w[1] + 3.4, 1.4, {});
  g.fillStyle = '#E8C23A'; g.beginPath(); g.arc(w[0] - .4, w[1] - 4.6, 1.2, 0, 7); g.fill();
  // Cartel.
  const c = P(.38, .3); g.strokeStyle = '#5A3A24'; g.lineWidth = .7; g.beginPath(); g.moveTo(c[0] - 3, c[1]); g.lineTo(c[0] - 3, c[1] - 9); g.moveTo(c[0] + 3, c[1] + 1.4); g.lineTo(c[0] + 3, c[1] - 7.6); g.stroke();
  rellena(g, [[c[0] - 4, c[1] - 6], [c[0] + 4, c[1] - 4.4], [c[0] + 4, c[1] - 9.2], [c[0] - 4, c[1] - 10.8]], '#E8C23A', K.contorno, .35);
  g.save(); g.fillStyle = '#8E2F22'; g.font = 'bold 2.6px serif'; g.textAlign = 'center'; g.translate(c[0], c[1] - 7.6); g.transform(1, .2, 0, 1, 0, 0); g.fillText('CIRCO', 0, 0); g.restore();
  genteC(g, [[.42, -.06], [.44, .08], [.36, .44]]);
}

// Cine: teatro de fachada art déco con marquesina de bombillos y cartelera (La Violencia y modernización); después,
// múltiplex de bloque con letras grandes y pantalla de anuncios.
function cine(g, e, h) {
  h = epocaOcio('cine', h);
  patioOcio(g, '#CFC8B8'); empedrado(g, .48, 0, .12, 'rgba(90,76,56,.2)');
  if (h <= 3) {
    const muro = h === 2 ? '#E2D2B0' : '#E8E2D4', F = caras(.62, .56, 22, -.1, 0);
    sombraCasa(g, F); muros(g, F, muro, '#6E4A3A');
    // Fachada escalonada (remate art déco).
    for (const [u0, u1, z] of [[.18, .82, 4], [.32, .68, 8]]) { const a = F.en('izq', u0, 22), b = F.en('izq', u1, 22); rellena(g, [a, b, [b[0], b[1] - z], [a[0], a[1] - z]], LUZ(muro, .1), K.contorno, .35); }
    for (const u of [.38, .5, .62]) { const a = F.en('izq', u, 2), b = F.en('izq', u, 28); g.strokeStyle = SOM(muro, .2); g.lineWidth = .5; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
    pretil(g, F, muro);
    // Marquesina con bombillos y el nombre.
    marquesina(g, F, .14, .86, 9, .09, '#8E2F22', false);
    { const a = F.en('izq', .16, 11.2), b = F.en('izq', .84, 11.2); g.save(); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 2); g.transform(1, (b[1] - a[1]) / (b[0] - a[0]), 0, 1, 0, 0); g.fillStyle = '#F6E3A0'; g.font = 'bold 3px sans-serif'; g.textAlign = 'center'; g.fillText('CINE COLOMBIA', 0, 0); g.restore(); }
    for (let k = 0; k < 11; k++) { const p = F.en('izq', .16 + k * .068, 9); g.fillStyle = '#FFE9A0'; g.beginPath(); g.arc(p[0], p[1] + 2.4, .4, 0, 7); g.fill(); }
    puerta(g, F, 'izq', .5, .2, 7.6, '#3A2618', false);
    for (const u of [.24, .76]) { hueco(g, F, 'izq', u - .06, u + .06, 1.6, 7.6, '#E8C23A'); hueco(g, F, 'izq', u - .05, u + .05, 2.2, 7, ['#B9442F', '#2F5D8A'][u > .5 ? 1 : 0]); } // carteleras
    for (const u of [.25, .5, .75]) ventana(g, F, 'izq', u, 14, .08, 4, '#6E4A3A', { postigos: false });
    // Aviso vertical en la esquina.
    const s = F.en('izq', .96, 10); rellena(g, [[s[0], s[1]], [s[0] + 3, s[1] - 1.4], [s[0] + 3, s[1] - 18], [s[0], s[1] - 16.6]], '#2F5D8A', K.contorno, .35);
    g.fillStyle = '#F6E3A0'; g.font = 'bold 2.6px sans-serif'; g.textAlign = 'center'; 'CINE'.split('').forEach((l, i) => g.fillText(l, s[0] + 1.5, s[1] - 13.6 + i * 3.2));
  } else {
    const F = caras(.74, .62, 20, -.06, 0), muro = h === 5 ? '#D8D6D0' : '#C8C2B8';
    sombraCasa(g, F); muros(g, F, muro, SOM(muro, .3)); aleroYdesgaste(g, F, 1.6);
    cortina(g, F, 'izq', 1, 8, '#3E4E5C');
    // Paño de color con las letras.
    { const a = F.en('izq', .06, 10), b = F.en('izq', .94, 10); rellena(g, [a, b, [b[0], b[1] - 9], [a[0], a[1] - 9]], h === 5 ? '#2A2E3A' : '#B9442F', K.contorno, .35);
      g.save(); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 4.4); g.transform(1, (b[1] - a[1]) / (b[0] - a[0]), 0, 1, 0, 0); g.fillStyle = h === 5 ? '#7FE0F0' : '#F6E3A0'; g.font = 'bold 5px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CINEMAS', 0, 0); g.restore(); }
    // Pantalla de anuncios en el costado.
    { const q = [F.en('der', .2, 7), F.en('der', .55, 7), F.en('der', .55, 16), F.en('der', .2, 16)]; rellena(g, q, '#1E2430', K.contorno, .35); capturarQuad(g, q); g.fillStyle = 'rgba(240,120,60,.7)'; poli(g, [F.en('der', .23, 9), F.en('der', .4, 9), F.en('der', .4, 14), F.en('der', .23, 14)]); g.fill(); }
    pretil(g, F, muro); marquesina(g, F, .3, .7, 7.4, .07, '#3E4650');
    genteC(g, [[.36, -.2], [.38, -.08], [.4, .3]]);
    const q = P(.42, .42); carro(g, q[0], q[1], '#B9442F', '#2A2A2A');
    return;
  }
  genteC(g, [[.36, -.24], [.4, -.12], [.38, .22]]);
}

// Billar: local de esquina con portones abiertos; adentro se ven las mesas verdes bajo sus lámparas.
function billar(g, e, h) {
  h = epocaOcio('billar', h);
  patioOcio(g, '#CFC4AA');
  const moderno = h >= 4, muro = moderno ? '#D8D2C4' : h === 2 ? '#E2CFA8' : '#E8DCC0';
  const F = caras(.66, .5, 14, -.08, 0);
  sombraCasa(g, F); muros(g, F, muro, moderno ? '#4A4E58' : '#2F5D8A', { ladrillo: h === 3 });
  // Interior: hueco grande, mesas, lámparas.
  hueco(g, F, 'izq', .08, .92, 0, 9.4, '#2A2018');
  const piso = (u, z) => F.en('izq', u, z);
  for (const [u, dz] of [[.28, 0], [.68, 0]]) {
    const a = piso(u - .14, 2.6), b = piso(u + .14, 2.6); rellena(g, [a, b, [b[0] + 4, b[1] - 2], [a[0] + 4, a[1] - 2]], '#2E7A4A', '#1E3A26', .35);
    rellena(g, [a, b, [b[0], b[1] + 1.4], [a[0], a[1] + 1.4]], '#5A3A24', null);
    const l = [(a[0] + b[0]) / 2 + 2, (a[1] + b[1]) / 2 - 7]; g.strokeStyle = '#1E1E1E'; g.lineWidth = .3; g.beginPath(); g.moveTo(l[0], l[1] - 2.4); g.lineTo(l[0], l[1]); g.stroke();
    g.fillStyle = moderno ? '#3E6B4A' : '#8E2F22'; g.beginPath(); g.moveTo(l[0] - 2.4, l[1] + 1); g.lineTo(l[0] + 2.4, l[1] + 1); g.lineTo(l[0] + 1, l[1]); g.lineTo(l[0] - 1, l[1]); g.fill();
    g.fillStyle = 'rgba(255,230,150,.25)'; g.beginPath(); g.moveTo(l[0] - 2.4, l[1] + 1); g.lineTo(l[0] + 2.4, l[1] + 1); g.lineTo(l[0] + 5, l[1] + 6); g.lineTo(l[0] - 5, l[1] + 6); g.fill();
    void dz;
  }
  chico(g, -.06 + .3, -.14, (x, y) => { personaM(g, x, y, '#E8E4DA', moderno ? null : '#C9A86A'); g.strokeStyle = '#C9A86A'; g.lineWidth = .4; g.beginPath(); g.moveTo(x + 1, y - 7); g.lineTo(x + 8, y - 4); g.stroke(); }, .62);
  pilares(g, F, 'izq', [.08, .5, .92], muro, .02, .02, 0, 9.4);
  for (const u of [.3, .7]) ventana(g, F, 'der', u, 4, .12, 4, '#2F5D8A', { postigos: !moderno });
  if (moderno) {
    pretil(g, F, muro);
    { const a = F.en('izq', .14, 10.4), b = F.en('izq', .86, 10.4); rellena(g, [a, b, [b[0], b[1] - 3.4], [a[0], a[1] - 3.4]], '#1E1E2A', K.contorno, .3); g.save(); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 1.7); g.transform(1, (b[1] - a[1]) / (b[0] - a[0]), 0, 1, 0, 0); g.fillStyle = '#FF5FA8'; g.font = 'bold 2.8px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BILLARES', 0, 0); g.restore(); }
  } else {
    letreroAncho(g, F, .2, .8, 12.6, '#3E6B4A', 'BILLARES EL TOLIMA');
    dosAguasR(g, F, 6, h === 2 ? MAT.tejaVieja : MAT.zinc);
  }
  genteC(g, [[.38, .3]]);
}

// Feria: rueda de Chicago, carros chocones bajo su techo, toldos de comida y una cuerda de bombillos.
function feria(g, e, h) {
  h = epocaOcio('feria', h);
  patioOcio(g, '#C9BE98', .5);
  // Carros chocones (atrás a la izquierda).
  { const F = caras(.36, .3, 1.4, -.22, -.24); rellena(g, [P(F.f, F.a, 1.4), P(F.f, F.b, 1.4), P(F.t, F.b, 1.4), P(F.t, F.a, 1.4)], '#5A5E66', null); rellena(g, F.izq, '#3E4250'); rellena(g, F.der, '#2E3240');
    [[-.3, -.32, '#C8302E'], [-.16, -.2, '#2F7AC8'], [-.26, -.14, '#E8C23A'], [-.12, -.34, '#3E9A5A']].forEach(([r, c, col]) => { const q = P(r, c, 1.4); cajaPx(g, q[0], q[1], .05, .04, 2, col); });
    for (const [r, c] of [[F.f, F.a], [F.f, F.b], [F.t, F.b]]) { const p = P(r, c, 1.4), q = P(r, c, 11); g.strokeStyle = '#6E6E70'; g.lineWidth = .6; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); }
    rellena(g, [P(F.f + .02, F.a - .02, 11), P(F.f + .02, F.b + .02, 11), P(F.t - .02, F.b + .02, 11), P(F.t - .02, F.a - .02, 11)], h === 5 ? '#2F5D8A' : '#B9442F', 'rgba(40,20,10,.5)', .3);
    rellena(g, [P(F.f + .02, F.a - .02, 11), P(F.f + .02, F.b + .02, 11), P(F.f + .02, F.b + .02, 9.6), P(F.f + .02, F.a - .02, 9.6)], '#E8C23A', null); }
  // Rueda de Chicago (atrás a la derecha), en el plano de c.
  { const base = P(-.12, .2), cx = base[0], cy = base[1] - 26, R = 20;
    g.strokeStyle = '#7A7E86'; g.lineWidth = 1; for (const dx of [-7, 7]) { g.beginPath(); g.moveTo(cx + dx, base[1] + dx * .5); g.lineTo(cx, cy); g.stroke(); }
    ruedaIso(g, cx, cy, R, { col: '#D8D8DC', grueso: 1.1, rayos: 12 });
    ruedaIso(g, cx, cy, R * .55, { col: 'rgba(216,216,220,.7)', grueso: .5, rayos: 0 });
    const cols = ['#C8302E', '#2F7AC8', '#E8C23A', '#3E9A5A', '#B04AB0', '#E87A2A'];
    for (let k = 0; k < 12; k++) { const t = k / 12 * Math.PI * 2, x = cx + R * Math.cos(t) * .894, y = cy + R * Math.cos(t) * .447 - R * Math.sin(t);
      g.strokeStyle = '#5A5E66'; g.lineWidth = .3; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 1.6); g.stroke();
      rellena(g, [[x - 1.6, y + 1.6], [x + 1.6, y + 2.4], [x + 1.6, y + 4.4], [x - 1.6, y + 3.6]], cols[k % 6], 'rgba(30,20,10,.5)', .25); }
    g.fillStyle = '#E8C23A'; g.beginPath(); g.arc(cx, cy, 1.4, 0, 7); g.fill(); }
  // Toldos de comida y cuerda de bombillos.
  for (const [r, c, col] of [[.22, -.32, '#C8302E'], [.3, .02, '#2F7AC8'], [.18, .32, '#3E9A5A']]) {
    const q = P(r, c); cajaPx(g, q[0], q[1], .08, .06, 3.4, '#E8E0D0');
    rellena(g, [P(r + .08, c - .1, 7), P(r + .08, c + .1, 7), P(r - .07, c + .1, 9), P(r - .07, c - .1, 9)], col, 'rgba(40,20,10,.5)', .3);
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = .8; for (const t of [.25, .75]) { g.beginPath(); g.moveTo(...P(r + .08, c - .1 + .2 * t, 7)); g.lineTo(...P(r - .07, c - .1 + .2 * t, 9)); g.stroke(); }
    for (const t of [.2, .4, .6, .8]) { const p = P(r + .08, c - .1 + .2 * t, 4); g.strokeStyle = '#6B4A2E'; g.lineWidth = .4; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0], p[1] + 3); g.stroke(); }
  }
  { const a = P(.4, -.46, 12), b = P(.4, .46, 12); g.strokeStyle = '#3A3A3A'; g.lineWidth = .25; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 6, ...b); g.stroke();
    for (let k = 1; k < 12; k++) { const t = k / 12, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t + 6 * 4 * t * (1 - t) * .5 * 2 * .5 + 0; g.fillStyle = ['#FFE07A', '#FF8A6A', '#8AD0FF'][k % 3]; g.beginPath(); g.arc(x, y + .4, .55, 0, 7); g.fill(); }
    for (const p of [a, b]) { g.strokeStyle = '#6B4A2E'; g.lineWidth = .6; g.beginPath(); g.moveTo(...p); g.lineTo(p[0], p[1] + 12); g.stroke(); } }
  genteC(g, [[.42, -.2], [.4, .14], [.46, .3], [.34, -.06]]);
}

// Balneario: piscina grande con carriles, piscina de niños, tobogán desde una torre, vestieres, palmas y parasoles.
function balneario(g, e, h) {
  h = epocaOcio('balneario', h);
  patioOcio(g, '#DCD4C2', .5);
  const pisc = (r0, r1, c0, c1, prof = 3) => {
    rellena(g, [P(r0 - .03, c0 - .03), P(r0 - .03, c1 + .03), P(r1 + .03, c1 + .03), P(r1 + .03, c0 - .03)], '#E8E4DA', 'rgba(60,50,40,.4)', .3);
    rellena(g, [P(r0, c0), P(r0, c1), P(r1, c1), P(r1, c0)], '#3E9AB8', null);
    rellena(g, [P(r0, c0), P(r0, c1), P(r0, c1, -prof), P(r0, c0, -prof)], '#2A6E8A', null); rellena(g, [P(r0, c0), P(r1, c0), P(r1, c0, -prof), P(r0, c0, -prof)], '#22607A', null);
    g.save(); poli(g, [P(r0, c0), P(r0, c1), P(r1, c1), P(r1, c0)]); g.clip(); g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = .35;
    for (let k = 0; k < 6; k++) { const r = r0 + (r1 - r0) * (k + .5) / 6, p = P(r, c0 + .04), q = P(r, c1 - .04); g.beginPath(); g.moveTo(p[0], p[1]); g.quadraticCurveTo((p[0] + q[0]) / 2 + 2, (p[1] + q[1]) / 2 - 1, q[0], q[1]); g.stroke(); }
    g.restore();
  };
  // Vestieres al fondo.
  { const F = caras(.6, .16, 8, -.36, 0); sombraCasa(g, F); muros(g, F, '#E8E4DA', '#2F7AC8'); for (const u of [.15, .38, .62, .85]) puerta(g, F, 'izq', u, .08, 5.4, ['#2F7AC8', '#C8302E'][Math.round(u * 4) % 2], false); dosAguas(g, F, 3, MAT.zinc); }
  pisc(-.18, .2, -.4, .14);
  // Carriles.
  g.strokeStyle = 'rgba(232,194,58,.8)'; g.lineWidth = .4; for (const r of [-.06, .07]) { g.beginPath(); g.moveTo(...P(r, -.38)); g.lineTo(...P(r, .12)); g.stroke(); }
  pisc(.22, .38, .14, .4, 1.6);
  // Tobogán: torre y canal en curva hasta la piscina.
  { const t = P(-.12, .34); cajaPx(g, t[0], t[1], .05, .05, 16, '#E8E4DA'); rellena(g, [[t[0] - 2, t[1] - 16], [t[0] + 2, t[1] - 15], [t[0] + 2, t[1] - 18], [t[0] - 2, t[1] - 19]], '#C8302E', null);
    g.strokeStyle = '#E87A2A'; g.lineWidth = 2.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(t[0], t[1] - 16); g.bezierCurveTo(t[0] + 14, t[1] - 10, t[0] - 4, t[1] - 2, ...P(.0, .08, 1)); g.stroke();
    g.strokeStyle = 'rgba(255,240,200,.6)'; g.lineWidth = .5; g.stroke(); g.lineCap = 'butt'; }
  // Bañistas (cabezas en el agua), palmas, parasoles y asoleadoras.
  for (const [r, c] of [[-.1, -.3], [.02, -.18], [.1, -.02], [.28, .26], [.32, .32]]) { const q = P(r, c); g.fillStyle = '#A8704A'; g.beginPath(); g.arc(q[0], q[1] - .6, .9, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = .3; g.beginPath(); g.ellipse(q[0], q[1] - .1, 2, .7, 0, 0, 7); g.stroke(); }
  for (const [r, c] of [[.34, -.4], [-.3, .44]]) { const q = P(r, c); g.strokeStyle = '#8A7A5A'; g.lineWidth = 1; g.beginPath(); g.moveTo(...q); g.quadraticCurveTo(q[0] + 2, q[1] - 10, q[0] + 1, q[1] - 20); g.stroke(); for (let k = 0; k < 7; k++) hojaP(g, q[0] + 1, q[1] - 20, -Math.PI / 2 + (k - 3) * .52, 7, 1.3, k % 2 ? '#4E7A3A' : '#6E9A4A', false); }
  for (const [r, c, col] of [[.3, -.2, '#C8302E'], [.4, .04, '#2F7AC8']]) { const q = P(r, c); g.strokeStyle = '#E8E4DA'; g.lineWidth = .5; g.beginPath(); g.moveTo(...q); g.lineTo(q[0], q[1] - 9); g.stroke(); g.fillStyle = col; g.beginPath(); g.ellipse(q[0], q[1] - 9, 5, 2, 0, Math.PI, 0); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(q[0] - 1.6, q[1] - 9.4, 1.2, 1, 0, Math.PI, 0); g.fill();
    const s = P(r + .05, c + .05); cajaPx(g, s[0], s[1], .06, .02, 1, '#F2EEE6'); }
}

// Centro comercial: caja grande con entrada de vidrio a doble altura, el nombre en letras sueltas, tienda ancla con su
// color y parqueadero con carros; en la era digital, techo verde y paneles.
function centroComercial(g, e, h) {
  h = epocaOcio('centroComercial', h);
  patioOcio(g, '#B8B6B0', .5);
  // Parqueadero adelante.
  rellena(g, [P(.2, -.48), P(.2, .48), P(.48, .48), P(.48, -.48)], '#6E7074', null);
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = .3; for (let k = 0; k <= 9; k++) { const c = -.44 + k * .1; g.beginPath(); g.moveTo(...P(.22, c)); g.lineTo(...P(.32, c)); g.moveTo(...P(.36, c)); g.lineTo(...P(.46, c)); g.stroke(); }
  const F = caras(.9, .56, 18, -.18, 0), muro = h === 5 ? '#E2E0DA' : '#D8CCB8';
  sombraCasa(g, F); muros(g, F, muro, SOM(muro, .3)); aleroYdesgaste(g, F, 1.6);
  // Franja de tiendas y entrada de vidrio con alero.
  vidrio(g, F, 'izq', .06, .3, 1.4, 7, { montantes: 3 }); vidrio(g, F, 'izq', .7, .94, 1.4, 7, { montantes: 3 });
  { const B = caras(.24, .1, 17, F.f + .02, 0); muros(g, B, '#8AA4B4', null); cortina(g, B, 'izq', 2, 8.2, '#3E4E5C'); cortina(g, B, 'der', 2, 8.2, '#3E4E5C'); pretil(g, B, '#C8CCD0'); }
  marquesina(g, F, .3, .7, 8, .06, '#E8E4DA', false);
  { const a = F.en('izq', .08, 13), b = F.en('izq', .3, 13); rellena(g, [a, b, [b[0], b[1] - 4], [a[0], a[1] - 4]], '#C8302E', K.contorno, .3); } // tienda ancla
  letreroTecho(g, F, h === 5 ? 'MULTIPLAZA' : 'CENTRO COMERCIAL', h === 5 ? '#2F7AC8' : '#C8302E', .34, .96);
  if (h === 5) solares(g, F, 2); else pretil(g, F, muro);
  for (let k = 0; k < 3; k++) aire(g, F, 'der', .3 + k * .2, 12);
  for (const [r, c, col] of [[.27, -.36, '#B9442F'], [.27, -.06, '#E8E4DA'], [.4, .14, '#2F5D8A'], [.4, .34, '#3A3A3A']]) { const q = P(r, c); g.save(); g.translate(q[0], q[1]); g.scale(.72, .72); carro(g, 0, 0, col, '#2A2A2A'); g.restore(); }
  genteC(g, [[.18, -.08], [.2, .1]]);
  // Tótem.
  { const q = P(.44, -.46); cajaPx(g, q[0], q[1], .03, .06, 14, '#3E4650'); g.fillStyle = h === 5 ? '#2F7AC8' : '#C8302E'; g.fillRect(q[0] - 1.4, q[1] - 13, 2.4, 3); }
}

// Discoteca: bodega oscura con el borde en neón, fila en la puerta con el portero y reflectores que barren el cielo.
function discoteca(g, e, h) {
  h = epocaOcio('discoteca', h);
  patioOcio(g, '#9A968E');
  // Reflectores (atrás, antes del edificio).
  for (const [dx, ang, col] of [[-8, -.5, 'rgba(160,210,255,.22)'], [8, .4, 'rgba(255,140,220,.2)']]) { const o = P(-.2, 0, 14); g.save(); g.translate(o[0] + dx, o[1]); g.rotate(ang); const gr = g.createLinearGradient(0, 0, 0, -60); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(-1.4, 0); g.lineTo(1.4, 0); g.lineTo(7, -60); g.lineTo(-7, -60); g.fill(); g.restore(); }
  const F = caras(.72, .56, 14, -.08, 0), muro = '#3A3644';
  sombraCasa(g, F); muros(g, F, muro, '#26222E');
  pretil(g, F, muro);
  // Neón en los bordes.
  const neon = (pts, col) => { g.strokeStyle = col; g.lineWidth = 1.4; g.globalAlpha = .35; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); g.globalAlpha = 1; g.lineWidth = .45; g.strokeStyle = '#FFFFFF'; g.stroke(); };
  neon([F.en('izq', 0, 13), F.en('izq', 1, 13), F.en('der', 1, 13)], '#FF4FB0');
  neon([F.en('izq', 0, 1), F.en('izq', 1, 1)], '#4FD8FF');
  { const a = F.en('izq', .2, 7.6), b = F.en('izq', .8, 7.6); g.save(); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); g.transform(1, (b[1] - a[1]) / (b[0] - a[0]), 0, 1, 0, 0); g.font = 'italic bold 4.4px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,79,176,.45)'; g.fillText('LA CALLE', .3, .3); g.fillStyle = '#FFD0EC'; g.fillText('LA CALLE', 0, 0); g.restore(); }
  { const q = [F.en('izq', .78, 0), F.en('izq', .92, 0), F.en('izq', .92, 5.6), F.en('izq', .78, 5.6)]; rellena(g, q, '#1A1620', K.contorno, .35); g.fillStyle = 'rgba(180,80,255,.35)'; poli(g, q); g.fill(); capturarQuad(g, q); }
  // Bafle en la ventana lateral y la fila.
  for (const u of [.3, .7]) { const q = [F.en('der', u - .08, 6), F.en('der', u + .08, 6), F.en('der', u + .08, 10), F.en('der', u - .08, 10)]; rellena(g, q, '#4FD8FF', null); g.globalAlpha = .5; rellena(g, q, '#B04AFF', null); g.globalAlpha = 1; capturarQuad(g, q); }
  chico(g, .26, .3, (x, y) => personaM(g, x, y, '#1E1E24', null, '#8A5A3A')); // portero
  genteC(g, [[.3, .14], [.34, .04], [.38, -.06], [.42, -.16]]);
  { const a = P(.26, .2), b = P(.36, -.2); g.strokeStyle = '#C9A24A'; g.lineWidth = .4; g.beginPath(); g.moveTo(a[0], a[1] - 3); g.lineTo(b[0], b[1] - 3); g.stroke(); for (const p of [a, b]) { g.fillStyle = '#C9A24A'; g.fillRect(p[0] - .3, p[1] - 3.4, .6, 3.4); } }
}

// Ecoparque: bosque con plataformas de madera alrededor de los troncos, puente colgante, la tirolina con alguien
// bajando y la cabaña de la entrada.
function ecoparque(g, e, h) {
  patioOcio(g, '#7E9A5A', .5);
  rellena(g, [P(-.46, -.46), P(-.46, .46), P(.46, .46), P(.46, -.46)], '#6E8E4E', null);
  const troncos = [[-.28, -.3], [-.3, .22], [.06, .34]];
  // Cabaña de la entrada.
  { const F = caras(.26, .18, 7, .26, -.26); sombraCasa(g, F); muros(g, F, '#A07A52', '#6B4A2E'); hiladas(g, F); puerta(g, F, 'izq', .5, .16, 5.4, '#4A3020', false); dosAguas(g, F, 5, MAT.zincVerde); letreroAncho(g, F, .1, .9, 9.6, '#3E6B4A', 'ECOPARQUE'); }
  // Puente colgante entre las plataformas de atrás.
  const plat = (r, c, z) => { const q = P(r, c, z); rellena(g, [P(r + .07, c, z), P(r, c + .07, z), P(r - .07, c, z), P(r, c - .07, z)], '#A07A52', '#4A3020', .35); rellena(g, [P(r + .07, c, z), P(r, c + .07, z), P(r, c + .07, z - 1.2), P(r + .07, c, z - 1.2)], '#6B4A2E', null); g.strokeStyle = '#6B4A2E'; g.lineWidth = .3; for (const [dr, dc] of [[.07, 0], [0, .07]]) { g.beginPath(); g.moveTo(...P(r + dr, c + dc, z)); g.lineTo(...P(r + dr, c + dc, z + 3)); g.stroke(); } return q; };
  for (const [r, c] of troncos) { const q = P(r, c); g.strokeStyle = '#5A3E28'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(...q); g.lineTo(q[0], q[1] - 28); g.stroke(); g.strokeStyle = 'rgba(255,220,170,.25)'; g.lineWidth = .6; g.beginPath(); g.moveTo(q[0] - .6, q[1]); g.lineTo(q[0] - .6, q[1] - 28); g.stroke(); }
  const p1 = plat(-.28, -.3, 16), p2 = plat(-.3, .22, 18);
  { g.strokeStyle = '#8A6A44'; g.lineWidth = .5; for (const dz of [0, 3]) { g.beginPath(); g.moveTo(p1[0], p1[1] - dz); g.quadraticCurveTo((p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2 + 4 - dz, p2[0], p2[1] - dz); g.stroke(); }
    for (let k = 1; k < 10; k++) { const t = k / 10, x = p1[0] + (p2[0] - p1[0]) * t, y = p1[1] + (p2[1] - p1[1]) * t + 4 * 4 * t * (1 - t) * .5 * 2 * .5; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 3); g.stroke(); } }
  // Copas (encima de los troncos, dejando ver las plataformas por debajo).
  for (const [r, c] of troncos) { const q = P(r, c); for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2; g.fillStyle = k % 3 ? '#3E6B3A' : '#4E7E40'; g.beginPath(); g.ellipse(q[0] + Math.cos(a) * 8, q[1] - 31 + Math.sin(a) * 4, 7.4, 5.2, 0, 0, 7); g.fill(); } g.fillStyle = '#5E8E48'; g.beginPath(); g.ellipse(q[0] - 2, q[1] - 34, 6, 3.6, 0, 0, 7); g.fill(); for (let k = 0; k < 10; k++) hojaP(g, q[0] - 6 + k * 1.4, q[1] - 33 + (k % 3), -Math.PI / 2 - .4 + k * .08, 3, .8, '#7EAE5A', false); }
  // Tirolina: cable de la plataforma al suelo de adelante, con una persona colgada.
  { const a = P(.06, .34, 20), b = P(.4, .3, 3); { const q = P(.06, .34); g.strokeStyle = '#5A3E28'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(...q); g.lineTo(q[0], q[1] - 24); g.stroke(); } plat(.06, .34, 20);
    const c0 = plat(-.28, -.3, 16); g.strokeStyle = '#3A3A3A'; g.lineWidth = .35; g.beginPath(); g.moveTo(c0[0], c0[1] - 3); g.lineTo(a[0], a[1] - 3); g.stroke(); g.beginPath(); g.moveTo(a[0], a[1] - 2); g.lineTo(b[0], b[1]); g.stroke();
    const m = [a[0] + (b[0] - a[0]) * .45, a[1] - 2 + (b[1] - a[1] + 2) * .45]; g.beginPath(); g.moveTo(...m); g.lineTo(m[0], m[1] + 3); g.stroke(); chico(g, 0, 0, () => {}, 1);
    g.save(); g.translate(m[0], m[1] + 13); g.scale(.62, .62); personaM(g, 0, 0, '#E87A2A', null); g.restore();
    g.fillStyle = '#E8C23A'; g.beginPath(); g.arc(m[0], m[1] + 4.6, 1, Math.PI, 0); g.fill(); }
  genteC(g, [[.42, -.2], [.4, -.06]]);
  for (const [r, c] of [[.12, -.42], [-.1, .02], [.26, .1]]) { const q = P(r, c); for (let k = 0; k < 6; k++) hojaP(g, q[0], q[1], -Math.PI / 2 + (k - 2.5) * .45, 4, 1, k % 2 ? '#4E7A3A' : '#6E9A4A', false); }
}

// Parque temático: montaña rusa de colores sobre sus pilares, castillo de entrada y carrusel.
function parqueTematico(g, e, h) {
  patioOcio(g, '#D8D0BC', .5);
  // Montaña rusa (atrás): recorrido en el aire con pilares.
  const ruta = []; for (let k = 0; k <= 40; k++) { const t = k / 40, a = t * Math.PI * 2; const r = -.18 + Math.sin(a) * .26, c = .04 + Math.cos(a) * .4, z = 10 + 22 * Math.max(0, Math.sin(a * 2 + .4)) + 6 * Math.cos(a); ruta.push([r, c, z]); }
  ruta.filter((_, i) => i % 3 === 0).forEach(([r, c, z]) => { if (r > .02) return; const p = P(r, c), q = P(r, c, z); g.strokeStyle = '#6E7480'; g.lineWidth = .6; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); });
  const tramo = (cond, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); let on = false; ruta.forEach(([r, c, z]) => { const q = P(r, c, z); if (!cond(r)) { on = false; return; } on ? g.lineTo(...q) : g.moveTo(...q); on = true; }); g.stroke(); };
  tramo(r => r <= .02, 2.6, '#C8302E'); tramo(r => r <= .02, .6, '#F6D27A');
  { const [r, c, z] = ruta[9]; const q = P(r, c, z); for (let k = 0; k < 3; k++) cajaPx(g, q[0] - k * 3, q[1] + k * 1.2 - 1, .04, .03, 2, ['#2F7AC8', '#E8C23A', '#3E9A5A'][k]); }
  // Carrusel a la derecha.
  redondo(g, .08, .28, .14, 1.6, 12, '#E8E0D0');
  for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2, p = P(.08 + Math.sin(a) * .1, .28 + Math.cos(a) * .1, 1.6); g.strokeStyle = '#C9A24A'; g.lineWidth = .4; g.beginPath(); g.moveTo(...p); g.lineTo(p[0], p[1] - 9); g.stroke(); g.fillStyle = ['#F2EEE6', '#5A3E28'][k % 2]; g.beginPath(); g.ellipse(p[0], p[1] - 4, 1.8, 1, 0, 0, 7); g.fill(); }
  redondo(g, .08, .28, .14, 0, 12, '#C8302E', { z0: 11, techo: 6, colTecho: k => k % 2 ? '#C8302E' : '#F6E3A0', alero: .17, caida: .6, remate: ap => { g.fillStyle = '#E8C23A'; g.beginPath(); g.arc(ap[0], ap[1] - 1, 1, 0, 7); g.fill(); } });
  // Castillo de la entrada a la izquierda.
  { const F = caras(.26, .2, 14, .1, -.26), piedra = '#E8DCEC'; sombraCasa(g, F); muros(g, F, piedra, '#8A6AA8'); puerta(g, F, 'izq', .5, .12, 7, '#5A3E6E', true); pretil(g, F, piedra);
    for (const [r, c] of [[F.f, F.a], [F.f, F.b], [F.t, F.b]]) redondo(g, r, c, .045, 18, 8, '#F2E8F4', { techo: 9, colTecho: '#5A7AC8', alero: .06 });
    { const q = P(F.f, F.a, 27); g.strokeStyle = '#5A4A3A'; g.lineWidth = .4; g.beginPath(); g.moveTo(...q); g.lineTo(q[0], q[1] - 5); g.stroke(); g.fillStyle = '#E8C23A'; g.beginPath(); g.moveTo(q[0], q[1] - 5); g.lineTo(q[0] + 3, q[1] - 4.2); g.lineTo(q[0], q[1] - 3.4); g.fill(); } }
  // Tramo de la montaña rusa que pasa por delante y la gente.
  ruta.filter((_, i) => i % 3 === 0).forEach(([r, c, z]) => { if (r <= .02) return; const p = P(r, c), q = P(r, c, z); g.strokeStyle = '#6E7480'; g.lineWidth = .6; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); });
  tramo(r => r > .02, 2.6, '#C8302E'); tramo(r => r > .02, .6, '#F6D27A');
  genteC(g, [[.42, -.2], [.44, -.06], [.4, .1], [.46, .3]]);
  { const q = P(.4, .44); g.strokeStyle = '#E8E4DA'; g.lineWidth = .3; g.beginPath(); g.moveTo(...q); g.lineTo(q[0] + 1, q[1] - 10); g.stroke(); for (const [dx, col] of [[-1, '#C8302E'], [2, '#2F7AC8'], [.6, '#E8C23A']]) { g.fillStyle = col; g.beginPath(); g.ellipse(q[0] + dx, q[1] - 12, 1.3, 1.6, 0, 0, 7); g.fill(); } }
}

// El proceso de construir, visible: estacas con cinta y cuerda del trazado, el topógrafo con su teodolito (primer año
// de la obra) e inauguración con cinta roja, moño, banderines tricolor y los vecinos (el año en que se termina).
function estacasObra(g) {
  const pts = [[-.34, -.34], [-.34, .34], [.34, .34], [.34, -.34]];
  g.strokeStyle = 'rgba(240,236,220,.9)'; g.lineWidth = .4; g.beginPath(); pts.forEach(([r, c], k) => { const q = P(r, c, 2); k ? g.lineTo(...q) : g.moveTo(...q); }); g.closePath(); g.stroke(); // cuerda del trazado
  for (const [r, c] of pts) { const q = P(r, c); g.strokeStyle = '#8A6440'; g.lineWidth = .8; g.beginPath(); g.moveTo(...q); g.lineTo(q[0], q[1] - 4); g.stroke(); g.fillStyle = '#E8487A'; g.beginPath(); g.moveTo(q[0], q[1] - 4); g.lineTo(q[0] + 2.2, q[1] - 3.6); g.lineTo(q[0], q[1] - 3); g.fill(); }
  const t = P(.36, -.02); sombraPie(g, t[0], t[1], 3, 1, .2); g.strokeStyle = '#5A4A3A'; g.lineWidth = .5; for (const dx of [-2, 0, 2]) { g.beginPath(); g.moveTo(t[0], t[1] - 6); g.lineTo(t[0] + dx, t[1] + (dx ? 0 : .6)); g.stroke(); } // trípode
  cajaPx(g, t[0], t[1], .03, .02, 1.6, '#E8C23A', { z0: 6 }); g.fillStyle = '#2E3A44'; g.beginPath(); g.arc(t[0] + 1.4, t[1] - 7, .5, 0, 7); g.fill(); // teodolito
  chico(g, .42, -.2, (x, y) => personaM(g, x, y, '#E8E4DA', '#C9A86A'), .7);
  chico(g, -.1, .44, (x, y) => { personaM(g, x, y, '#2F5D8A', null); g.strokeStyle = '#E86A2A'; g.lineWidth = .5; g.beginPath(); g.moveTo(x + 1.6, y - 2); g.lineTo(x + 1.6, y - 13); g.stroke(); g.fillStyle = '#E86A2A'; for (let k = 0; k < 3; k++) g.fillRect(x + 1.3, y - 12 + k * 3, .6, 1.4); }, .7); // el cadenero con la mira
}
function inauguracion(g) {
  const a = P(.42, -.22), b = P(.42, .22);
  for (const q of [a, b]) { sombraPie(g, q[0], q[1], 1.4, .5, .2); g.strokeStyle = '#C9A24A'; g.lineWidth = .8; g.beginPath(); g.moveTo(...q); g.lineTo(q[0], q[1] - 7); g.stroke(); g.fillStyle = '#C9A24A'; g.beginPath(); g.arc(q[0], q[1] - 7.4, .6, 0, 7); g.fill(); }
  g.strokeStyle = '#C8202A'; g.lineWidth = 1; g.beginPath(); g.moveTo(a[0], a[1] - 5); g.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 3.6, b[0], b[1] - 5); g.stroke(); // la cinta
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 4.2]; g.fillStyle = '#C8202A'; g.beginPath(); g.ellipse(m[0] - 1.4, m[1], 1.4, .9, -.4, 0, 7); g.ellipse(m[0] + 1.4, m[1], 1.4, .9, .4, 0, 7); g.fill(); g.fillRect(m[0] - .8, m[1], .5, 2.4); g.fillRect(m[0] + .3, m[1], .5, 2.6); // el moño
  const c0 = P(.1, -.46, 16), c1 = P(.1, .46, 16); g.strokeStyle = '#3A3A3A'; g.lineWidth = .25; g.beginPath(); g.moveTo(...c0); g.quadraticCurveTo((c0[0] + c1[0]) / 2, (c0[1] + c1[1]) / 2 + 5, ...c1); g.stroke();
  for (let k = 1; k < 10; k++) { const t = k / 10, x = c0[0] + (c1[0] - c0[0]) * t, y = c0[1] + (c1[1] - c0[1]) * t + 5 * 4 * t * (1 - t) * .5; g.fillStyle = TRICOLOR[k % 3]; g.beginPath(); g.moveTo(x - 1, y); g.lineTo(x + 1, y + .5); g.lineTo(x, y + 2.6); g.fill(); } // banderines
  chico(g, .5, -.02, (x, y) => { personaM(g, x, y, '#2A2A30', null); g.strokeStyle = '#B8BCC0'; g.lineWidth = .4; g.beginPath(); g.moveTo(x - 1.4, y - 6); g.lineTo(x - 3, y - 6.8); g.stroke(); }, .72); // el alcalde con las tijeras
  genteC(g, [[.56, -.3], [.6, .26], [.52, .36], [.62, -.12]]);
  chico(g, .3, -.42, (x, y) => { personaM(g, x, y, '#2F3E5C', '#1E1E24'); g.fillStyle = '#D8B04A'; g.beginPath(); g.ellipse(x + 2.4, y - 7.2, 1.8, 1.8, 0, 0, 7); g.fill(); }, .66); // la banda
  chico(g, .26, -.3, (x, y) => { personaM(g, x, y, '#2F3E5C', '#1E1E24'); g.fillStyle = '#D8B04A'; g.fillRect(x + 1.2, y - 7, 3.4, .7); }, .66);
}

function hallazgoPijao(g) { // excavación con cuadrícula de cuerdas, vasijas y una urna funeraria pijao, y el maestro que la mira
  const q = P(.12, -.12); g.fillStyle = '#7A5A3E'; g.beginPath(); g.ellipse(q[0], q[1], 16, 7, 0, 0, 7); g.fill(); g.fillStyle = '#5E4430'; g.beginPath(); g.ellipse(q[0] + 1, q[1] + 1, 12, 5, 0, 0, 7); g.fill();
  g.strokeStyle = 'rgba(240,236,220,.85)'; g.lineWidth = .3; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(q[0] - 13, q[1] + k * 2); g.lineTo(q[0] + 13, q[1] + k * 2); g.stroke(); g.beginPath(); g.moveTo(q[0] + k * 5, q[1] - 5.6); g.lineTo(q[0] + k * 5, q[1] + 5.6); g.stroke(); }
  for (const [dx, dy, s, col] of [[-6, 1, 1, '#B8703E'], [3, -1, 1.3, '#A05A32'], [8, 2, .8, '#C88A52']]) { cilindroV(g, q[0] + dx, q[1] + dy, 1.6 * s, 2.6 * s, col, { arriba: 1 * s }); g.strokeStyle = 'rgba(60,30,15,.6)'; g.lineWidth = .25; g.beginPath(); g.moveTo(q[0] + dx - 1.2 * s, q[1] + dy - 1.4 * s); g.lineTo(q[0] + dx + 1.2 * s, q[1] + dy - 1 * s); g.stroke(); } // vasijas con su franja pintada
  for (const [r, c] of [[-.12, -.4], [-.12, .16], [.36, .16], [.36, -.4]]) { const p = P(r, c); g.strokeStyle = '#8A6440'; g.lineWidth = .7; g.beginPath(); g.moveTo(...p); g.lineTo(p[0], p[1] - 3); g.stroke(); }
  chico(g, .42, .26, (x, y) => personaM(g, x, y, '#E8E4DA', '#2E2A28'), .7); chico(g, .3, -.46, (x, y) => personaM(g, x, y, '#6E4A3A', '#C9A86A'), .7);
}

export function recetasPublicos(e = 1, h = [0, 1, 2, 5][e]) {
  HIST = h;
  const L = [
    ['chicheria', 96, 96, 48, 64, chicheria], ['gallera', 96, 100, 48, 66, gallera], ['kiosco', 96, 100, 48, 66, kiosco], ['circo', 100, 104, 50, 70, circo],
    ['cine', 100, 104, 50, 70, cine], ['billar', 96, 92, 48, 62, billar], ['feria', 104, 110, 52, 74, feria], ['balneario', 104, 90, 52, 56, balneario],
    ['centroComercial', 108, 96, 54, 62, centroComercial], ['discoteca', 100, 120, 50, 86, discoteca], ['ecoparque', 104, 110, 52, 76, ecoparque], ['parqueTematico', 108, 110, 54, 76, parqueTematico],
    ['estacas', 80, 60, 40, 40, estacasObra], ['hallazgo', 80, 56, 40, 36, hallazgoPijao], ['inaug', 80, 64, 40, 42, inauguracion],
    ['escuela', 96, 96, 48, 68, escuela6],
    ['hospital', 112, 124, 56, 94, hospital6],
    ['taller', 96, 92, 48, 66, (g, e, h) => h === 5 ? naveIndustrial(g) : taller6(g, e, h)],
    ['escuelab', 96, 96, 48, 68, (g, e, h) => escuelaVariante(g, e, h, 1)], ['escuelac', 96, 96, 48, 68, (g, e, h) => escuelaVariante(g, e, h, 2)],
    ['hospitalb', 112, 124, 56, 94, (g, e, h) => hospitalVariante(g, e, h, 1)], ['hospitalc', 112, 124, 56, 94, (g, e, h) => hospitalVariante(g, e, h, 2)],
    ['tallerb', 96, 92, 48, 66, (g, e, h) => tallerVariante(g, e, h, 1)], ['tallerc', 96, 92, 48, 66, (g, e, h) => tallerVariante(g, e, h, 2)],
    ['pergola', 40, 40, 20, 24, pergolaV], ['jardinera', 36, 44, 18, 30, jardineraV],
    ['recaudo', 84, 84, 42, 62, recaudo6],
    ['biblioteca', 120, 116, 60, 84, biblioteca6],
    ['teatro', 138, 122, 69, 92, (g, e, h) => h === 5 ? teatroModerno(g) : teatroN(g, e)],
    ['cancha', 108, 90, 54, 60, cancha6], ['cementerio', 96, 72, 48, 44, (g, e, h) => h === 5 ? cementerioParque(g) : cementerio6(g, e, h)],
    ['policia', 88, 92, 44, 70, policia6],
    ['cuartel', 136, 124, 68, 92, (g, e, h) => h === 5 ? batallonModerno(g) : cuartel6(g, e, h)],
    ['banco', 124, 150, 62, 118, banco6],
    ['universidad', 128, 124, 64, 88, universidad6],
    ['acueducto', 92, 76, 46, 50, (g, e, h) => h === 5 ? plantaAgua(g, h) : acueducto6(g, e, h)],
    ['plaza0', 100, 80, 50, 56, g => plazaN(g, 0)], ['plaza1', 100, 82, 50, 58, g => plazaN(g, 1)], ['plaza2', 100, 84, 50, 60, g => plazaN(g, 2)], ['plaza3', 100, 90, 50, 66, g => plazaN(g, 3)],
    ['estadio', 148, 132, 74, 102, (g, e, h) => h === 5 ? estadioModerno(g) : estadioN(g, e)],
    ['m_museo', 104, 104, 52, 76, g => museoN(g)],
    ['m_mv_jardin', 100, 96, 50, 64, jardinBotanico], ['m_mv_conservatorio', 100, 110, 50, 78, conservatorio], ['m_mv_tunel', 100, 70, 50, 52, tunel], ['m_mv_parque', 100, 76, 50, 58, parqueNevados],
    ['m_monumento', 40, 70, 20, 56, monumentoVictimas],
    ['andamio', 60, 64, 30, 56, andamioV], ['cimientos', 68, 36, 34, 19, cimientosV], ['material', 30, 22, 15, 15, materialV], ['ruina', 64, 46, 32, 30, ruinaV], ['tumba', 12, 16, 6, 13, tumbaV], ['velas', 30, 22, 15, 15, velasV], ['fuente', 44, 34, 22, 24, fuenteV], ['maleza', 22, 16, 11, 12, malezaV], ['chimenea', 16, 58, 8, 54, chimeneaV], ['nave', 48, 40, 24, 26, naveV], ['cipres', 18, 46, 9, 42, cipresV],
    ...['trilladora', 'trapiche', 'cigarreria', 'molino', 'chocolate', 'textiles', 'fundicion', 'artesanias'].map(pr => ['carga-' + pr, 28, 20, 14, 16, g => cargaV(g, pr)]),
    ['m_estandarte', 40, 60, 16, 48, estandarte], ['m_valla', 50, 52, 25, 40, valla], ['m_placa', 34, 40, 17, 30, placaConmemorativa], ['m_pancarta', 60, 54, 30, 40, pancartas], ['m_vivero', 64, 54, 32, 36, vivero], ['sinCamino', 30, 34, 13, 28, sinCaminoNuevo],
    ['m_colono', 72, 60, 36, 40, g => ranchoColono(g, 'colono')], ['m_arriendo', 72, 60, 36, 40, g => ranchoColono(g, 'arriendo')], ['m_sorteo', 72, 60, 36, 40, g => ranchoColono(g, 'sorteo')], ['m_resguardo', 64, 64, 30, 44, bohio], ['m_trinchera', 64, 44, 32, 28, trincheraNueva], ['m_madrevieja', 64, 40, 32, 22, madrevieja],
    ['m_telegrafo', 64, 54, 32, 36, telegrafo], ['m_radio', 44, 70, 18, 56, torreRadio], ['m_internet', 44, 62, 18, 50, antenaInternet], ['m_acta', 34, 30, 17, 20, actaPiedra], ['m_tratado', 40, 50, 20, 38, mojonTratado], ['m_ferrocarril', 96, 82, 48, 56, estacionTren], ['m_aeropuerto', 100, 72, 50, 44, aeropuerto],
    ['m_dique', 76, 52, 38, 34, dique], ['m_reservorio', 72, 52, 36, 30, reservorio], ['m_tanques', 70, 56, 35, 36, tanques],
    ['m_granero', 64, 70, 32, 50, granero], ['m_cooperativa', 84, 86, 42, 60, cooperativa], ['m_escuelita', 80, 88, 40, 62, escuelita],
    ['m_parcela', 72, 60, 36, 38, parcela], ['m_reten', 64, 56, 32, 38, reten], ['m_campamento', 64, 50, 32, 34, campamento],
    ['m_cruz', 40, 54, 20, 44, g => cruzCamino(g)], ['muroFotos', 56, 50, 28, 34, g => muroFotos(g)],
    ['m_represa', 100, 70, 50, 46, represa], ['m_megaobra', 84, 104, 42, 70, megaobra], ['m_automatizacion', 84, 70, 42, 48, automatizacion],
    ['m_electricidad', 76, 76, 38, 52, electricidad], ['m_imprenta', 72, 66, 36, 46, imprenta], ['m_asentamiento', 72, 56, 36, 38, asentamiento],
    ['m_olla', 60, 52, 30, 36, olla], ['m_mural', 70, 56, 35, 38, mural], ['sabana', 44, 24, 22, 13, g => sabana(g)], ['impactos', 26, 20, 13, 10, g => impactos(g)], ['mesaPaz', 60, 60, 30, 40, g => mesaPaz(g)],
    ['molino', 96, 92, 48, 66, molino6],
    ['aserradero', 96, 86, 48, 60, (g, e, h) => h === 5 ? aserraderoModerno(g, h) : aserradero6(g, e, h)],
    ['cantera', 104, 96, 52, 68, canteraN],
    ['estudio', 84, 90, 42, 62, estudio6],
    ['puerto', 96, 80, 48, 56, puerto6], ['mina', 96, 78, 48, 56, mina6],
    ['sede-republica', 104, 104, 52, 72, cabildo],
    ['sede-monarquia', 104, 112, 52, 78, palacio],
    ['sede-aristocracia', 104, 100, 52, 72, casona],
    ['sede-tirania', 100, 104, 50, 76, fortaleza],
    ['sede-oligarquia', 100, 100, 50, 70, comercio],
    ['sede-demagogia', 100, 96, 50, 66, tribuna],
    ['mercado0', 104, 100, 52, 74, (g, e, h) => { mercadoToldos(g, [0, 1, 2, 3, 3, 3][h], false); vidaMercado(g, [0, 1, 2, 3, 3, 3][h], false); }], ['mercado0v', 90, 76, 45, 52, (g, e, h) => mercadoToldos(g, [0, 1, 2, 3, 3, 3][h], true)],
    ['mercado2', 112, 110, 56, 76, (g, e, h) => { if (h === 5) return supermercado(g, false); mercado2_6(g, e, h, false); if (h !== 3 && h !== 5) vidaMercado(g, [0, 1, 2, 3, 3, 3][h], true); }], ['mercado2v', 100, 96, 50, 68, (g, e, h) => h === 5 ? supermercado(g, true) : mercado2_6(g, e, h, true)],
    ['mercado2b', 112, 110, 56, 76, (g, e, h) => mercadoVariante(g, e, h, 1, false)], ['mercado2bv', 100, 96, 50, 68, (g, e, h) => mercadoVariante(g, e, h, 1, true)],
    ['mercado2c', 104, 104, 52, 76, (g, e, h) => mercadoVariante(g, e, h, 2, false)], ['mercado2cv', 104, 104, 52, 76, (g, e, h) => mercadoVariante(g, e, h, 2, true)]
  ].map(([k, w, alto, ax, ay, f]) => [k, w, alto, ax, ay, g => f(g, e, h)]);
  // La iglesia: capilla de bahareque, iglesia colonial con espadaña, templo de dos torres y templo restaurado.
  return [...L, ...[0, 1, 2, 3].map(k => ['iglesia' + k, 110, 130, 55, 96, g => iglesiaEpoca(g, k)])];
}

// Para la portada: la iglesia y el cabildo pintados fuera del mapa.
export { iglesiaEpoca, cabildo };
