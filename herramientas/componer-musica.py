# Compone y graba las seis piezas por época, al estilo neoclásico minimalista (piano con arpegios que se repiten,
# cuerdas que crecen, clímax y calma), con muestras reales de dominio público (VSCO 2 CE, Iowa).
# Uso: python3 herramientas/componer-musica.py <carpeta de muestras> <carpeta de salida> [época...]
import sys, os, subprocess, re
import numpy as np
from scipy.signal import fftconvolve, lfilter

SR = 44100
MUE, SAL = sys.argv[1], sys.argv[2]
SOLO = sys.argv[3:]
PC = {'C': 0, 'Cs': 1, 'D': 2, 'Ds': 3, 'E': 4, 'F': 5, 'Fs': 6, 'G': 7, 'Gs': 8, 'A': 9, 'As': 10, 'B': 11}

def leer(f):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True)
    return np.frombuffer(r.stdout, dtype=np.float32).copy()

BANCO = {}
def banco(inst):
    if inst in BANCO: return BANCO[inst]
    d = os.path.join(MUE, inst); m = {}
    for f in os.listdir(d):
        g = re.fullmatch(r'([A-G]s?)(\d)\.mp3', f)
        if not g: continue
        midi = (int(g.group(2)) + 1) * 12 + PC[g.group(1)]
        x = leer(os.path.join(d, f)); x /= max(1e-6, np.abs(x).max()); m[midi] = x
    BANCO[inst] = m; return m

def muestra(inst, midi, dur, ata=0.004, sol=0.25):
    m = banco(inst); k = min(m, key=lambda q: abs(q - midi)); s = m[k]
    r = 2 ** ((midi - k) / 12); n = int(min(dur + sol, (len(s) - 2) / r / SR) * SR)
    if n <= 0: return np.zeros(1, np.float32)
    y = np.interp(np.arange(n) * r, np.arange(len(s)), s).astype(np.float32)
    a = max(1, int(ata * SR)); y[:a] *= np.linspace(0, 1, a) ** 1.5
    nd = int(dur * SR)
    if nd < n:
        y[nd:] *= np.linspace(1, 0, n - nd) ** 2
    return y

class Mezcla:
    def __init__(s, seg):
        s.L = int(seg * SR); s.seco = np.zeros((2, s.L), np.float32); s.eco = np.zeros((2, s.L), np.float32)
    def poner(s, y, t, vol, pan=0.0, eco=0.3):
        i = int(t * SR)
        if i >= s.L or i < 0: return
        y = y[: s.L - i] * vol; gl, gr = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        s.seco[0, i:i + len(y)] += y * gl; s.seco[1, i:i + len(y)] += y * gr
        s.eco[0, i:i + len(y)] += y * gl * eco; s.eco[1, i:i + len(y)] += y * gr * eco
    def final(s, rng):
        # Sala grande: reflexiones tempranas y cola de 3,4 s que se oscurece.
        n = int(3.4 * SR); t = np.arange(n) / SR; ir = np.zeros((2, n), np.float32)
        for c in range(2):
            ruido = rng.standard_normal(n).astype(np.float32)
            ruido = lfilter([0.35], [1, -0.65], ruido).astype(np.float32)
            ir[c] = ruido * np.exp(-t * 2.1) * np.minimum(1, t / 0.02)
            for k in range(8):
                d = int(rng.uniform(0.008, 0.07) * SR); ir[c, d] += rng.uniform(0.2, 0.5) * (1 if rng.random() < .5 else -1)
        ir /= np.sqrt((ir ** 2).sum(axis=1, keepdims=True)) * 3.2
        hum = np.stack([fftconvolve(s.eco[c], ir[c])[: s.L] for c in range(2)])
        x = s.seco + hum
        x = np.tanh(x / (np.abs(x).max() * 0.92) * 1.15) / np.tanh(1.15)
        rms = np.sqrt((x ** 2).mean()); x *= min(0.8 / np.abs(x).max(), 0.12 / rms)
        return x

# ---------- Teoría: acordes en una tonalidad ----------
MAYOR, MENOR = [0, 2, 4, 5, 7, 9, 11], [0, 2, 3, 5, 7, 8, 10]

def acorde(ton, esc, grado, sept=False, mayorV=False):
    e = MAYOR if esc == 'M' else MENOR
    nota = lambda g: ton + e[g % 7] + 12 * (g // 7)
    c = [nota(grado), nota(grado + 2), nota(grado + 4)] + ([nota(grado + 6)] if sept else [])
    if mayorV and esc == 'm' and grado % 7 == 4: c[1] += 1   # dominante mayor en menor
    return c

def voces(c, base):
    # Notas del acorde subidas a la octava de 'base' y siguientes, en orden.
    pcs = sorted({n % 12 for n in c}); out = []
    for o in range(-1, 4):
        for p in pcs:
            n = (base // 12 + o) * 12 + p
            if base <= n <= base + 26: out.append(n)
    return sorted(out)

# ---------- Las piezas ----------
EPOCAS = {
    # bpm, compás (corcheas), tónica, escala, progresión (grados), figura del arpegio (índices), color andino
    'fundacion': dict(c=0.4167, cor=8, ton=62, esc='M', prog=[0, 4, 5, 3], fig=[0, 2, 3, 4, 5, 4, 3, 2], mel='flute', color='arpa', base=57, semilla=11),
    'cafe': dict(c=0.303, cor=6, ton=67, esc='M', prog=[0, 3, 4, 0, 5, 3, 1, 4], fig=[0, 2, 4, 5, 4, 2], mel='violin', color='guitarra', base=55, semilla=23),
    'violencia': dict(c=0.5, cor=8, ton=64, esc='m', prog=[0, 5, 3, 4], fig=[0, 2, 3, 4, 3, 2, 3, 2], mel='violin', color=None, base=52, semilla=37, menorV=True, bajo8=True),
    'modernizacion': dict(c=0.25, cor=6, ton=57, esc='m', prog=[0, 3, 6, 2, 5, 3, 4, 4], fig=[0, 3, 4, 5, 4, 3], mel='violin', color='guitarra', base=57, semilla=41, menorV=True, rapido=True),
    'paz': dict(c=0.395, cor=8, ton=60, esc='M', prog=[5, 3, 0, 4], fig=[0, 2, 4, 5, 6, 5, 4, 2], mel='violin', color='arpa', base=57, semilla=53),
    'digital': dict(c=0.357, cor=8, ton=59, esc='m', prog=[0, 5, 2, 6], fig=[0, 3, 2, 4, 3, 5, 4, 3], mel='flute', color='arpa', base=59, semilla=67, aire=True),
}
# Forma (en vueltas de la progresión): capas que suenan en cada tramo y su intensidad (0 a 1).
FORMA = [
    dict(n=2, piano=.55, bajo=0, cuerdas=0, mel=0, color=0),
    dict(n=2, piano=.6, bajo=.5, cuerdas=.25, mel=0, color=.4),
    dict(n=2, piano=.65, bajo=.7, cuerdas=.45, mel=.7, color=.3),
    dict(n=2, piano=.75, bajo=.85, cuerdas=.75, mel=.85, color=.5, crece=True),
    dict(n=2, piano=.9, bajo=1, cuerdas=1, mel=1, color=.6, alto=True),
    dict(n=1, piano=.6, bajo=.5, cuerdas=.5, mel=.5, color=.3, baja=True),
    dict(n=1, piano=.45, bajo=0, cuerdas=.15, mel=0, color=0, final=True),
]

def componer(nombre, P):
    rng = np.random.default_rng(P['semilla'])
    cor = P['c']                                   # segundos por corchea
    comp = cor * P['cor']; prog = P['prog']
    vueltas = sum(f['n'] for f in FORMA); compases = vueltas * len(prog) + 1
    dur = compases * comp + 6
    M = Mezcla(dur)
    ton, esc = P['ton'], P['esc']
    acs = [acorde(ton - 12, esc, g, sept=(i % 4 == 3 and esc == 'M'), mayorV=P.get('menorV', False)) for i, g in enumerate(prog)]
    # Motivo de la melodía: notas largas por compás (en grados de la escala sobre el acorde), se repite y varía.
    e = MAYOR if esc == 'M' else MENOR
    def grado_a_midi(g, oct, gc=None):
        n = ton + oct * 12 + e[g % 7] + 12 * (g // 7)
        if esc == 'm' and P.get('menorV') and gc is not None and gc % 7 == 4 and g % 7 == 6: n += 1   # sensible sobre la dominante
        return n
    motivos = []
    for v in range(3):
        m = []
        for i, g in enumerate(prog):
            tonos = [g, g + 2, g + 4]
            ritmo = [[4, 4], [6, 2], [8], [3, 3, 2], [2, 2, 4]][rng.integers(0, 5)]
            if P['cor'] == 6: ritmo = [[3, 3], [6], [4, 2], [2, 2, 2]][rng.integers(0, 4)]
            notas = []; prev = tonos[rng.integers(0, 3)]
            for j, r in enumerate(ritmo):
                if j == 0: n = tonos[rng.integers(0, 3)]
                else: n = prev + int(rng.choice([-1, 1, 2, -2, 0], p=[.3, .3, .15, .15, .1]))
                notas.append((n, r)); prev = n
            m.append(notas)
        motivos.append(m)
    t = 0.0; bar = 0
    for fi, F in enumerate(FORMA):
        for v in range(F['n']):
            for ci, g in enumerate(prog):
                c = acs[ci]; T0 = t
                k = (bar % (len(prog) * F['n'])) / max(1, len(prog) * F['n'] - 1)
                inten = lambda x: x * (0.75 + 0.25 * k if F.get('crece') else 1) * (1 - 0.35 * k if F.get('baja') else 1)
                # --- Piano: bajo en la mano izquierda y arpegio en la derecha ---
                vp = inten(F['piano'])
                raiz = c[0] - (12 if c[0] > 45 else 0)
                M.poner(muestra('piano', raiz, comp * 1.6, sol=.6), T0 + rng.normal(0, .004), .4 * vp, -.25, .35)
                if F.get('alto') or P.get('bajo8'): M.poner(muestra('piano', raiz - 12, comp * 1.6, sol=.6), T0, .3 * vp, -.3, .35)
                vs = voces(c, P['base'] + (12 if F.get('alto') else 0))
                for j, idx in enumerate(P['fig']):
                    n = vs[min(idx, len(vs) - 1)]
                    acento = 1 if j == 0 else (0.82 if j % (3 if P['cor'] == 6 else 2) == 0 else 0.68)
                    tt = T0 + j * cor + rng.normal(0, .006)
                    M.poner(muestra('piano', n, comp * 1.2, sol=.8), tt, .34 * vp * acento * rng.uniform(.9, 1.05), .2, .38)
                    if F.get('alto') and j % 2 == 0: M.poner(muestra('piano', n + 12, comp * .9, sol=.6), tt + .01, .12 * vp, .35, .4)
                if P.get('aire') and F['cuerdas'] > 0:
                    for j in range(P['cor'] * 2):   # pulso suave arriba (era digital)
                        M.poner(muestra('piano', vs[-1] + 12, cor * .8, sol=.3), T0 + j * cor / 2, .05 * F['cuerdas'], .5, .6)
                # --- Bajo: contrabajo sostenido ---
                if F['bajo']:
                    vb = inten(F['bajo'])
                    M.poner(muestra('contrabass', raiz, comp * 1.02, ata=.12, sol=.5), T0, .26 * vb, -.15, .3)
                # --- Cuerdas: acorde largo de violines (tres copias desafinadas) que crece ---
                if F['cuerdas']:
                    vc = inten(F['cuerdas'])
                    alto = voces(c, 62 if not F.get('alto') else 67)[:3]
                    medio = [alto[0] - 12]
                    for n in alto + medio:
                        for d in (-0.07, 0, 0.06):
                            y = muestra('violin', n + d, comp * 1.08, ata=comp * .45, sol=.9)
                            M.poner(y, T0 + rng.uniform(0, .05), .075 * vc, rng.uniform(-.7, .7), .75)
                # --- Melodía ---
                if F['mel']:
                    vm = inten(F['mel']); mot = motivos[(fi + v) % 2 if not F.get('alto') else 2][ci % len(prog)]
                    oct = 1 if P['mel'] == 'flute' else 0
                    if F.get('alto'): oct += 1 if P['mel'] == 'violin' else 0
                    tt = T0
                    for (gn, r) in mot:
                        n = grado_a_midi(gn, oct, g); dd = r * cor
                        if P['mel'] == 'violin':
                            M.poner(muestra('violin', n, dd * 1.05, ata=.09, sol=.35), tt, .3 * vm, .1, .6)
                            if F.get('alto'): M.poner(muestra('violin', n - 12, dd * 1.05, ata=.12, sol=.35), tt, .15 * vm, -.2, .6)
                        else:
                            M.poner(muestra('flute', n, dd * 1.0, ata=.06, sol=.3), tt, .26 * vm, .1, .6)
                        tt += dd
                # --- Color andino: arpa o guitarra (tiple) ---
                if P['color'] and F['color']:
                    vcol = inten(F['color'])
                    if P['color'] == 'arpa':
                        hs = voces(c, P['base'] + 12)
                        for j in range(P['cor']):
                            if rng.random() < .55:
                                M.poner(muestra('harp', hs[(j * 2 + bar) % len(hs)], cor * 3, sol=.5), T0 + j * cor, .16 * vcol, .55, .5)
                    else:
                        gs = voces(c, 52)[:5]
                        pasos = [0, 2, 3, 5] if P['cor'] == 6 else [0, 2, 4, 6]
                        for j, pso in enumerate(pasos):
                            fuerza = .2 if j == 0 else .13
                            for q, n in enumerate(gs if j % 2 == 0 else gs[::-1]):
                                M.poner(muestra('guitar-acoustic', n, cor * 2, sol=.25), T0 + pso * cor + q * .012, fuerza * vcol, -.5, .3)
                t += comp; bar += 1
    # Acorde final que se apaga.
    c = acs[0]; raiz = c[0] - (12 if c[0] > 45 else 0)
    M.poner(muestra('piano', raiz, 5, sol=1.5), t, .45, -.25, .4)
    for n in voces(c, P['base'])[:4]: M.poner(muestra('piano', n, 5, sol=1.5), t + .03, .28, .2, .45)
    x = M.final(rng)
    # Corte suave al final.
    n = int(1.5 * SR); x[:, -n:] *= np.linspace(1, 0, n)
    return x

for nombre, P in EPOCAS.items():
    if SOLO and nombre not in SOLO: continue
    x = componer(nombre, P)
    wav = os.path.join(SAL, nombre + '.f32')
    x.T.astype(np.float32).tofile(wav)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', wav, '-c:a', 'libmp3lame', '-b:a', '112k', os.path.join(SAL, nombre + '.mp3')], check=True)
    os.remove(wav)
    print(nombre, round(x.shape[1] / SR, 1), 's')
