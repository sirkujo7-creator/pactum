// Lo que se ve en el pueblo tiene razón de existir (pedido de Juan: «cada cosa aparece porque hay felicidad, porque la
// da, porque es necesaria o porque causa un problema que hay que resolver»). Solo en acuarela.
// Problemas que nacen de cómo va el pueblo y primero se ven en el mapa:
//  · palomas: muchos mercados (comen las sobras);
//  · basurero con gallinazos: ambiente bajo con un pueblo grande;
//  · perros sin dueño: muchas casas pobres (ranchos);
//  · ventas en la calle: pueblo grande con gente sin empleo;
//  · humo sobre las casas: fábricas en medio de las casas;
//  · ratas en el mercado: pueblo grande con mercado y ambiente regular.
// Si el problema dura sus años (umbral), llega como decisión del año, con su costo; dejarlo puede volver después
// (consecuencias en consecuencias.json). Al resolverlo desaparece del mapa por un tiempo (dura).
// S.prob = { id: { n: años seguidos con la causa, hasta: año en que puede volver, sigue: sigue visible, i: casilla } }
import { C } from './contenido.js';
import { climaActivo } from './clima.js';
import { society } from './sociedad.js';

const K = () => C.PROBLEMAS;
export const problemasActivos = S => climaActivo(S) && !!K();

function causa(S, cond) {
  const m = S.map, hay = k => m.filter(x => x.b === k && !x.ob).length;
  if (cond.mercados && hay('mercado') < cond.mercados) return false;
  if (cond.ambienteBajo && !((S.env ?? 60) < cond.ambienteBajo)) return false;
  if (cond.habitantes && (S.pop || 0) < cond.habitantes) return false;
  if (cond.ranchos && m.filter(x => x.b === 'casa' && !x.ob && x.vida === 0).length < cond.ranchos) return false;
  if (cond.desempleo) { const so = society(S); if (!(so.P > 0 && so.un / so.P >= cond.desempleo)) return false; } // gente sin trabajo
  if (cond.talleres && hay('taller') < cond.talleres) return false;
  if (cond.casasCercaTaller && casasCercaTaller(S).n < cond.casasCercaTaller) return false;
  return true;
}
// La fábrica con más casas a dos casillas o menos (allí cae el humo) y cuántas son en total.
function casasCercaTaller(S) {
  const N = Math.round(Math.sqrt(S.map.length)), m = S.map; let n = 0, mejor = -1, max = 0;
  m.forEach((x, i) => {
    if (x.b !== 'taller' || x.ob) return;
    const r = Math.floor(i / N), c = i % N; let k = 0;
    for (let R = r - 2; R <= r + 2; R++) for (let Cc = c - 2; Cc <= c + 2; Cc++) if (R >= 0 && Cc >= 0 && R < N && Cc < N && m[R * N + Cc].b === 'casa' && !m[R * N + Cc].ob) k++;
    n += k; if (k > max) { max = k; mejor = i; }
  });
  return { n, i: mejor };
}
// Donde se forma el basurero: junto a la casa más lejana de la plaza, en una casilla libre (siempre la misma).
function sitioBasurero(S) {
  const N = Math.round(Math.sqrt(S.map.length)), pz = S.map.findIndex(x => x.b === 'fundacion'), r0 = Math.floor(Math.max(0, pz) / N), c0 = Math.max(0, pz) % N;
  const d = i => Math.hypot(Math.floor(i / N) - r0, i % N - c0);
  const casas = S.map.map((x, i) => x.b === 'casa' ? i : -1).filter(i => i >= 0).sort((a, b) => d(b) - d(a));
  for (const i of casas) {
    const r = Math.floor(i / N), c = i % N;
    for (const [dr, dc] of [[1, 1], [1, 0], [0, 1], [-1, 1], [1, -1], [2, 0], [0, 2]]) {
      const R = r + dr, Cc = c + dc, j = R * N + Cc; if (R < 0 || Cc < 0 || R >= N || Cc >= N) continue;
      const x = S.map[j]; if (!x.b && x.pt === undefined && !x.mk && x.t !== 'rio' && x.t !== 'bosque' && !(x.q > 0) && d(j) > d(i)) return j;
    }
  }
  return -1;
}

// Cierre del año: la causa se mide y el problema aparece, crece o se va. Devuelve noticias.
export function problemasDelAnio(S) {
  if (!problemasActivos(S)) return [];
  const news = []; S.prob = S.prob || {};
  for (const [id, P] of Object.entries(K().problemas)) {
    const st = S.prob[id] = S.prob[id] || { n: 0 };
    if (st.hasta > S.year) { if (!st.sigue) st.n = 0; continue; } // resuelto: no vuelve hasta su año
    if (st.hasta !== undefined) { delete st.hasta; st.sigue = false; }
    if (causa(S, P.condicion)) {
      if (!st.n) news.push(P.aparece);
      st.n++;
      if (id === 'basurero' && !(st.i >= 0 && !S.map[st.i].b)) st.i = sitioBasurero(S);
      if (id === 'humo') st.i = casasCercaTaller(S).i; // la fábrica de donde sale el humo
      if (id === 'ratas' && !(st.i >= 0 && S.map[st.i].b === 'mercado')) st.i = S.map.findIndex(x => x.b === 'mercado' && !x.ob); // el mercado de las ratas
      if (st.n >= P.umbral && !S.probPend && (st.veces || 0) < (K().maxVeces || 2)) S.probPend = id; // cada problema llega como decisión dos veces por partida, como mucho
    } else { st.n = Math.max(0, st.n - 1); if (!st.n && S.probPend === id) delete S.probPend; }
  }
  return news;
}
// ¿Se ve en el mapa? (para Mobiliario y Vida).
export function problemaVisible(S, id) {
  if (!problemasActivos(S) || !S.prob || !S.prob[id]) return false;
  const st = S.prob[id];
  return st.n > 0 || (st.sigue && st.hasta > S.year);
}
export function sitioDe(S, id) { return S.prob && S.prob[id] && S.prob[id].i >= 0 ? S.prob[id].i : -1; }

// Suceso del año con el problema pendiente (para drawEvent).
export function sucesoProblema(S) {
  const id = S.probPend; if (!id || !problemasActivos(S)) return null;
  const P = K().problemas[id]; if (!P) { delete S.probPend; return null; }
  return {
    id: 'prob_' + id, e: P.icono, title: P.titulo, text: P.texto,
    opts: P.opciones.map((o, j) => ({ l: o.texto, fx: { ...o.fx, ...(o.fx.t ? { t: Math.round(o.fx.t * (S.price || 1)) } : {}) }, f: null, why: o.porque, prob: { id, j }, later: o.despues ? [o.despues.anios, o.despues.id, o.despues.probabilidad] : undefined }))
  };
}
// Lo que pasa después de decidir.
export function resolverProblema(S, pr) {
  delete S.probPend; const P = K().problemas[pr.id], o = P && P.opciones[pr.j]; if (!o) return;
  const st = S.prob[pr.id] = S.prob[pr.id] || {};
  st.hasta = S.year + (o.dura || 10); st.sigue = !!o.sigue; st.veces = (st.veces || 0) + 1; if (!o.sigue) st.n = 0;
}

// Problemas que se ven en una casilla (para su ficha): el basurero, el humo y las ratas en su sitio; las palomas, los
// perros y las ventas en la plaza.
export function problemasEn(S, i) {
  if (!problemasActivos(S) || !S.prob) return [];
  const pz = S.map.findIndex(x => x.b === 'fundacion'), en = { basurero: sitioDe(S, 'basurero'), humo: sitioDe(S, 'humo'), ratas: sitioDe(S, 'ratas'), palomas: pz, perros: pz, ventas: pz };
  return Object.entries(K().problemas).filter(([id]) => en[id] === i && problemaVisible(S, id)).map(([id, P]) => ({ id, icono: P.icono, titulo: P.titulo, causa: P.causa, remedio: P.remedio, pronto: (S.prob[id].n || 0) < P.umbral && !(S.prob[id].hasta > S.year) }));
}
