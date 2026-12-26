// Relíquias: objetos de quem viveu na torre e no vale antes do silêncio. Cada um muda uma regra do jogo.
import { decimal } from '../format';
import {
  DESPERTA_AMPULHETA_S, DESPERTA_APITO_MAX, DESPERTA_BAQUETA_TOQUES, DESPERTA_BOCAL_MULT, DESPERTA_BRASA_INICIO, DESPERTA_CACO_S, DESPERTA_CADERNETA_S, DESPERTA_CONCHA, DESPERTA_DADO_MULT, DESPERTA_FIVELA_S, DESPERTA_GUDE_CHEFE, DESPERTA_LUVA_INIMIGOS, DESPERTA_MALA_DANO, DESPERTA_MUSICA_A_CADA_S, DESPERTA_ROLHA_MULT, DESPERTA_SAPATO_ALCANCE, DESPERTA_TALABARTE_MULT, DESPERTA_TERCO_MAX_S, DESPERTA_VAGALUME_SEGUIDO, DESPERTA_VELA_DANO, RELIQUIA_TALABARTE_MULT,
  RELIQUIA_AMPULHETA_S, RELIQUIA_BOCAL_MULT,
  RELIQUIA_APITO_DANO, RELIQUIA_APITO_MAX, RELIQUIA_BAQUETA_TOQUES, RELIQUIA_BOCAL_S, RELIQUIA_BRASA_MAX, RELIQUIA_BRASA_POR_S, RELIQUIA_CACO_S, RELIQUIA_CADERNETA_S, RELIQUIA_CONCHA, RELIQUIA_DADO_MULT,
  RELIQUIA_FIVELA_S, RELIQUIA_GUDE_CHEFE, RELIQUIA_LUVA_INIMIGOS, RELIQUIA_MALA_DANO, RELIQUIA_MUSICA_A_CADA_S, RELIQUIA_PORQUINHO_MULT, RELIQUIA_ROLHA_MULT, RELIQUIA_SAPATO_MONSTROS, RELIQUIA_TERCO_MAX_S, RELIQUIA_VELA_S,
} from '../config';
import type { DestinoId, ReliquiaId, Slot } from '../types';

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
  nome: string;
  efeito: string;
  /** Com o que ela fica mais forte. */
  combina: string;
  historia: string;
  /** O que cumprir com o grupo levando a relíquia, e quantas vezes. */
  proeza: string;
  alvo: number;
  /** O que muda depois que ela desperta. */
  desperta: string;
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
  { id: 'vela', lugar: 'regiao0', nome: 'Toco de vela', efeito: `Na primeira vez que o relógio do chefe zera, a luta continua por mais ${RELIQUIA_VELA_S} s e todas as habilidades voltam prontas.`, combina: 'Coro inteiro e Mestre de coro', historia: 'Alguém desceu ao porão com uma vela só e ficou até o fim dela. Na parede, a fumaça desenhou a altura de uma pessoa sentada.', alvo: 5, proeza: 'Vença 5 chefes depois que o relógio zerou.', desperta: `Nesse tempo extra, o grupo bate ${DESPERTA_VELA_DANO} vezes mais forte.` },
  { id: 'rolha', lugar: 'regiao1', nome: 'Rolha de cera', efeito: `Ninguém usa habilidades. Em troca, o grupo bate ${num(RELIQUIA_ROLHA_MULT)} vezes mais forte.`, combina: 'Uníssono, Palmas e Sentinela', historia: 'No último baile, o porteiro tapou os ouvidos para não chorar com a valsa. Foi o único que não percebeu quando a música parou.', alvo: 30, proeza: 'Vença 30 chefes levando a rolha.', desperta: `O grupo bate ${num(DESPERTA_ROLHA_MULT)} vezes mais forte, em vez de ${num(RELIQUIA_ROLHA_MULT)}.` },
  { id: 'caderneta', lugar: 'regiao2', nome: 'Caderneta de rondas', efeito: `Cada inimigo vencido adianta todas as habilidades em ${num(RELIQUIA_CADERNETA_S)} s.`, combina: 'Noite de gala e Bola de gude', historia: 'O vigia da biblioteca anotava tudo: "Duas da manhã, nada." A última linha diz "nada" também, só que com ponto de exclamação.', alvo: 1500, proeza: 'Vença 1.500 inimigos levando a caderneta.', desperta: `Cada inimigo adianta ${num(DESPERTA_CADERNETA_S)} s, em vez de ${num(RELIQUIA_CADERNETA_S)} s.` },
  { id: 'brasa', lugar: 'regiao3', nome: 'Brasa teimosa', efeito: `O grupo bate ${pct(RELIQUIA_BRASA_POR_S)} mais forte a cada segundo contra o mesmo inimigo, até ${pct(RELIQUIA_BRASA_MAX)}.`, combina: 'Toco de vela e Coro inteiro', historia: 'A forja apagou há anos. Esta brasa não foi avisada. Os aprendizes a chamavam de Teresa e pediam licença antes de soprar.', alvo: 10, proeza: 'Vença 10 inimigos com a brasa no máximo.', desperta: `O grupo já entra na luta com ${pct(DESPERTA_BRASA_INICIO)} a mais de dano.` },
  { id: 'vagalume', lugar: 'regiao4', nome: 'Vaga-lume no pote', efeito: 'Um em cada 12 monstros aparece dourado e paga 12 vezes mais. Depois de um dourado, metade das vezes vem outro.', combina: 'Chuva de moedas e Dia de festa', historia: 'O pote tem furos na tampa, feitos com muito cuidado. Dentro há um bilhete com letra de criança: "Só até amanhã."', alvo: 100, proeza: 'Vença 100 monstros dourados levando o pote.', desperta: `Depois de um dourado vem outro em ${pct(DESPERTA_VAGALUME_SEGUIDO)} das vezes, em vez de metade.` },
  { id: 'ampulheta', lugar: 'regiao5', nome: 'Ampulheta deitada', efeito: `Enquanto o chefe está atordoado, o relógio dele para, até ${RELIQUIA_AMPULHETA_S} s por luta. E interromper um golpe atordoa por mais tempo.`, combina: 'Mestre de coro e o dueto Chuva de vidro', historia: 'O relojoeiro deitou a ampulheta no dia em que a filha partiu. Disse que era para a areia descansar.', alvo: 120, proeza: 'Pare o relógio dos chefes por 120 s, somando as lutas.', desperta: `O relógio pode parar até ${DESPERTA_AMPULHETA_S} s por luta, em vez de ${RELIQUIA_AMPULHETA_S} s.` },
  { id: 'concha', lugar: 'regiao6', nome: 'Concha que lembra', efeito: `Perder para um chefe não é do zero: ${pct(RELIQUIA_CONCHA)} do estrago continua nele na próxima tentativa.`, combina: 'qualquer chefe que cai por pouco', historia: 'Quem encosta o ouvido não escuta o mar. Escuta o último a tentar antes de você, e ele estava quase conseguindo.', alvo: 5, proeza: 'Vença 5 chefes que já tinham vencido o grupo.', desperta: `${pct(DESPERTA_CONCHA)} do estrago continua no chefe, em vez de ${pct(RELIQUIA_CONCHA)}.` },
  { id: 'sapato', lugar: 'regiao7', nome: 'Sapato do avesso', efeito: `Até a metade do seu recorde, cada andar pede só ${RELIQUIA_SAPATO_MONSTROS} monstros.`, combina: 'uma subida nova, logo depois do Sino', historia: 'A sola está gasta por dentro. Quem o usou passou a vida subindo a escada pelo outro lado.', alvo: 200, proeza: 'Passe 200 andares com o sapato valendo.', desperta: `Vale até ${pct(DESPERTA_SAPATO_ALCANCE)} do seu recorde, em vez da metade.` },

  // câmaras, duas por porta
  { id: 'baqueta', lugar: 'arma', nome: 'Baqueta lascada', efeito: `A cada ${RELIQUIA_BAQUETA_TOQUES} toques comuns, um vale como acerto no anel.`, combina: 'Dois tempos, Contratempo e Regência', historia: 'Uma lasca para cada ensaio. O baterista dizia que o ritmo mora no erro, e errava muito.', alvo: 100, proeza: 'Faça a baqueta acertar o anel 100 vezes.', desperta: `O acerto vem a cada ${DESPERTA_BAQUETA_TOQUES} toques, em vez de ${RELIQUIA_BAQUETA_TOQUES}.` },
  { id: 'pedra', lugar: 'arma', nome: 'Pedra de amolar', efeito: 'Chefes deixam sempre uma peça Épica ou melhor. Monstros comuns não deixam mais nada.', combina: 'Caixinha do chefe e Gatuna', historia: 'O Amolador só parava para afiar a si mesmo. A pedra ainda está quente do lado que ele usava.', alvo: 40, proeza: 'Vença 40 chefes levando a pedra.', desperta: 'As peças dos chefes nascem na força do seu recorde, em qualquer andar.' },
  { id: 'fivela', lugar: 'armadura', nome: 'Fivela polida', efeito: `Um golpe interrompido volta contra quem o deu: ${RELIQUIA_FIVELA_S} s de dano do grupo de uma vez.`, combina: 'Apito de briga', historia: 'Polida todas as noites, até virar espelho. O dono queria que o inimigo visse a própria cara antes de bater.', alvo: 30, proeza: 'Interrompa 30 golpes levando a fivela.', desperta: `O golpe devolvido vale ${DESPERTA_FIVELA_S} s de dano, em vez de ${RELIQUIA_FIVELA_S} s.` },
  { id: 'no', lugar: 'armadura', nome: 'Nó cego', efeito: 'A sequência de acertos não acaba com o tempo. Só errar o anel a desfaz.', combina: 'Palmas e Bis', historia: 'Foi dado às pressas para segurar uma armadura. Já tentaram desatar com faca, com fogo e com jeito.', alvo: 300, proeza: 'Acerte o anel 300 vezes levando o nó.', desperta: 'Errar o anel tira só metade da sequência.' },
  { id: 'dado', lugar: 'amuleto', nome: 'Dado viciado', efeito: `O crítico sai metade das vezes, mas vale ${RELIQUIA_DADO_MULT} vezes o dano em vez de 3.`, combina: 'Nota certeira, Batedor e Palheta de osso', historia: 'O Penhorista ganhou este dado apostando com ele mesmo. Perdeu também, claro, mas isso ele não conta.', alvo: 200, proeza: 'Acerte 200 críticos com toques comuns.', desperta: `O crítico vale ${DESPERTA_DADO_MULT} vezes o dano, em vez de ${RELIQUIA_DADO_MULT}.` },
  { id: 'apito', lugar: 'amuleto', nome: 'Apito de briga', efeito: `O chefe tenta golpes bem mais vezes. Cada um que você interrompe deixa o grupo ${pct(RELIQUIA_APITO_DANO)} mais forte até o fim da luta, até ${pct(RELIQUIA_APITO_DANO * RELIQUIA_APITO_MAX)}.`, combina: 'Fivela polida e Ampulheta deitada', historia: 'Penhorado por um juiz de briga de galo que se arrependeu da profissão. Ele voltou para buscar. Faltou coragem na porta.', alvo: 5, proeza: 'Interrompa 7 golpes na mesma luta, em 5 lutas.', desperta: `A força chega a ${pct(RELIQUIA_APITO_DANO * DESPERTA_APITO_MAX)}, em vez de ${pct(RELIQUIA_APITO_DANO * RELIQUIA_APITO_MAX)}.` },

  // viagens, uma por herói
  { id: 'caco', lugar: 'rio', nome: 'Caco de copo', efeito: `Com o Estilhaço de Lúcia no alvo, cada habilidade de outro herói causa mais ${RELIQUIA_CACO_S} s de dano.`, combina: 'Passa a vez e Vidreira', historia: 'Lúcia catou da margem o que sobrou do copo mais agudo. Diz que a nota continua ali, só ficou com quinas.', alvo: 60, proeza: 'Use 60 habilidades de outros heróis com o Estilhaço no alvo.', desperta: `Cada uma causa mais ${DESPERTA_CACO_S} s de dano, em vez de ${RELIQUIA_CACO_S} s.` },
  { id: 'palheta', lugar: 'rio', nome: 'Palheta de osso', efeito: 'Em luta de chefe, a Nota certeira de Ravi não acaba. Ela só para quando o chefe cai.', combina: 'Dado viciado e Solista', historia: 'Presente do irmão de Ravi, talhada num inverno inteiro. No verso há um risco para cada corda que ele arrebentou aprendendo.', alvo: 20, proeza: 'Vença 20 chefes com a Nota certeira tocando.', desperta: 'Ravi já entra em luta de chefe com a Nota certeira tocando.' },
  { id: 'terco', lugar: 'estrada', nome: 'Terço de sineiro', efeito: `O Coro de Tomé pode ser usado fora de chefes. Os segundos ficam guardados para o próximo que resistir, até ${RELIQUIA_TERCO_MAX_S} s.`, combina: 'Caderneta de rondas e Ampulheta deitada', historia: 'Os sineiros não contavam rezas, contavam badaladas. Este parou na conta de quarenta, e o fio continua.', alvo: 200, proeza: 'Guarde 200 s de Coro, somando as subidas.', desperta: `Guarda até ${DESPERTA_TERCO_MAX_S} s, em vez de ${RELIQUIA_TERCO_MAX_S} s.` },
  { id: 'talabarte', lugar: 'estrada', nome: 'Talabarte dos quarenta', efeito: 'Enquanto o Rufar de Bruna toca, as habilidades dos outros heróis voltam três vezes mais rápido.', combina: 'Capitã e Sentinela', historia: 'A correia que segurava o tambor de Bruna. Quarenta nomes costurados por dentro, onde só ela sentia.', alvo: 60, proeza: 'Use 60 habilidades de outros heróis durante o Rufar.', desperta: `As habilidades voltam ${DESPERTA_TALABARTE_MULT} vezes mais rápido, em vez de ${RELIQUIA_TALABARTE_MULT}.` },
  { id: 'luva', lugar: 'vilas', nome: 'Luva sem par', efeito: `O Dedo leve de Kira vale para os próximos ${RELIQUIA_LUVA_INIMIGOS} inimigos, em vez de um.`, combina: 'Gatuna e Preço alto', historia: 'Kira levou só uma de propósito. Achou que, assim, a dona saberia que foi sem querer. Agora procura a outra para devolver as duas.', alvo: 100, proeza: 'Vença 100 inimigos com o Dedo leve valendo.', desperta: `O Dedo leve vale para ${DESPERTA_LUVA_INIMIGOS} inimigos, em vez de ${RELIQUIA_LUVA_INIMIGOS}.` },
  { id: 'bocal', lugar: 'vilas', nome: 'Bocal amassado', efeito: `Nos últimos ${RELIQUIA_BOCAL_S} s do relógio do chefe, a Alvorada de Ícaro vale ${RELIQUIA_BOCAL_MULT} vezes mais. No automático, ele espera por esse momento.`, combina: 'Arauto e Toco de vela', historia: 'Um soldado guardou o bocal da trombeta que Ícaro largou no campo. "Pesava pouco", disse. "Achei que você ia querer de volta."', alvo: 10, proeza: 'Toque a Alvorada 10 vezes no fim do relógio do chefe.', desperta: `Nessa hora a Alvorada vale ${DESPERTA_BOCAL_MULT} vezes mais, em vez de ${RELIQUIA_BOCAL_MULT}.` },

  // mercadora
  { id: 'porquinho', lugar: 'mercadora', nome: 'Porquinho de barro', efeito: `Metade do ouro dos monstros fica guardada. Cada chefe vencido quebra o porquinho e devolve ${RELIQUIA_PORQUINHO_MULT} vezes o que havia nele.`, combina: 'Vaga-lume no pote e Preço alto', historia: 'Quitéria jura que ele já foi quebrado onze vezes. Ela mesma cola. Diz que o segredo é nunca perguntar o que tinha dentro.', alvo: 20, proeza: 'Quebre o porquinho em 20 chefes.', desperta: 'Cada chefe que o quebra também deixa fragmentos, e mais conforme o andar.' },
  { id: 'musica', lugar: 'mercadora', nome: 'Caixa de música', efeito: `A cada ${RELIQUIA_MUSICA_A_CADA_S} s de luta, toca sozinha a habilidade de um herói, sem gastar a espera dela.`, combina: 'Eco no palco e Rolha de cera', historia: 'Só toca quando ninguém está olhando para ela. Quitéria aprendeu a melodia de costas.', alvo: 100, proeza: 'Deixe a caixa tocar 100 vezes.', desperta: `Ela toca a cada ${DESPERTA_MUSICA_A_CADA_S} s, em vez de ${RELIQUIA_MUSICA_A_CADA_S} s.` },
  { id: 'mala', lugar: 'mercadora', nome: 'Mala vazia', efeito: `Cada herói em viagem deixa o grupo ${pct(RELIQUIA_MALA_DANO)} mais forte.`, combina: 'Caravana e três viagens ao mesmo tempo', historia: 'Ninguém viaja com a mala vazia. A pessoa que a deixou explicou: "É para trazer."', alvo: 8, proeza: 'Receba 8 viagens completas levando a mala.', desperta: `Cada herói em viagem vale ${pct(DESPERTA_MALA_DANO)}, em vez de ${pct(RELIQUIA_MALA_DANO)}.` },
  { id: 'gude', lugar: 'mercadora', nome: 'Bola de gude', efeito: `O dano que sobra de um golpe passa para o próximo inimigo e pode derrubar vários em fila. Em chefes, tira até ${pct(RELIQUIA_GUDE_CHEFE)} da vida.`, combina: 'Alvorada, Regência e Uníssono', historia: 'Um menino apostou a carroça inteira contra esta bolinha. Quitéria perdeu, e ele quis trocar por um passeio até a ponte.', alvo: 100, proeza: 'Derrube 100 inimigos só com o dano que sobrou.', desperta: `Em chefes, tira até ${pct(DESPERTA_GUDE_CHEFE)} da vida, em vez de ${pct(RELIQUIA_GUDE_CHEFE)}.` },
];

export const RELIQUIA_POR_ID = Object.fromEntries(RELIQUIAS.map((r) => [r.id, r])) as Record<ReliquiaId, ReliquiaDef>;
