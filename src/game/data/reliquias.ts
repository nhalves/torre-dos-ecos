// Relíquias: objetos de quem viveu na torre e no vale antes do silêncio. Cada um muda uma regra do jogo.
import { decimal } from '../format';
import {
  RELIQUIA_BRASA_INICIO, RELIQUIA_SAPATO_ALCANCE, RELIQUIA_VAGALUME_SEGUIDO,
  RELIQUIA_AMPULHETA_S, RELIQUIA_BOCAL_MULT,
  RELIQUIA_APITO_DANO, RELIQUIA_APITO_MAX, RELIQUIA_BAQUETA_TOQUES, RELIQUIA_BOCAL_S, RELIQUIA_BRASA_MAX, RELIQUIA_BRASA_POR_S, RELIQUIA_CACO_S, RELIQUIA_CADERNETA_S, RELIQUIA_CONCHA, RELIQUIA_DADO_MULT,
  RELIQUIA_FIVELA_S, RELIQUIA_GUDE_CHEFE, RELIQUIA_LUVA_INIMIGOS, RELIQUIA_MALA_DANO, RELIQUIA_MUSICA_A_CADA_S, RELIQUIA_PORQUINHO_MULT, RELIQUIA_ROLHA_MULT, RELIQUIA_SAPATO_MONSTROS, RELIQUIA_TERCO_MAX_S, RELIQUIA_VELA_S,
} from '../config';
import type { DestinoId, EstiloId, ReliquiaId, Slot } from '../types';

/** De onde uma relíquia pode vir: os chefes de uma região, uma câmara, uma viagem ou a banca da mercadora. */
export type LugarId = `regiao${number}` | Slot | DestinoId | 'mercadora';

export interface LugarDef {
  id: LugarId;
  nome: string; // "Chefes do Porão Úmido"
  curto: string; // embaixo da figura, na estante
}

export interface ReliquiaDef {
  id: ReliquiaId;
  lugar: LugarId;
  /** Na mochila, conta como uma carta deste estilo. */
  estilo: EstiloId;
  nome: string;
  efeito: string;
  /** Com o que ela fica mais forte. */
  combina: string;
  historia: string;
}

const pct = (v: number) => `${Math.round(v * 100)}%`;
const num = (v: number) => decimal(v);

/** Na ordem da estante. */
export const LUGARES: LugarDef[] = [
  { id: 'regiao0', nome: 'Chefe do Porão Úmido', curto: 'Porão' },
  { id: 'regiao1', nome: 'Chefe dos Salões Esquecidos', curto: 'Salões' },
  { id: 'regiao2', nome: 'Chefes da Biblioteca Viva', curto: 'Biblioteca' },
  { id: 'regiao3', nome: 'Chefes da Forja Rubra', curto: 'Forja' },
  { id: 'regiao4', nome: 'Chefes do Céu Partido', curto: 'Céu' },
  { id: 'regiao5', nome: 'Chefes da Relojoaria Parada', curto: 'Relojoaria' },
  { id: 'regiao6', nome: 'Chefes do Mar de Dentro', curto: 'Mar' },
  { id: 'regiao7', nome: 'Chefes do Avesso', curto: 'Avesso' },
  { id: 'arma', nome: 'Câmara das armas', curto: 'Armas' },
  { id: 'armadura', nome: 'Câmara das armaduras', curto: 'Armaduras' },
  { id: 'amuleto', nome: 'Câmara dos amuletos', curto: 'Amuletos' },
  { id: 'rio', nome: 'Viagem ao Rio parado', curto: 'Rio' },
  { id: 'estrada', nome: 'Viagem à Estrada dos sineiros', curto: 'Estrada' },
  { id: 'vilas', nome: 'Viagem às Vilas mudas', curto: 'Vilas' },
  { id: 'mercadora', nome: 'Banca da Quitéria', curto: 'Quitéria' },
];

export const LUGAR_POR_ID = Object.fromEntries(LUGARES.map((l) => [l.id, l])) as Record<LugarId, LugarDef>;

/** Nunca trocar um id: eles vão no save. */
export const RELIQUIAS: ReliquiaDef[] = [
  // chefes, uma por região
  { id: 'vela', lugar: 'regiao0', estilo: 'coro', nome: 'Toco de vela', efeito: `Na primeira vez que o relógio do chefe zera, a luta continua por mais ${RELIQUIA_VELA_S} s com as habilidades prontas e o dobro do dano.`, combina: 'Coro inteiro e Mestre de coro', historia: 'Alguém desceu ao porão com uma vela só e ficou até o fim dela. Na parede, a fumaça desenhou a altura de uma pessoa sentada.' },
  { id: 'rolha', lugar: 'regiao1', estilo: 'coro', nome: 'Rolha de cera', efeito: `Ninguém usa habilidades. Em troca, o grupo bate ${num(RELIQUIA_ROLHA_MULT)} vezes mais forte.`, combina: 'Uníssono, Palmas e Sentinela', historia: 'No último baile, o porteiro tapou os ouvidos para não chorar com a valsa. Foi o único que não percebeu quando a música parou.' },
  { id: 'caderneta', lugar: 'regiao2', estilo: 'solo', nome: 'Caderneta de rondas', efeito: `Cada inimigo vencido adianta todas as habilidades em ${num(RELIQUIA_CADERNETA_S)} s.`, combina: 'Noite de gala e Bola de gude', historia: 'O vigia da biblioteca anotava tudo: "Duas da manhã, nada." A última linha diz "nada" também, só que com ponto de exclamação.' },
  { id: 'brasa', lugar: 'regiao3', estilo: 'coro', nome: 'Brasa teimosa', efeito: `O grupo entra na luta ${pct(RELIQUIA_BRASA_INICIO)} mais forte e cresce ${pct(RELIQUIA_BRASA_POR_S)} por segundo, até ${pct(RELIQUIA_BRASA_MAX)}.`, combina: 'Toco de vela e Coro inteiro', historia: 'A forja apagou há anos. Esta brasa não foi avisada. Os aprendizes a chamavam de Teresa e pediam licença antes de soprar.' },
  { id: 'vagalume', lugar: 'regiao4', estilo: 'feira', nome: 'Vaga-lume no pote', efeito: `Um em cada 12 monstros aparece dourado e paga 12 vezes mais. Depois de um dourado, outro vem em ${pct(RELIQUIA_VAGALUME_SEGUIDO)} das vezes.`, combina: 'Chuva de moedas e Dia de festa', historia: 'O pote tem furos na tampa, feitos com muito cuidado. Dentro há um bilhete com letra de criança: "Só até amanhã."' },
  { id: 'ampulheta', lugar: 'regiao5', estilo: 'compasso', nome: 'Ampulheta deitada', efeito: `Enquanto o chefe está atordoado, o relógio dele para, até ${RELIQUIA_AMPULHETA_S} s por luta. E interromper um golpe atordoa por mais tempo.`, combina: 'Mestre de coro e o dueto Chuva de vidro', historia: 'O relojoeiro deitou a ampulheta no dia em que a filha partiu. Disse que era para a areia descansar.' },
  { id: 'concha', lugar: 'regiao6', estilo: 'coro', nome: 'Concha que lembra', efeito: `Perder para um chefe não é do zero: ${pct(RELIQUIA_CONCHA)} do estrago continua nele na próxima tentativa.`, combina: 'qualquer chefe que cai por pouco', historia: 'Quem encosta o ouvido não escuta o mar. Escuta o último a tentar antes de você, e ele estava quase conseguindo.' },
  { id: 'sapato', lugar: 'regiao7', estilo: 'feira', nome: 'Sapato do avesso', efeito: `Até ${pct(RELIQUIA_SAPATO_ALCANCE)} do seu recorde, cada andar pede só ${RELIQUIA_SAPATO_MONSTROS} monstros.`, combina: 'uma subida nova, logo depois do Sino', historia: 'A sola está gasta por dentro. Quem o usou passou a vida subindo a escada pelo outro lado.' },

  // câmaras, duas por porta
  { id: 'baqueta', lugar: 'arma', estilo: 'compasso', nome: 'Baqueta lascada', efeito: `A cada ${RELIQUIA_BAQUETA_TOQUES} toques comuns, um vale como acerto no anel.`, combina: 'Dois tempos, Contratempo e Regência', historia: 'Uma lasca para cada ensaio. O baterista dizia que o ritmo mora no erro, e errava muito.' },
  { id: 'pedra', lugar: 'arma', estilo: 'feira', nome: 'Pedra de amolar', efeito: 'Chefes deixam sempre uma peça Épica ou melhor, na força do seu recorde. Monstros comuns não deixam mais nada.', combina: 'Caixinha do chefe e Gatuna', historia: 'O Amolador só parava para afiar a si mesmo. A pedra ainda está quente do lado que ele usava.' },
  { id: 'fivela', lugar: 'armadura', estilo: 'compasso', nome: 'Fivela polida', efeito: `Um golpe interrompido volta contra quem o deu: ${RELIQUIA_FIVELA_S} s de dano do grupo de uma vez.`, combina: 'Apito de briga', historia: 'Polida todas as noites, até virar espelho. O dono queria que o inimigo visse a própria cara antes de bater.' },
  { id: 'no', lugar: 'armadura', estilo: 'compasso', nome: 'Nó cego', efeito: 'A sequência de acertos não acaba com o tempo. Errar o anel tira só metade dela.', combina: 'Palmas e Bis', historia: 'Foi dado às pressas para segurar uma armadura. Já tentaram desatar com faca, com fogo e com jeito.' },
  { id: 'dado', lugar: 'amuleto', estilo: 'compasso', nome: 'Dado viciado', efeito: `O crítico sai metade das vezes, mas vale ${RELIQUIA_DADO_MULT} vezes o dano em vez de 3.`, combina: 'Nota certeira, Batedor e Palheta de osso', historia: 'O Penhorista ganhou este dado apostando com ele mesmo. Perdeu também, claro, mas isso ele não conta.' },
  { id: 'apito', lugar: 'amuleto', estilo: 'compasso', nome: 'Apito de briga', efeito: `O chefe tenta golpes bem mais vezes. Cada um que você interrompe deixa o grupo ${pct(RELIQUIA_APITO_DANO)} mais forte até o fim da luta, até ${pct(RELIQUIA_APITO_DANO * RELIQUIA_APITO_MAX)}.`, combina: 'Fivela polida e Ampulheta deitada', historia: 'Penhorado por um juiz de briga de galo que se arrependeu da profissão. Ele voltou para buscar. Faltou coragem na porta.' },

  // viagens, uma por herói
  { id: 'caco', lugar: 'rio', estilo: 'solo', nome: 'Caco de copo', efeito: `Com o Estilhaço de Lúcia no alvo, cada habilidade de outro herói causa mais ${RELIQUIA_CACO_S} s de dano.`, combina: 'Passa a vez e Vidreira', historia: 'Lúcia catou da margem o que sobrou do copo mais agudo. Diz que a nota continua ali, só ficou com quinas.' },
  { id: 'palheta', lugar: 'rio', estilo: 'solo', nome: 'Palheta de osso', efeito: 'Ravi entra em luta de chefe com a Nota certeira tocando, e ela só para quando o chefe cai.', combina: 'Dado viciado e Solista', historia: 'Presente do irmão de Ravi, talhada num inverno inteiro. No verso há um risco para cada corda que ele arrebentou aprendendo.' },
  { id: 'terco', lugar: 'estrada', estilo: 'coro', nome: 'Terço de sineiro', efeito: `O Coro de Tomé pode ser usado fora de chefes. Os segundos ficam guardados para o próximo que resistir, até ${RELIQUIA_TERCO_MAX_S} s.`, combina: 'Caderneta de rondas e Ampulheta deitada', historia: 'Os sineiros não contavam rezas, contavam badaladas. Este parou na conta de quarenta, e o fio continua.' },
  { id: 'talabarte', lugar: 'estrada', estilo: 'solo', nome: 'Talabarte dos quarenta', efeito: 'Enquanto o Rufar de Bruna toca, as habilidades dos outros heróis voltam quatro vezes mais rápido.', combina: 'Capitã e Sentinela', historia: 'A correia que segurava o tambor de Bruna. Quarenta nomes costurados por dentro, onde só ela sentia.' },
  { id: 'luva', lugar: 'vilas', estilo: 'feira', nome: 'Luva sem par', efeito: `O Dedo leve de Kira vale para os próximos ${RELIQUIA_LUVA_INIMIGOS} inimigos, em vez de um.`, combina: 'Gatuna e Preço alto', historia: 'Kira levou só uma de propósito. Achou que, assim, a dona saberia que foi sem querer. Agora procura a outra para devolver as duas.' },
  { id: 'bocal', lugar: 'vilas', estilo: 'solo', nome: 'Bocal amassado', efeito: `Nos últimos ${RELIQUIA_BOCAL_S} s do relógio do chefe, a Alvorada de Ícaro vale ${RELIQUIA_BOCAL_MULT} vezes mais. No automático, ele espera por esse momento.`, combina: 'Arauto e Toco de vela', historia: 'Um soldado guardou o bocal da trombeta que Ícaro largou no campo. "Pesava pouco", disse. "Achei que você ia querer de volta."' },

  // mercadora
  { id: 'porquinho', lugar: 'mercadora', estilo: 'feira', nome: 'Porquinho de barro', efeito: `Metade do ouro dos monstros fica guardada. Cada chefe vencido quebra o porquinho e devolve ${RELIQUIA_PORQUINHO_MULT} vezes o que havia nele, com alguns fragmentos.`, combina: 'Vaga-lume no pote e Preço alto', historia: 'Quitéria jura que ele já foi quebrado onze vezes. Ela mesma cola. Diz que o segredo é nunca perguntar o que tinha dentro.' },
  { id: 'musica', lugar: 'mercadora', estilo: 'solo', nome: 'Caixa de música', efeito: `A cada ${RELIQUIA_MUSICA_A_CADA_S} s de luta, toca sozinha a habilidade de um herói, sem gastar a espera dela.`, combina: 'Eco no palco e Rolha de cera', historia: 'Só toca quando ninguém está olhando para ela. Quitéria aprendeu a melodia de costas.' },
  { id: 'mala', lugar: 'mercadora', estilo: 'coro', nome: 'Mala vazia', efeito: `Cada herói em viagem deixa o grupo ${pct(RELIQUIA_MALA_DANO)} mais forte.`, combina: 'Caravana e três viagens ao mesmo tempo', historia: 'Ninguém viaja com a mala vazia. A pessoa que a deixou explicou: "É para trazer."' },
  { id: 'gude', lugar: 'mercadora', estilo: 'feira', nome: 'Bola de gude', efeito: `O dano que sobra de um golpe passa para o próximo inimigo e pode derrubar vários em fila. Em chefes, tira até ${pct(RELIQUIA_GUDE_CHEFE)} da vida.`, combina: 'Alvorada, Regência e Uníssono', historia: 'Um menino apostou a carroça inteira contra esta bolinha. Quitéria perdeu, e ele quis trocar por um passeio até a ponte.' },
];

export const RELIQUIA_POR_ID = Object.fromEntries(RELIQUIAS.map((r) => [r.id, r])) as Record<ReliquiaId, ReliquiaDef>;
