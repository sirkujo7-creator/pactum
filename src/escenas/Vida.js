// Vida del paisaje: vacas, cebúes, caballos y chivos que pastan, garzas que caminan y vuelan, gallinas, patos y
// cerdos junto a las casas, gatos que descansan, perros por el pueblo, gallinazos que planean, bandadas de pájaros,
// loros entre las palmas y árboles que se mecen con el viento. Pedido de Juan (6 de octubre): movimiento fluido;
// los cuadrúpedos andan en 12 cuadros, las aves aletean en 8 y los árboles apenas se mecen (su sombra no baila).
// Con "reducir movimiento" los animales quedan quietos y no pasan pájaros.
import { P } from '../arte/iso.js';
import { reducirMovimiento } from './pantalla.js';
import { lutoVisible, problemaVisible, sitioDe, plaza as plazaDe } from '../core/index.js';

// Cuánto se mece cada planta (en grados): poco, para que se vea viva sin que la sombra se mueva.
const VAIVEN = { arbol: .5, saman: .3, ceiba: .3, guayacan: .5, ocobo: .5, cambulo: .5, yarumo: .6, mango: .4, arbolNiebla: .4, palma: .8, guadua: 1.1, platano: .9, arbusto: .4 };
const ARBOLES = new Set(Object.keys(VAIVEN));
const ANIMALES = new Set(['vaca', 'cebu', 'caballo', 'chivo', 'garza', 'pato']);
const PASTAN = new Set(['vaca', 'cebu', 'caballo', 'chivo']);
const azar = (a, b) => a + Math.random() * (b - a);
// Cuadros por casilla recorrida: la zancada de cada animal según su tamaño.
const VEL_CUADROS = { vaca: 78, cebu: 78, caballo: 70, chivo: 110, cerdo: 120, perro: 66, garza: 120 };

// Tamaño de cada animal frente a las personas (pedido de Juan: tamaños en proporción con la naturaleza y la
// infraestructura). Un poco más grandes que en la realidad para que se vean en el celular: un perro llega a la cintura
// de una persona, una vaca o un caballo a sus hombros.
const ESC_ANIMAL = { perro: .66, gato: .66, gallina: .72, cerdo: .74, vaca: .86, cebu: .86, caballo: .86, garza: .78, pato: .78, chulo: .9, loro: .85, pajaro: .9 };
export class Vida {
  // Cuánto se mece cada tipo de planta (en grados).
  static vaiven(k) { return VAIVEN[k] || 0; }
  constructor(scene) {
    this.scene = scene;
    this.animales = [];
    this.bandadas = [];
    this.proximaBandada = azar(4, 10);
    this.poner();
  }
  static esAnimal(k) { return ANIMALES.has(k); }
  static esArbol(k) { return ARBOLES.has(k); }

  figura(k, r, c, s = 1) {
    s *= ESC_ANIMAL[k.replace(/V?\d+$/, '')] ?? 1; // en proporción con las personas (más chicas desde 0.170.0) y las casas
    const { T } = this.scene, H = this.scene.hojas.naturaleza, m = H.marcos[k], p = P(r, c, T.hf(r, c));
    return this.scene.add.image(p[0], p[1], 'naturaleza', k).setOrigin(m.ax / m.w, m.ay / m.h).setScale(s / H.escala).setDepth(r + c);
  }
  // Pone los animales según el territorio y el pueblo actual (se llama de nuevo tras construir).
  poner() {
    this.animales.forEach(a => a.img.destroy());
    this.animales = [];
    const { S, T } = this.scene, N = T.N;
    // Lo que se ve informa (pedido de Juan): el ganado solo donde hay ganadería (y unos chivos junto a las casas); las
    // garzas solo cerca del río o de los arrozales; los patos, junto al agua.
    const ganaderias = S.map.map((x, i) => x.b === 'cultivo' && !x.ob && x.cv === 'ganaderia' ? i : -1).filter(i => i >= 0);
    const arrozales = S.map.map((x, i) => x.b === 'cultivo' && !x.ob && x.cv === 'arroz' ? i : -1).filter(i => i >= 0);
    const cercaDe = (L, r, c, d) => L.some(i => Math.hypot(Math.floor(i / N) + .5 - r, i % N + .5 - c) <= d);
    const rioCerca = (r, c) => { for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) { const j = (Math.floor(r) + dr) * N + Math.floor(c) + dc; if (S.map[j] && S.map[j].t === 'rio') return true; } return false; };
    ganaderias.forEach((i, k) => {
      const r = Math.floor(i / N), c = i % N, calido = T.tiles[i] && T.tiles[i].h < 2.2;
      [[.3, .3, calido ? 'cebu' : 'vaca'], [.65, .45, calido ? 'cebu' : 'vaca'], [.45, .72, k % 2 ? 'caballo' : calido ? 'cebu' : 'vaca']].forEach(([dr, dc, kk]) => {
        const a = { k: kk, casa: { r: r + dr, c: c + dc }, r: r + dr, c: c + dc, s: 1, espera: azar(0, 6), ruta: null, var: '' };
        a.img = this.figura(kk, a.r, a.c, a.s); this.animales.push(a);
      });
    });
    for (const o of this.scene.plantasMundo) {
      const x = S.map[o.i];
      if (!ANIMALES.has(o.k) || x.b || x.t === 'bosque' || x.q > 0 || x.dr > 0) continue;
      if (PASTAN.has(o.k)) continue; // el ganado ya no anda suelto por los potreros lejanos
      if (o.k === 'garza' && !rioCerca(o.r, o.c) && !cercaDe(arrozales, o.r, o.c, 2)) continue;
      const a = { k: o.k, casa: { r: o.r, c: o.c }, r: o.r, c: o.c, s: o.s, espera: azar(0, 6), ruta: null, var: '' };
      a.img = this.figura(o.k, o.r, o.c, o.s);
      this.animales.push(a);
    }
    // Tanda 3: algunas vacas, cebúes y caballos tienen su cría, que las sigue de cerca.
    this.animales.filter(a => a.k === 'vaca' || a.k === 'cebu' || a.k === 'caballo').forEach((m, k) => {
      if (k % 3) return;
      const a = { k: 'cria', madre: m, r: m.r + .18, c: m.c + .12, s: m.s * .58, espera: azar(0, 2), ruta: null, lado: azar(-.2, .2) };
      a.img = this.figura(m.k, a.r, a.c, a.s); this.animales.push(a);
    });
    // Gallinas junto a algunas casas y perros por el pueblo.
    const casas = S.map.map((x, i) => x.b === 'casa' && !(x.u >= 80) ? i : -1).filter(i => i >= 0);
    casas.forEach((i, k) => {
      const r = Math.floor(i / N) + 1.1, c = i % N + .4;
      if (k % 2 === 0) for (let j = 0; j < 2; j++) {
        const a = { k: 'gallina', casa: { r, c: c + j * .3 }, r, c: c + j * .3, s: 1, espera: azar(0, 2), var: (k + j) % 2 };
        a.img = this.figura('gallina' + a.var, a.r, a.c); this.animales.push(a);
        // Tanda 3: pollitos amarillos detrás de la primera gallina.
        if (j === 0 && k % 4 === 0) for (let q = 0; q < 3; q++) {
          const b = { k: 'pollito', madre: a, r, c: c + .1 * q, s: .42, espera: azar(0, 1), ruta: null, lado: (q - 1) * .09 };
          b.img = this.figura('gallina0', b.r, b.c, b.s).setTint(0xF2D27A); this.animales.push(b);
        }
      }
      if (k % 4 === 1 && this.animales.filter(x => x.k === 'perro').length < 6) {
        const a = { k: 'perro', casa: { r, c }, r, c, s: 1, espera: azar(1, 4), fase: 0 };
        a.img = this.figura('perro0', r, c); this.animales.push(a);
      }
      // Un chivo amarrado junto a algunos ranchos.
      if (k % 7 === 5 && S.map[i].vida === 0 && this.animales.filter(x => x.k === 'chivo').length < 3) {
        const a = { k: 'chivo', casa: { r: r + .15, c: c + .7 }, r: r + .15, c: c + .7, s: 1, espera: azar(0, 6), ruta: null, var: '' };
        a.img = this.figura('chivo', a.r, a.c); this.animales.push(a);
      }
      // Un cerdo en el solar de algunas casas y un gato que descansa en otras.
      if (k % 5 === 3 && this.animales.filter(x => x.k === 'cerdo').length < 4) {
        const a = { k: 'cerdo', casa: { r: r + .1, c: c + .35 }, r: r + .1, c: c + .35, s: 1, espera: azar(2, 8), fase: 0 };
        a.img = this.figura('cerdo', a.r, a.c); this.animales.push(a);
      }
      if (k % 6 === 4 && this.animales.filter(x => x.k === 'gato').length < 4) {
        const a = { k: 'gato', r: r - .05, c: c + .55, s: 1, espera: azar(3, 9) };
        a.img = this.figura('gato', a.r, a.c); this.animales.push(a);
      }
    });
    // Gallinazos: planean en círculos altos sobre el pueblo cuando ya hay unas cuantas casas.
    // Lo que se ve informa: sobre el cementerio cuando hay luto, o sobre el pueblo cuando el ambiente está sucio.
    const cem = S.map.findIndex(x => x.b === 'cementerio' && !x.ob), sucio = (S.env ?? 60) < 35, luto = cem >= 0 && lutoVisible(S);
    const basura = problemaVisible(S, 'basurero') ? sitioDe(S, 'basurero') : -1; // el basurero atrae gallinazos (problemas.js)
    const centroChulo = luto ? cem : basura >= 0 ? basura : sucio && casas.length ? casas[0] : -1;
    if (centroChulo >= 0) for (let j = 0; j < (basura >= 0 && !luto ? 4 : 2); j++) {
      const i = centroChulo, a = { k: 'chulo', cr: Math.floor(i / N) + .5, cc: i % N + .5, ang: j * 3, radio: (basura >= 0 && !luto ? .6 : 1.2) + j * .5, fase: j * 3, r: 0, c: 0 };
      a.img = this.figura('chuloV0', a.cr, a.cc, .9); this.animales.push(a);
    }
    // Perros sin dueño (problemas.js): una jauría flaca que ronda la plaza mientras haya muchos ranchos.
    const pz = plazaDe(S);
    if (problemaVisible(S, 'perros') && pz >= 0) for (let j = 0; j < 4; j++) {
      const r = Math.floor(pz / N) + .5 + Math.cos(j * 1.7) * .9, c = pz % N + .5 + Math.sin(j * 1.7) * .9;
      const a = { k: 'perro', casa: { r, c }, r, c, s: .92, espera: azar(0, 3), fase: j * 3, calle: true };
      a.img = this.figura('perro0', r, c, .92).setTint(j % 2 ? 0xC9B89A : 0xE0D2B8); this.animales.push(a);
    }
    // Loros: parejas entre las palmas de cera.
    this.palmas = this.scene.plantasMundo.filter(o => o.k === 'palma' && !S.map[o.i].b && !S.map[o.i].q && !S.map[o.i].dr && !(T.tiles[o.i].b === 'niebla' && S.map[o.i].t !== 'bosque'));
    for (let k = 0; k < ((S.env ?? 60) >= 45 ? Math.min(3, Math.floor(this.palmas.length / 4)) : 0); k++) { // con buen ambiente
      const pa = this.palmas[(k * 7) % this.palmas.length];
      for (let j = 0; j < 2; j++) {
        const a = { k: 'loro', r: pa.r, c: pa.c + j * .12, alto: 70 + j * 4, espera: azar(3, 12), fase: 0, vuela: null };
        a.img = this.figura('loro0', a.r, a.c).setVisible(false); this.animales.push(a);
      }
    }
  }

  update(dt, t) {
    if (reducirMovimiento()) return;
    const { T, S } = this.scene, N = T.N;
    for (const a of this.animales) {
      if (PASTAN.has(a.k)) this.vaca(a, dt);
      else if (a.k === 'garza') this.garza(a, dt, N, S);
      else if (a.k === 'gallina') this.gallina(a, dt);
      else if (a.k === 'perro') this.perro(a, dt, N, S);
      else if (a.k === 'loro') this.loro(a, dt);
      else if (a.k === 'pato') this.gallina(a, dt);
      else if (a.k === 'cerdo') this.cerdo(a, dt);
      else if (a.k === 'gato') this.gato(a, dt);
      else if (a.k === 'chulo') this.chulo(a, dt);
      else if (a.k === 'cria' || a.k === 'pollito') this.cria(a, dt);
    }
    this.aves(dt);
    this.viento(t);
  }

  mover(a, dt, vel) {
    const d = a.ruta, dr = d.r - a.r, dc = d.c - a.c, dist = Math.hypot(dr, dc);
    if (dist < .02) { a.ruta = null; a.bob = 0; a.vel = 0; return 0; }
    // Arranca y se detiene suave: acelera al salir y frena al llegar (sin saltos de velocidad).
    a.vel = Math.min(vel, (a.vel || 0) + vel * dt * 1.6); const lento = Math.max(.3, Math.min(1, dist / .15));
    const v = Math.min(dist, a.vel * lento * dt);
    a.r += dr / dist * v; a.c += dc / dist * v;
    if (Math.abs(dc - dr) > dist * .3) a.img.setFlipX((dc - dr) < 0); // sin voltearse de un lado al otro
    // Las patas y el cuerpo se mueven en los 12 cuadros del dibujo; solo las aves de corral dan saltitos.
    a.paso = (a.paso || 0) + v * 34; a.bob = a.k === 'gallina' || a.k === 'pato' ? Math.abs(Math.sin(a.paso)) * .5 : 0;
    a.fase = (a.fase || 0) + v * (VEL_CUADROS[a.k] || 80); // avance de los cuadros según lo recorrido: sin patinar
    return v;
  }
  dibujar(a, alto = 0) {
    const p = P(a.r, a.c, this.scene.T.hf(a.r, a.c));
    a.img.setPosition(p[0], p[1] - alto - (a.ruta && !reducirMovimiento() ? a.bob || 0 : 0)).setDepth(a.r + a.c + (alto ? 50 : 0));
  }
  // Ganado (vaca, cebú, caballo, chivo): pasta con la cabeza abajo y de vez en cuando da unos pasos.
  vaca(a, dt) {
    if (a.ruta) { this.mover(a, dt, a.k === 'chivo' ? .13 : .1); a.img.setFrame(a.ruta ? a.k + 'A' + (Math.floor(a.fase) % 12) : a.k); this.dibujar(a); return; }
    a.espera -= dt;
    // Quieta: casi siempre pastando; a ratos levanta la cabeza (cambio de postura pausado, no un parpadeo).
    a.cabeza = (a.cabeza ?? azar(2, 6)) - dt;
    if (a.cabeza <= 0) { a.alta = !a.alta; a.cabeza = a.alta ? azar(1.5, 3) : azar(4, 9); }
    if (a.espera <= 0) {
      // Tanda 3: a ratos baja a beber al río (si queda cerca) y luego vuelve a su potrero.
      const agua = !a.bebiendo && Math.random() < .3 ? this.orilla(a) : null;
      if (agua) { a.ruta = agua; a.bebiendo = true; a.alta = false; a.espera = azar(8, 14); }
      else { a.bebiendo = false; a.ruta = { r: a.casa.r + azar(-.35, .35), c: a.casa.c + azar(-.35, .35) }; a.espera = azar(5, 14); }
    }
    else if (a.echada > 0) a.img.setFrame(a.k + 'E');
    else {
      // La cola espanta las moscas a ratos (6 cuadros, ida y vuelta), de pie o pastando.
      a.moscas = (a.moscas ?? azar(2, 7)) - dt; const pasta = !(a.alta && !a.bebiendo);
      if (a.moscas < 0 && !reducirMovimiento()) { const n = Math.floor(-a.moscas * 7) % 6; a.img.setFrame(a.k + (pasta ? 'PQ' : 'Q') + n); if (a.moscas < -1.7) a.moscas = azar(3, 9); }
      else a.img.setFrame(pasta ? a.k + 'Pasta' : a.k);
    }
    // El ganado vacuno se echa a rumiar un buen rato (y se levanta antes de caminar).
    if (a.echada > 0) { a.echada -= dt; a.espera = Math.max(a.espera, .5); }
    else if ((a.k === 'vaca' || a.k === 'cebu') && !a.bebiendo && a.espera > 2 && Math.random() < dt * .012) a.echada = azar(14, 30);
  }
  // Punto en la orilla del río más cercana al potrero (a tres casillas como máximo), o null.
  orilla(a) {
    const { S, T } = this.scene, N = T.N, r0 = Math.floor(a.casa.r), c0 = Math.floor(a.casa.c);
    let mejor = null, dm = 9;
    for (let r = Math.max(0, r0 - 3); r <= Math.min(N - 1, r0 + 3); r++) for (let c = Math.max(0, c0 - 3); c <= Math.min(N - 1, c0 + 3); c++) {
      const x = S.map[r * N + c]; if (x.t === 'rio' || x.b) continue;
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const r2 = r + dr, c2 = c + dc; if (r2 < 0 || c2 < 0 || r2 >= N || c2 >= N || S.map[r2 * N + c2].t !== 'rio') continue;
        const d = Math.hypot(r - r0, c - c0); if (d < dm) { dm = d; mejor = { r: r + .5 + dr * .38, c: c + .5 + dc * .38 }; }
      }
    }
    return mejor;
  }
  // Cría (ternero, potro) o pollito: sigue a su madre a unos pasos y se detiene cuando ella se detiene.
  cria(a, dt) {
    const m = a.madre, o = { r: m.r + .16 + a.lado * .5, c: m.c + .1 + a.lado }, lejos = Math.hypot(o.r - a.r, o.c - a.c);
    if (!a.ruta && lejos > .12) a.ruta = o;
    if (a.ruta) { a.ruta = o; this.mover(a, dt, a.k === 'pollito' ? .2 : .14); }
    if (a.k === 'pollito') a.img.setFrame(a.ruta || Math.sin(this.scene.time.now / 300 + a.lado * 9) > .3 ? 'gallina0' : 'gallina0p');
    else a.img.setFrame(a.ruta ? m.k + 'A' + (Math.floor(a.fase) % 12) : (m.bebiendo || !m.alta ? m.k + 'Pasta' : m.k));
    if (!a.ruta && m.img.flipX !== a.img.flipX) a.img.setFlipX(m.img.flipX);
    this.dibujar(a);
  }
  // Garza: camina despacio y a veces vuela a otra orilla.
  garza(a, dt, N, S) {
    if (a.vuela) {
      const v = a.vuela; v.t += dt / v.dur;
      const f = Math.min(1, v.t);
      a.r = v.r0 + (v.r1 - v.r0) * f; a.c = v.c0 + (v.c1 - v.c0) * f;
      v.ala = (v.ala || 0) + dt * 12; // aleteo lento de garza: 1,5 aletazos por segundo en 8 cuadros
      a.img.setFrame(f < 1 ? 'garzaVuela' + (Math.floor(v.ala) % 8) : 'garza').setFlipX(v.c1 - v.r1 < v.c0 - v.r0);
      this.dibujar(a, Math.sin(f * Math.PI) * 40);
      if (f >= 1) { a.vuela = null; a.casa = { r: a.r, c: a.c }; a.espera = azar(8, 20); }
      return;
    }
    if (a.ruta) { this.mover(a, dt, .08); a.img.setFrame(a.ruta ? 'garzaA' + (Math.floor(a.fase) % 8) : 'garza'); this.dibujar(a); return; }
    a.img.setFrame('garza');
    a.espera -= dt;
    if (a.espera > 0) return;
    if (Math.random() < .35) {
      // Vuela a otra casilla junto al agua, a pocas casillas.
      for (let k = 0; k < 12; k++) {
        const r = Math.floor(a.r + azar(-5, 5)), c = Math.floor(a.c + azar(-5, 5));
        if (r < 1 || c < 1 || r >= N - 1 || c >= N - 1 || S.map[r * N + c].t === 'rio' || S.map[r * N + c].b) continue;
        a.vuela = { r0: a.r, c0: a.c, r1: r + .5, c1: c + .5, t: 0, dur: azar(2.5, 4) };
        return;
      }
    }
    a.ruta = { r: a.casa.r + azar(-.3, .3), c: a.casa.c + azar(-.3, .3) }; a.espera = azar(4, 10);
  }
  // Gallina y pato: picotean (la cabeza baja y sube en 4 pasos suaves) y dan saltitos cerca de la casa o del agua.
  gallina(a, dt) {
    const base = a.k === 'pato' ? 'pato' : 'gallina' + a.var, pasos = a.k === 'pato' ? ['', 'P1', 'P', 'P'] : ['', 'p1', 'p2', 'p'];
    if (a.ruta) { this.mover(a, dt, a.k === 'pato' ? .1 : .15); a.img.setFrame(base); this.dibujar(a); return; }
    a.espera -= dt;
    if (a.pica !== undefined) { // bajando y subiendo: 0 a 1 y de vuelta, sin saltos
      a.pica += dt / .5; const t = a.pica < 1 ? a.pica : 2 - a.pica;
      a.img.setFrame(base + pasos[Math.min(3, Math.round(Math.max(0, t) * 3))]);
      if (a.pica >= 2) { a.pica = undefined; a.img.setFrame(base); }
      return;
    }
    a.pico = (a.pico ?? azar(.3, 1)) - dt;
    if (a.pico <= 0) { a.pica = 0; a.pico = azar(.5, 2); }
    if (a.espera <= 0) {
      // Si la dueña les echa maíz, las gallinas van a sus pies.
      const q = a.k === 'gallina' && this.scene.pob && this.scene.pob.comedero ? this.scene.pob.comedero(a.casa) : null;
      a.ruta = q ? { r: q.r + azar(-.15, .15), c: q.c + azar(-.15, .15) } : { r: a.casa.r + azar(-.25, .25), c: a.casa.c + azar(-.3, .3) }; a.espera = q ? azar(.6, 1.6) : azar(1.5, 4);
    }
  }
  // Cerdo: hoza en el solar y da unos pasos de vez en cuando.
  cerdo(a, dt) {
    if (a.ruta) { this.mover(a, dt, .07); a.img.setFrame(a.ruta ? 'cerdoA' + (Math.floor(a.fase) % 12) : 'cerdo'); this.dibujar(a); return; }
    a.espera -= dt;
    if (a.espera <= 0) { a.ruta = { r: a.casa.r + azar(-.25, .25), c: a.casa.c + azar(-.25, .25) }; a.espera = azar(4, 10); }
  }
  // Gato: descansa sentado y a ratos mueve la cola.
  gato(a, dt) {
    a.espera -= dt;
    if (a.espera <= 0) { a.cola = !a.cola; a.img.setFrame(a.cola ? 'gato1' : 'gato'); a.espera = a.cola ? azar(.6, 1.2) : azar(3, 9); }
  }
  // Gallinazo: planea en círculos lentos, alto sobre el pueblo, casi sin aletear.
  chulo(a, dt) {
    a.ang += dt * .22; a.fase += dt * 2.4;
    a.r = a.cr + Math.sin(a.ang) * a.radio; a.c = a.cc + Math.cos(a.ang) * a.radio;
    a.img.setFrame('chuloV' + (Math.floor(a.fase) % 8));
    this.dibujar(a, 120 + Math.sin(a.ang * .7) * 10);
  }
  // Perro: recorre el pueblo por casillas libres y se sienta a ratos.
  perro(a, dt, N, S) {
    if (a.ruta) { this.mover(a, dt, .5); a.img.setFrame(a.ruta ? 'perro' + (Math.floor(a.fase) % 12) : 'perroS'); if (!a.ruta) a.echado = azar(0, 1) < .4; this.dibujar(a); return; }
    a.img.setFrame(a.echado ? 'perroE' : 'perroS'); // descansa sentado o echado
    a.espera -= dt;
    if (a.espera > 0) return;
    for (let k = 0; k < 10; k++) {
      const r = Math.floor(a.casa.r + azar(-3, 3)), c = Math.floor(a.casa.c + azar(-3, 3));
      if (r < 0 || c < 0 || r >= N || c >= N || S.map[r * N + c].t === 'rio') continue;
      a.ruta = { r: r + azar(.2, .8), c: c + azar(.2, .8) }; break;
    }
    a.espera = azar(2, 7);
  }
  // Loros: vuelan en pareja de una palma a otra, aleteando.
  loro(a, dt) {
    if (a.vuela) {
      const v = a.vuela; v.t += dt / v.dur;
      const f = Math.min(1, v.t);
      a.r = v.r0 + (v.r1 - v.r0) * f; a.c = v.c0 + (v.c1 - v.c0) * f;
      a.fase += dt * 24; a.img.setFrame('loro' + (Math.floor(a.fase) % 6)).setFlipX(v.c1 - v.r1 < v.c0 - v.r0).setVisible(true);
      this.dibujar(a, a.alto + Math.sin(f * Math.PI) * 30);
      if (f >= 1) { a.vuela = null; a.img.setVisible(false); a.espera = azar(8, 25); }
      return;
    }
    a.espera -= dt;
    if (a.espera <= 0 && this.palmas.length > 1) {
      const d = this.palmas[Math.floor(Math.random() * this.palmas.length)];
      if (Math.hypot(d.r - a.r, d.c - a.c) < 10) a.vuela = { r0: a.r, c0: a.c, r1: d.r, c1: d.c + (a.c % 1 > .5 ? .12 : 0), t: 0, dur: azar(3, 6) };
      else a.espera = 2;
    }
  }
  // Bandadas de pájaros que cruzan el cielo.
  aves(dt) {
    this.proximaBandada -= dt;
    if (this.proximaBandada <= 0) {
      this.proximaBandada = azar(14, 30);
      if ((this.scene.S.env ?? 60) >= 50) { // las bandadas solo vuelven con buen ambiente
      const cam = this.scene.cameras.main, w = cam.width / cam.zoom, h = cam.height / cam.zoom;
      const x0 = cam.scrollX - 40, y0 = cam.scrollY + azar(.15, .6) * h, n = Math.floor(azar(4, 8)), vx = azar(35, 55), vy = azar(-8, 8);
      const aves = [];
      for (let k = 0; k < n; k++) aves.push({ img: this.figura('pajaro0', 0, 0).setDepth(46000), dx: -k * azar(8, 12), dy: (k % 2 ? 1 : -1) * k * 3.5, fase: Math.random() * 2 });
      this.bandadas.push({ x: x0, y: y0, vx, vy, aves, fin: cam.scrollX + w + 80 });
      }
    }
    for (const b of this.bandadas) {
      b.x += b.vx * dt; b.y += b.vy * dt;
      for (const a of b.aves) { a.fase += dt * 14; a.img.setFrame('pajaro' + (Math.floor(a.fase) % 4)).setPosition(b.x + a.dx, b.y + a.dy); }
    }
    this.bandadas = this.bandadas.filter(b => { if (b.x - 100 > b.fin) { b.aves.forEach(a => a.img.destroy()); return false; } return true; });
  }
  // Viento: los árboles se mecen apenas y despacio, con ráfagas que recorren el territorio.
  viento(t) {
    const plantas = this.scene.plantas, ef = this.scene.efectos;
    // Tanda 3: con aguacero los árboles se mecen más (el doble), y vuelven poco a poco a la calma.
    const meta = ef && ef.lluvia && ef.lluvia.length ? 2.1 : 1;
    this.fuerza = (this.fuerza || 1) + (meta - (this.fuerza || 1)) * .02; const fuerza = this.fuerza;
    for (const k in plantas) for (const img of plantas[k]) {
      if (!img.getData('arbol')) continue;
      const x = img.x, rafaga = (.55 + .45 * Math.sin(t * .35 - x * .004)) * fuerza;
      img.setAngle(Math.sin(t * 1.1 + x * .05 + img.y * .03) * img.getData('arbol') * rafaga);
    }
  }
  destruir() { this.animales.forEach(a => a.img.destroy()); this.bandadas.forEach(b => b.aves.forEach(a => a.img.destroy())); }
}
