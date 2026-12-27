// O que dá para fazer agora e o que abre depois: um lugar só para quem perdeu o fio de tantos sistemas.
import { temCostume } from './costumes';
import { ANDAR_BANCADA, ANDAR_TIMBRES, ANDAR_CAMARAS, ANDAR_CONCERTOS, ANDAR_ENTRADA_DIRETA, INTERVALO_REGENTE,  ANDAR_MANHA, ANDAR_MERCADOR, ANDAR_PORTAS, ANDAR_PRESTIGIO, ANDAR_PROMOCAO, ANDAR_REFUNDIR, ANDAR_REGENTE, ANDAR_RELIQUIAS, ANDAR_TEATRO, ANDARES_DUETO, ANDARES_REFRAO_ESTREIA, ANDARES_SEGUNDA_FRASE, EXPEDICAO_ANDAR, RELIQUIAS_NA_MOCHILA, SEMANA_ANDAR } from './config';
import { camarasAbertas } from './camaras';
import { podePromover } from './classes';
import { NOS_ECO } from './data/arvore';
import { HEROI_POR_ID, IDS_HEROIS } from './data/herois';
import { INSTRUMENTOS } from './data/instrumentos';
import { CIDADES } from './data/cidades';
import { andarDaCidade, cidadeEsperando } from './estrada';
import { TEMAS } from './data/temas';
import { FRASE_POR_ID } from './data/frases';
import { FRASES_DAS_DUPLAS, PLATEIAS, plateiasJuntas } from './data/plateias';
import { REFLEXOS } from './data/reflexos';
import type { NomeIcone } from './data/icones';
import { NOME_MERCADORA } from './data/mercadora';
import { finalVisto } from './desafios';
import { podeEscolherDueto } from './duetos';
import { andarDoInstrumento } from './instrumentos';
import { equiparMelhores } from './equipar';
import { formatarNumero, formatarVezes } from './format';
import { horaDoSino } from './horaDoSino';
import { temMetalParaComprar } from './metal';
import { atende, pautaAberta, proximoConcerto } from './pauta';
import { podeComprarNo } from './partitura';
import { ecosAoPrestigiar, prestigioLiberado } from './prestigio';
import { escolhasPendentes } from './refroes';
import { minutoLiberado } from './reflexos';
import { podeRefundir } from './refundir';
import { nomeDaTorre, semanaAtual, semanaDe, semanaLiberada, torreDaSemana } from './semana';
import type { GameState } from './types';

export type AfazerId = 'minuto' | 'refrao' | 'viagem' | 'mercadora' | 'promocao' | 'dueto' | 'pecas' | 'reliquia' | 'partitura' | 'metal' | 'chaves' | 'sino' | 'fornalha' | 'semana' | 'concerto' | 'estrada';

export interface Afazer {
  id: AfazerId;
  icone: NomeIcone;
  titulo: string;
  texto: string;
  /** Falso para sugestões, que aparecem na lista mas não acendem o número do Diário. */
  conta: boolean;
}

/** Com menos chaves que isto, a câmara é só uma opção e não um recado. */
const CHAVES_JUNTAS = 3;

/** Tudo que espera a pessoa neste momento, do mais rápido de resolver ao mais demorado. */
export function afazeres(s: GameState, agora: number = Date.now()): Afazer[] {
  if (s.tentativa) return [];
  const r: Afazer[] = [];
  const por = (id: AfazerId, icone: NomeIcone, titulo: string, texto: string, conta = true) => r.push({ id, icone, titulo, texto, conta });

  if (minutoLiberado(s)) por('minuto', 'lua', 'Guardar o minuto', 'O Silêncio espera no alto da escada. Leva um minuto, sem tocar em nada.');
  if (escolhasPendentes(s) > 0) por('refrao', 'nota', 'Escolha um refrão', 'Três cartas esperam na mesa.');
  const voltaram = s.expedicoes.filter((e) => e.resta <= 0);
  if (voltaram.length > 0) por('viagem', 'bussola', voltaram.length === 1 ? `Receba ${HEROI_POR_ID[voltaram[0].heroi].nome}` : `Receba ${voltaram.length} viajantes`, 'Quem está de volta não luta até ser recebido.');
  if (s.mercador.visita && !s.mercador.visita.vista) por('mercadora', 'presente', `${NOME_MERCADORA} está na Vila`, 'Ela trouxe ofertas novas.');
  const promoviveis = IDS_HEROIS.filter((id) => podePromover(s, id));
  if (promoviveis.length > 0) por('promocao', 'coroa', promoviveis.length === 1 ? `${HEROI_POR_ID[promoviveis[0]].nome} pode ser promovido` : `${promoviveis.length} heróis podem ser promovidos`, 'A classe vale para sempre.');
  if (podeEscolherDueto(s)) por('dueto', 'nota', 'Forme um dueto', 'Há uma vaga livre para dois heróis tocarem juntos.');
  if (equiparMelhores(s) !== s) por('pecas', 'mochila', 'Há peça melhor na Mochila', 'O botão "Equipar melhores" resolve em um toque.');
  if (s.reliquias.usando.length < Math.min(RELIQUIAS_NA_MOCHILA, s.reliquias.achadas.length)) por('reliquia', 'cofre', 'Cabe mais uma relíquia', 'O grupo leva três, e há uma parada na estante.');
  if (NOS_ECO.some((n) => podeComprarNo(s, n.id))) por('partitura', 'eco', 'Gaste seus Ecos', 'Uma nota da partitura já cabe. Eco gasto continua valendo.');
  if (temMetalParaComprar(s)) por('metal', 'bronze', 'Gaste seu Bronze', 'Há uma melhoria da fundição ao alcance.');
  if (camarasAbertas(s) && s.camaras.chaves >= CHAVES_JUNTAS) por('chaves', 'chave', `Use suas ${s.camaras.chaves} chaves`, 'Cada vitória na câmara garante uma peça.');

  if (pautaAberta(s) && !s.musica.sozinha) {
    const { andar, plateia } = proximoConcerto(s);
    if (andar - s.andarAtual <= INTERVALO_REGENTE / 2 && !(temCostume(s, 'virafolha') ? s.musica.pautas : [s.musica.pautas[s.musica.ativa]]).some((p) => atende(plateia, p))) por('concerto', 'nota', `Prepare a música do andar ${andar}`, `${plateia.nome}: ${temCostume(s, 'virafolha') ? 'nenhuma das suas pautas' : 'sua pauta ainda não'} atende o pedido.`);
  }

  const cidade = cidadeEsperando(s);
  if (cidade) por('estrada', 'estrada', `Vá tocar em ${cidade.nome}`, `A cidade mandou carta. ${cidade.jeito} Uma noite leva uns seis minutos.`);

  if (podeRefundir(s)) por('fornalha', 'bronze', 'Refundir o Sino', 'A fornalha está acesa.', false);
  const ecos = ecosAoPrestigiar(s);
  const rende = `${ecos === 1 ? 'rende 1 Eco' : `rende ${formatarNumero(ecos, s.configuracoes.notacao)} Ecos`}`;
  const hora = horaDoSino(s);
  if (hora?.fase === 'boa') por('sino', 'sino', hora.cheio ? 'O Sino está no ponto' : 'Boa hora para tocar o Sino', `Recomeçar agora ${rende}${hora.vezes >= 1.1 ? `, ${formatarVezes(hora.vezes)} pela espera` : ''}.`);
  else if (!podeRefundir(s) && prestigioLiberado(s) && s.combate.voltaDano > 0) por('sino', 'sino', 'Tocar o Sino', `O grupo parou no chefe do andar ${s.andarAtual + 1}. Recomeçar agora ${rende}.`, false);
  const semana = semanaDe(agora);
  if (semanaLiberada(s) && semanaAtual(s, semana).tentativas === 0) por('semana', 'bandeira', 'Torre da semana', `${nomeDaTorre(torreDaSemana(semana))}, com um grupo emprestado.`, false);
  return r;
}

export interface Abertura {
  andar: number;
  icone: NomeIcone;
  nome: string;
  texto: string;
  /** Onde fica, para o aviso na hora em que abre. Vazio quando outro aviso já conta. */
  onde: string;
  /** Só existe para quem já viu o final da Regente. */
  depoisDoFinal?: boolean;
}


const TODAS: Abertura[] = [
  { andar: EXPEDICAO_ANDAR, icone: 'bussola', nome: 'Expedições', texto: 'Um herói viaja e volta com fragmentos.', onde: 'na Vila' },
  { andar: ANDARES_REFRAO_ESTREIA[0], icone: 'nota', nome: 'Refrões', texto: 'Cartas de bônus para você escolher.', onde: '' },
  { andar: ANDARES_DUETO[0], icone: 'nota', nome: 'Duetos', texto: 'Dois heróis tocam um golpe juntos.', onde: 'na aba Heróis' },
  { andar: ANDAR_PRESTIGIO, icone: 'sino', nome: 'Grande Sino', texto: 'Recomece do andar 1 com o grupo mais forte.', onde: 'na aba Sino' },
  { andar: ANDAR_RELIQUIAS, icone: 'cofre', nome: 'Relíquias', texto: 'Objetos que mudam uma regra para sempre.', onde: '' },
  { andar: ANDAR_BANCADA, icone: 'espadas', nome: 'Bancada', texto: 'Cinco peças paradas viram uma melhor.', onde: 'na Mochila' },
  { andar: ANDAR_TIMBRES, icone: 'nota', nome: 'Timbres', texto: 'Peças Épicas e Lendárias ganham um efeito próprio.', onde: 'na Bancada' },
  { andar: ANDAR_CAMARAS, icone: 'chave', nome: 'Câmaras de equipamento', texto: 'Três guardiões com peça garantida.', onde: '' },
  { andar: ANDARES_DUETO[1], icone: 'nota', nome: 'Segundo dueto', texto: 'Mais um par toca junto.', onde: 'na aba Heróis' },
  { andar: ANDAR_MERCADOR, icone: 'presente', nome: NOME_MERCADORA, texto: 'Uma mercadora passa a visitar a Vila.', onde: '' },
  { andar: SEMANA_ANDAR, icone: 'bandeira', nome: 'Praça', texto: 'Torre da semana, amigos e cartão da subida.', onde: 'na Vila' },
  { andar: ANDAR_PROMOCAO, icone: 'coroa', nome: 'Promoção dos heróis', texto: 'Com uma lembrança de viagem, o herói escolhe uma classe.', onde: 'na aba Heróis' },
  { andar: ANDAR_REGENTE, icone: 'eco', nome: 'A Regente', texto: 'Alguém espera lá em cima.', onde: '' },
  ...[4, 5, 6].map((i) => ({ andar: TEMAS[i - 1].ate + 1, icone: 'escada' as const, nome: TEMAS[i].nome, texto: `Uma região nova. ${TEMAS[i].regra?.nome ?? ''}.`, onde: '' })),
  { andar: ANDAR_REFUNDIR, icone: 'bronze', nome: 'Refundir o Sino', texto: 'Depois do final, um segundo recomeço.', onde: '' },
  { andar: ANDAR_PORTAS + 1, icone: 'escada', nome: 'Encruzilhadas', texto: 'Duas portas, e cada uma muda as regras.', onde: '' },
  { andar: ANDAR_TEATRO, icone: 'eco', nome: 'O pessoal do teatro', texto: 'Chefes que param a luta e esperam uma resposta.', onde: '' },
  { andar: ANDAR_MANHA + 1, icone: 'alvorada', nome: 'O Dia Seguinte', texto: 'Uma região nova, onde a noite da festa ainda não acabou.', onde: '' },
  ...INSTRUMENTOS.map((i) => ({ andar: andarDoInstrumento(i.heroi), icone: 'nota' as const, nome: i.nome, texto: `${i.guardiao.nome} guarda o instrumento de ${HEROI_POR_ID[i.heroi].nome}.`, onde: '' })),
  ...PLATEIAS.map((p, i) => ({ andar: ANDAR_CONCERTOS + i * INTERVALO_REGENTE, icone: 'nota' as const, nome: `Concerto: ${p.nome}`, texto: `Uma plateia com um pedido, e uma frase nova: ${FRASE_POR_ID[p.ensina[0]].nome}.`, onde: '' })),
  ...PLATEIAS.map((p, i) => ({ andar: ANDARES_SEGUNDA_FRASE[i], icone: 'nota' as const, nome: `Frase nova: ${FRASE_POR_ID[p.ensina[1]].nome}`, texto: 'Alguém do último concerto alcança o grupo para ensinar.', onde: '' })),
  ...FRASES_DAS_DUPLAS.map((f, i) => ({ andar: ANDAR_CONCERTOS + (PLATEIAS.length + i) * INTERVALO_REGENTE, icone: 'nota' as const, nome: `Concerto: ${plateiasJuntas(i).nome}`, texto: `Dois pedidos na mesma noite, e uma frase nova: ${FRASE_POR_ID[f].nome}.`, onde: '' })),
  { andar: ANDAR_ENTRADA_DIRETA + 1, icone: 'escada', nome: 'Entrada direta', texto: 'A subida pode pular o começo, com o ouro do caminho.', onde: 'na hora de tocar o Sino' },
  ...CIDADES.map((c, i) => ({ andar: andarDaCidade(c.id) + (i === 0 ? 1 : 0), icone: 'estrada' as const, nome: `A estrada: ${c.nome}`, texto: `${c.jeito} Três heróis tocam lá com uma música feita para a cidade.`, onde: '' })),
  ...REFLEXOS.map((r) => ({ andar: r.andar, icone: 'eco' as const, nome: r.chefe.nome, texto: 'Alguém do outro lado, com o mesmo rosto.', onde: '', depoisDoFinal: true })),
];

/** O que cada recorde abre, em ordem. */
export const ABERTURAS = TODAS.sort((a, b) => a.andar - b.andar);

export const recordeDe = (s: GameState): number => Math.max(s.andarMax, s.estatisticas.andarMaxHistorico);

/** A próxima novidade pela frente, ou null quando tudo já abriu. */
export function proximaAbertura(s: GameState): Abertura | null {
  return ABERTURAS.find((a) => a.andar > recordeDe(s) && (!a.depoisDoFinal || finalVisto(s))) ?? null;
}

/** Por quantos andares o botão da novidade espera por quem ainda não foi ver. */
const NOVIDADE_ANDARES = 14;

export type NovidadeId = 'duetos' | 'expedicoes' | 'camaras' | 'mercadora' | 'semana' | 'promocao' | 'estrada' | 'toada';

export interface Novidade {
  id: NovidadeId;
  icone: NomeIcone;
  nome: string;
}

const NOVIDADES: (Novidade & { andar: number; semPrazo?: boolean; usada: (s: GameState) => boolean })[] = [
  { id: 'duetos', icone: 'nota', nome: 'Duetos', andar: ANDARES_DUETO[0], usada: (s) => !podeEscolherDueto(s) },
  { id: 'expedicoes', icone: 'bussola', nome: 'Viagens', andar: EXPEDICAO_ANDAR, usada: (s) => s.expedicoes.length > 0 || s.estatisticas.expedicoes > 0 },
  { id: 'camaras', icone: 'chave', nome: 'Câmaras', andar: ANDAR_CAMARAS, usada: (s) => s.estatisticas.camaras > 0 || s.camaras.chaves === 0 },
  { id: 'mercadora', icone: 'presente', nome: NOME_MERCADORA, andar: ANDAR_MERCADOR, usada: (s) => !s.mercador.visita || s.mercador.visita.vista },
  { id: 'semana', icone: 'bandeira', nome: 'Praça', andar: SEMANA_ANDAR, usada: (s) => s.praca.semana.tentativas > 0 || s.praca.historico.length > 0 },
  // as lembranças levam horas: o botão aparece quando a primeira promoção estiver pronta, em qualquer andar
  { id: 'promocao', icone: 'coroa', nome: 'Promoção', andar: ANDAR_PROMOCAO, semPrazo: true, usada: (s) => IDS_HEROIS.some((id) => s.classes.caminho[id]) || !IDS_HEROIS.some((id) => podePromover(s, id)) },
  ...CIDADES.map((c) => ({ id: 'estrada' as const, icone: 'estrada' as const, nome: 'A estrada', andar: andarDaCidade(c.id), usada: (s: GameState) => cidadeEsperando(s)?.id !== c.id })),
];

// sempre o mesmo objeto: a tela compara por referência, e um novo a cada leitura a faria redesenhar sem parar
const ESCOLHA_DA_TOADA: Novidade = { id: 'toada', icone: 'tambor', nome: 'Toada' };

/** O que abriu há pouco e a pessoa ainda não experimentou: vira um botão na luta. A mais nova primeiro. */
export function novidadeNaTela(s: GameState): Novidade | null {
  if (s.tentativa || s.camaras.luta) return null;
  // a escolha da subida passa na frente do resto
  if (s.toada.mesa.length > 0) return ESCOLHA_DA_TOADA;
  const recorde = recordeDe(s);
  const cabem = NOVIDADES.filter((n) => recorde >= n.andar && (n.semPrazo || recorde - n.andar <= NOVIDADE_ANDARES) && !n.usada(s));
  return cabem.at(-1) ?? null;
}

/** As novidades que este avanço abriu e que ninguém mais anuncia. */
export function abriram(antes: GameState, depois: GameState): Abertura[] {
  if (antes.tentativa || depois.tentativa || antes.andarMax === depois.andarMax) return [];
  return ABERTURAS.filter((a) => a.onde !== '' && a.andar > recordeDe(antes) && a.andar <= recordeDe(depois));
}
