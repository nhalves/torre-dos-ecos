import { decimal } from '../format';
import {
  REFRAO_BIS_ACERTOS, REFRAO_CAIXINHA_OURO, REFRAO_CERCO_MULT, REFRAO_CONTRATEMPO_S, REFRAO_DOBRO_BATIDAS, REFRAO_DOURADO_CHANCE, REFRAO_DOURADO_CHEIO, REFRAO_DOURADO_OURO,
  REFRAO_ENSAIO_MANUAL, REFRAO_FINAL_A_CADA, REFRAO_FINAL_S, REFRAO_FOLEGO_ESPERA_S, REFRAO_FOLEGO_S, REFRAO_IMPROVISO_S, REFRAO_MONSTROS_POR_ANDAR, REFRAO_PALCO_MULT, REFRAO_PALMAS,
  REFRAO_PASSA_VEZ_S, REFRAO_PECHINCHA, REFRAO_PLATEIA_MULT, REFRAO_PRECO_OURO, REFRAO_PRECO_VIDA, REFRAO_REGENCIA_A_CADA, REFRAO_REGENCIA_S, REFRAO_SUBIDA_MAX, REFRAO_SUBIDA_POR_ANDAR,
  REFRAO_LEILAO_MAX, REFRAO_LEILAO_MULT, REFRAO_MAESTRO_ATE_S, REFRAO_MAESTRO_S, REFRAO_TURNE_DANO, REFRAO_TURNE_MAX, REFRAO_ULTIMA, REFRAO_ULTIMA_CHEFE, REFRAO_UNISSONO_A_CADA_S, REFRAO_UNISSONO_S, REFRAO_VOZES_MAX, REFRAO_VOZES_POR_S, TAREFA_META,
} from '../config';
import type { EstiloId, RefraoId } from '../types';
import type { NomeIcone } from './icones';

export interface EstiloDef {
  id: EstiloId;
  nome: string;
  resumo: string;
  icone: NomeIcone;
  /** O efeito maior, que acorda com dois refrões do estilo. */
  desperto: string;
  efeito: string;
  /** O efeito de quem fez a subida inteira no mesmo estilo, com quatro cartas dele. */
  dominio: string;
  efeitoDominio: string;
  /** O que fazer na subida para o Sino render mais Ecos. */
  tarefa: string;
}

export interface RefraoDef {
  id: RefraoId;
  estilo: EstiloId;
  nome: string;
  efeito: string;
  icone: NomeIcone;
}

const pct = (v: number) => `${Math.round(v * 100)}%`;

export const ESTILOS: EstiloDef[] = [
  { id: 'compasso', nome: 'Compasso', resumo: 'para quem toca no anel', icone: 'alvo', desperto: 'Regência', efeito: `A cada ${REFRAO_REGENCIA_A_CADA} acertos seguidos no anel, o grupo inteiro bate junto: ${REFRAO_REGENCIA_S} s de dano de uma vez.`, dominio: 'Maestro', efeitoDominio: `Cada acerto no anel devolve ${decimal(REFRAO_MAESTRO_S)} s ao relógio do chefe, nos primeiros ${REFRAO_MAESTRO_ATE_S / 60} minutos da luta.`, tarefa: `Acerte ${TAREFA_META.compasso} vezes no anel` },
  { id: 'solo', nome: 'Solo', resumo: 'para quem usa habilidades', icone: 'tambor', desperto: 'Noite de gala', efeito: `A cada ${REFRAO_FINAL_A_CADA} habilidades sai um grande final: ${REFRAO_FINAL_S} s de dano de uma vez.`, dominio: 'Turnê', efeitoDominio: `Contra um chefe, cada habilidade usada deixa o grupo ${pct(REFRAO_TURNE_DANO)} mais forte até o fim da luta, até ${pct(REFRAO_TURNE_MAX)}.`, tarefa: `Use ${TAREFA_META.solo} habilidades` },
  { id: 'coro', nome: 'Coro', resumo: 'para quem deixa o grupo lutar', icone: 'espadas', desperto: 'Coro inteiro', efeito: 'O relógio dos chefes corre pela metade da velocidade.', dominio: 'Mil vozes', efeitoDominio: `Contra um chefe, o grupo cresce ${pct(REFRAO_VOZES_POR_S)} por segundo de luta, até ${pct(REFRAO_VOZES_MAX)}.`, tarefa: `Deixe o grupo lutar ${TAREFA_META.coro / 60} min sem tocar no inimigo` },
  { id: 'feira', nome: 'Feira', resumo: 'para quem quer ouro', icone: 'loja', desperto: 'Dia de festa', efeito: `${pct(REFRAO_DOURADO_CHEIO)} dos monstros aparecem dourados e pagam ${REFRAO_DOURADO_OURO} vezes mais.`, dominio: 'Leilão', efeitoDominio: `Cada chefe vencido dobra todo o ouro da subida, até ${REFRAO_LEILAO_MULT ** REFRAO_LEILAO_MAX} vezes. Perder para um chefe desfaz um passo.`, tarefa: `Derrote ${TAREFA_META.feira} monstros dourados` },
];

/** Refrões: valem até o próximo Sino. Nunca trocar um id: eles vão no save. */
export const REFROES: RefraoDef[] = [
  { id: 'doisTempos', estilo: 'compasso', nome: 'Dois tempos', icone: 'nota', efeito: `Cada acerto no anel bate ${REFRAO_DOBRO_BATIDAS} vezes e vale por dois acertos seguidos.` },
  { id: 'folegoPreso', estilo: 'compasso', nome: 'Fôlego preso', icone: 'folego', efeito: `Fique ${REFRAO_FOLEGO_ESPERA_S} s sem tocar no inimigo. O toque seguinte vale ${REFRAO_FOLEGO_S} s de dano.` },
  { id: 'bis', estilo: 'compasso', nome: 'Bis', icone: 'infinito', efeito: `Errar corta a sequência só pela metade, ela dura três vezes mais e cresce por mais ${REFRAO_BIS_ACERTOS} acertos.` },
  { id: 'contratempo', estilo: 'compasso', nome: 'Contratempo', icone: 'rapido', efeito: `Cada acerto no anel adianta todas as habilidades em ${decimal(REFRAO_CONTRATEMPO_S)} s.` },
  { id: 'ultimaNota', estilo: 'compasso', nome: 'Última nota', icone: 'caveira', efeito: `Um acerto no anel derruba na hora o monstro com menos de ${pct(REFRAO_ULTIMA)} da vida, ou o chefe com menos de ${pct(REFRAO_ULTIMA_CHEFE)}.` },
  { id: 'palmas', estilo: 'compasso', nome: 'Palmas', icone: 'toque', efeito: `Enquanto a sequência dura, o grupo bate ${pct(REFRAO_PALMAS)} mais forte por acerto.` },

  { id: 'ecoNoPalco', estilo: 'solo', nome: 'Eco no palco', icone: 'eco', efeito: 'Toda habilidade soa duas vezes, a segunda com metade da força.' },
  { id: 'duetoAberto', estilo: 'solo', nome: 'Dueto aberto', icone: 'pergaminho', efeito: `Quaisquer dois heróis em seguida improvisam um dueto: ${REFRAO_IMPROVISO_S} s de dano.` },
  { id: 'passaVez', estilo: 'solo', nome: 'Passa a vez', icone: 'auto', efeito: `Usar uma habilidade adianta as dos outros heróis em ${REFRAO_PASSA_VEZ_S} s.` },
  { id: 'abertura', estilo: 'solo', nome: 'Abertura', icone: 'coroa', efeito: 'Todo chefe encontra o grupo com todas as habilidades prontas.' },
  { id: 'semEnsaio', estilo: 'solo', nome: 'Sem ensaio', icone: 'fogo', efeito: `No Auto, as habilidades saem com a força toda. Pela sua mão, com ${pct(REFRAO_ENSAIO_MANUAL - 1)} a mais.` },
  { id: 'palcoAceso', estilo: 'solo', nome: 'Palco aceso', icone: 'brilho', efeito: `Enquanto uma habilidade estiver valendo, o grupo bate ${pct(REFRAO_PALCO_MULT - 1)} mais forte.` },

  { id: 'maosTrocadas', estilo: 'coro', nome: 'Mãos trocadas', icone: 'arma', efeito: 'O herói mais fraco do grupo bate igual ao mais forte.' },
  { id: 'unissono', estilo: 'coro', nome: 'Uníssono', icone: 'espadas', efeito: `A cada ${REFRAO_UNISSONO_A_CADA_S} s, o grupo inteiro ataca junto: ${REFRAO_UNISSONO_S} s de dano de uma vez.` },
  { id: 'semPausa', estilo: 'coro', nome: 'Subida sem pausa', icone: 'escada', efeito: `Cada andar vencido soma ${pct(REFRAO_SUBIDA_POR_ANDAR)} de dano, até ${pct(REFRAO_SUBIDA_MAX)}. Perder para um chefe zera.` },
  { id: 'semPlateia', estilo: 'coro', nome: 'Sem plateia', icone: 'lua', efeito: `Depois de 15 s sem você tocar no inimigo, o grupo bate ${REFRAO_PLATEIA_MULT} vezes mais forte.` },
  { id: 'cerco', estilo: 'coro', nome: 'Cerco', icone: 'estilhaco', efeito: `Abaixo de metade da vida, o inimigo recebe ${decimal(REFRAO_CERCO_MULT)} vezes o dano do grupo.` },
  { id: 'ecoFiel', estilo: 'coro', nome: 'Velha guarda fiel', icone: 'som', efeito: 'A velha guarda luta com a força toda até o fim, sem se despedir.' },

  { id: 'chuva', estilo: 'feira', nome: 'Chuva de moedas', icone: 'ouro', efeito: `Um em cada ${Math.round(1 / REFRAO_DOURADO_CHANCE)} monstros aparece dourado e paga ${REFRAO_DOURADO_OURO} vezes mais.` },
  { id: 'doisDegraus', estilo: 'feira', nome: 'Dois degraus', icone: 'subir', efeito: `Cada andar pede ${REFRAO_MONSTROS_POR_ANDAR} monstros em vez de 10.` },
  { id: 'caixinha', estilo: 'feira', nome: 'Caixinha do chefe', icone: 'cofre', efeito: `Chefes pagam ${REFRAO_CAIXINHA_OURO} vezes mais ouro e deixam duas peças.` },
  { id: 'pechincha', estilo: 'feira', nome: 'Pechincha', icone: 'loja', efeito: `Subir e recrutar heróis custa ${pct(1 - REFRAO_PECHINCHA)} a menos.` },
  { id: 'moedaNoAnel', estilo: 'feira', nome: 'Moeda no anel', icone: 'alvo', efeito: 'Cada acerto no anel paga o mesmo que derrotar um monstro.' },
  { id: 'precoAlto', estilo: 'feira', nome: 'Preço alto', icone: 'medalha', efeito: `Monstros comuns têm ${pct(REFRAO_PRECO_VIDA - 1)} mais vida e pagam ${REFRAO_PRECO_OURO} vezes mais ouro.` },
];

export const REFRAO_POR_ID = Object.fromEntries(REFROES.map((r) => [r.id, r])) as Record<RefraoId, RefraoDef>;
export const ESTILO_POR_ID = Object.fromEntries(ESTILOS.map((e) => [e.id, e])) as Record<EstiloId, EstiloDef>;
