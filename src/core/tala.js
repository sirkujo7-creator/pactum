// La tala con madera limitada y renovable (idea de Juan). Solo en acuarela, con los materiales.
// Cada casilla de bosque tiene madera en pie (x.md, hasta `maximo`); el aserradero corta cada año la de las casillas
// de bosque a dos casillas o menos, según su modo (x.tala): sostenible (corta por partes y resiembra; alcanza para
// siempre) o intensiva (casi el doble de madera, baja el ambiente y acaba el bosque en pocos años). La casilla que
// queda sin madera se vuelve potrero de tocones (x.tc; si era bosque, ladera talada x.tl, con erosión y avenidas) y el
// bosque vuelve a crecer solo (`natural` por año) hasta que reaparece. Lo que corta el aserradero queda en x.pm y es
// su producción de madera de ese año (materiales.js).
import { C } from './contenido.js';
import { climaActivo } from './clima.js';
import { clamp } from './azar.js';
import { lado } from './mundo.js';
import { alturasTerreno } from './fincas.js';

const K = () => C.MAT && C.MAT.tala;
export const talaActiva = S => climaActivo(S) && !!K();
const BOSQUE_VISTO = new Set(['galeria', 'seco', 'niebla']);
export const maderaEnPie = x => x.md ?? K().maximo;
// ¿La casilla j es bosque que se puede cortar? (bosque del juego o bosque que se ve en el mapa, libre).
function esBosque(S, j, bio) { const y = S.map[j]; if (y.b || y.pt !== undefined || y.t === 'rio' || (y.mk && y.mk.g)) return false; return y.t === 'bosque' || y.tc || (bio && !y.tl && BOSQUE_VISTO.has(bio[j])); }
// Casillas de bosque alrededor de un aserradero (a dos casillas como máximo), de la más cercana a la más lejana.
export function bosqueDe(S, i) {
  const N = lado(S), r0 = Math.floor(i / N), c0 = i % N, bio = alturasTerreno(S).b, L = [];
  for (let r = Math.max(0, r0 - 2); r <= Math.min(N - 1, r0 + 2); r++) for (let c = Math.max(0, c0 - 2); c <= Math.min(N - 1, c0 + 2); c++) { const j = r * N + c; if (j !== i && esBosque(S, j, bio)) L.push(j); }
  return L.sort((a, b) => Math.hypot(Math.floor(a / N) - r0, a % N - c0) - Math.hypot(Math.floor(b / N) - r0, b % N - c0));
}
export const modoTala = x => (x.tala && K().modos[x.tala]) ? x.tala : 'sostenible';
export function cambiarTala(S, i, modo) { const x = S.map[i]; if (x && x.b === 'aserradero' && K().modos[modo]) x.tala = modo; }
// Para la ficha: madera en pie alrededor y cuántos años alcanza.
export function estadoTala(S, i) {
  const L = bosqueDe(S, i).filter(j => !S.map[j].tc), m = Math.round(L.reduce((t, j) => t + maderaEnPie(S.map[j]), 0)), M = K().modos[modoTala(S.map[i])];
  const neto = M.saca - M.replanta * L.length;
  return { m, casillas: L.length, anios: neto > 0 ? Math.floor(m / neto) : null, modo: modoTala(S.map[i]) };
}

// Cierre del año (antes de producir los materiales): corta, deja tocones y hace crecer el bosque.
export function talaDelAnio(S) {
  if (!talaActiva(S)) return [];
  const T = K(), news = [], usadas = new Set(); let taladas = 0, volvio = 0;
  S.map.forEach((x, i) => {
    if (x.b !== 'aserradero' || x.ob) return;
    const M = T.modos[modoTala(x)], L = bosqueDe(S, i).filter(j => !S.map[j].tc);
    // Sostenible: corta primero donde hay más madera (repartido); intensiva: lo más cercano primero (tala rasa).
    const orden = x.tala === 'intensiva' ? L : [...L].sort((a, b) => maderaEnPie(S.map[b]) - maderaEnPie(S.map[a]));
    let falta = M.saca;
    for (const j of orden) { if (falta <= 0) break; const y = S.map[j], q = Math.min(maderaEnPie(y), falta); y.md = maderaEnPie(y) - q; falta -= q; usadas.add(j); }
    for (const j of L) { const y = S.map[j]; if (M.replanta && y.md !== undefined) y.md = Math.min(T.maximo, y.md + M.replanta); usadas.add(j); }
    x.pm = Math.round(M.produce * (M.saca - Math.max(0, falta)) / M.saca);
    if (M.ambiente) S.env = clamp(S.env + M.ambiente, 0, 100);
    if (!x.pm && !x.sinBosque) { x.sinBosque = 1; news.push(T.textos.agotado); } else if (x.pm >= M.produce / 2) delete x.sinBosque; // el aviso sale una vez, hasta que haya bosque otra vez
  });
  // Casillas sin madera: tocones (y la ladera queda talada); el bosque crece solo donde no se cortó este año.
  S.map.forEach((y, j) => {
    if (y.md === undefined) return;
    if (y.b && y.b !== 'aserradero') { delete y.md; delete y.tc; delete y.tb; return; } // se construyó encima
    if (y.md <= 0 && !y.tc) { y.tc = 1; y.md = 0; if (y.t === 'bosque') { y.t = 'llano'; y.tl = 1; y.tb = 1; } else y.tl = 1; S.env = clamp(S.env - .5, 0, 100); taladas++; return; }
    if (!usadas.has(j) || y.tc) y.md = Math.min(T.maximo, y.md + T.natural);
    if (y.tc && y.md >= T.maximo * T.vuelve && !y.b) { delete y.tc; delete y.tl; if (y.tb) { y.t = 'bosque'; y.nb = S.year; delete y.tb; } volvio++; }
    if (y.md >= T.maximo && !y.tc) delete y.md;
  });
  const pl = n => n === 1 ? '' : 's';
  if (taladas) news.push(T.textos.talada.replace('{n}', taladas).replace(/\{s\}/g, pl(taladas)));
  if (volvio) news.push(T.textos.volvio.replace('{n}', volvio).replace(/\{s\}/g, pl(volvio)));
  return news;
}
