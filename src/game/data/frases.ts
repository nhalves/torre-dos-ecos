// As frases que cada herói sabe tocar e o que elas fazem na luta enquanto soam.
import { decimal } from '../format';
import {
  AMEM_PAUSAS, FRASE_ALVORADA_RECARGA, FRASE_ASSOBIO, FRASE_BOLSO, FRASE_BUMBO, FRASE_CORRENTE, FRASE_DEGRAU, FRASE_FUNDOS, FRASE_MODA, FRASE_NAVE, FRASE_PROCISSAO, FRASE_RETRETA, FRASE_RODA, FRASE_RUFO, FRASE_REPETIDA_TINIDO, FRASE_TINIDO, FRASE_JANELA, FRASE_JANELA_VOLTA, FRASE_LEVE, FRASE_MARCHA, FRASE_ORACAO, FRASE_PASSO, FRASE_REUNIR, FRASE_TRINCO, FRASE_VIDRO, JANELA_VOLTAS_MAX, PASSO_MAX,
} from '../config';
import type { FraseId, HeroiId } from '../types';

export interface FraseDef {
  id: FraseId;
  heroi: HeroiId;
  nome: string;
  /** Duas ou três palavras, para caber no cartão. */
  resumo: string;
  /** O que ela faz com a força `f` (1 = sem afinação). */
  efeito: (f: number) => string;
  /** Onde ela rende mais. */
  lugar: string;
  /** Já vem com a pauta; as outras, as plateias ensinam. */
  primeira: boolean;
}

const mais = (v: number) => `+${Math.round(v * 100)}%`;
const vezes = (v: number) => decimal(Math.round(v * 10) / 10);

/** Na ordem dos instrumentos, do mais grave ao mais agudo. */
export const DO_GRAVE_AO_AGUDO: readonly HeroiId[] = ['tome', 'bruna', 'icaro', 'ravi', 'kira', 'lucia'];

export const FRASES: FraseDef[] = [
  {
    id: 'amem', heroi: 'tome', nome: 'Amém curto', primeira: true, resumo: 'Segura o relógio',
    efeito: (f) => `O relógio do chefe anda na metade da velocidade. O grupo causa ${mais(FRASE_LEVE * f)} de dano.`,
    lugar: `Com ${AMEM_PAUSAS} pausas na pauta, o relógio para de vez.`,
  },
  {
    id: 'oracao', heroi: 'tome', nome: 'Oração baixa', primeira: false, resumo: 'Vive das pausas',
    efeito: (f) => `${mais(FRASE_ORACAO * f)} de dano para cada pausa da pauta.`,
    lugar: 'Quanto mais silêncio em volta, melhor. Vale até quatro pausas.',
  },
  {
    id: 'procissao', heroi: 'tome', nome: 'Procissão', primeira: false, resumo: 'Longe do outro órgão',
    efeito: (f) => `${mais(FRASE_PROCISSAO * f)} de dano para cada compasso desde a última frase de Tomé, contando o dela.`,
    lugar: 'Quando é a única dele na pauta, conta a volta inteira: oito.',
  },
  {
    id: 'nave', heroi: 'tome', nome: 'Nave vazia', primeira: false, resumo: 'Pede silêncio em volta',
    efeito: (f) => `${mais(FRASE_NAVE * f)} de dano do grupo.`,
    lugar: 'Com uma pausa antes e outra depois, dobra mais uma vez.',
  },
  {
    id: 'marcha', heroi: 'bruna', nome: 'Marcha torta', primeira: true, resumo: 'Dano puro',
    efeito: (f) => `${mais(FRASE_MARCHA * f)} de dano do grupo.`,
    lugar: 'Depois de uma pausa vale o triplo, e não o dobro.',
  },
  {
    id: 'passo', heroi: 'bruna', nome: 'Passo dobrado', primeira: false, resumo: 'Cresce sem parar',
    efeito: (f) => `${mais(FRASE_PASSO * f)} de dano para cada compasso seguido sem pausa até ela, contando o dela.`,
    lugar: `No fim de uma sequência longa. Conta até ${PASSO_MAX} compassos, e uma pausa zera a conta.`,
  },
  {
    id: 'rufo', heroi: 'bruna', nome: 'Rufo', primeira: false, resumo: 'Prepara a seguinte',
    efeito: (f) => `${mais(FRASE_LEVE * f)} de dano do grupo. A frase seguinte soa ${Math.round(FRASE_RUFO * 100)}% mais forte.`,
    lugar: 'Antes da frase mais forte, quando não sobra lugar para uma pausa.',
  },
  {
    id: 'bumbo', heroi: 'bruna', nome: 'Bumbo da frente', primeira: false, resumo: 'Abre a música',
    efeito: (f) => `${mais(FRASE_BUMBO * f)} de dano do grupo.`,
    lugar: 'No primeiro compasso, ele dobra.',
  },
  {
    id: 'alvorada', heroi: 'icaro', nome: 'Alvorada baixa', primeira: true, resumo: 'Adianta habilidades',
    efeito: (f) => `As habilidades recarregam ${vezes(1 + FRASE_ALVORADA_RECARGA * f)} vezes mais depressa. O grupo causa ${mais(FRASE_LEVE * f)} de dano.`,
    lugar: 'No último compasso, a pressa das habilidades dobra.',
  },
  {
    id: 'reunir', heroi: 'icaro', nome: 'Toque de reunir', primeira: false, resumo: 'Pede o grupo todo',
    efeito: (f) => `${mais(FRASE_REUNIR * f)} de dano para cada herói diferente na pauta.`,
    lugar: 'Com os seis na música, em qualquer compasso.',
  },
  {
    id: 'degrau', heroi: 'icaro', nome: 'Degrau', primeira: false, resumo: 'No meio da escada',
    efeito: (f) => `${mais(FRASE_DEGRAU * f)} de dano do grupo.`,
    lugar: 'Dobra entre um instrumento mais grave, antes, e um mais agudo, depois.',
  },
  {
    id: 'retreta', heroi: 'icaro', nome: 'Retreta', primeira: false, resumo: 'Melhor no fim',
    efeito: (f) => `${mais(FRASE_RETRETA * f)} de dano para cada compasso já tocado na volta, contando o dela.`,
    lugar: 'Quanto mais perto do último compasso, melhor.',
  },
  {
    id: 'assobio', heroi: 'ravi', nome: 'Assobio longo', primeira: true, resumo: 'Espera resposta',
    efeito: (f) => `${mais(FRASE_ASSOBIO * f)} de dano do grupo.`,
    lugar: 'Dobra com outra frase de Ravi do lado oposto, quatro compassos depois.',
  },
  {
    id: 'janela', heroi: 'ravi', nome: 'Refrão da janela', primeira: false, resumo: 'Melhora com o tempo',
    efeito: (f) => `${mais(FRASE_JANELA * f)} de dano, e mais ${mais(FRASE_JANELA_VOLTA * f)} a cada volta da mesma música, até ${JANELA_VOLTAS_MAX} voltas.`,
    lugar: 'Em uma pauta que você não pretende mudar.',
  },
  {
    id: 'roda', heroi: 'ravi', nome: 'Cantiga de roda', primeira: false, resumo: 'Fecha o círculo',
    efeito: (f) => `${mais(FRASE_RODA * f)} de dano do grupo.`,
    lugar: 'Dobra se o primeiro e o último compasso forem do mesmo herói.',
  },
  {
    id: 'moda', heroi: 'ravi', nome: 'Moda a dois', primeira: false, resumo: 'Quer companhia',
    efeito: (f) => `${mais(FRASE_MODA * f)} de dano do grupo.`,
    lugar: 'Dobra ao lado de uma frase de Lúcia, antes ou depois.',
  },
  {
    id: 'troco', heroi: 'kira', nome: 'Troco errado', primeira: true, resumo: 'Mais ouro',
    efeito: (f) => `Cada monstro paga ${vezes(1 + f)} vezes o ouro. O grupo leva metade do dano a mais da frase anterior.`,
    lugar: 'Logo depois da frase mais forte da pauta.',
  },
  {
    id: 'trinco', heroi: 'kira', nome: 'Dedo no trinco', primeira: false, resumo: 'Corta golpes',
    efeito: (f) => `${mais(FRASE_TRINCO * f)} de dano. Um golpe que o chefe anunciar enquanto ela soa é cortado na hora.`,
    lugar: 'Contra quem bate muito. Não faz barulho nem quando o golpe pede silêncio.',
  },
  {
    id: 'bolso', heroi: 'kira', nome: 'Bolso fundo', primeira: false, resumo: 'Ouro que dura',
    efeito: (f) => `Cada monstro paga ${mais(FRASE_BOLSO * f)} de ouro neste compasso e nos dois seguintes. O grupo causa ${mais(FRASE_LEVE * f)} de dano.`,
    lugar: 'Perto do Troco errado: os dois somam.',
  },
  {
    id: 'fundos', heroi: 'kira', nome: 'Porta dos fundos', primeira: false, resumo: 'Passa a pausa adiante',
    efeito: (f) => `${mais(FRASE_FUNDOS * f)} de dano do grupo.`,
    lugar: 'Logo depois de uma pausa: a frase que vier em seguida também ganha a força dela.',
  },
  {
    id: 'meianota', heroi: 'lucia', nome: 'Meia nota', primeira: true, resumo: 'Atrasa o relógio',
    efeito: (f) => `O relógio do chefe anda ${vezes(1 + f)} vezes mais devagar. O grupo causa ${mais(FRASE_LEVE * f)} de dano.`,
    lugar: 'No último compasso, ela continua soando no primeiro da volta seguinte.',
  },
  {
    id: 'vidrofino', heroi: 'lucia', nome: 'Vidro fino', primeira: false, resumo: 'Fica no ar',
    efeito: (f) => `${mais(FRASE_VIDRO * f)} de dano neste compasso e nos dois seguintes.`,
    lugar: 'Antes de uma pausa: a nota continua soando dentro dela.',
  },
  {
    id: 'corrente', heroi: 'lucia', nome: 'Água corrente', primeira: false, resumo: 'Não pode parar',
    efeito: (f) => `${mais(FRASE_CORRENTE * f)} de dano do grupo.`,
    lugar: 'Dobra em uma pauta sem nenhuma pausa.',
  },
  {
    id: 'tinido', heroi: 'lucia', nome: 'Tinido', primeira: false, resumo: 'Perdoa o bis',
    efeito: (f) => `${mais(FRASE_TINIDO * f)} de dano do grupo. Com ela na pauta, frase repetida perde menos força: fica com ${Math.round(FRASE_REPETIDA_TINIDO * 100)}%, e não com a metade.`,
    lugar: 'Em uma pauta que repete as suas favoritas.',
  },
];

export const FRASE_POR_ID = Object.fromEntries(FRASES.map((f) => [f.id, f])) as Record<FraseId, FraseDef>;
