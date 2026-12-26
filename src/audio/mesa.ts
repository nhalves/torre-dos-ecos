import type { HeroiId } from '../game/types';
import type { Canais } from './musica';

/** Por onde o som passa. Aceita um OfflineAudioContext, para medir volumes sem tocar. */
export interface Mesa<C extends BaseAudioContext = AudioContext> {
  ctx: C;
  musica: GainNode;
  /** Abaixa a música por um instante, para um golpe grande aparecer. */
  abafo: GainNode;
  efeitos: GainNode;
  canais: Canais;
  ganhos: Record<HeroiId, GainNode>;
}

/** Cada instrumento soa do lado em que o herói está na tela. Pouco, para não incomodar quem usa um fone só. */
const LADO: Record<HeroiId, number> = { icaro: -0.45, tome: -0.27, bruna: -0.08, ravi: 0.1, lucia: 0.28, kira: 0.45 };

/** Eco de caverna, criado na hora (sem arquivo). */
function criarEco(ctx: BaseAudioContext): ConvolverNode {
  const n = Math.floor(ctx.sampleRate * 2.2);
  const b = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2;
  }
  const conv = ctx.createConvolver();
  conv.buffer = b;
  return conv;
}

/** Último degrau da mesa: abaixa um pouco o som e arredonda os picos, para nunca passar do limite e chiar. */
function criarTeto(ctx: BaseAudioContext): GainNode {
  const folga = ctx.createGain();
  folga.gain.value = 0.35; // a curva vai de -2 a 2, então o volume fica em 0,7
  const teto = ctx.createWaveShaper();
  const n = 4097;
  const curva = new Float32Array(n);
  const joelho = 0.7;
  const maximo = 0.98;
  for (let i = 0; i < n; i++) {
    const x = ((i / (n - 1)) * 2 - 1) * 2;
    const a = Math.abs(x);
    curva[i] = Math.sign(x) * (a <= joelho ? a : joelho + (maximo - joelho) * Math.tanh((a - joelho) / (maximo - joelho)));
  }
  teto.curve = curva;
  folga.connect(teto).connect(ctx.destination);
  return folga;
}

export function montarMesa<C extends BaseAudioContext>(ctx: C): Mesa<C> {
  const saida = ctx.createDynamicsCompressor();
  saida.threshold.value = -14;
  saida.ratio.value = 5;
  saida.connect(criarTeto(ctx));
  const musica = ctx.createGain();
  const abafo = ctx.createGain();
  const efeitos = ctx.createGain();
  // começam fechados: abertos, a primeira nota sairia mais alta que o volume escolhido
  musica.gain.value = 0;
  efeitos.gain.value = 0;
  musica.connect(abafo).connect(saida);
  efeitos.connect(saida);
  const envio = ctx.createGain();
  envio.gain.value = 0.32;
  abafo.connect(envio);
  efeitos.connect(envio);
  envio.connect(criarEco(ctx)).connect(saida);
  const canais = {} as Canais;
  const ganhos = {} as Record<HeroiId, GainNode>;
  for (const id of Object.keys(LADO) as HeroiId[]) {
    const g = ctx.createGain();
    g.gain.value = 0;
    if (ctx.createStereoPanner) {
      const lado = ctx.createStereoPanner();
      lado.pan.value = LADO[id];
      const volta = ctx.createGain();
      volta.gain.value = Math.SQRT2; // no centro ele tira 3 dB de cada lado
      g.connect(lado).connect(volta).connect(musica);
    } else g.connect(musica);
    canais[id] = ganhos[id] = g;
  }
  const fundo = ctx.createGain();
  fundo.gain.value = 0.9;
  fundo.connect(musica);
  canais.fundo = fundo;
  return { ctx, musica, abafo, efeitos, canais, ganhos };
}

/** A música recua e volta sozinha. */
export function abafar(m: Mesa<BaseAudioContext>, t: number, segura = 0.25): void {
  const g = m.abafo.gain;
  g.cancelScheduledValues(t);
  g.setTargetAtTime(0.45, t, 0.03);
  g.setTargetAtTime(1, t + segura, 0.35);
}
