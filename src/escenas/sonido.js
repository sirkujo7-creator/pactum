// Sonido: río, pájaros y música andina de cuerdas pulsadas, generados en el momento (sin archivos de audio).
// Cada régimen tiene su tonalidad y su tempo; cada época, su ritmo (torbellino, bambuco, pasillo…).
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export const Sonido = (() => {
  let ac = null, master = null, on = false, timer = null, next = 0, bar = 0, birdT = 0, deg = 2;
  const NOTE = n => 440 * Math.pow(2, (n - 69) / 12);
  const MODES = {
    republica: { s: [64, 67, 69, 71, 74, 76, 79], b: [[40, 47], [45, 52], [47, 54], [40, 47]], beat: .62 },
    monarquia: { s: [67, 69, 71, 74, 76, 79, 81], b: [[43, 50], [48, 55], [50, 57], [43, 50]], beat: .72 },
    aristocracia: { s: [62, 64, 65, 67, 69, 72, 74], b: [[38, 45], [43, 50], [45, 52], [38, 45]], beat: .66 },
    tirania: { s: [57, 60, 62, 64, 65, 67, 69], b: [[33, 40], [33, 40], [38, 45], [40, 47]], beat: .82 },
    oligarquia: { s: [65, 67, 69, 71, 72, 74, 77], b: [[41, 48], [43, 50], [41, 48], [36, 43]], beat: .64 },
    demagogia: { s: [60, 62, 64, 67, 69, 72, 74], b: [[36, 43], [41, 48], [43, 50], [36, 43]], beat: .5 }
  };
  // La música cambia con la época de la historia del Tolima (pedido de Juan): cada una tiene su compás y su ritmo.
  //   len: pasos por compás; paso: segundos por paso (a la velocidad de la república); p: [paso, 'b' bajo | 'c' acorde | 'a' los dos];
  //   mel: probabilidad de una nota de melodía en cada paso; dur: duración de cada nota de melodía.
  // Música por época, opción A (pedido de Juan: «demasiado simple… tonos electrónicos»): cuerdas pulsadas de verdad
  // (síntesis de cuerda: un golpe de ruido que recorre la cuerda y se apaga, como el tiple, la bandola y la guitarra),
  // tres voces (bandola con la melodía, tiple con el rasgueo, guitarra con el bajo), armonía real (I, IV, V…), ritmos
  // andinos (bambuco en 6/8, pasillo y torbellino en 3/4) y eco de sala. Las melodías se componen en frases A A' B A
  // que se repiten y varían, no son notas al azar. Todo se genera aquí: sin archivos de audio.
  //   len: pasos por compás; paso: segundos por paso; bajo: pasos del bajo; ras: [paso, dirección ↓1/↑-1, fuerza];
  //   ritmo de la melodía: duraciones en pasos por compás (se elige una por compás); menor: la época suena en menor.
  const RITMOS = {
    fundacion: { len: 6, paso: .2, bajo: [0, 3], ras: [[0, 1, 1], [2, 1, .6], [3, -1, .5], [4, 1, .7]], mel: [[2, 1, 1, 2], [3, 1, 2], [1, 1, 2, 2], [2, 2, 2]], menor: false, timbre: 'tiple' },   // torbellino
    cafe: { len: 6, paso: .22, bajo: [0, 4], ras: [[0, 1, .9], [2, 1, .7], [3, -1, .5], [5, 1, .8]], mel: [[3, 1, 2], [2, 1, 1, 2], [1, 2, 1, 2], [3, 3]], menor: false, timbre: 'bandola' },   // bambuco en 6/8
    violencia: { len: 6, paso: .34, bajo: [0], ras: [[2, 1, .6], [4, 1, .5]], mel: [[6], [4, 2], [3, 3], [2, 4]], menor: true, timbre: 'guitarra' },   // pasillo lento, en menor
    modernizacion: { len: 6, paso: .19, bajo: [0], ras: [[2, 1, .8], [3, -1, .4], [4, 1, .8]], mel: [[1, 1, 1, 1, 2], [2, 1, 1, 2], [1, 1, 2, 2], [3, 1, 2]], menor: false, timbre: 'bandola' },   // pasillo alegre
    paz: { len: 6, paso: .26, bajo: [0, 3], ras: [[0, 1, .7], [3, 1, .6], [5, -1, .4]], mel: [[3, 3], [2, 2, 2], [4, 2], [6]], menor: false, timbre: 'tiple' },   // bambuco sereno
    digital: { len: 8, paso: .28, bajo: [0, 4], ras: [[0, 1, .5], [4, 1, .5], [6, -1, .3]], mel: [[4, 4], [2, 2, 4], [8], [3, 3, 2]], menor: false, timbre: 'guitarra' }   // pulso suave y espacioso
  };
  let RITMO = null;
  let SCALE = MODES.republica.s, BASS = MODES.republica.b, BEAT = .62;
  // Tonalidad por régimen: la tónica y si es menor (la época de La Violencia la vuelve menor).
  const TONO = { republica: [62, false], monarquia: [67, false], aristocracia: [57, true], tirania: [64, true], oligarquia: [65, false], demagogia: [60, false] };
  let TONICA = 62, MENOR = false, REG = 'republica';
  function init() {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
    // Río: ruido filtrado que respira.
    const len = ac.sampleRate * 2, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    let l = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; l = (l + .02 * w) / 1.02; d[i] = l * 3.2; }
    const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 650;
    const rg = ac.createGain(); rg.gain.value = .05;
    const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = .08; lg.gain.value = .02; lfo.connect(lg); lg.connect(rg.gain); lfo.start();
    src.connect(lp); lp.connect(rg); rg.connect(master); src.start();
  }
  // ---------- Cuerdas pulsadas (Karplus-Strong), cada nota se calcula una vez y se guarda ----------
  const SR = 22050, CUERDAS = new Map();
  const TIMBRE = { tiple: { brillo: .62, decae: .9965, dur: 1.6 }, bandola: { brillo: .8, decae: .9972, dur: 1.4 }, guitarra: { brillo: .38, decae: .9978, dur: 2.4 } };
  function cuerda(midi, tim) {
    const k = midi + tim; if (CUERDAS.has(k)) return CUERDAS.get(k);
    const T = TIMBRE[tim], f = NOTE(midi), N = Math.max(2, Math.round(SR / f)), L = Math.floor(SR * T.dur);
    const buf = ac.createBuffer(1, L, SR), y = buf.getChannelData(0);
    let prev = 0; const pos = Math.max(1, Math.round(N * .18)); // punto donde se pulsa: quita algunos armónicos
    const ruido = new Float32Array(N); for (let i = 0; i < N; i++) { const w = Math.random() * 2 - 1; prev = prev + T.brillo * (w - prev); ruido[i] = prev; }
    for (let i = 0; i < N; i++) y[i] = ruido[i] - (i >= pos ? ruido[i - pos] : 0) * .6;
    const d = T.decae - Math.max(0, (midi - 72) * .00035); // las notas agudas se apagan antes
    for (let i = N; i < L; i++) y[i] = d * .5 * (y[i - N] + y[i - N - 1 < 0 ? 0 : i - N - 1]);
    let m = 0; for (let i = 0; i < L; i++) m = Math.max(m, Math.abs(y[i])); if (m > 0) for (let i = 0; i < L; i++) y[i] /= m;
    const fade = Math.floor(SR * .05); for (let i = 0; i < fade; i++) y[L - 1 - i] *= i / fade;
    CUERDAS.set(k, buf); return buf;
  }
  let sala = null, seco = null;
  function cadena() {
    if (sala) return;
    seco = ac.createGain(); seco.gain.value = 1; seco.connect(master);
    // Eco de sala: respuesta de un cuarto de madera, ruido que se apaga en 1,8 s.
    const L = Math.floor(ac.sampleRate * 1.8), ir = ac.createBuffer(2, L, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < L; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 3.2) * (i < 200 ? i / 200 : 1); }
    sala = ac.createConvolver(); sala.buffer = ir; const g = ac.createGain(); g.gain.value = .32; sala.connect(g); g.connect(master);
  }
  function tocar(midi, t, vol, tim = 'tiple', pan = 0, det = 0) {
    cadena();
    const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = cuerda(Math.round(midi), tim); if (det) s.playbackRate.value = 1 + det;
    g.gain.value = vol; s.connect(g);
    let fin = g; if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; g.connect(p); fin = p; }
    fin.connect(seco); const e = ac.createGain(); e.gain.value = .55; fin.connect(e); e.connect(sala);
    s.start(t); s.stop(t + TIMBRE[tim].dur);
  }
  // Escala y acordes de la tonalidad.
  const escala = () => (MENOR ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11]);
  const grado = (n, oct = 0) => { const E = escala(), o = Math.floor(n / 7); return TONICA + E[((n % 7) + 7) % 7] + 12 * (o + oct); };
  const PROG = { mayor: [[0, 3, 4, 0], [0, 5, 3, 4], [0, 3, 0, 4], [5, 3, 4, 0]], menor: [[0, 3, 4, 0], [0, 5, 3, 4], [0, 6, 3, 4], [3, 0, 4, 0]] };
  // Una pieza: 16 compases en forma A A' B A, cada compás con su acorde y las notas de la melodía (grado, pasos).
  let PIEZA = null, comp = 0;
  function componer() {
    const R = RITMO || RITMOS.fundacion, prog = (MENOR ? PROG.menor : PROG.mayor)[Math.floor(Math.random() * 4)];
    const frase = (alta, cierre) => {
      const L = []; let g = alta ? 7 + Math.floor(Math.random() * 3) : 2 + Math.floor(Math.random() * 3);
      for (let b = 0; b < 4; b++) {
        const acorde = prog[b], ritmo = R.mel[Math.floor(Math.random() * R.mel.length)], notas = [];
        ritmo.forEach((d, j) => {
          if (j === 0) { const tonos = [acorde, acorde + 2, acorde + 4].map(x => x + (alta ? 7 : 0)); g = tonos.reduce((m, x) => Math.abs(x - g) < Math.abs(m - g) ? x : m, tonos[0]); } // nota del acorde en el tiempo fuerte
          else g += [-1, 1, 1, -1, 2, -2][Math.floor(Math.random() * 6)]; // paso de escala entre una y otra
          g = Math.max(0, Math.min(11, g)); notas.push([g, d]);
        });
        if (cierre && b === 3) { notas.length = 0; notas.push([alta ? 7 : 0, R.len]); } // la frase cierra en la tónica
        L.push({ acorde, notas });
      }
      return L;
    };
    const A = frase(false, true), A2 = A.map((c, k) => k < 3 ? c : { acorde: c.acorde, notas: [[4, Math.ceil(R.len / 2)], [2, Math.floor(R.len / 2)]] }), B = frase(true, false);
    B[3] = { acorde: 4, notas: [[4, R.len]] }; // B termina en la dominante: pide volver
    PIEZA = [...A, ...A2, ...B, ...A]; comp = 0;
  }
  function compas(t0) {
    const R = RITMO || RITMOS.fundacion, dt = R.paso * (BEAT / .62);
    if (!PIEZA || comp >= PIEZA.length) componer();
    const C = PIEZA[comp++], raiz = C.acorde;
    // Bajo de guitarra en los tiempos del ritmo (fundamental y quinta).
    R.bajo.forEach((k, j) => tocar(grado(raiz + (j % 2 ? 4 : 0), -2), t0 + k * dt, .5, 'guitarra', -.25));
    // Rasgueo del tiple: las cuerdas del acorde una tras otra, hacia abajo o hacia arriba.
    const acorde = [grado(raiz, -1), grado(raiz + 2, -1), grado(raiz + 4, -1), grado(raiz, 0)];
    for (const [k, dir, f] of R.ras) { const L = dir > 0 ? acorde : [...acorde].reverse(); L.forEach((n, j) => { tocar(n, t0 + k * dt + j * .016, .16 * f, 'tiple', .2, (j % 2 ? .0025 : -.002)); if (j < 2) tocar(n + 12, t0 + k * dt + j * .016 + .006, .07 * f, 'tiple', .25); }); }
    // Melodía de la bandola (o del instrumento de la época), con un leve trémolo en las notas largas.
    let k = 0; for (const [g, d] of C.notas) { const t = t0 + k * dt, n = grado(g, 0) + 12, tim = R.timbre === 'guitarra' ? 'guitarra' : 'bandola'; tocar(n, t, .34, tim, -.05); if (d >= 3 && R.timbre === 'bandola') for (let q = 1; q < Math.min(6, d * 2); q++) tocar(n, t + q * dt / 2, .12, 'bandola', -.05); k += d; }
    return dt * R.len;
  }
  function pluck(f, t, dur, vol) { const midi = 69 + 12 * Math.log2(f / 440); tocar(midi, t, Math.min(1, vol * 5), 'tiple'); }
  function bird(t) {
    const base = 2600 + Math.random() * 1400, n = 2 + Math.floor(Math.random() * 3);
    for (let k = 0; k < n; k++) {
      const o = ac.createOscillator(), g = ac.createGain(), s = t + k * .13; o.type = 'sine';
      o.frequency.setValueAtTime(base, s); o.frequency.exponentialRampToValueAtTime(base * 1.35, s + .06); o.frequency.exponentialRampToValueAtTime(base * .9, s + .1);
      g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(.012, s + .01); g.gain.exponentialRampToValueAtTime(.0005, s + .11);
      o.connect(g); g.connect(master); o.start(s); o.stop(s + .13);
    }
  }
  // ---------- Pistas grabadas por época (pedido de Juan: piano y cuerdas al estilo de «Experience» de Einaudi) ----------
  // Si existe src/musica/<época>.mp3 suena esa pista en bucle (un solo reproductor, que baja de volumen, cambia de
  // pista y vuelve a subir al cambiar de época); si no existe, sigue la música de cuerdas pulsadas. No se descargan
  // por adelantado: solo la de la época que se juega (y el sw.js la guarda al oírla).
  let EPOCA = 'fundacion', pista = null, pistaG = null, pistaDe = '';
  const RUTA = e => `src/musica/${e}.mp3`;
  let LISTA = null; // src/musica/lista.json: las épocas que ya tienen pista, p. ej. ["fundacion", "cafe"]
  async function hayPista(e) {
    if (!LISTA) { try { const r = await fetch('src/musica/lista.json', { cache: 'no-cache' }); LISTA = r.ok ? await r.json() : []; } catch (x) { LISTA = []; } }
    return LISTA.includes(e);
  }
  async function ponerPista() {
    if (!ac || !on) return;
    const e = EPOCA, si = await hayPista(e);
    if (e !== EPOCA || !on) return;
    if (!si) { if (pista && pistaDe) { pistaG.gain.setTargetAtTime(0, ac.currentTime, .8); pistaDe = ''; setTimeout(() => { if (!pistaDe && pista) pista.pause(); }, 3000); } return; }
    if (pistaDe === e) { if (pista.paused) pista.play().catch(() => {}); return; }
    if (!pista) { pista = new Audio(); pista.loop = true; pista.preload = 'auto'; const fuente = ac.createMediaElementSource(pista); pistaG = ac.createGain(); pistaG.gain.value = 0; fuente.connect(pistaG); pistaG.connect(master); }
    const cambiar = () => { pista.src = RUTA(e); pistaDe = e; pista.play().catch(() => {}); pistaG.gain.cancelScheduledValues(ac.currentTime); pistaG.gain.setValueAtTime(0, ac.currentTime); pistaG.gain.linearRampToValueAtTime(1.1, ac.currentTime + 4); };
    if (pistaDe) { pistaG.gain.setTargetAtTime(0, ac.currentTime, .6); setTimeout(cambiar, 2500); } else cambiar();
  }
  function schedule() {
    while (next < ac.currentTime + 1.2) { if (pistaDe) { next = ac.currentTime + 1.2; break; } next += compas(next); bar++; } // con pista grabada, no suenan las cuerdas
    if (ac.currentTime > birdT) { bird(ac.currentTime + .1); birdT = ac.currentTime + 6 + Math.random() * 12; }
  }
  // iPhone: el audio de la página suena aunque el interruptor de silencio esté puesto (Safari 16.4+) y se
  // «desbloquea» con un sonido mudo dentro del mismo toque.
  function desbloquear() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* sin audioSession */ }
    try { const b = ac.createBuffer(1, 1, 22050), s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); s.start(0); } catch (e) { /* nada */ }
    if (ac.state !== 'running') ac.resume().catch(() => {});
  }
  function start() {
    try { if (!ac) init(); } catch (e) { console.warn('Sin sonido:', e); return; }
    desbloquear(); on = true; next = Math.max(next, ac.currentTime + .1);
    master.gain.cancelScheduledValues(ac.currentTime); master.gain.linearRampToValueAtTime(.55, ac.currentTime + 1.2);
    if (!timer) timer = setInterval(schedule, 200);
    ponerPista();
  }
  function stop() { on = false; if (pista) pista.pause(); if (!ac) return; master.gain.cancelScheduledValues(ac.currentTime); master.gain.linearRampToValueAtTime(0, ac.currentTime + .5); clearInterval(timer); timer = null; }
  function chime() { if (!on) return; const t = ac.currentTime; [76, 83, 88].forEach((n, k) => pluck(NOTE(n), t + k * .12, 1.8, .07)); }
  // El Pregonero (fase 11): la prensa que golpea, la campanilla del voceador y una fanfarria de metales.
  // Bien distinto de la campanita del año (cuerdas pulsadas): ruido de máquina, campana y bronces.
  let ruido = null;
  function golpe(t, vol) {
    if (!ruido) { const n = ac.sampleRate * .08; ruido = ac.createBuffer(1, n, ac.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n); }
    const s = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruido;
    bp.type = 'bandpass'; bp.frequency.value = 1500; bp.Q.value = 1.4;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + .07);
    s.connect(bp); bp.connect(g); g.connect(master); s.start(t);
    const o = ac.createOscillator(), og = ac.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(60, t + .08);
    og.gain.setValueAtTime(vol * .8, t); og.gain.exponentialRampToValueAtTime(.001, t + .1); o.connect(og); og.connect(master); o.start(t); o.stop(t + .12);
  }
  function campana(t) {
    [[1, .06], [2.76, .025], [5.4, .012]].forEach(([m, v]) => {
      const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = 1320 * m;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0005, t + 1.3);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + 1.4);
    });
  }
  function bronce(f, t, dur, vol) {
    const o = ac.createOscillator(), o2 = ac.createOscillator(), lp = ac.createBiquadFilter(), g = ac.createGain();
    o.type = 'sawtooth'; o2.type = 'sawtooth'; o.frequency.value = f; o2.frequency.value = f * 1.006;
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(500, t); lp.frequency.linearRampToValueAtTime(2400, t + .05); lp.frequency.exponentialRampToValueAtTime(900, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .03); g.gain.setValueAtTime(vol, t + dur * .7); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(master); o.start(t); o2.start(t); o.stop(t + dur + .05); o2.stop(t + dur + .05);
  }
  function prensa() {
    if (!on) return;
    const t = ac.currentTime + .05;
    [0, .16, .3, .42, .52, .6].forEach((d, k) => golpe(t + d, .22 + k * .02));
    campana(t + .78); campana(t + .98);
    [[67, 0, .16], [72, .17, .16], [76, .34, .16], [79, .51, .75]].forEach(([n, d, dur]) => bronce(NOTE(n), t + 1.2 + d, dur, .045));
  }
  // Fase 13: una carta: el papel que se desdobla y tres notas suaves y graves del tiple (distinto del periódico).
  function carta() {
    if (!on) return;
    const t = ac.currentTime + .05;
    if (!ruido) { const n = ac.sampleRate * .08; ruido = ac.createBuffer(1, n, ac.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n); }
    [0, .09, .2].forEach(d => { const s = ac.createBufferSource(), hp = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruido; hp.type = 'highpass'; hp.frequency.value = 2500; g.gain.setValueAtTime(.06, t + d); g.gain.exponentialRampToValueAtTime(.001, t + d + .08); s.connect(hp); hp.connect(g); g.connect(master); s.start(t + d); });
    [[57, .45], [60, .8], [64, 1.15]].forEach(([n, d]) => pluck(NOTE(n), t + d, 2.4, .07));
  }
  // Campanas de la iglesia: tres golpes graves de bronce, con sus armónicos y una cola larga.
  function campanas() {
    if (!on) return;
    const t0 = ac.currentTime + .05;
    [[0, 392], [.9, 330], [1.8, 392]].forEach(([d, f]) => [[1, .07], [2.4, .03], [3.9, .014], [.5, .04]].forEach(([m, v]) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = t0 + d; o.type = 'sine'; o.frequency.value = f * m;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0004, t + 3.2);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + 3.3);
    }));
  }
  function tap() { if (!on) return; pluck(NOTE(59), ac.currentTime, .25, .08); }
  function tono() { const t = TONO[REG] || TONO.republica; TONICA = t[0]; MENOR = t[1] || !!(RITMO && RITMO.menor); }
  function era(id) { const R = RITMOS[id] || RITMOS.fundacion; if (R !== RITMO) { RITMO = R; PIEZA = null; tono(); } if (id && id !== EPOCA) { EPOCA = id; ponerPista(); } }
  function mode(r) { const m = MODES[r] || MODES.republica; SCALE = m.s; BASS = m.b; BEAT = m.beat; if (r !== REG) { REG = r; PIEZA = null; } tono(); }
  function despertar() { if (ac && on && ac.state !== 'running') desbloquear(); if (on && pista && pistaDe && pista.paused) pista.play().catch(() => {}); }
  // Para las pruebas: compone y agenda `seg` segundos de música en un contexto dado (p. ej., uno sin altavoz que graba).
  function ensayo(ctx, seg) { ac = ctx; master = ac.createGain(); master.gain.value = .55; master.connect(ac.destination); sala = null; CUERDAS.clear(); next = .1; PIEZA = null; while (next < seg) next += compas(next); }
  return { start, stop, chime, tap, prensa, carta, campanas, mode, era, despertar, ensayo, get on() { return on; } };
})();
