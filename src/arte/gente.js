// Pobladores del Tolima (renovación colonial, 6 de octubre). Pedido de Juan: silueta limpia y animación suave.
// Estilo plano como los retratos (Reigns): color liso con una sola sombra de borde nítido a la derecha (la luz viene
// de la izquierda), sin contornos ni degradados, y cara mínima. Ropa del campo tolimense: sombrero aguadeño y ruana
// del campesino, falda larga y pañolón de la campesina, delantal de cuero del artesano, levita y sombrero de la élite;
// ropa moderna (jean, camiseta, gorra) en las épocas del ladrillo y el concreto. Doce cuadros al caminar (antes
// ocho): cada cuadro es el mismo dibujo en otro momento del paso, con los mismos colores, para que no salte.
import { shade, lienzo, contorno, RES_HOJA, ES_CELULAR } from './fresco.js';
import { sombraSuave } from './plano.js';

export const TIPOS_GENTE = {
  campesino: [['#8E3B2A', '#D9B54A'], ['#3F5E7A', '#C9A24A'], ['#5B4636', '#B84A3A']],
  campesina: [['#B23A2E'], ['#2F6E8E'], ['#C08A2A']],
  artesano: [['#5C7C9A'], ['#7A5C8A'], ['#4E7A5A']],
  elite: [['#2E3440'], ['#4A3B2E'], ['#3A4A40']],
  nino: [['#E0A030'], ['#3E8E7E'], ['#D0604A']],
  // Uniformados (dibujo propio, pedido de Juan: que no sean campesinos teñidos): soldado, policía y hombre armado.
  soldado: [['#6F7A4A'], ['#6F7A4A'], ['#6F7A4A']],
  policia: [['#3E5B40'], ['#3E5B40'], ['#3E5B40']],
  armado: [['#5E6644'], ['#5E6644'], ['#5E6644']]
};
const PIEL = ['#C98E62', '#E0B08A', '#A8734C'];
// Tamaño de las personas en el mapa (antes .62: una persona medía casi el doble de la puerta de una casa; pedido de
// Juan: tamaños en proporción con la naturaleza y la infraestructura).
export const TAM_GENTE = .5;

// Figura plana: color liso y la sombra de la derecha con borde nítido (sin contorno).
function forma(g, pts, col, curva = true) {
  g.beginPath(); g.moveTo(...pts[0]);
  if (curva) { for (let k = 1; k < pts.length; k++) { const p = pts[k], q = pts[(k + 1) % pts.length]; g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } }
  else pts.slice(1).forEach(p => g.lineTo(...p));
  g.closePath(); g.fillStyle = col; g.fill();
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs);
  g.save(); g.clip(); g.fillStyle = shade(col, -.2); g.fillRect(x0 + (x1 - x0) * .62, Math.min(...ys) - 1, x1 - x0, Math.max(...ys) - Math.min(...ys) + 2); g.restore();
}
// Miembro (pierna o brazo) con codo o rodilla: de a a b pasando por m; grueso w; liso, sin contorno.
function miembro(g, a, m, b, w, col) {
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...m, ...b); g.stroke();
}
const elipse = (g, x, y, rx, ry, col, rot = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 7); g.fill(); };

// Momento del paso de cada cuadro (de 0 a 1). Los cuadros 0 a 3 son los cuatro tiempos de antes (0, ¼, ½ y ¾), así
// las escenas que los usan siguen igual; del 4 al 11 son los tiempos intermedios.
const FASE = [0, 3, 6, 9, 1, 2, 4, 5, 7, 8, 10, 11].map(k => k / 12);
// Orden de los doce cuadros al caminar.
export const PASOS12 = [0, 4, 5, 1, 6, 7, 2, 8, 9, 3, 10, 11];
// Cuadro del paso según lo andado (los doce dibujos del ciclo: el andar fluye sin saltos).
export const pasoDe = fase => PASOS12[((Math.floor(fase * 3) % 12) + 12) % 12];
// Dibuja una figura con los pies en (0, 0). frente: true de frente, false de espaldas. paso: 0 a 11. mod: ropa moderna.
export function figura(g, tipo, vi, frente, paso, mod = false, acc = null) {
  if (UNIFORMES[tipo]) return uniformado(g, tipo, vi, frente, paso, mod);
  const pz = acc ? poseAccion(acc.k, acc.n, acc.N) : null; // acción de oficio: sembrar, picar, vender…
  const V = TIPOS_GENTE[tipo][vi], piel = PIEL[vi % 3];
  const ph = FASE[paso] * Math.PI * 2, sw = Math.sin(ph), alza = Math.abs(sw) * .35;
  const nino = tipo === 'nino', E = nino ? .72 : 1, dir = frente ? 1 : -1;
  // Sombra suave en el suelo, del mismo sol que la de árboles y animales.
  sombraSuave(g, 2.6 * E, 0, 2.6 * E, .2); // solo el contacto con el suelo; la sombra larga la pone Pobladores aparte (no se voltea)
  g.save(); g.scale(E, E); g.translate(0, -alza);
  const falda = tipo === 'campesina' && !mod;
  const pantalon = mod ? (tipo === 'elite' ? '#3A3A44' : '#3F5872') : { campesino: '#EFE8D8', campesina: '#EFE8D8', artesano: '#5A4A3C', elite: '#2E2E34', nino: '#4A5A70' }[tipo];
  const zapato = tipo === 'elite' || mod ? '#2A2420' : '#C9B48A'; // alpargatas de fique en el campo
  // Piernas: la que avanza se levanta y dobla la rodilla.
  const pie = s => { const lev = Math.max(0, s) * 1.5; return { x: s * .55, y: -lev, rod: [s * .9 + .2, -6 - lev * .6] }; };
  const P1 = pie(sw), P2 = pie(-sw);
  const caderas = [[-1, -11.2, P1], [1, -11.2, P2]];
  // La pierna de atrás primero.
  const orden = sw >= 0 ? [1, 0] : [0, 1];
  if (pz && pz.suelo) SUELOS[pz.suelo](g);
  if (pz && pz.sienta) {
    if ((pz.prop && pz.prop.k === 'banca') || pz.banca) PROPS.banca(g); // la banca de piedra va detrás de las piernas
    if ((pz.prop && pz.prop.k === 'cajon') || pz.banquito) PROPS.banquito(g); // sentado en su banquito
    if (pz.silla) PROPS.sillaRecostada(g); // la silla inclinada contra la pared
    for (const hx of [1, -1]) { miembro(g, [hx, -6.4], [hx * 1.2 + 2.2, -5.8], [hx * 1.1 + 2.6, -.8], 1.75, hx > 0 ? shade(pantalon, -.18) : pantalon); elipse(g, hx * 1.1 + 3.1, -.4, 1.25, .65, zapato); }
  } else for (const i of orden) {
    const [hx, hy, Pp] = caderas[i], x = hx + Pp.x;
    if (!falda) miembro(g, [hx, hy], [hx + Pp.rod[0] * .5, Pp.rod[1]], [x, Pp.y - .8], 1.75, i === orden[0] ? shade(pantalon, -.18) : pantalon); // la de atrás, en sombra
    elipse(g, x + .5 * dir, Pp.y - .4, 1.25, .65, zapato);
  }
  // Torso: camisa, blusa, chaleco o camiseta.
  g.save(); if (pz) { g.translate(0, -(pz.lift || 0)); g.translate(0, -11); g.rotate(pz.lean || 0); g.translate(0, 11); } // el cuerpo se inclina desde la cadera
  const camisa = mod ? (tipo === 'elite' ? '#ECE8E0' : V[0]) : { campesino: '#F4EFE4', campesina: '#F6F1E6', artesano: '#E8DCC4', elite: V[0], nino: V[0] }[tipo];
  const torso = [[-2.6, -20.6], [0, -21.2], [2.6, -20.6], [2.4, -15.5], [2.2, -11], [0, -10.6], [-2.2, -11], [-2.4, -15.5]];
  forma(g, torso, camisa);
  if (falda && pz && pz.sienta) forma(g, [[-2.3, -13.2], [2.3, -13.2], [5, -7.2], [4.6, -5.6], [-3.4, -5.6], [-3.6, -7.2]], V[0]); // sentada: la falda cubre las rodillas
  else if (falda) {
    const v = sw * .5;
    forma(g, [[-2.3, -13.2], [2.3, -13.2], [3.6 + v * .3, -6], [4.2 + v, -1.2], [0, -.6], [-4.2 + v, -1.2], [-3.6 + v * .3, -6]], V[0]);
    g.save(); g.globalAlpha = .45; g.strokeStyle = shade(V[0], -.35); g.lineWidth = .4; for (const x of [-1.8, 0, 1.8]) { g.beginPath(); g.moveTo(x * .6, -12.5); g.quadraticCurveTo(x + v * .5, -6, x * 1.25 + v, -1.3); g.stroke(); } g.restore();
    g.save(); g.globalAlpha = .9; g.strokeStyle = shade(V[0], .35); g.lineWidth = .5; g.beginPath(); g.moveTo(-4 + v, -2.2); g.quadraticCurveTo(0, -1.6, 4 + v, -2.2); g.stroke(); g.restore(); // vuelo de la falda
  }
  // Prendas encima.
  if (tipo === 'campesino' && !mod) {
    // Ruana de lana en dos colores, con franjas al ruedo.
    forma(g, [[-2.9, -21], [0, -21.6], [2.9, -21], [4.4, -15.6], [4.6, -14], [0, -12.4], [-4.6, -14], [-4.4, -15.6]], V[0]);
    g.save(); g.strokeStyle = V[1]; g.lineWidth = .5; g.globalAlpha = .9; for (const y of [-14.3, -15.2]) { g.beginPath(); g.moveTo(-4.3, y); g.quadraticCurveTo(0, y + 1.6, 4.3, y); g.stroke(); } g.restore();
  }
  if (tipo === 'campesina' && !mod) forma(g, [[-2.9, -20.8], [0, -21.4], [2.9, -20.8], [3.2, -18.4], [0, -17.4], [-3.2, -18.4]], V[0] === '#B23A2E' ? '#E7C76B' : '#B23A2E'); // pañolón sobre los hombros
  if (tipo === 'artesano' && !mod && frente) forma(g, [[-1.9, -19], [1.9, -19], [2.3, -10.4], [-2.3, -10.4]], '#8A6A48', false); // delantal de cuero
  if (tipo === 'artesano' && !mod) { forma(g, [[-2.6, -20.6], [-1.2, -21], [-1, -12], [-2.3, -11.4]], V[0], false); forma(g, [[2.6, -20.6], [1.2, -21], [1, -12], [2.3, -11.4]], V[0], false); } // chaleco
  if (tipo === 'elite' && !mod) {
    // Levita con faldones; camisa blanca y corbatín.
    forma(g, [[-2.8, -20.8], [-.8, -21], [-.6, -12], [-1.6, -6.8], [-3, -7.2], [-2.6, -14]], V[0], false);
    forma(g, [[2.8, -20.8], [.8, -21], [.6, -12], [1.6, -6.8], [3, -7.2], [2.6, -14]], V[0], false);
    if (frente) { elipse(g, 0, -19.6, .7, 1.4, '#F4F1E8'); elipse(g, 0, -20.4, .9, .35, '#7A1E1E'); }
  }
  if (mod && tipo === 'elite' && frente) { forma(g, [[-.7, -20.6], [.7, -20.6], [.3, -15], [-.3, -15]], '#6E2A2A', false); }
  // Brazos: van al contrario de las piernas; la mano en color piel.
  const manga = tipo === 'campesino' && !mod ? V[0] : tipo === 'elite' && !mod ? V[0] : camisa;
  const brazo = (s, lado) => { const a = [lado * 2.6, -19.8], h = [lado * 3 + s * .8, -12.8 + Math.abs(s) * .3], m = [lado * 3.2 + s * .3, -16.4]; miembro(g, a, m, h, 1.4, manga); elipse(g, h[0], h[1] + .45, .75, .8, piel); };
  if (pz) brazosAccion(g, pz, manga, piel); else { brazo(-sw, -1); brazo(sw, 1); }
  if (tipo === 'elite' && !mod && !pz) { g.strokeStyle = '#4A3424'; g.lineWidth = .55; g.beginPath(); g.moveTo(3 + sw * .8, -12.2); g.lineTo(3.8 + sw * .4, -.3); g.stroke(); elipse(g, 3 + sw * .8, -12.6, .45, .4, '#C9A24A'); } // bastón
  if (tipo === 'campesino' && !mod) { g.strokeStyle = '#5A3A24'; g.lineWidth = .8; g.lineCap = 'round'; g.beginPath(); g.moveTo(-2.6, -12.2); g.quadraticCurveTo(-3.4, -10, -3.2, -8.2); g.stroke(); } // machete en su funda de cuero, al cinto
  // Cuello y cabeza en tres cuartos: la cara mira un poco a la derecha.
  elipse(g, 0, -21.4, .65, .9, shade(piel, -.1));
  g.fillStyle = piel; g.beginPath(); g.ellipse(0, -23.6, 1.9, 2.2, 0, 0, 7); g.fill();
  g.save(); g.clip(); g.fillStyle = shade(piel, -.16); g.fillRect(.7, -26, 2, 5); g.restore(); // sombra nítida de la cara
  const pelo = vi === 2 ? '#4A2E1E' : '#231C17';
  if (frente) {
    g.fillStyle = pelo; g.beginPath(); g.ellipse(-.2, -24.7, 2, 1.3, 0, Math.PI, Math.PI * 2); g.fill();
    if (tipo === 'campesina' || (tipo === 'nino' && vi === 1)) { g.beginPath(); g.ellipse(-1.8, -23.4, .6, 1.5, 0, 0, 7); g.fill(); }
    g.fillStyle = '#2A1E18'; g.beginPath(); g.arc(.15, -23.5, .26, 0, 7); g.arc(1.25, -23.5, .24, 0, 7); g.fill(); // ojos, nada más (cara mínima)
  } else {
    g.fillStyle = pelo; g.beginPath(); g.ellipse(0, -23.8, 2, 2.15, 0, 0, 7); g.fill();
    if (tipo === 'campesina') { g.beginPath(); g.ellipse(0, -21.3, .7, 1.8, 0, 0, 7); g.fill(); } // trenza
  }
  // Sombreros y tocados.
  if (tipo === 'campesino' && !mod) {
    // Sombrero aguadeño: ala ancha blanca y cinta negra.
    forma(g, [[-4.3, -25.6], [0, -26.6], [4.3, -25.6], [0, -24.5]], '#F4EFE2');
    forma(g, [[-1.9, -25.7], [-1.7, -28.1], [0, -28.6], [1.7, -28.1], [1.9, -25.7]], '#F4EFE2');
    g.fillStyle = '#231F1C'; g.fillRect(-1.85, -26.6, 3.7, .7);
  }
  if (tipo === 'campesina' && !mod) forma(g, [[-2.2, -24.3], [-1.6, -26.2], [0, -26.5], [1.6, -26.2], [2.2, -24.3], [0, -24.8]], V[0] === '#B23A2E' ? '#E7C76B' : '#B23A2E'); // pañoleta
  if (tipo === 'artesano' && !mod) { forma(g, [[-2.1, -24.8], [-1.6, -26.6], [0, -27], [1.6, -26.6], [2.1, -24.8]], '#3F4A55'); g.fillStyle = '#2E363E'; g.fillRect(frente ? 0 : -3.2, -25.1, 3.2, .6); } // gorra de paño
  if (tipo === 'elite' && !mod) { forma(g, [[-3.2, -25.5], [0, -26.1], [3.2, -25.5], [0, -24.9]], '#1F2226'); forma(g, [[-1.8, -25.6], [-1.7, -29.3], [1.7, -29.3], [1.8, -25.6]], '#1F2226', false); g.fillStyle = '#6E2A2A'; g.fillRect(-1.75, -26.6, 3.5, .6); } // sombrero de copa
  if (mod && (tipo === 'campesino' || tipo === 'artesano')) { const c = tipo === 'campesino' ? '#9C2F25' : '#2F5D8A'; forma(g, [[-2.1, -24.9], [-1.8, -26.5], [0, -26.8], [1.8, -26.5], [2.1, -24.9]], c); if (frente) { g.fillStyle = shade(c, -.2); g.fillRect(-.2, -25.2, 3.4, .6); } } // gorra
  if (nino && vi === 1 && !mod) forma(g, [[-2.2, -24.6], [0, -26.6], [2.2, -24.6]], '#E0A030'); // sombrerito
  g.restore(); // inclinación
  g.restore();
}

// ---------- Uniformados ----------
// Cada uno con su ropa según la época (mod: desde la época del ladrillo). Colores: tela, sombra de la tela, manchas del
// camuflado (si tiene), botas, tocado.
const UNIFORMES = {
  soldado: { viejo: { tela: '#9A8C5E', pant: '#8A7D52', bota: '#3A2E24', polaina: '#D8CDB0', tocado: 'quepis', tocCol: '#8A7D52', arma: 'hombro' },
    nuevo: { tela: '#6F7A4A', pant: '#66704A', manchas: ['#4E5634', '#8C8A5A', '#3B3A2A'], bota: '#1E1C1A', chaleco: '#56603E', tocado: 'casco', tocCol: '#5A6440', arma: 'pecho' } },
  policia: { viejo: { tela: '#2F3E5C', pant: '#2A3650', bota: '#1E1C1A', correaje: '#EDE6D2', tocado: 'quepis', tocCol: '#26324A', arma: 'hombro' },
    nuevo: { tela: '#3E5B40', pant: '#38523A', bota: '#1E1C1A', chalecoLuz: '#C9DE4A', tocado: 'gorra', tocCol: '#344C36', arma: 'cinto' } },
  armado: { viejo: { tela: '#E9E1CE', pant: '#D8CFB8', bota: '#C9B48A', ruana: '#4A4038', panuelo: '#B0302A', tocado: 'sombrero', tocCol: '#2A2420', cartuchera: true, arma: 'bandolera' },
    nuevo: { tela: '#5E6644', pant: '#565C40', manchas: ['#3E4430', '#7A7652', '#2E2C24'], bota: '#141414', botaAlta: true, panuelo: '#2A2A2A', morral: '#4A4A36', tocado: 'gorra', tocCol: '#4A5034', arma: 'bajo' } }
};
// Fusil de a (culata) a b (boca del cañón).
function fusil(g, a, b, moderno) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, nx = -uy, ny = ux;
  const at = t => [a[0] + dx * t, a[1] + dy * t];
  g.lineCap = 'round';
  // Culata (más ancha), cuerpo y cañón delgado.
  const c0 = at(0), c1 = at(.3);
  g.fillStyle = moderno ? '#26262A' : '#6B4426'; g.beginPath(); g.moveTo(c0[0] + nx * 1, c0[1] + ny * 1); g.lineTo(c1[0] + nx * .55, c1[1] + ny * .55); g.lineTo(c1[0] - nx * .55, c1[1] - ny * .55); g.lineTo(c0[0] - nx * .7, c0[1] - ny * .7); g.closePath(); g.fill();
  g.strokeStyle = moderno ? '#2E2E33' : '#5A3A22'; g.lineWidth = 1.05; g.beginPath(); g.moveTo(...at(.28)); g.lineTo(...at(.72)); g.stroke();
  g.strokeStyle = '#3A3C40'; g.lineWidth = .55; g.beginPath(); g.moveTo(...at(.6)); g.lineTo(...b); g.stroke();
  if (moderno) { const m = at(.5); g.fillStyle = '#1E1E22'; g.beginPath(); g.moveTo(m[0], m[1]); g.lineTo(m[0] - nx * 2.2 + ux * .6, m[1] - ny * 2.2 + uy * .6); g.lineTo(m[0] - nx * 2 + ux * 1.5, m[1] - ny * 2 + uy * 1.5); g.lineTo(...at(.58)); g.closePath(); g.fill(); } // proveedor curvo
  else { const m = at(.45); g.fillStyle = '#8A8E94'; g.beginPath(); g.arc(m[0], m[1], .35, 0, 7); g.fill(); } // cerrojo
}
// Manchas del camuflado dentro de la forma que ya está recortada.
function camuflado(g, cols, x0, y0, x1, y1, semilla) {
  let s = semilla * 9301 + 49297; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let k = 0; k < 14; k++) { g.fillStyle = cols[k % cols.length]; g.globalAlpha = .85; g.beginPath(); g.ellipse(x0 + rnd() * (x1 - x0), y0 + rnd() * (y1 - y0), .6 + rnd() * 1.1, .35 + rnd() * .6, rnd() * 3, 0, 7); g.fill(); }
  g.globalAlpha = 1;
}
function uniformado(g, tipo, vi, frente, paso, mod) {
  const U = UNIFORMES[tipo][mod ? 'nuevo' : 'viejo'], piel = PIEL[vi % 3];
  const ph = FASE[paso] * Math.PI * 2, sw = Math.sin(ph), alza = Math.abs(sw) * .35, dir = frente ? 1 : -1;
  sombraSuave(g, 3.8, 0, 3.8, .28);
  g.save(); g.translate(0, -alza);
  // Piernas con botas (el paso es más firme: rodilla más alta).
  const pie = s => { const lev = Math.max(0, s) * 1.6; return { x: s * .6, y: -lev, rod: [s * .9 + .2, -6 - lev * .6] }; };
  const P1 = pie(sw), P2 = pie(-sw), caderas = [[-1, -11.2, P1], [1, -11.2, P2]], orden = sw >= 0 ? [1, 0] : [0, 1];
  for (const i of orden) {
    const [hx, hy, Pp] = caderas[i], x = hx + Pp.x, col = i === orden[0] ? shade(U.pant, -.2) : U.pant;
    miembro(g, [hx, hy], [hx + Pp.rod[0] * .5, Pp.rod[1]], [x, Pp.y - .8], 1.85, col);
    if (U.manchas) { g.save(); g.globalAlpha = .8; elipse(g, hx + Pp.rod[0] * .3, Pp.rod[1] - 1.5, .55, .9, U.manchas[i]); g.restore(); }
    const alta = U.botaAlta ? 4.6 : U.polaina ? 0 : 2.2;
    if (alta) miembro(g, [x - .05, Pp.y - .8 - alta], [x, Pp.y - .8 - alta / 2], [x, Pp.y - .7], 2.05, U.bota);
    if (U.polaina) miembro(g, [x - .05, Pp.y - 4], [x, Pp.y - 2.6], [x, Pp.y - 1.2], 2, U.polaina);
    elipse(g, x + .55 * dir, Pp.y - .4, 1.35, .72, U.bota);
  }
  // Morral a la espalda (se ve detrás si va de frente).
  if (U.morral && frente) forma(g, [[-3.4, -20], [-1.6, -20.4], [-1.4, -14.4], [-3.6, -14.2]], shade(U.morral, -.15), false);
  // Torso.
  const torso = [[-2.7, -20.7], [0, -21.3], [2.7, -20.7], [2.6, -15.5], [2.4, -11], [0, -10.6], [-2.4, -11], [-2.6, -15.5]];
  if (U.ruana) {
    forma(g, torso, U.tela);
    forma(g, [[-3, -21.1], [0, -21.7], [3, -21.1], [4.6, -15.6], [4.8, -13.8], [0, -12.2], [-4.8, -13.8], [-4.6, -15.6]], U.ruana);
    g.save(); g.strokeStyle = shade(U.ruana, .25); g.lineWidth = .4; g.globalAlpha = .8; g.beginPath(); g.moveTo(-4.5, -14.4); g.quadraticCurveTo(0, -12.6, 4.5, -14.4); g.stroke(); g.restore();
  } else {
    forma(g, torso, U.tela);
    if (U.manchas) { g.save(); g.beginPath(); g.moveTo(...torso[0]); torso.slice(1).forEach(p => g.lineTo(...p)); g.closePath(); g.clip(); camuflado(g, U.manchas, -2.8, -21.4, 2.8, -10.6, vi + 1); g.restore(); }
  }
  if (U.chaleco) { forma(g, [[-2.5, -20.2], [2.5, -20.2], [2.4, -13], [-2.4, -13]], U.chaleco, false); if (frente) { g.fillStyle = shade(U.chaleco, -.2); g.fillRect(-2, -16.6, 1.6, 1.6); g.fillRect(.4, -16.6, 1.6, 1.6); g.fillRect(-2, -14.6, 1.6, 1.2); g.fillRect(.4, -14.6, 1.6, 1.2); } }
  if (U.chalecoLuz) { forma(g, [[-2.5, -20.2], [2.5, -20.2], [2.4, -13.4], [-2.4, -13.4]], U.chalecoLuz, false); g.fillStyle = '#C8CCD0'; g.fillRect(-2.45, -16.2, 4.9, .55); if (frente) { g.fillStyle = '#2A3A2C'; g.fillRect(-1.4, -19, 2.8, .7); } }
  // Cinturón y correaje.
  g.fillStyle = U.ruana ? '#5A3A24' : '#2A2420'; g.fillRect(-2.45, -11.9, 4.9, .8);
  if (frente && !U.ruana) { g.fillStyle = '#B8A060'; g.fillRect(-.45, -11.85, .9, .7); }
  if (U.correaje) { g.strokeStyle = U.correaje; g.lineWidth = .55; g.beginPath(); g.moveTo(-2.4, -20.4); g.lineTo(2.2, -12); g.stroke(); g.fillStyle = U.correaje; g.fillRect(-2.45, -11.9, 4.9, .7); }
  if (U.cartuchera) { g.strokeStyle = '#7A5A34'; g.lineWidth = .7; g.beginPath(); g.moveTo(2.6, -20.6); g.lineTo(-2.2, -12.4); g.stroke(); g.fillStyle = '#C9A24A'; for (let k = 1; k < 5; k++) { g.beginPath(); g.arc(2.6 - k * .95, -20.6 + k * 1.65, .22, 0, 7); g.fill(); } }
  if (U.arma === 'cinto' && frente) { forma(g, [[1.9, -12], [3, -12], [3, -9.6], [1.9, -9.8]], '#1E1C1A', false); } // pistola al cinto
  // Brazos y arma.
  const manga = U.ruana ? U.ruana : U.tela;
  const brazo = (s, lado) => { const a = [lado * 2.7, -19.9], h = [lado * 3.1 + s * .8, -12.8 + Math.abs(s) * .3], m = [lado * 3.3 + s * .3, -16.4]; miembro(g, a, m, h, 1.45, manga); elipse(g, h[0], h[1] + .45, .75, .8, piel); };
  const moderno = mod;
  if (!frente) {
    // De espaldas: el arma terciada a la espalda y los brazos que se balancean.
    if (U.morral) forma(g, [[-2.4, -20], [2.4, -20], [2.6, -14], [-2.6, -14]], U.morral, false);
    if (U.arma !== 'cinto') fusil(g, [2.6, -12.4], [-3.2, -24.6], moderno);
    brazo(-sw, -1); brazo(sw, 1);
  } else if (U.arma === 'pecho' || U.arma === 'bajo') {
    // En guardia: el fusil cruzado sobre el pecho (soldado) o bajo, listo (hombre armado), con las dos manos.
    const bajo = U.arma === 'bajo', mi = bajo ? [-2.6, -14.4] : [-2.4, -17.6], md = bajo ? [2.8, -12.2] : [2.8, -13.4];
    miembro(g, [-2.7, -19.9], [-3.4, -16.6], mi, 1.45, manga);
    fusil(g, bajo ? [3.8, -11.2] : [3.6, -11.6], bajo ? [-5.4, -16.4] : [-3.6, -22.6], moderno);
    miembro(g, [2.7, -19.9], [3.6, -16], md, 1.45, manga);
    elipse(g, mi[0], mi[1] + .3, .75, .8, piel); elipse(g, md[0], md[1] + .3, .75, .8, piel);
  } else {
    // Al hombro o en bandolera: una mano sostiene la correa, la otra se balancea.
    if (U.arma === 'hombro') fusil(g, [3.4, -12.4], [2.6, -27.4], moderno);
    if (U.arma === 'bandolera') fusil(g, [-3, -11.6], [3.6, -24.8], moderno);
    brazo(-sw, -1);
    if (U.arma === 'hombro') { miembro(g, [2.7, -19.9], [3.6, -17], [3.2, -15.2], 1.45, manga); elipse(g, 3.2, -14.8, .75, .8, piel); } else brazo(sw, 1);
  }
  // Cuello, pañuelo y cabeza.
  elipse(g, 0, -21.4, .65, .9, shade(piel, -.1));
  if (U.panuelo) forma(g, [[-1.6, -21.6], [1.6, -21.6], [1.2, -20.2], [0, -19.4], [-1.2, -20.2]], U.panuelo);
  g.fillStyle = piel; g.beginPath(); g.ellipse(0, -23.6, 1.9, 2.2, 0, 0, 7); g.fill();
  g.save(); g.clip(); g.fillStyle = shade(piel, -.16); g.fillRect(.7, -26, 2, 5); g.restore();
  if (frente) { g.fillStyle = '#2A1E18'; g.beginPath(); g.arc(.15, -23.5, .26, 0, 7); g.arc(1.25, -23.5, .24, 0, 7); g.fill(); }
  else { g.fillStyle = '#231C17'; g.beginPath(); g.ellipse(0, -23.8, 1.95, 2.1, 0, 0, 7); g.fill(); }
  // Tocado.
  const T = U.tocCol;
  if (U.tocado === 'casco') { forma(g, [[-2.4, -24.2], [-2.1, -26.2], [0, -27], [2.1, -26.2], [2.4, -24.2], [0, -24.6]], T); g.fillStyle = shade(T, -.2); g.fillRect(-2.4, -24.6, 4.8, .5); }
  if (U.tocado === 'quepis') { forma(g, [[-2, -24.9], [-1.9, -27.4], [1.9, -27.4], [2, -24.9]], T, false); g.fillStyle = '#1E1C1A'; g.fillRect(frente ? -.4 : -3, -25.2, 3.4, .55); if (tipo === 'policia') { g.fillStyle = '#C9A24A'; g.fillRect(-.4, -26.6, .8, .8); } }
  if (U.tocado === 'gorra') { forma(g, [[-2.1, -24.9], [-1.8, -26.6], [0, -26.9], [1.8, -26.6], [2.1, -24.9]], T); if (frente) { g.fillStyle = shade(T, -.25); g.fillRect(-.2, -25.2, 3.4, .6); } }
  if (U.tocado === 'sombrero') { forma(g, [[-4, -25.5], [0, -26.4], [4, -25.5], [0, -24.6]], T); forma(g, [[-1.9, -25.6], [-1.7, -28], [0, -28.4], [1.7, -28], [1.9, -25.6]], T); g.fillStyle = '#5A1E1A'; g.fillRect(-1.85, -26.4, 3.7, .6); }
  g.restore();
}

// Hoja con todas las figuras, con las mismas claves que la anterior: `${tipo}${M?}_${variante}_${frente}_${paso}`.
// Solo se hornea la ropa de la época actual (mod), a más resolución (pedido de Juan: más nitidez); cada cuadro queda
// también con el nombre de la otra ropa, así nadie se queda sin dibujo. Al cambiar de época se vuelve a pintar.
let HOJA = null;
const pot2 = n => 2 ** Math.ceil(Math.log2(Math.max(1, n)));
export function hornearGente(mod) {
  if (mod === undefined) mod = HOJA ? HOJA.mod : false;
  mod = !!mod;
  if (HOJA && HOJA.mod === mod) return HOJA;
  const E = ES_CELULAR ? 3.2 : 4, w = 18, h = 34, W = Math.ceil(w * E), H = Math.ceil(h * E), claves = [];
  for (const tipo in TIPOS_GENTE) for (let vi = 0; vi < 3; vi++) for (const fr of [1, 0]) for (let f = 0; f < 12; f++) claves.push([`${tipo}_${vi}_${fr}_${f}`, tipo, vi, fr, f]);
  const cols = Math.floor(2048 / W), filas = Math.ceil((claves.length + 1) / cols);
  if (!HOJA) {
    // Lados potencia de dos: versiones reducidas suaves (nítidas y sin temblor al verse pequeñas), también en celular.
    const alto = ES_CELULAR ? filas * H : pot2(filas * H), cv = lienzo(2048, alto), marcos = {};
    claves.forEach(([k], n) => { const m = { x: (n % cols) * W, y: Math.floor(n / cols) * H, w: W, h: H, ax: w / 2 * E, ay: (h - 3) * E }; marcos[k] = m; const [t, ...resto] = k.split('_'); marcos[`${t}M_${resto.join('_')}`] = m; });
    const n = claves.length, x0 = (n % cols) * W, y = Math.floor(n / cols) * H;
    marcos.luz = { x: x0, y, w: 48, h: 48, ax: 24, ay: 24 };
    HOJA = { canvas: cv, marcos, escala: E, mod: null };
  }
  const g = HOJA.canvas.getContext('2d'); g.clearRect(0, 0, HOJA.canvas.width, HOJA.canvas.height);
  for (const [k, tipo, vi, fr, f] of claves) { const m = HOJA.marcos[k]; g.save(); g.translate(m.x + m.ax, m.y + m.ay); g.scale(E, E); figura(g, tipo, vi, !!fr, f, mod); g.restore(); }
  const L = HOJA.marcos.luz, gr = g.createRadialGradient(L.x + 24, L.y + 24, 0, L.x + 24, L.y + 24, 24);
  gr.addColorStop(0, 'rgba(255,226,150,1)'); gr.addColorStop(.25, 'rgba(255,216,138,.8)'); gr.addColorStop(1, 'rgba(255,216,138,0)');
  g.fillStyle = gr; g.fillRect(L.x, L.y, 48, 48);
  HOJA.mod = mod; return HOJA;
}

// ---------- Acciones de oficio (pedido de Juan, 9 de octubre: más animación y detalle en cada habitante) ----------
// Cada acción es un ciclo de cuadros con la herramienta dibujada en la mano. Se hornean aparte (hoja «acciones»), solo
// con la ropa de la época actual, y de frente (la figura se voltea de lado a lado con el espejo).
// Ritmo de trabajo con pausas: el ciclo se juega en la primera parte del periodo y luego descansa en el cuadro de
// reposo (nadie martilla sin parar). Devuelve la fase de 0 a 1, o 0 durante la pausa.
export function ritmo(t, periodo, activo = .65) { const ph = ((t % periodo) + periodo) % periodo / periodo; return ph < activo ? ph / activo : 0; }
// Gestos breves de quien conversa (pedido de Juan, 13 de octubre: nada de bucles exagerados). Cada uno tiene tres
// cuadros (reposo, camino y gesto completo) y se juega una sola vez —ida y vuelta— cada tantos segundos.
const GESTOS_ADULTO = { asentir: 3, barbilla: 3, senalar: 3, manos: 3, sombrero: 3, saludo: 3 };
const GESTOS_MUJER = { asentir: 3, barbilla: 3, senalar: 3, manos: 3, saludo: 3 };
export const GESTOS = { campesino: Object.keys(GESTOS_ADULTO), campesina: Object.keys(GESTOS_MUJER), artesano: Object.keys(GESTOS_ADULTO), elite: Object.keys(GESTOS_ADULTO), nino: ['asentir', 'senalar', 'manos', 'saludo'] };
export const ACCIONES = {
  campesino: { sembrar: 8, cosechar: 6, cargar: 8, vender: 6, picar: 6, rezar: 4, sentado: 1, balde: 1, esperar: 1, tocar: 4, machete: 4, regar: 3, ordenar: 2, tinto: 2, sentarse: 2, migas: 3, jugarMesa: 3, recostado: 2, tejo: 4, sacarAgua: 4, ...GESTOS_ADULTO },
  campesina: { cosechar: 6, cargar: 8, vender: 6, barrer: 6, rezar: 4, sentado: 1, balde: 1, esperar: 1, foto: 1, lavar: 4, tender: 3, gallinas: 4, tinto: 2, sentarse: 2, migas: 3, sacarAgua: 4, huerta: 4, restregar: 4, ...GESTOS_MUJER },
  artesano: { martillar: 6, picar: 6, aserrar: 6, cargar: 8, vender: 6, rezar: 4, sentado: 1, esperar: 1, tocar: 4, tinto: 2, sentarse: 2, jugarMesa: 3, recostado: 2, tejo: 4, ...GESTOS_ADULTO },
  elite: { leer: 4, rezar: 4, periodico: 2, tinto: 2, sentarse: 2, migas: 3, jugarMesa: 3, recostado: 2, ...GESTOS_ADULTO },
  nino: { saltar: 6, leer: 4, lustrar: 4, balde: 1, trompo: 3, sentarse: 2, sacarAgua: 4, asentir: 3, senalar: 3, manos: 3, saludo: 3 }
};
const T2 = Math.PI * 2;
// Postura de cada acción en el momento n de N: inclinación del cuerpo, posición de las manos y la herramienta.
function poseAccion(k, n, N) {
  const t = n / N, s = Math.sin(t * T2), c = Math.cos(t * T2), u = (1 - c) / 2, u2 = (1 - Math.cos(t * T2 + 1.3)) / 2;
  switch (k) {
    case 'sembrar': return { lean: .12 + u * .24, L: [1.6 + u * 1.6, -17.6 + u * 5], R: [3 + u * 1.8, -16.6 + u * 5.4], prop: { k: 'azadon', off: [-1.6 + u * 5.6, -7.4 + u * 16.4] } }; // azadón: sube hasta el pecho y baja a la tierra (sin pasar sobre la cabeza)
    case 'cosechar': return { lean: .04, L: [-2.6, -12.4], R: [3.4 + u * 1.4, -18 + u * 3.6], prop: { k: 'canasto' } }; // coge el grano a la altura del pecho y lo echa al canasto
    case 'cargar': return { lean: .1, L: [-1.2, -26.4], R: [2.6, -25.2], prop: { k: 'saco' } };
    case 'vender': return { lean: 0, L: [-3.6, -14.6], R: [4.2 + u * .6, -16.2 + u * .8], prop: { k: 'fruta' } }; // ofrece la fruta, sin dar vueltas
    case 'martillar': { const v = u * u; return { lean: .12 + v * .1, L: [-.5, -13.6], R: [3 + v * 1.6, -19.6 + v * 7], prop: { k: 'martillo', off: [3.2 - v, -2 + v * 5] } }; }
    case 'picar': return { lean: .15 + u * .25, L: [1 + u * 1.8, -18.2 + u * 6], R: [2.6 + u * 2, -17.2 + u * 6.4], prop: { k: 'pico', off: [-2 + u * 6.5, -8 + u * 16.5] } };
    case 'aserrar': return { lean: .1, L: [1.6 + s * 2.3, -14.6], R: [3 + s * 2.3, -15.8], prop: { k: 'sierra' } };
    case 'barrer': return { lean: .1, L: [1 + s * 2.2, -13.6], R: [2.6 + s * 2.2, -16.4], prop: { k: 'escoba' } };
    case 'rezar': return { lean: .12 + s * .015, L: [-.7, -17.2], R: [.7, -17.6], prop: null };
    case 'leer': return { lean: .04, L: [-2.2, -15.8], R: [2.2, -15.6], prop: { k: 'libro', pag: n % 2 } };
    // Gestos (n de 0 a 2: reposo, camino, gesto completo). Desde los brazos en reposo hasta la pose del gesto.
    case 'asentir': { const k = n / (N - 1); return { lean: .02 + k * .1, L: [-3, -12.8], R: [3, -12.8], prop: null }; } // inclina la cabeza: sí, claro
    case 'barbilla': { const k = n / (N - 1); return { lean: .02, L: [-3 + k * 3.6, -12.8 - k * .6], R: [3 - k * 2.2, -12.8 - k * 8.6], prop: null }; } // la mano a la barbilla: lo piensa
    case 'senalar': { const k = n / (N - 1); return { lean: -.02 * k, L: [-3, -12.8], R: [3 + k * 4.2, -12.8 - k * 6.4], prop: null }; } // señala a lo lejos
    case 'manos': { const k = n / (N - 1); return { lean: .02, L: [-3 - k * .6, -12.8 - k * 2.6], R: [3 + k * .6, -12.8 - k * 2.8], prop: null }; } // abre las manos al explicar
    case 'sombrero': { const k = n / (N - 1); return { lean: .03 * k, L: [-3, -12.8], R: [3 - k * 1.2, -12.8 - k * 12.6], prop: null }; } // se toca el sombrero: buenos días
    case 'saludo': { const k = Math.min(1, n / (N - 2)), w = n === N - 1 ? .8 : 0; return { lean: 0, L: [-3, -12.8], R: [3 + k * 1.2 + w, -12.8 - k * 11.6], prop: null }; } // la mano en alto
    case 'saltar': { const a = Math.abs(s); return { lean: 0, lift: a * 3.2, L: [-3.8, -13.4 + a * .6], R: [3.8, -13.4 + a * .6], prop: null }; } // brazos a los lados (antes arriba)
    // Voces del pueblo: sentado sin trabajo (cabizbajo, manos en las rodillas), con el balde del agua, esperando en
    // la fila con el canasto vacío y el niño lustrabotas agachado sobre su cajón.
    case 'sentado': return { lean: .16 + n * .03, lift: -5, sienta: true, L: [-2.2, -12.2], R: [2.4, -12], prop: { k: 'banca' } };
    case 'balde': return { lean: .04 + n * .02, L: [-3.2, -12.6], R: [3.6, -11.6 + n * .4], prop: { k: 'balde' } };
    case 'esperar': return { lean: n * .02, L: [-2.8, -15.6], R: [3, -12.8], prop: { k: 'canastoVacio' } };
    case 'tocar': return { lean: .02, L: [-3.4 + u * .3, -17.6], R: [1.6 + s * .9, -14.6 + c * .5], prop: { k: 'tiple' } }; // serenata con tiple
    case 'foto': return { lean: .03, L: [-2.6, -15.6], R: [2.6, -15.4], prop: { k: 'foto' } }; // madre que muestra la foto de su desaparecido
    // Actividades del pueblo (pedido de Juan: una ciudad más natural, cada quien con lo suyo).
    case 'machete': return { lean: .3 + u * .14, L: [1.8, -10.8], R: [2.2 + u * 3.8, -17.4 + u * 7.8], prop: { k: 'machete', ang: -1 + u * 1.6 } }; // desyerba con el machete, agachado
    case 'regar': return { lean: .08, L: [-2.8, -13], R: [4, -15.6], prop: { k: 'regadera', n } };
    case 'ordenar': return { lean: .14, lift: -5, sienta: true, banquito: true, suelo: 'baldeLeche', L: [4.4, -7.4 + s * .9], R: [5.6, -6.8 - s * .9], prop: null }; // ordeña sentado en su banquito
    case 'tinto': return { lean: .02, lift: -5, sienta: true, banca: true, L: [3, -11], R: n ? [1.7, -21.4] : [2.4, -13.4], prop: { k: 'pocillo', sorbo: n } }; // el tinto de la tarde en la puerta
    case 'periodico': return { lean: .04, lift: -5, sienta: true, banca: true, L: [-1.6, -17.2 + n * .5], R: [3.9, -17.5 + n * .3], prop: { k: 'periodico', n } };
    case 'lavar': return { lean: .16 + u * .07, lift: -6, sienta: true, suelo: 'piedraLavar', L: [3.4, -10.6 - u * 4.4], R: [4.8, -10.2 - u * 4.8], prop: { k: 'trapo', u } }; // golpea la ropa contra la piedra del río
    case 'tender': { const k = n / (N - 1); return { lean: -.05 * k, L: [1.2 + k * 1.2, -15 - k * 11.6], R: [4 + k * 2.4, -15.4 - k * 10.8], prop: { k: 'sabana', k2: k } }; } // cuelga la ropa en la cuerda
    case 'gallinas': { const R = [[.4, -14.4], [-1, -15.4], [5.2, -16.6], [6, -15.2]][n]; return { lean: .05, L: [-.8, -13.6], R, prop: { k: 'maiz', n } }; } // echa maíz a las gallinas
    case 'trompo': { const R = [[-1.6, -24], [5.2, -13.4], [3.4, -12.6]][n]; return { lean: n === 2 ? .16 : n ? .1 : -.04, L: [-2.8, -13.4], R, prop: { k: 'trompo', n }, suelo: n === 2 ? 'trompoGira' : null }; }
    // Con las cosas del pueblo (bancas, mesa de dominó, silla recostada, tejo, pozo, huerta, alberca).
    case 'sentarse': return { lean: .03 + n * .02, lift: -5, sienta: true, L: [2.8, -11.2], R: [3.4, -10.9 + n * .2], prop: null }; // descansa en la banca
    case 'migas': return { lean: .06, lift: -5, sienta: true, L: [1.6, -12.6], R: [[2.8, -12.2], [5.2, -11.4], [4, -12.4]][n], prop: { k: 'migas', n } }; // migas a las palomas
    case 'jugarMesa': return { lean: .14, lift: -5, sienta: true, L: [4.6, -13.6], R: [[5, -13.4], [6.4, -14.4], [5.6, -13.8]][n], prop: { k: 'ficha', n } }; // pone la ficha en la mesa
    case 'recostado': return { lean: -.2, lift: -5, sienta: true, silla: true, L: [1.4, -14.4], R: [2.2, -14 + n * .25], prop: null }; // la silla recostada contra la pared
    case 'tejo': { const R = [[2.8, -16.6], [-2.4, -10.8], [6, -14.8], [5.4, -18.4]][n]; return { lean: [0, .12, .06, 0][n], L: [-3, -12.8], R, prop: n < 2 ? { k: 'tejo' } : null }; } // lanza el tejo por debajo
    case 'sacarAgua': return { lean: .1, L: [3.2, -16.4 + s * 1.2], R: [4, -15.8 - s * 1.2], prop: null }; // da vuelta a la manivela del pozo
    case 'huerta': return { lean: .32, lift: -6, sienta: true, L: [3.6, -9.6 - u * 1.2], R: [4.6, -9.2 - u * 1.8], prop: { k: 'manojo', u } }; // recoge cebolla y cilantro
    case 'restregar': return { lean: .22, L: [3.2 + s * 1.2, -12.6], R: [4.4 + s * 1.2, -12.2], prop: { k: 'trapito' } }; // restriega la ropa en el lavadero
    case 'lustrar': return { lean: .18, lift: -6, sienta: true, L: [2.4 + s * 1.4, -11.6], R: [4 + c * 1.2, -11], prop: { k: 'cajon' } };
  }
  return { lean: 0, L: [-3, -12.8], R: [3, -12.8], prop: null };
}
const MADERA = '#6B4A2B', ACERO = '#7A7F86';
// Cosas en el suelo junto a quien trabaja (no se inclinan con el cuerpo).
const SUELOS = {
  baldeLeche(g) { forma(g, [[4.4, -4.2], [7.6, -4.2], [7.2, -.4], [4.8, -.4]], '#9AA2A8', false); elipse(g, 6, -4.2, 1.6, .5, '#F4F1E8'); },
  piedraLavar(g) { elipse(g, 7.4, -.4, 4.2, 1.2, 'rgba(110,160,180,.55)'); forma(g, [[3.6, -1.6], [8.6, -2.2], [10, -.8], [5, -.2]], '#8C8A80'); elipse(g, 6.6, -1.6, 2, .5, '#A8A69C'); },
  trompoGira(g) { const x = 7.2; elipse(g, x, -.3, 1.3, .4, 'rgba(40,30,20,.25)'); g.fillStyle = '#B8452E'; g.beginPath(); g.moveTo(x - 1.1, -2.2); g.lineTo(x + 1.1, -2.2); g.lineTo(x, -.2); g.closePath(); g.fill(); elipse(g, x, -2.2, 1.1, .45, '#D9A64A'); g.strokeStyle = 'rgba(90,60,30,.45)'; g.lineWidth = .25; g.beginPath(); g.ellipse(x, -1.7, 1.9, .7, 0, .3, 2.6); g.stroke(); }
};
function linea(g, a, b, w, col) { g.lineCap = 'round'; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
// Herramientas y cosas en la mano. R es la mano de adelante.
const PROPS = {
  azadon(g, pz) { const R = pz.R, e = [R[0] + pz.prop.off[0], R[1] + pz.prop.off[1]]; linea(g, [R[0] - .6, R[1] - .6], e, 1, MADERA); const d = [e[0] - R[0], e[1] - R[1]], l = Math.hypot(...d) || 1, nx = -d[1] / l, ny = d[0] / l; forma(g, [[e[0] + nx * 2.3, e[1] + ny * 2.3], [e[0] - nx * 2.3, e[1] - ny * 2.3], [e[0] - nx * 2 + d[0] / l * 1.8, e[1] - ny * 2 + d[1] / l * 1.8], [e[0] + nx * 2 + d[0] / l * 1.8, e[1] + ny * 2 + d[1] / l * 1.8]], ACERO, false); },
  pico(g, pz) { const R = pz.R, e = [R[0] + pz.prop.off[0], R[1] + pz.prop.off[1]]; linea(g, [R[0] - .6, R[1] - .6], e, 1.1, MADERA); const d = [e[0] - R[0], e[1] - R[1]], l = Math.hypot(...d) || 1, nx = -d[1] / l, ny = d[0] / l; linea(g, [e[0] + nx * 3.6, e[1] + ny * 3.6], [e[0] - nx * 3.6, e[1] - ny * 3.6], 1.3, '#6E737A'); linea(g, [e[0] + nx * 3.6, e[1] + ny * 3.6], [e[0] + nx * 3.6 + d[0] / l * 1.4, e[1] + ny * 3.6 + d[1] / l * 1.4], 1.1, '#5A5F66'); },
  martillo(g, pz) { const R = pz.R, e = [R[0] + pz.prop.off[0], R[1] + pz.prop.off[1]]; linea(g, [R[0] - .5, R[1] - .4], e, 1, MADERA); const d = [e[0] - R[0], e[1] - R[1]], l = Math.hypot(...d) || 1, nx = -d[1] / l, ny = d[0] / l; forma(g, [[e[0] + nx * 1.7 - d[0] / l, e[1] + ny * 1.7 - d[1] / l], [e[0] - nx * 1.7 - d[0] / l, e[1] - ny * 1.7 - d[1] / l], [e[0] - nx * 1.7 + d[0] / l * 1.2, e[1] - ny * 1.7 + d[1] / l * 1.2], [e[0] + nx * 1.7 + d[0] / l * 1.2, e[1] + ny * 1.7 + d[1] / l * 1.2]], '#55595E', false); },
  sierra(g, pz) { const R = pz.R; forma(g, [[R[0] + 1, R[1] - .6], [R[0] + 11, R[1] + 1.2], [R[0] + 11, R[1] + 3], [R[0] + 1, R[1] + 1.2]], '#C4C9CF', false); g.fillStyle = '#6E737A'; for (let k = 0; k < 7; k++) g.fillRect(R[0] + 1.6 + k * 1.4, R[1] + 1.4 + k * .17, .6, .8); elipse(g, R[0], R[1] + .2, 1.1, 1.3, MADERA); },
  escoba(g, pz) { const R = pz.R, base = [R[0] + 4.4, -.8]; linea(g, [R[0] - .6, R[1] - 7], base, .9, MADERA); forma(g, [[base[0] - 1.1, base[1] - 4.4], [base[0] + 1.1, base[1] - 4.4], [base[0] + 3.2, base[1] + .6], [base[0] - 3.2, base[1] + .6]], '#C9A44A', false); },
  libro(g, pz) { const m = [(pz.L[0] + pz.R[0]) / 2, (pz.L[1] + pz.R[1]) / 2 - 1.2], a = pz.prop.pag; forma(g, [[m[0] - 4.2, m[1] - 2.6], [m[0], m[1] - 2 + a * .4], [m[0], m[1] + 2.6], [m[0] - 4.2, m[1] + 2]], '#F6F0E0', false); forma(g, [[m[0], m[1] - 2 + a * .4], [m[0] + 4.2, m[1] - 2.6], [m[0] + 4.2, m[1] + 2], [m[0], m[1] + 2.6]], '#E9DFC6', false); g.strokeStyle = 'rgba(60,40,30,.5)'; g.lineWidth = .25; for (const dy of [-1, .2, 1.4]) { g.beginPath(); g.moveTo(m[0] - 3.4, m[1] + dy - .4); g.lineTo(m[0] - .6, m[1] + dy); g.moveTo(m[0] + .6, m[1] + dy); g.lineTo(m[0] + 3.4, m[1] + dy - .4); g.stroke(); } },
  fruta(g, pz) { elipse(g, pz.R[0] + .3, pz.R[1] - 1.4, 1.2, 1.2, '#D9622B'); elipse(g, pz.R[0] + 1.1, pz.R[1] - 2.4, .6, .35, '#4E7A3A'); },
  canasto(g) { elipse(g, -4.6, -9.6, 2.6, 1.7, '#B58A4E'); g.fillStyle = '#B58A4E'; g.beginPath(); g.moveTo(-7.2, -9.6); g.lineTo(-6.2, -6.4); g.lineTo(-3, -6.4); g.lineTo(-2, -9.6); g.fill(); for (const [x, y] of [[-5.6, -10.6], [-4.4, -11], [-3.2, -10.5], [-5, -9.9]]) elipse(g, x, y, .7, .7, '#B32B2B'); },
  tiple(g) { g.save(); g.translate(-.6, -15.4); g.rotate(-.5); elipse(g, 1.6, 0, 3, 2.3, '#A0683A'); elipse(g, 1.6, 0, .9, .9, '#3A2418'); g.fillStyle = '#6B4A2B'; g.fillRect(-6.4, -.5, 5.6, 1); g.restore(); },
  banca(g) { forma(g, [[-5.2, -6.6], [4.6, -6.6], [4.6, -4.8], [-5.2, -4.8]], '#9C8E78', false); forma(g, [[-4.6, -4.8], [-3.6, -4.8], [-3.6, -.6], [-4.6, -.6]], '#7E7262', false); forma(g, [[3, -4.8], [4, -4.8], [4, -.6], [3, -.6]], '#7E7262', false); },
  balde(g, pz) { const R = pz.R; linea(g, [R[0] - 1.6, R[1] + .6], [R[0] + 1.6, R[1] + .6], .4, '#5A4A3A'); forma(g, [[R[0] - 1.9, R[1] + 1], [R[0] + 1.9, R[1] + 1], [R[0] + 1.5, R[1] + 4.6], [R[0] - 1.5, R[1] + 4.6]], '#8A6A48', false); elipse(g, R[0], R[1] + 1.1, 1.9, .5, '#6E9FB4'); },
  canastoVacio(g, pz) { const L = pz.L; elipse(g, L[0] - 1.2, L[1] + 1.6, 2.6, 1.1, '#5E4628'); g.fillStyle = '#B58A4E'; g.beginPath(); g.moveTo(L[0] - 3.8, L[1] + 1.6); g.lineTo(L[0] - 2.9, L[1] + 4.6); g.lineTo(L[0] + .5, L[1] + 4.6); g.lineTo(L[0] + 1.4, L[1] + 1.6); g.fill(); },
  banquito(g) { forma(g, [[-3.2, -6.4], [1.2, -6.4], [1.2, -5], [-3.2, -5]], '#8A6A48', false); forma(g, [[-2.8, -5], [-2, -5], [-2, 0], [-2.8, 0]], '#6B4A2B', false); forma(g, [[.2, -5], [1, -5], [1, 0], [.2, 0]], '#5B3E24', false); },
  cajon(g) { forma(g, [[1.6, -5.4], [6.4, -5.4], [6.4, -2.2], [1.6, -2.2]], '#7A5634', false); forma(g, [[3.4, -7.4], [4.6, -7.4], [4.6, -5.4], [3.4, -5.4]], '#5B4330', false); elipse(g, 7.6, -.9, 1.5, .7, '#2A2420'); },
  foto(g, pz) { const m = [(pz.L[0] + pz.R[0]) / 2, (pz.L[1] + pz.R[1]) / 2 - 1.2]; forma(g, [[m[0] - 2.6, m[1] - 2.8], [m[0] + 2.6, m[1] - 2.8], [m[0] + 2.6, m[1] + 2.8], [m[0] - 2.6, m[1] + 2.8]], '#F2EDE0', false); forma(g, [[m[0] - 1.9, m[1] - 2.1], [m[0] + 1.9, m[1] - 2.1], [m[0] + 1.9, m[1] + 2.1], [m[0] - 1.9, m[1] + 2.1]], '#BDB29C', false); elipse(g, m[0], m[1] - .5, .9, 1.05, '#5E5446'); elipse(g, m[0], m[1] + 1.7, 1.6, .8, '#5E5446'); }, // la foto a la altura del pecho, sin tapar la cara
  machete(g, pz) {
    const [x, y] = pz.R; g.save(); g.translate(x, y); g.rotate(pz.prop.ang);
    forma(g, [[-1.3, -.5], [.9, -.5], [.9, .5], [-1.3, .5]], '#3A2A1E', false); // cacha
    g.fillStyle = '#C9CED4'; g.beginPath(); g.moveTo(.9, -.55); g.quadraticCurveTo(5, -1.25, 8.8, -.2); g.quadraticCurveTo(9, .6, 8.2, .9); g.quadraticCurveTo(4.6, .65, .9, .55); g.closePath(); g.fill();
    g.fillStyle = 'rgba(60,64,70,.35)'; g.beginPath(); g.moveTo(.9, .1); g.quadraticCurveTo(4.6, .45, 8.5, .6); g.lineTo(8.2, .9); g.quadraticCurveTo(4.6, .65, .9, .55); g.closePath(); g.fill();
    g.restore();
  },
  regadera(g, pz) {
    const [x, y] = pz.R;
    g.strokeStyle = '#6E777E'; g.lineWidth = .45; g.beginPath(); g.arc(x - .2, y + 1, 1.3, Math.PI, 0); g.stroke(); // asa
    forma(g, [[x - 2.2, y + 1], [x + 1.8, y + 1], [x + 1.6, y + 4.4], [x - 2, y + 4.4]], '#8E979E', false);
    linea(g, [x + 1.5, y + 3.6], [x + 5.4, y + 1.2], .6, '#8E979E'); elipse(g, x + 5.7, y + 1.1, .7, .45, '#6E777E', .6);
    g.fillStyle = 'rgba(160,205,230,.9)'; const n = pz.prop.n;
    for (let k = 0; k < 6; k++) { const t = (k / 6 + n / 3) % 1, x0 = x + 6 + (k % 3 - 1) * .5 + t * 1.4, y0 = y + 1.4 + t * (-.4 - (y + 1.4)); g.beginPath(); g.arc(x0, y0, .3, 0, 7); g.fill(); }
  },
  pocillo(g, pz) {
    const [x, y] = pz.R; forma(g, [[x - .9, y - 1.7], [x + .9, y - 1.7], [x + .7, y - .1], [x - .7, y - .1]], '#F2EEE4', false); elipse(g, x, y - 1.7, .9, .3, '#3A2418');
    g.strokeStyle = '#E4DED0'; g.lineWidth = .35; g.beginPath(); g.arc(x + 1.05, y - .95, .5, -1.3, 1.3); g.stroke();
    if (!pz.prop.sorbo) { g.strokeStyle = 'rgba(245,245,240,.55)'; g.lineWidth = .3; g.beginPath(); g.moveTo(x, y - 2.1); g.quadraticCurveTo(x - .7, y - 3.4, x + .2, y - 4.8); g.stroke(); } // el humito del tinto
  },
  periodico(g, pz) {
    const L = pz.L, R = pz.R, y0 = Math.min(L[1], R[1]) - 2.6, y1 = y0 + 5.6, xm = (L[0] + R[0]) / 2 + (pz.prop.n ? .4 : 0);
    forma(g, [[L[0] - .6, y0 + .3], [xm, y0 + .7], [xm, y1 + .5], [L[0] - .6, y1]], '#EDE8DA', false);
    forma(g, [[xm, y0 + .7], [R[0] + .6, y0], [R[0] + .6, y1 - .3], [xm, y1 + .5]], '#E2DCCB', false);
    g.fillStyle = 'rgba(40,36,30,.7)'; g.fillRect(L[0] - .1, y0 + 1, xm - L[0] - .3, .7); // el titular
    g.fillStyle = 'rgba(60,54,46,.35)'; for (let k = 0; k < 4; k++) { g.fillRect(L[0] - .1, y0 + 2.2 + k * .8, xm - L[0] - .3, .3); g.fillRect(xm + .3, y0 + 1 + k * .9, R[0] - xm, .3); }
  },
  trapo(g, pz) {
    const L = pz.L, R = pz.R, u = pz.prop.u, x0 = Math.min(L[0], R[0]) - .4, x1 = Math.max(L[0], R[0]) + .5, y = Math.max(L[1], R[1]), l = 3.4 + u * 2.6;
    forma(g, [[x0, y], [x1, y], [x1 + 1.2 + u * .6, y + l], [x0 + 1.6, y + l + .6]], '#D8E2E6');
    g.save(); g.globalAlpha = .5; g.strokeStyle = '#5F8FB0'; g.lineWidth = .4; g.beginPath(); g.moveTo(x0 + .4, y + 1.2); g.lineTo(x1 + .6, y + 1.4); g.stroke(); g.restore();
  },
  sabana(g, pz) {
    const L = pz.L, R = pz.R, k = pz.prop.k2, y = Math.min(L[1], R[1]), l = 3 + k * 4.4, x0 = L[0] - .6, x1 = R[0] + .6;
    forma(g, [[x0, L[1] - .2], [x1, R[1] - .2], [x1 + .2, y + l], [x0 + .3, y + l + .4]], '#ECE6D6', false);
    g.save(); g.globalAlpha = .55; g.strokeStyle = '#4F7FA6'; g.lineWidth = .45; for (const f of [.35, .7]) { g.beginPath(); g.moveTo(x0, L[1] + l * f); g.lineTo(x1, R[1] + l * f); g.stroke(); } g.restore();
    if (k > .9) { g.fillStyle = '#8A6A48'; for (const h of [L, R]) g.fillRect(h[0] - .2, h[1] - 1.4, .5, .9); } // ganchos de ropa
  },
  maiz(g, pz) {
    const L = pz.L, n = pz.prop.n;
    g.fillStyle = '#9A6A3A'; g.beginPath(); g.ellipse(L[0] - .4, L[1] - .3, 2, .9, 0, 0, Math.PI); g.fill(); elipse(g, L[0] - .4, L[1] - .3, 2, .45, '#E8C04A'); // totuma con maíz
    if (n >= 2) { g.fillStyle = '#F0C840'; for (let k = 0; k < 9; k++) { const t = (k * .37 + n * .2) % 1, x = pz.R[0] + 1 + t * 6 + (k % 3) * .4, y = pz.R[1] + t * t * 12 + (k % 2) * .5; if (y < 0) { g.beginPath(); g.arc(x, y, .32, 0, 7); g.fill(); } } }
  },
  trompo(g, pz) {
    if (pz.prop.n === 2) { g.strokeStyle = '#C9B48A'; g.lineWidth = .3; g.beginPath(); g.moveTo(...pz.R); g.quadraticCurveTo(pz.R[0] + .8, pz.R[1] + 3, pz.R[0] + .3, pz.R[1] + 4); g.stroke(); return; } // la piola suelta
    const [x, y] = pz.R; g.fillStyle = '#B8452E'; g.beginPath(); g.moveTo(x - 1.1, y - .6); g.lineTo(x + 1.1, y - .6); g.lineTo(x, y + 1.6); g.closePath(); g.fill(); elipse(g, x, y - .6, 1.1, .45, '#D9A64A');
  },
  migas(g, pz) { const L = pz.L; forma(g, [[L[0] - .9, L[1] - 1.2], [L[0] + .9, L[1] - 1.2], [L[0] + .8, L[1] + .8], [L[0] - .8, L[1] + .8]], '#E2D2A8', false); if (pz.prop.n === 1) { g.fillStyle = '#E8D9A8'; for (const [dx, dy] of [[1.2, 1], [2, 2.4], [.8, 3.4], [2.4, 4.4]]) { g.beginPath(); g.arc(pz.R[0] + dx, pz.R[1] + dy, .25, 0, 7); g.fill(); } } },
  ficha(g, pz) { if (pz.prop.n === 1) forma(g, [[pz.R[0] - .3, pz.R[1] - .9], [pz.R[0] + .4, pz.R[1] - .9], [pz.R[0] + .4, pz.R[1] + .3], [pz.R[0] - .3, pz.R[1] + .3]], '#F4F1E8', false); },
  tejo(g, pz) { elipse(g, pz.R[0] + .3, pz.R[1] - .2, 1, .55, '#5A5A60'); elipse(g, pz.R[0], pz.R[1] - .4, .5, .25, '#8A8A90'); },
  manojo(g, pz) { if (pz.prop.u < .4) return; for (let k = 0; k < 4; k++) linea(g, [pz.R[0], pz.R[1]], [pz.R[0] - 1 + k * .6, pz.R[1] - 3.2], .35, k % 2 ? '#5E9A3E' : '#7AB04E'); },
  trapito(g, pz) { forma(g, [[pz.R[0] - 1.2, pz.R[1] - .2], [pz.R[0] + 1.4, pz.R[1] - .4], [pz.R[0] + 1.6, pz.R[1] + 1], [pz.R[0] - 1, pz.R[1] + 1.2]], '#5F8FB0', false); },
  sillaRecostada(g) { // taburete de cuero inclinado contra la pared de atrás: patas de adelante al aire
    g.save(); g.translate(-1.2, 0); g.rotate(-.24);
    linea(g, [-2.6, 0], [-2.4, -6.4], .8, MADERA); linea(g, [2, -1.2], [2, -6.4], .8, MADERA); // patas
    forma(g, [[-3, -6.8], [2.6, -6.8], [2.6, -5.8], [-3, -5.8]], '#8A5A36', false); // asiento de cuero
    linea(g, [-2.8, -6.6], [-3.2, -14.6], .8, MADERA); forma(g, [[-3.6, -14.8], [-2.6, -14.8], [-2.4, -10.4], [-3.4, -10.4]], '#8A5A36', false); // espaldar
    g.restore();
  },
  saco(g) { g.save(); g.translate(.6, -27.4); g.rotate(-.35); g.fillStyle = '#C9B48A'; g.beginPath(); g.ellipse(0, 0, 4.6, 2.9, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(80,55,30,.25)'; g.beginPath(); g.ellipse(1.6, .6, 3, 1.8, 0, 0, 7); g.fill(); g.strokeStyle = '#8A6A3A'; g.lineWidth = .4; g.beginPath(); g.moveTo(-4, -.2); g.lineTo(-5.4, -.6); g.stroke(); g.restore(); }
};
function brazosAccion(g, pz, manga, piel) {
  const brazo = (lado, h) => { const a = [lado * 2.6, -19.8], m = [(a[0] + h[0]) / 2 + lado * .9, (a[1] + h[1]) / 2 + .8]; miembro(g, a, m, h, 1.4, manga); };
  brazo(-1, pz.L);
  if (pz.prop && pz.prop.k === 'canasto') PROPS.canasto(g, pz);
  brazo(1, pz.R);
  if (pz.prop && PROPS[pz.prop.k] && pz.prop.k !== 'canasto' && pz.prop.k !== 'banca') PROPS[pz.prop.k](g, pz);
  for (const h of [pz.L, pz.R]) elipse(g, h[0], h[1] + .4, .78, .82, piel);
}

// Hoja de acciones: se hornea con la ropa de la época (mod) y se vuelve a pintar sobre el mismo lienzo si cambia.
let HOJA_A = null;
export function hornearAcciones(mod) {
  const E = ES_CELULAR ? 2 : 4, w = 22, h = 34, W = Math.ceil(w * E), H = Math.ceil(h * E), claves = []; // en celular, algo menos: la hoja cabe en 2048×2048 (cuida la memoria)
  for (const tipo in ACCIONES) for (let vi = 0; vi < 3; vi++) for (const [acc, N] of Object.entries(ACCIONES[tipo])) for (let n = 0; n < N; n++) claves.push([`${tipo}_${vi}_${acc}_${n}`, tipo, vi, acc, n, N]);
  if (!HOJA_A) {
    const ancho = ES_CELULAR ? 2048 : 4096, cols = Math.floor(ancho / W), filas = Math.ceil(claves.length / cols), marcos = {};
    claves.forEach(([k], i) => { marcos[k] = { x: (i % cols) * W, y: Math.floor(i / cols) * H, w: W, h: H, ax: w / 2 * E, ay: (h - 3) * E }; });
    HOJA_A = { canvas: lienzo(ancho, ES_CELULAR ? filas * H : Math.min(4096, pot2(filas * H))), marcos, escala: E, mod: null }; // lados potencia de dos: la tarjeta de video hace versiones reducidas suaves y la figura se ve nítida aunque esté lejos
  } else if (HOJA_A.mod === mod) return HOJA_A;
  const g = HOJA_A.canvas.getContext('2d'); g.clearRect(0, 0, HOJA_A.canvas.width, HOJA_A.canvas.height);
  for (const [k, tipo, vi, acc, n, N] of claves) { const m = HOJA_A.marcos[k]; g.save(); g.beginPath(); g.rect(m.x, m.y, m.w, m.h); g.clip(); g.translate(m.x + m.ax, m.y + m.ay); g.scale(E, E); figura(g, tipo, vi, true, acc === 'cargar' ? PASOS12[Math.floor(n * 12 / N)] : 0, !!mod, { k: acc, n, N }); g.restore(); }
  HOJA_A.mod = mod; return HOJA_A;
}
// ---------- Cargas (pedido de Juan: interacción según el oficio) ----------
// Lo que la gente lleva al caminar: leña, racimo de plátano, tablas, bulto, canasto en la cabeza, ropa, múcura de agua,
// el bebé en el pañolón y los cuadernos de la escuela. Cada carga es un dibujo aparte con el mismo ancla que la persona
// (los pies), así se pone en su sitio, se voltea con ella y sirve de frente y de espaldas. Las de la espalda y el hombro
// van detrás de la figura cuando camina de frente (se ven sus puntas) y delante cuando va de espaldas.
export const CARGAS_ESPALDA = new Set(['lena', 'racimo', 'tablas', 'bulto', 'bebe']);
const DIB_CARGA = {
  lena(g) { for (let k = 0; k < 6; k++) { const dy = (k % 3) * .9 - .9, dx = (k % 2) * .6; linea(g, [-6 + dx, -21.6 + dy], [5.6 + dx, -24.6 + dy], 1.1, k % 2 ? '#6B4A2B' : '#85603A'); } linea(g, [-1.6, -24.6], [-1, -21.2], .5, '#C9B48A'); linea(g, [2.2, -25.4], [2.6, -22.2], .5, '#C9B48A'); },
  racimo(g) { forma(g, [[1.6, -26.2], [5.6, -25.4], [6.4, -20.8], [4.6, -18.4], [2, -19.6], [1, -23]], '#6E8E3A'); g.fillStyle = '#8FAE4A'; for (let k = 0; k < 7; k++) { g.beginPath(); g.ellipse(2.4 + (k % 3) * 1.3, -24.6 + Math.floor(k / 3) * 1.9, .55, 1.1, -.4, 0, 7); g.fill(); } linea(g, [3.4, -26.4], [3.2, -28], .6, '#6B5A30'); },
  tablas(g) { for (let k = 0; k < 3; k++) { const d = k * .8; forma(g, [[-8, -20.6 - d], [8.4, -25.4 - d], [8.6, -24.6 - d], [-7.8, -19.8 - d]], k % 2 ? '#C49A62' : '#B0844E', false); } },
  bulto(g) { g.save(); g.translate(1.2, -24.2); g.rotate(-.2); elipse(g, 0, 0, 4.4, 2.8, '#C9B48A'); g.fillStyle = 'rgba(80,55,30,.25)'; g.beginPath(); g.ellipse(1.5, .6, 2.8, 1.7, 0, 0, 7); g.fill(); g.restore(); },
  bebe(g) { forma(g, [[-3.4, -21.6], [2.4, -21.2], [2.8, -15], [-2.8, -14.4]], '#B23A2E'); elipse(g, -2.4, -22.8, 1.3, 1.35, '#C98E62'); elipse(g, -2.5, -23.4, 1.3, .8, '#231C17'); },
  canasto(g) { forma(g, [[-3.2, -29.4], [3.2, -29.4], [2.4, -26.6], [-2.4, -26.6]], '#B58A4E', false); g.strokeStyle = 'rgba(90,60,30,.5)'; g.lineWidth = .3; for (const y of [-28.4, -27.4]) { g.beginPath(); g.moveTo(-2.9, y); g.lineTo(2.9, y); g.stroke(); } for (const [x, y, c] of [[-2, -30, '#D9622B'], [-.6, -30.6, '#E8C04A'], [.9, -30.1, '#6E9A3A'], [2.1, -29.9, '#B32B2B'], [.2, -29.6, '#D9622B']]) elipse(g, x, y, .9, .8, c); },
  canastoV(g) { forma(g, [[-3.2, -29.4], [3.2, -29.4], [2.4, -26.6], [-2.4, -26.6]], '#B58A4E', false); elipse(g, 0, -29.4, 3.2, .7, '#5E4628'); g.strokeStyle = 'rgba(90,60,30,.5)'; g.lineWidth = .3; for (const y of [-28.4, -27.4]) { g.beginPath(); g.moveTo(-2.9, y); g.lineTo(2.9, y); g.stroke(); } },
  ropa(g) { elipse(g, 0, -27.6, 3.4, 1.6, '#ECE6D6'); elipse(g, -.8, -28.6, 2.4, 1.2, '#5F8FB0'); elipse(g, 1, -29.2, 1.8, .9, '#D9B54A'); },
  cantaro(g) { elipse(g, 0, -26.8, 1.8, .5, '#ECE6D6'); g.fillStyle = '#A85E3A'; g.beginPath(); g.ellipse(0, -29.4, 2.4, 2.2, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(60,30,15,.3)'; g.beginPath(); g.ellipse(.9, -29.2, 1.3, 1.9, 0, 0, 7); g.fill(); forma(g, [[-.9, -31.4], [.9, -31.4], [.7, -32.6], [-.7, -32.6]], '#94522F', false); elipse(g, 0, -32.6, .9, .3, '#5A3020'); },
  raspado(g) { forma(g, [[2.4, -15.6], [4.4, -15.6], [4, -12.8], [2.8, -12.8]], '#F4F1E8', false); elipse(g, 3.4, -15.8, 1.2, .7, '#D8344A'); elipse(g, 3.1, -16.1, .5, .3, '#F2A0A8'); linea(g, [3.8, -16.6], [4.4, -18], .25, '#E8C840'); },
  mazorca(g) { g.save(); g.translate(3.4, -15); g.rotate(-.9); elipse(g, 0, 0, 2.2, .85, '#E2B23C'); g.fillStyle = 'rgba(120,70,20,.5)'; for (let q = 0; q < 5; q++) g.fillRect(-1.6 + q * .7, -.4 + (q % 2) * .3, .35, .35); linea(g, [2, 0], [3.4, 0], .5, '#B49A5E'); g.restore(); },
  bolsa(g) { forma(g, [[2.4, -15], [5, -15.2], [5.2, -11.4], [2.6, -11.2]], '#C9A878', false); forma(g, [[2.4, -15], [5, -15.2], [4.8, -14.4], [2.6, -14.2]], '#B08E60', false); },
  cuaderno(g) { forma(g, [[2.2, -16.4], [5.2, -16.9], [5.4, -12.6], [2.4, -12.1]], '#2F5D8A', false); forma(g, [[2.4, -16.1], [5, -16.5], [5.1, -16], [2.5, -15.6]], '#F2EDE0', false); }
};
let HOJA_C = null;
export function hornearCargas() {
  if (HOJA_C) return HOJA_C;
  const E = ES_CELULAR ? 3.2 : 4, w = 22, h = 40, W = Math.ceil(w * E), H = Math.ceil(h * E), claves = Object.keys(DIB_CARGA);
  const cv = ES_CELULAR ? lienzo(W * claves.length, H) : lienzo(pot2(W * claves.length), pot2(H)), g = cv.getContext('2d'), marcos = {};
  claves.forEach((k, i) => { const m = { x: i * W, y: 0, w: W, h: H, ax: w / 2 * E, ay: (h - 3) * E }; marcos[k] = m; g.save(); g.translate(m.x + m.ax, m.ay); g.scale(E, E); DIB_CARGA[k](g); g.restore(); });
  HOJA_C = { canvas: cv, marcos, escala: E }; return HOJA_C;
}
export { contorno };

