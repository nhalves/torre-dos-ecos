// Câmaras de equipamento: três portas na torre, cada uma com um guardião que ataca no compasso da música.
// A torre espera guardada em `luta.torre`; a vila e as viagens continuam.
import {
  ANDARES_CAMARA_POR_NIVEL,
  ANDAR_CAMARAS,
  ANUNCIO_SEQUENCIA,
  ATORDOADO_CAMARA_S,
  CAMARA_FOLEGO,
  CAMARA_FRAGMENTOS,
  CAMARA_GARANTIA,
  CAMARA_PARTES,
  CAMARA_TEMPO_EXTRA_S,
  CHANCES_RARIDADE_CAMARA,
  ENTRADA_CAMARA_S,
  INTERVALO_CHEFE,
  MULT_HP_CAMARA,
  RESPIRO_CAMARA,
  VANTAGEM_PECA_CAMARA,
} from './config';
import { CAMARA_POR_PORTA } from './data/camaras';
import { IDS_HEROIS } from './data/herois';
import { clonarEstado, combateInicial, recargasIniciais } from './estado';
import { tempoChefe } from './herois';
import { rufarDaSentinela } from './habilidades';
import { gerarItem, receberItem, sortearNaTabela } from './itens';
import { hpMonstro } from './monstros';
import { procurarReliquia } from './reliquias';
import { pisoDoTeatro } from './teatro';
import { multFragmentos } from './vila';
import type { EventoJogo, GameState, LutaCamara, MarcaCamara, Slot } from './types';

type Rng = () => number;

export function camarasAbertas(s: GameState): boolean {
  if (s.tentativa) return false;
  return Math.max(s.andarMax, s.estatisticas.andarMaxHistorico) >= ANDAR_CAMARAS;
}

/** Andar cujo chefe tem força parecida com a do guardião deste nível. */
export function andarDaCamara(nivel: number): number {
  return ANDAR_CAMARAS + ANDARES_CAMARA_POR_NIVEL * (Math.max(1, nivel) - 1);
}

/** Nível das peças que a porta entrega. */
export function andarDaPeca(nivel: number): number {
  return andarDaCamara(nivel) + VANTAGEM_PECA_CAMARA;
}

export function hpGuardiao(porta: Slot, nivel: number): number {
  return Math.min(1e300, hpMonstro(andarDaCamara(nivel)) * MULT_HP_CAMARA * CAMARA_POR_PORTA[porta].vida);
}

export function fragmentosDaCamara(s: GameState, nivel: number): number {
  return Math.round((5 + andarDaCamara(nivel) / 3) * CAMARA_FRAGMENTOS * multFragmentos(s));
}

export function tempoCamara(s: GameState): number {
  return tempoChefe(s) + CAMARA_TEMPO_EXTRA_S;
}

/** Vitórias que faltam para o Lendário garantido (1 = a próxima). */
export function vitoriasAteGarantia(s: GameState): number {
  return Math.max(1, CAMARA_GARANTIA - s.camaras.semLendario);
}

function podeUsarChave(s: GameState): boolean {
  return camarasAbertas(s) && s.desafio === '' && s.camaras.luta === null && s.camaras.chaves >= 1;
}

/** Maior nível que dá para tentar: o seguinte ao vencido, ou o que equivale ao último chefe vencido na vida. */
export function nivelMaximo(s: GameState, porta: Slot): number {
  return Math.max(s.camaras.niveis[porta] + 1, nivelDoAndar(s.estatisticas.andarMaxHistorico));
}

/** Nível equivalente ao último chefe abaixo deste andar. */
function nivelDoAndar(andar: number): number {
  return Math.max(1, Math.floor((Math.floor((andar - 1) / INTERVALO_CHEFE) * INTERVALO_CHEFE - ANDAR_CAMARAS) / ANDARES_CAMARA_POR_NIVEL) + 1);
}

/** Nível que combina com a força do grupo nesta subida: um novo, se ele aguenta; senão o melhor já vencido. */
export function nivelSugerido(s: GameState, porta: Slot): number {
  return Math.min(nivelMaximo(s, porta), Math.max(1, s.camaras.niveis[porta], nivelDoAndar(s.andarMax)));
}

export function podeEntrar(s: GameState, porta: Slot, nivel: number): boolean {
  return podeUsarChave(s) && Number.isInteger(nivel) && nivel >= 1 && nivel <= nivelMaximo(s, porta);
}

/** Nível já vencido entrega a peça na hora, sem luta. */
export function podeRepetir(s: GameState, porta: Slot, nivel: number): boolean {
  return podeEntrar(s, porta, nivel) && nivel <= s.camaras.niveis[porta];
}

// ---------- A sequência de golpes ----------

/** Quantas batidas tem cada sequência: cresce devagar com o nível. */
export function tamanhoDaSequencia(nivel: number): number {
  return nivel <= 2 ? 3 : nivel <= 7 ? 4 : 5;
}

export function novaSequencia(porta: Slot, nivel: number, rng: Rng): MarcaCamara[] {
  const n = tamanhoDaSequencia(nivel);
  const r: MarcaCamara[] = Array.from({ length: n }, () => 'golpe');
  const sortear = (de: number, ate: number) => de + Math.min(ate - de, Math.floor(rng() * (ate - de + 1)));
  // o Amolador não para; os outros abrem um espaço, que no Penhorista é um golpe falso
  if (porta === 'armadura' && n > 3) r[sortear(1, n - 2)] = 'pausa';
  if (porta === 'amuleto') {
    r[sortear(1, n - 1)] = 'finta';
    if (n > 4) r[sortear(0, n - 1)] = 'finta';
  }
  return r;
}

/** A marca da batida que está para fechar (null = nada a defender agora). */
export function marcaAtual(l: LutaCamara | null): MarcaCamara | null {
  return l && l.posicao >= 0 ? (l.sequencia[l.posicao] ?? null) : null;
}

/** Vida que o inimigo não perde enquanto a sequência ou a pergunta atual não acabar (0 = pode cair). */
export function pisoDaVida(s: GameState): number {
  const l = s.camaras.luta;
  return l ? (s.combate.hpMax * (l.partes - 1)) / CAMARA_PARTES : pisoDoTeatro(s);
}

/** Segura a vida no pedaço atual (rascunho mutável). */
export function segurarVida(s: GameState): void {
  const piso = pisoDaVida(s);
  if (piso > 0) s.combate.hp = Math.max(s.combate.hp, piso);
}

/** O guardião começa a mostrar os próximos golpes. */
function anunciar(s: GameState, l: LutaCamara, rng: Rng, eventos: EventoJogo[]): void {
  l.respostas = [];
  eventos.push({ tipo: 'sequenciaAnunciada' });
  l.sequencia = novaSequencia(l.porta, l.nivel, rng);
  l.posicao = -ANUNCIO_SEQUENCIA;
  l.limpa = true;
  l.respondida = false;
  if (l.porta === 'armadura') s.combate.escudo = COURACA_FECHADA;
}

/** Sem prazo: a couraça só abre com uma sequência defendida. */
const COURACA_FECHADA = 1e9;

function perderFolego(s: GameState, eventos: EventoJogo[]): void {
  const l = s.camaras.luta!;
  l.folego--;
  l.limpa = false;
  s.combate.sequencia = 0;
  eventos.push({ tipo: 'golpeCamara', folego: l.folego });
  if (l.folego <= 0) perderCamara(s, 'folego', eventos);
}

/**
 * Um acerto no anel durante a luta (rascunho mutável). Devolve false quando caiu em um golpe falso,
 * e aí o toque não causa dano.
 */
export function responderAoGolpe(s: GameState, eventos: EventoJogo[]): boolean {
  const l = s.camaras.luta;
  const marca = marcaAtual(l);
  if (!l || !marca || l.respondida) return true;
  if (marca === 'golpe') {
    l.respondida = true;
    eventos.push({ tipo: 'defesa' });
  } else if (marca === 'finta') {
    l.respondida = true;
    perderFolego(s, eventos);
    return false;
  }
  return true;
}

/** Quem usa uma habilidade cobre o grupo: o próximo golpe não machuca. */
export function cobrirGrupo(s: GameState): void {
  if (s.camaras.luta) s.camaras.luta.guarda = true;
}

/** O anel fechou e a janela de toque passou. É aqui que o golpe acontece. */
export function baterCompasso(estado: GameState, rng: Rng = Math.random): { estado: GameState; eventos: EventoJogo[] } {
  const eventos: EventoJogo[] = [];
  if (!estado.camaras.luta || estado.combate.espera > 0) return { estado, eventos };
  const s = clonarEstado(estado);
  const l = s.camaras.luta!;
  if (l.sequencia.length === 0) {
    if (--l.respiro <= 0) anunciar(s, l, rng, eventos);
    return { estado: s, eventos };
  }
  const marca = marcaAtual(l);
  let ilesa = !(marca === 'finta' && l.respondida);
  if (marca === 'golpe' && !l.respondida) {
    if (l.guarda) {
      l.guarda = false;
      eventos.push({ tipo: 'defesa' });
    } else {
      ilesa = false;
      perderFolego(s, eventos);
      if (!s.camaras.luta) return { estado: s, eventos };
    }
  }
  if (marca) l.respostas.push(ilesa);
  l.respondida = false;
  l.posicao++;
  if (l.posicao >= l.sequencia.length) {
    if (l.limpa) {
      s.combate.escudo = 0;
      l.folego = Math.min(CAMARA_FOLEGO, l.folego + 1);
      s.combate.atordoado = Math.max(s.combate.atordoado, ATORDOADO_CAMARA_S);
      eventos.push({ tipo: 'sequenciaDefendida' });
    }
    if (l.partes > 1 && s.combate.hp <= pisoDaVida(s) * (1 + 1e-9)) l.partes--;
    l.sequencia = [];
    l.posicao = -1;
    l.respiro = RESPIRO_CAMARA;
  }
  return { estado: s, eventos };
}

// ---------- Entrar, sair, vencer, perder ----------

export function entrarNaCamara(estado: GameState, porta: Slot, nivel: number): GameState {
  if (!podeEntrar(estado, porta, nivel)) return estado;
  const s = clonarEstado(estado);
  s.camaras.luta = {
    porta,
    nivel,
    partes: CAMARA_PARTES,
    folego: CAMARA_FOLEGO,
    guarda: false,
    sequencia: [],
    respostas: [],
    posicao: -1,
    respiro: RESPIRO_CAMARA,
    respondida: false,
    limpa: true,
    torre: s.combate,
    recargas: s.recargas,
  };
  const hp = hpGuardiao(porta, nivel);
  s.combate = { ...combateInicial(), hp, hpMax: hp, chefeTempoRestante: tempoCamara(s), espera: ENTRADA_CAMARA_S, escudo: porta === 'armadura' ? COURACA_FECHADA : 0 };
  s.recargas = recargasIniciais(); // todos entram descansados
  rufarDaSentinela(s, []);
  return s;
}

/** Devolve a luta da torre como estava (rascunho mutável). */
function voltarATorre(s: GameState): void {
  const l = s.camaras.luta;
  if (!l) return;
  s.combate = l.torre;
  for (const id of IDS_HEROIS) s.recargas[id] = l.recargas[id];
  s.camaras.luta = null;
}

/** Sair não gasta a chave. Também é assim que a luta some ao fechar o jogo ou tocar o Sino. */
export function sairDaCamara(estado: GameState): GameState {
  if (!estado.camaras.luta) return estado;
  const s = clonarEstado(estado);
  voltarATorre(s);
  return s;
}

export function perderCamara(s: GameState, motivo: 'folego' | 'tempo', eventos: EventoJogo[]): void {
  const l = s.camaras.luta;
  if (!l) return;
  const restava = s.combate.hpMax > 0 ? s.combate.hp / s.combate.hpMax : 1;
  voltarATorre(s);
  eventos.push({ tipo: 'camaraPerdida', porta: l.porta, nivel: l.nivel, motivo, restava });
}

/** Gasta a chave e entrega a peça e os fragmentos (rascunho mutável). */
function premiar(s: GameState, porta: Slot, nivel: number, lutou: boolean, rng: Rng, eventos: EventoJogo[]): void {
  s.camaras.chaves = Math.max(0, s.camaras.chaves - 1);
  const garantido = vitoriasAteGarantia(s) === 1;
  const raridade = garantido ? 'lendario' : sortearNaTabela(CHANCES_RARIDADE_CAMARA, rng);
  s.camaras.semLendario = raridade === 'lendario' ? 0 : s.camaras.semLendario + 1;
  s.estatisticas.camaras++;
  const item = gerarItem(s, andarDaPeca(nivel), true, rng, raridade, porta);
  const fragmentos = fragmentosDaCamara(s, nivel);
  s.fragmentos += fragmentos;
  receberItem(s, item, [], true); // o aviso da câmara já mostra a peça
  const novoNivel = nivel > s.camaras.niveis[porta];
  if (novoNivel) s.camaras.niveis[porta] = nivel;
  eventos.push({ tipo: 'camaraVencida', porta, nivel, item, fragmentos, novoNivel, lutou });
  procurarReliquia(s, porta, rng, eventos);
}

export function vencerCamara(s: GameState, rng: Rng, eventos: EventoJogo[]): void {
  const l = s.camaras.luta;
  if (!l) return;
  voltarATorre(s);
  premiar(s, l.porta, l.nivel, true, rng, eventos);
}

export function repetirCamara(estado: GameState, porta: Slot, nivel: number, rng: Rng = Math.random): { estado: GameState; eventos: EventoJogo[] } {
  const eventos: EventoJogo[] = [];
  if (!podeRepetir(estado, porta, nivel)) return { estado, eventos };
  const s = clonarEstado(estado);
  premiar(s, porta, nivel, false, rng, eventos);
  return { estado: s, eventos };
}

/** Quem já passou de alguns chefes antes das câmaras existirem começa com as chaves deles, até cinco. */
export function chavesIniciais(recorde: number, max: number): number {
  return Math.min(max, Math.max(0, Math.floor((recorde - 1) / 10)));
}
