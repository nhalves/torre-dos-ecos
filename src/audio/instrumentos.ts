// Instrumentos sintetizados: nenhum arquivo de áudio é baixado.
// Tudo recebe um BaseAudioContext, então também roda em OfflineAudioContext (para medir volumes).

export const freq = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

function env(ctx: BaseAudioContext, destino: AudioNode, t: number, pico: number, ataque: number, cauda: number): GainNode {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(pico, t + ataque);
  g.gain.exponentialRampToValueAtTime(0.0001, t + ataque + cauda);
  g.connect(destino);
  return g;
}

function osc(ctx: BaseAudioContext, destino: AudioNode, tipo: OscillatorType, f: number, t: number, dur: number): OscillatorNode {
  const o = ctx.createOscillator();
  o.type = tipo;
  o.frequency.setValueAtTime(f, t);
  o.connect(destino);
  o.start(t);
  o.stop(t + dur);
  return o;
}

const ruidos = new WeakMap<BaseAudioContext, AudioBuffer>();
function ruido(ctx: BaseAudioContext): AudioBuffer {
  let b = ruidos.get(ctx);
  if (!b) {
    b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    ruidos.set(ctx, b);
  }
  return b;
}

export function sopro(ctx: BaseAudioContext, destino: AudioNode, t: number, vol: number, dur: number, f0: number, f1: number, tipo: BiquadFilterType = 'bandpass', q = 1): void {
  const s = ctx.createBufferSource();
  s.buffer = ruido(ctx);
  s.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = tipo;
  f.Q.value = q;
  f.frequency.setValueAtTime(f0, t);
  f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  s.connect(f);
  f.connect(env(ctx, destino, t, vol, 0.004, dur));
  s.start(t, Math.random() * 0.5);
  s.stop(t + dur + 0.05);
}

export function tambor(ctx: BaseAudioContext, destino: AudioNode, t: number, vol = 1, grave = 62): void {
  const o = osc(ctx, env(ctx, destino, t, 0.9 * vol, 0.004, 0.42), 'sine', grave * 2.3, t, 0.5);
  o.frequency.exponentialRampToValueAtTime(grave, t + 0.09);
  // o corpo da batida: o alto-falante do celular não alcança o grave, e sem isto o tempo some
  const corpo = osc(ctx, env(ctx, destino, t, 0.42 * vol, 0.003, 0.12), 'triangle', grave * 10, t, 0.14);
  corpo.frequency.exponentialRampToValueAtTime(grave * 6, t + 0.07);
  sopro(ctx, destino, t, 0.22 * vol, 0.07, 900, 300, 'lowpass');
}

/** Corda pinçada (Karplus-Strong), calculada uma vez por nota. */
const cordas = new WeakMap<BaseAudioContext, Map<number, AudioBuffer>>();
export function viola(ctx: BaseAudioContext, destino: AudioNode, midi: number, t: number, vol = 1): void {
  let mapa = cordas.get(ctx);
  if (!mapa) cordas.set(ctx, (mapa = new Map()));
  let b = mapa.get(midi);
  if (!b) {
    const sr = ctx.sampleRate;
    b = ctx.createBuffer(1, Math.floor(sr * 1.6), sr);
    const d = b.getChannelData(0);
    const n = Math.max(2, Math.round(sr / freq(midi)));
    let ant = 0;
    for (let i = 0; i < n; i++) d[i] = ant = ant * 0.55 + (Math.random() * 2 - 1) * 0.45;
    for (let i = n; i < d.length; i++) d[i] = (d[i - n] + d[i - n + 1]) * 0.4975;
    for (let i = 0; i < 2000; i++) d[d.length - 1 - i] *= i / 2000;
    mapa.set(midi, b);
  }
  const s = ctx.createBufferSource();
  s.buffer = b;
  const g = ctx.createGain();
  g.gain.value = 0.75 * vol;
  s.connect(g).connect(destino);
  s.start(t);
}

export function vidro(ctx: BaseAudioContext, destino: AudioNode, midi: number, t: number, vol = 1, dur = 2.4): void {
  const f = freq(midi);
  osc(ctx, env(ctx, destino, t, 0.2 * vol, 0.05, dur), 'sine', f, t, dur + 0.1);
  osc(ctx, env(ctx, destino, t, 0.06 * vol, 0.02, dur * 0.6), 'sine', f * 2.76, t, dur * 0.6 + 0.05);
  osc(ctx, env(ctx, destino, t, 0.025 * vol, 0.01, dur * 0.3), 'sine', f * 5.4, t, dur * 0.3 + 0.05);
}

export function orgao(ctx: BaseAudioContext, destino: AudioNode, midi: number, t: number, dur: number, vol = 1, ataque = 0.35): void {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.075 * vol, t + ataque);
  // nota curta precisa soltar depressa, senão uma cobre a outra
  const cauda = Math.min(0.35, ataque + 0.07);
  g.gain.setValueAtTime(0.075 * vol, t + Math.max(ataque + 0.01, dur - 0.3));
  g.gain.linearRampToValueAtTime(0.0001, t + Math.max(ataque + 0.02, dur) + cauda);
  g.connect(destino);
  const f = freq(midi);
  for (const [h, a] of [[1, 1], [2, 0.45], [3, 0.2], [4, 0.12]]) {
    const p = ctx.createGain();
    p.gain.value = a;
    p.connect(g);
    osc(ctx, p, 'sine', f * h * (1 + (h - 1) * 0.0008), t, dur + 0.4);
  }
}

export function marimba(ctx: BaseAudioContext, destino: AudioNode, midi: number, t: number, vol = 1): void {
  const f = freq(midi);
  osc(ctx, env(ctx, destino, t, 0.34 * vol, 0.003, 0.32), 'sine', f, t, 0.4);
  osc(ctx, env(ctx, destino, t, 0.1 * vol, 0.002, 0.07), 'sine', f * 3.93, t, 0.12);
}

export function trombeta(ctx: BaseAudioContext, destino: AudioNode, midi: number, t: number, dur: number, vol = 1): void {
  const filtro = ctx.createBiquadFilter();
  filtro.type = 'lowpass';
  filtro.frequency.setValueAtTime(400, t);
  filtro.frequency.linearRampToValueAtTime(2100, t + 0.09);
  filtro.frequency.linearRampToValueAtTime(1300, t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.13 * vol, t + 0.05);
  g.gain.linearRampToValueAtTime(0.09 * vol, t + dur * 0.7);
  g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.08);
  filtro.connect(g).connect(destino);
  osc(ctx, filtro, 'sawtooth', freq(midi), t, dur + 0.1);
  osc(ctx, filtro, 'sawtooth', freq(midi) * 1.004, t, dur + 0.1);
}

export function badalada(ctx: BaseAudioContext, destino: AudioNode, t: number, f = 98, vol = 1, dur = 6): void {
  // parciais de um sino de verdade: zumbido, prima, terça menor, quinta, nominal...
  for (const [h, a, d] of [[0.5, 0.3, 1], [1, 0.34, 0.8], [1.19, 0.2, 0.6], [1.5, 0.14, 0.5], [2, 0.22, 0.45], [2.74, 0.1, 0.25], [3.76, 0.07, 0.16], [5.1, 0.05, 0.08]]) {
    osc(ctx, env(ctx, destino, t, a * vol, 0.006, dur * d), 'sine', f * h, t, dur * d + 0.1);
  }
}

export function gota(ctx: BaseAudioContext, destino: AudioNode, t: number, vol = 1): void {
  const f = 900 + Math.random() * 900;
  const o = osc(ctx, env(ctx, destino, t, 0.09 * vol, 0.003, 0.12), 'sine', f, t, 0.2);
  o.frequency.exponentialRampToValueAtTime(f * 1.7, t + 0.08);
}

/** Bigorna: parciais desafinados, como metal batido. */
export function bigorna(ctx: BaseAudioContext, destino: AudioNode, t: number, vol = 1, f = 620): void {
  for (const [h, a, d] of [[1, 0.12, 0.5], [1.58, 0.1, 0.7], [2.41, 0.07, 0.4], [3.93, 0.05, 0.25]]) {
    osc(ctx, env(ctx, destino, t, a * vol, 0.002, d), 'triangle', f * h, t, d + 0.1);
  }
  sopro(ctx, destino, t, 0.12 * vol, 0.03, 5200, 2600, 'highpass');
}

/** Coro distante, sem palavras. */
export function coro(ctx: BaseAudioContext, destino: AudioNode, midi: number, t: number, dur: number, vol = 1): void {
  const filtro = ctx.createBiquadFilter();
  filtro.type = 'bandpass';
  filtro.frequency.value = 780;
  filtro.Q.value = 0.8;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.11 * vol, t + dur * 0.35);
  g.gain.linearRampToValueAtTime(0.0001, t + dur);
  filtro.connect(g).connect(destino);
  for (const desafino of [0.994, 1, 1.007]) osc(ctx, filtro, 'sawtooth', freq(midi) * desafino, t, dur + 0.05);
}
