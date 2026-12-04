// Prueba rápida de los problemas visibles y de las decisiones que vuelven: cuántas veces salen por partida.
import { cargarContenido, freshState, C } from '../src/core/index.js';
import { botYear } from './robots.js';
await cargarContenido();
const NG = +process.env.NG || 20, cuenta = {}, vuelven = {};
for (let g = 0; g < NG; g++) {
  const S = freshState('normal', false, null, 'republica', {});
  for (let y = 0; y < 200; y++) {
    const r = botYear(S, 'fair', null);
    for (const l of S.log.filter(l => l.y === S.year - 1)) for (const [id, P] of Object.entries(C.PROBLEMAS.problemas)) if (l.t.includes(P.titulo)) cuenta[id] = (cuenta[id] || 0) + 1;
    for (const l of S.log.filter(l => l.y === S.year - 1)) for (const [id, L] of Object.entries(C.LATER)) if (l.t.startsWith(L.title)) vuelven[id] = (vuelven[id] || 0) + 1;
    if (r.end) break;
  }
}
console.log('problemas decididos por partida:', Object.fromEntries(Object.entries(cuenta).map(([k, v]) => [k, (v / NG).toFixed(2)])));
console.log('consecuencias que volvieron (total):', vuelven);
