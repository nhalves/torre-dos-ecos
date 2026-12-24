import {
  ARCANISTA_CHEFE,
  BATEDOR_CRITICO,
  CAPELAO_DANO,
  CAPITA_POR_ACERTO_S,
  ESTANDARTE_TEMPO_CHEFE,
  MESTRE_ATORDOA_S,
  NEGOCIANTE_OURO,
  PASSIVA_ICARO_TEMPO_CHEFE,
  PASSIVA_KIRA_OURO,
  PASSIVA_LUCIA_CHEFE,
  PASSIVA_RAVI_CRITICO,
  PASSIVA_TOME_DANO,
  SENTINELA_RUFAR_S,
  SOLISTA_POR_ACERTO_S,
} from '../config';
import type { ClasseId, HeroiId } from '../types';

export interface ClasseDef {
  id: ClasseId;
  heroi: HeroiId;
  nome: string;
  /** Para quem joga tocando ou para quem deixa o grupo lutar sozinho. */
  estilo: 'toque' | 'solto';
  efeito: string;
  /** O que mudou nele, em uma frase. */
  lema: string;
  /** Descrição da habilidade ou do bônus fixo dele, quando a classe muda o texto. */
  habilidade?: string;
  passiva?: string;
}

const pct = (n: number) => `${Math.round(n * 100)}%`;

/** Dois caminhos por herói, sempre o de toque primeiro. Nunca trocar um id: eles vão no save. */
export const CLASSES: ClasseDef[] = [
  { id: 'capita', heroi: 'bruna', nome: 'Capitã', estilo: 'toque', efeito: `O Rufar triplica o ritmo do grupo, e cada acerto no compasso o estica em ${CAPITA_POR_ACERTO_S}\u00a0s`, lema: 'Bruna voltou a puxar a marcha. Desta vez, quem marca o passo é você.', habilidade: 'O grupo ataca três vezes mais rápido por 8\u00a0s' },
  { id: 'sentinela', heroi: 'bruna', nome: 'Sentinela', estilo: 'solto', efeito: `O Rufar começa sozinho em toda luta de chefe, por ${SENTINELA_RUFAR_S}\u00a0s, sem gastar a recarga`, lema: 'Ela dorme sentada, com as baquetas na mão. Nenhum chefe entra em silêncio.' },
  { id: 'solista', heroi: 'ravi', nome: 'Solista', estilo: 'toque', efeito: `Durante a Nota certeira, seus acertos no compasso causam o dobro e esticam o efeito em ${SOLISTA_POR_ACERTO_S}\u00a0s`, lema: 'Ravi parou de se esconder no fundo da banda. A última corda ainda vibra.' },
  { id: 'batedor', heroi: 'ravi', nome: 'Batedor', estilo: 'solto', efeito: `A chance de crítico do grupo sobe de ${pct(PASSIVA_RAVI_CRITICO)} para ${pct(BATEDOR_CRITICO)}`, lema: 'Ele sobe na frente e assobia onde a parede é fina.', passiva: `+${pct(BATEDOR_CRITICO)} de chance de crítico para o grupo` },
  { id: 'vidreira', heroi: 'lucia', nome: 'Vidreira', estilo: 'toque', efeito: 'O Estilhaço dobra o dano no alvo e passa, inteiro, para o próximo inimigo', lema: 'Lúcia aprendeu onde o vidro quer quebrar. Depois do primeiro, os outros vão atrás.', habilidade: 'O alvo recebe o dobro de dano por 10\u00a0s' },
  { id: 'arcanista', heroi: 'lucia', nome: 'Arcanista', estilo: 'solto', efeito: `O bônus de dano contra chefes sobe de ${pct(PASSIVA_LUCIA_CHEFE)} para ${pct(ARCANISTA_CHEFE)}`, lema: 'Ela estudou o silêncio dos chefes até achar a nota que falta em cada um.', passiva: `+${pct(ARCANISTA_CHEFE)} de dano contra chefes` },
  { id: 'mestre', heroi: 'tome', nome: 'Mestre de coro', estilo: 'toque', efeito: `O Coro também atordoa o chefe por ${MESTRE_ATORDOA_S}\u00a0s: ele recebe 50% mais dano`, lema: 'Tomé não lembrou a oração. Escreveu outra e ensinou para todo mundo.', habilidade: `Mais 8\u00a0s no relógio do chefe, que fica atordoado por ${MESTRE_ATORDOA_S}\u00a0s` },
  { id: 'capelao', heroi: 'tome', nome: 'Capelão', estilo: 'solto', efeito: `O bônus de dano do grupo sobe de ${pct(PASSIVA_TOME_DANO)} para ${pct(CAPELAO_DANO)}`, lema: 'Ele reza baixo, o tempo todo. Perto dele ninguém erra a mão.', passiva: `+${pct(CAPELAO_DANO)} de dano para o grupo` },
  { id: 'gatuna', heroi: 'kira', nome: 'Gatuna', estilo: 'toque', efeito: 'O Dedo leve usado em um chefe também rouba uma peça', lema: 'Kira agora escolhe o que leva. Os chefes conferem os bolsos tarde demais.', habilidade: 'O próximo monstro vencido dá 10 vezes mais ouro. Se for um chefe, perde também uma peça' },
  { id: 'negociante', heroi: 'kira', nome: 'Negociante', estilo: 'solto', efeito: `O ouro extra por monstro sobe de ${pct(PASSIVA_KIRA_OURO)} para ${pct(NEGOCIANTE_OURO)}, e a Quitéria reserva uma peça a mais por visita`, lema: 'Descobriu que cobrar é mais fácil do que roubar. Quitéria chama ela de sócia.', passiva: `+${pct(NEGOCIANTE_OURO)} de ouro por monstro` },
  { id: 'arauto', heroi: 'icaro', nome: 'Arauto', estilo: 'toque', efeito: 'A Alvorada vale o triplo quando você a usa no compasso', lema: 'Ícaro não deu o toque de retirada. Agora só toca para avançar.', habilidade: 'Um golpe único que vale 30\u00a0s de dano, ou 90\u00a0s no compasso' },
  { id: 'estandarte', heroi: 'icaro', nome: 'Estandarte', estilo: 'solto', efeito: `O tempo a mais no relógio do chefe sobe de ${PASSIVA_ICARO_TEMPO_CHEFE}\u00a0s para ${ESTANDARTE_TEMPO_CHEFE}\u00a0s`, lema: 'Enquanto a bandeira estiver de pé, ninguém desce.', passiva: `+${ESTANDARTE_TEMPO_CHEFE}\u00a0s no relógio do chefe` },
];

export const CLASSE_POR_ID = Object.fromEntries(CLASSES.map((c) => [c.id, c])) as Record<ClasseId, ClasseDef>;

export const NOME_ESTILO: Record<ClasseDef['estilo'], string> = { toque: 'Para quem toca', solto: 'Para quem deixa lutando' };

export function caminhosDe(heroi: HeroiId): ClasseDef[] {
  return CLASSES.filter((c) => c.heroi === heroi);
}
