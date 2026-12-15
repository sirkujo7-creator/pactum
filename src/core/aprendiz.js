// Ayuda para principiantes (pedido de Juan, 0.190.0; datos en src/data/aprendiz.json). Tres partes, solo en acuarela
// y sin recompensas, para no cambiar la dificultad:
//   1. pasos de la guía que siguen a guia.json (S.astep): caminos, madera, piedra, ahorro, agua, salud, energía,
//      fábrica y plaza cívica;
//   2. el consejero: un consejo por año en los primeros años, sobre el problema más serio, con adónde ir;
//   3. peligros: avisos antes de perder (elecciones, bancarrota, revuelta, colapso ecológico, abandono).
// Lógica pura: la interfaz los muestra en Pendientes y al cerrar el año.
import { C } from './contenido.js';
import { climaActivo } from './clima.js';
import { counts, D, RM } from './reglas.js';
import { finance } from './hacienda.js';
import { society } from './sociedad.js';
import { obrasAisladas } from './calles.js';
import { clientelaMercado } from './vecindad.js';

const A = () => C.APRENDIZ;
const llenar = (t, v) => Object.entries(v).reduce((s, [k, x]) => s.replaceAll(`{${k}}`, x), t);
export function aprendizActivo(S) { return !!(A() && climaActivo(S) && !S.over); }
export function consejeroOn(S) { return aprendizActivo(S) && !S.sinConsejo; }
const ahorroMeta = S => Math.round(60 * (S.price || 1));

// 1. Pasos de la guía.
const PASO_OK = {
  caminos: S => obrasAisladas(S).length === 0 && (S.calles || []).length > 0,
  aserradero: (S, c) => c.aserradero >= 1,
  cantera: (S, c) => c.cantera >= 1,
  ahorro: S => S.gold >= ahorroMeta(S),
  acueducto: (S, c) => c.acueducto >= 1,
  hospital: (S, c) => c.hospital >= 1,
  molino: (S, c) => c.molino >= 1,
  taller: (S, c) => c.taller >= 1,
  plazaCivica: S => !S.plaza || S.plaza.n >= 2
};
export function pasoAprendiz(S) {
  if (!consejeroOn(S) || !S.guide || S.gstep < C.GUIDE.length) return null;
  const L = A().pasos, c = counts(S);
  let i = S.astep || 0;
  while (i < L.length && PASO_OK[L[i].id] && PASO_OK[L[i].id](S, c)) i++; // lo que ya está hecho se salta solo
  if (i >= L.length) return null;
  return { n: C.GUIDE.length + i + 1, total: C.GUIDE.length + L.length, texto: llenar(L[i].texto, { oro: ahorroMeta(S) }), i };
}
export function checkAprendiz(S) {
  const p = pasoAprendiz(S); if (!p) return null;
  const antes = S.astep || 0; S.astep = p.i;
  return p.i > antes ? 'Paso de la guía cumplido.' : null;
}

// 2. El consejero: el problema más serio del año, con adónde ir.
export function consejoDelAnio(S) {
  if (!consejeroOn(S) || S.year > A().hastaAnio || S.year < 3) return null;
  const L = consejosPosibles(S); // no repite el consejo del año pasado si hay otro problema
  return L.find(c => c.id !== S.consejoUlt) || L[0] || null;
}
// El consejo que se ve en Pendientes: el mismo que se dio al cerrar el año, mientras siga en pie.
export function consejoVigente(S) {
  if (!consejeroOn(S) || S.year > A().hastaAnio || S.year < 3) return null;
  const L = consejosPosibles(S);
  return (S.consejoAnio === S.year && L.find(c => c.id === S.consejoUlt)) || consejoDelAnio(S);
}
function consejosPosibles(S) {
  const T = A().consejos, F = finance(S), so = F.so, R = [];
  if (F.fprod - F.cons < 0 && S.food < 60) R.push({ id: 'comida', texto: llenar(T.comida, { prod: F.fprod, cons: F.cons }), ir: { hoja: 'construir' } });
  if (F.net < 0) R.push({ id: 'deficit', texto: llenar(T.deficit, { net: Math.round(F.net) }), ir: { hoja: 'hacienda', seccion: 'h-cuentas' } });
  if (S.tr < 42) R.push({ id: 'legitimidad', texto: llenar(T.legitimidad, { tr: Math.round(S.tr) }), ir: { hoja: 'leyes' } });
  const cl = ['c', 'a', 'e'].filter(k => S.sat[k] < 38).sort((x, y) => S.sat[x] - S.sat[y])[0];
  if (cl) R.push({ id: 'clase', texto: llenar(T.clase, { clase: A().clases[cl], v: Math.round(S.sat[cl]), pista: (A().pistas || {})[cl] || '' }), ir: { hoja: 'sociedad' } });
  const ais = obrasAisladas(S);
  if (ais.length >= 2) R.push({ id: 'aisladas', texto: llenar(T.aisladas, { n: ais.length }), ir: { casilla: ais[0] } });
  for (let i = 0; i < S.map.length; i++) {
    if (S.map[i].b !== 'mercado' || S.map[i].ob) continue;
    const q = clientelaMercado(S, i);
    if (q && q.factor < .85) { R.push({ id: 'mercado', texto: llenar(T.mercado, { cli: q.clientes, nec: q.necesita, pct: Math.round(q.factor * 100) }), ir: { casilla: i } }); break; }
  }
  if (so && so.ocup < .8 && so.jc + so.ja > 0) R.push({ id: 'trabajo', texto: llenar(T.trabajo, { puestos: so.jc + so.ja }), ir: { hoja: 'construir' } });
  if (S.gold < ahorroMeta(S) / 2 && S.year >= 6) R.push({ id: 'ahorro', texto: llenar(T.ahorro, { oro: Math.round(S.gold) }), ir: { hoja: 'hacienda', seccion: 'h-cuentas' } });
  return R;
}

// 3. Peligros: avisos antes de perder (siempre, aunque el consejero esté apagado: perder nunca debe ser sorpresa).
export function peligros(S) {
  if (!aprendizActivo(S)) return [];
  const T = A().peligros, L = [], tr = Math.round(S.tr);
  // Elecciones (las mismas reglas de anio.js): se cuentan los años que faltan.
  let n = null, th = null;
  if (RM(S, 'elect', false) && S.stage >= 1 && S.stage < 3) { n = (4 - S.year % 4) % 4; th = 34; }
  else if (RM(S, 'elect', false) && S.stage === 3) { n = (4 - (S.polisYears + 1) % 4) % 4; th = D(S).elec; }
  if (n !== null && n <= 3 && S.tr < th + 8) L.push({ id: 'elecciones', icono: '🗳️', texto: n === 0 ? llenar(T.eleccionesYa, { th, tr }) : llenar(T.elecciones, { n, anios: n === 1 ? 'año' : 'años', th, tr }), nivel: S.tr < th ? 1 : 2, ir: { hoja: 'leyes' } });
  if (S.defaults >= 1 && S.gold < 0) L.push({ id: 'bancarrota', icono: '💸', texto: T.bancarrota2, nivel: 1, ir: { hoja: 'hacienda', seccion: 'h-cuentas' } });
  else if (S.gold < -60) L.push({ id: 'bancarrota', icono: '💸', texto: llenar(T.bancarrota, { oro: Math.round(-S.gold) }), nivel: 1, ir: { hoja: 'hacienda', seccion: 'h-cuentas' } });
  if (S.tr < 20) L.push({ id: 'revuelta', icono: '🔥', texto: llenar(T.revuelta, { tr }), nivel: 1, ir: { hoja: 'leyes' } });
  if (S.env < 20) L.push({ id: 'ambiente', icono: '🍂', texto: llenar(T.ambiente, { env: Math.round(S.env) }), nivel: 1, ir: { hoja: 'sociedad' } });
  if (S.pop < 10 && S.year > 5) L.push({ id: 'abandono', icono: '🚪', texto: llenar(T.abandono, { pop: S.pop }), nivel: 1, ir: { hoja: 'construir' } });
  return L;
}
