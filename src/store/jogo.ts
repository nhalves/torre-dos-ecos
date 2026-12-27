import { falaDoSino } from '../game/sinos';
import { create } from 'zustand';
import { useAjuda } from './ajuda';
import { comprarConstrucao } from '../game/acampamento';
import { abriram } from '../game/agora';
import { alternarAutoSubir, desafiarChefe, escolherPorta, mudarAndar, tocarInimigo, tocarSino, usarHabilidade } from '../game/combate';
import { agoraS, desvioDoAnel } from '../audio/relogio';
import { promover, trocarCaminho } from '../game/classes';
import { compassoAtivo, julgarToque } from '../game/compasso';
import { escolherRefrao, escolherSozinho, trocarOferta } from '../game/refroes';
import { INSTRUMENTO_POR_HEROI } from '../game/data/instrumentos';
import { PORTA_POR_ID } from '../game/data/portas';
import { esperarDeNovo, preferirPorta } from '../game/portas';
import { REFLEXO_POR_HEROI } from '../game/data/reflexos';
import { guardarMinuto, minutoLiberado } from '../game/reflexos';
import { proezaAtual } from '../game/proezas';
import { ICONE_PREMIO } from '../game/premios';
import { adaptarPauta, concertoAtual, escolherPauta, escreverPauta, pautaAberta, plateiaDoAndar, preferirEntrada, proximoConcerto } from '../game/pauta';
import { cidadeAberta, prepararCidade } from '../game/estrada';
import { festejar } from '../game/data/festa';
import { CIDADES } from '../game/data/cidades';
import { FRASE_POR_ID } from '../game/data/frases';
import { ESTILO_POR_ID, REFRAO_POR_ID } from '../game/data/refroes';
import { RELIQUIA_POR_ID } from '../game/data/reliquias';
import { levarReliquia, verReliquia } from '../game/reliquias';
import { CENA_POR_ID, recolherMemoria } from '../game/memorias';
import { DUETO_POR_ID } from '../game/data/duetos';
import { alternarDueto } from '../game/duetos';
import { DESAFIO_POR_ID } from '../game/data/desafios';
import { desistirDoDesafio, finalVisto, proximaMeta } from '../game/desafios';
import { enviarExpedicao, receberExpedicao } from '../game/expedicoes';
import { DESTINO_POR_ID } from '../game/data/viagens';
import { HEROI_POR_ID } from '../game/data/herois';
import { equiparMelhores } from '../game/equipar';
import { calcularDPS, comprarNiveisHeroi } from '../game/herois';
import { comprarSugestao, melhorCompra } from '../game/sugestao';
import { desequipar, desmontar, desmontarRaridade, equipar, marcarItensVistos, melhorar } from '../game/itens';
import { NOMES_RARIDADE, nomeDaPeca } from '../game/data/itens';
import { RARIDADES, BONUS_PROEZA, INVENTARIO_MAX, OFFLINE_MIN_S_JANELA, SEMANA_TENTATIVA_S, VOLTA_COM_JANELA_S } from '../game/config';
import { aplicarGanhosOffline, calcularGanhosOffline, tempoFora, type GanhosOffline } from '../game/offline';
import { comprarNo, janelaDoCompasso, refazerPartitura } from '../game/partitura';
import { baterCompasso, camarasAbertas, entrarNaCamara, repetirCamara, sairDaCamara } from '../game/camaras';
import { bancadaAberta, fundir, type Fusao, type RaridadeFundivel } from '../game/bancada';
import { chamarMercador, comprarChave, comprarPeca, comprarReliquia, encomendar, trocarEpicas, trocarPecaDaBanca, verMercador } from '../game/mercador';
import { NOME_MERCADORA } from '../game/data/mercadora';
import { ecosAoPrestigiar, forcaDoSino, prestigiar } from '../game/prestigio';
import { atualizarProgresso } from '../game/progresso';
import { CONQUISTA_POR_ID } from '../game/data/conquistas';
import { chamarAmigo, limparNome, novoIdDePraca, receberAmigo, tirarAmigo, type ResultadoDeAmigo } from '../game/amigos';
import { criarTentativa, guardarTentativa, semanaAtual, semanaDe, semanaLiberada } from '../game/semana';
import { comprarMetal } from '../game/metal';
import { podeRefundir, refundir } from '../game/refundir';
import { formatarNumero, formatarTempo, formatarGanho } from '../game/format';
import { tick } from '../game/tick';
import { comecando } from '../game/licoes';
import { aceitarCanja, conviteDaCanja, terminarCanja } from '../game/canja';
import { TOADA_POR_ID } from '../game/data/toadas';
import { escolherToada, toadaSozinha } from '../game/toadas';
import { CLASSE_POR_ID } from '../game/data/classes';
import type { Casa, CidadeId, ClasseId, ConstrucaoId, DesafioId, DestinoId, DuetoId, EstiloId, EventoJogo, GameState, HeroiId, Item, MetalId, ModoCompra, NoEcoId, PortaId, Raridade, RefraoId, ReliquiaId, Ritmo, Slot, TipoPorta, ToadaId } from '../game/types';
import { criarEstadoInicial } from '../game/estado';
import { exportarBase64, importarBase64 } from '../game/save';
import { CENA_DA_VOLTA } from '../game/data/cenas-estrada';
import type { Configuracoes } from '../game/types';
import type { NomeIcone } from '../game/data/icones';
import { PODE_BAIXAR } from '../pwa';
import { emitir } from './eventos';
import { mudarPreferencias, usePreferencias } from './preferencias';
import { baixarTexto, gravarSave, guardarAntesDeImportar, lerSave } from './persistencia';

export type Aba = 'torre' | 'herois' | 'vila' | 'mochila' | 'sino';

export type PainelAberto = 'toadas' | 'bancada' | 'camaras' | 'mercador' | 'desafios' | 'metal' | 'refroes' | 'encruzilhadas' | 'reliquias' | 'praca' | 'expedicoes' | 'diario' | 'mapa' | 'pauta' | 'estrada' | 'configuracoes' | 'dev';

/** Texto de história aberto por cima do jogo. */
export interface Leitura {
  tipo: 'abertura' | 'memoria' | 'cena' | 'lembranca' | 'voz' | 'final' | 'reliquia' | 'instrumento' | 'reflexo' | 'minuto' | 'concerto' | 'segundaFrase' | 'praca' | 'margem' | 'festa';
  id: string;
}

export interface Toast {
  id: number;
  texto: string;
  tipo: 'info' | 'bom' | 'raro' | 'ruim';
  icone?: NomeIcone;
  /** Avisos do mesmo grupo que se acumulam na fila viram um resumo só. */
  grupo?: GrupoAviso;
  quantos: number;
}

export type GrupoAviso = 'conquista' | 'missao' | 'item';

const RESUMO: Record<GrupoAviso, (n: number) => string> = {
  conquista: (n) => `${n} conquistas novas: +${n}% de dano`,
  missao: (n) => `${n} missões concluídas`,
  item: (n) => `${n} peças especiais encontradas`,
};
export const DURACAO_AVISO_MS = 2600;

export type ResultadoDeCamara = Extract<EventoJogo, { tipo: 'camaraVencida' | 'camaraPerdida' }>;

/** O que uma tentativa na torre da semana deixou, para a tela do fim. */
export interface FimDeTentativa {
  semana: number;
  segundos: number; // que a subida durou
  andar: number;
  melhorAntes: number;
  recorde: boolean;
  metas: number; // cumpridas ao todo
  metasNovas: number;
  fragmentos: number;
  peca: Item | null;
  ouro: number; // que o grupo de verdade juntou enquanto isso
}

export type AbaPraca = 'semana' | 'amigos' | 'cartao';

interface StoreJogo {
  estado: GameState;
  /** O jogo de verdade, guardado enquanto uma tentativa da torre da semana ocupa `estado`. */
  guardado: GameState | null;
  abaPraca: AbaPraca;
  abrirPraca: (aba?: AbaPraca) => void;
  entrarNaSemana: () => void;
  sairDaSemana: () => void;
  fimDeTentativa: FimDeTentativa | null;
  fecharFim: () => void;
  mudarNome: (nome: string) => void;
  receberAmigo: (texto: string) => ResultadoDeAmigo;
  tirarAmigo: (id: string) => void;
  chamarAmigo: (id: string) => void;
  aba: Aba;
  toasts: Toast[];
  novidadesDiario: boolean;
  painel: PainelAberto | null;
  /** Os painéis por onde a pessoa passou até chegar ao que está aberto. */
  trilha: PainelAberto[];
  voltarPainel: () => void;
  abrirPainel: (p: PainelAberto) => void;
  fecharPainel: () => void;
  leitura: Leitura | null;
  ler: (l: Leitura) => void;
  /** Leituras que esperam a aberta terminar. */
  filaLeitura: Leitura[];
  /** Abre agora, ou assim que a leitura aberta fechar. */
  lerDepois: (l: Leitura) => void;
  fecharLeitura: () => void;
  /** Mostra uma conversa e a guarda no Diário. */
  verCena: (id: string) => void;
  /** Lembra o trio e a pauta de uma cidade. */
  prepararCidade: (cidade: CidadeId, trio: HeroiId[], casas: Casa[]) => void;
  /** A outra margem já respondeu: a Vila passa a tocar a música dela. */
  ouvirMargem: () => void;
  /** Qual das duas músicas a Vila toca. */
  tocarNaPraca: (qual: 'nossa' | 'delas') => void;
  /** O que uma noite na estrada deixou. */
  guardarViagem: (estado: GameState) => void;
  /** O minuto inteiro passou. */
  guardarMinuto: () => void;
  /** As doze badaladas da festa: o final da história. */
  festejar: () => void;
  /** Entra por uma das duas portas da encruzilhada. */
  atravessar: (id: PortaId) => void;
  preferirPorta: (tipo: TipoPorta | '', direto: boolean) => void;
  /** Escreve um compasso (ou a pauta toda) em uma das pautas guardadas. */
  escreverPauta: (qual: number, casas: Casa[]) => void;
  escolherPauta: (qual: number | 'grupo') => void;
  /** Muda a pauta que toca para o pedido do próximo concerto. A de antes fica guardada para desfazer. */
  adaptarPauta: () => void;
  pautaAntes: { qual: number; casas: Casa[] } | null;
  desfazerPauta: () => void;
  preferirEntrada: (direto: boolean) => void;
  recolherMemoria: () => void;
  tocarSino: (sino: number) => void;
  enviarExpedicao: (destino: DestinoId, heroi: HeroiId) => void;
  receberExpedicao: (destino: DestinoId) => void;
  escolherRefrao: (id: RefraoId) => void;
  trocarOferta: () => void;
  /** Estilo que o grupo escolhe sozinho; vazio devolve a escolha à pessoa. */
  escolherSozinho: (estilo: EstiloId | '') => void;
  /** Relíquia com a ficha aberta; null mostra a estante. */
  reliquiaAberta: ReliquiaId | null;
  escolherToada: (id: ToadaId) => void;
  toadaSozinha: (sozinho: boolean) => void;
  /** A luta espera enquanto a pessoa toca com um herói. */
  emCanja: boolean;
  /** Aceita o convite que está na tela e devolve quem convidou. */
  aceitarCanja: () => HeroiId | null;
  terminarCanja: (heroi: HeroiId, parte: number) => Extract<EventoJogo, { tipo: 'canja' }> | null;
  olharReliquia: (id: ReliquiaId | null) => void;
  verReliquia: (id: ReliquiaId) => void;
  levarReliquia: (id: ReliquiaId, sai?: ReliquiaId) => void;
  portaEscolhida: Slot | null;
  escolherPorta: (porta: Slot) => void;
  resultadoCamara: ResultadoDeCamara | null;
  fecharResultado: () => void;
  entrarNaCamara: (porta: Slot, nivel: number) => void;
  sairDaCamara: () => void;
  repetirCamara: (porta: Slot, nivel: number) => void;
  /** O anel fechou: o guardião bate, se for a vez dele. */
  baterCamara: () => void;
  /** Peça que acabou de sair da banca, para mostrar e equipar. */
  pecaComprada: Item | null;
  abrirMercador: () => void;
  chamarMercador: () => void;
  encomendar: (tipo: Slot | '') => void;
  /** O que saiu da bancada desde que ela foi aberta. */
  fusao: Fusao | null;
  abrirBancada: () => void;
  fundir: (r: RaridadeFundivel | 'tudo', tipo: Slot | '') => void;
  comprarDoMercador: (oferta: 'peca' | 'outra' | 'reserva' | 'chave' | 'chaveFragmentos' | 'reliquia' | Slot) => void;
  /** Quem acabou de ser promovido, para a cerimônia. */
  promovido: ClasseId | null;
  fecharPromocao: () => void;
  promover: (classe: ClasseId) => void;
  trocarCaminho: (classe: ClasseId) => void;
  animandoPrestigio: boolean;
  /** O que a Regente diz neste toque do Sino, e quanto tempo a cena espera pela leitura. */
  falaDoToque: { texto: string; quem: string; duraMs: number; ganho: string } | null;
  /** Fecha a cena do Sino antes da hora, depois que a subida nova já começou. */
  terminarToque: () => void;
  prestigiar: (desafio?: DesafioId) => void;
  /** Bronze ganho enquanto a cena da fundição está na tela; null fora dela. */
  fundindo: number | null;
  refundir: () => void;
  comprarMetal: (id: MetalId) => void;
  desistirDoDesafio: () => void;
  comprarNo: (id: NoEcoId) => void;
  alternarDueto: (id: DuetoId) => void;
  refazerPartitura: () => void;
  ganhosOffline: GanhosOffline | null;
  /** Recebe o ouro e quem voltou de viagem. `reenviar`: os mesmos partem de novo para o mesmo lugar. */
  coletarOffline: (reenviar?: boolean) => void;
  voltarDeAusencia: (segundos: number) => void;
  modoCompra: ModoCompra;
  setModoCompra: (m: ModoCompra) => void;
  comprarConstrucao: (id: ConstrucaoId) => void;
  comprarHeroi: (id: HeroiId) => void;
  /** Ligado sozinho quando o aparelho não dá conta dos efeitos (não vai para o save). */
  aparelhoLento: boolean;
  marcarAparelhoLento: () => void;
  /** `ritmo`: como o toque caiu no anel (só vale se o anel estiver na tela). */
  tocar: (ritmo?: Ritmo) => { dano: number; critico: boolean; ritmo: Ritmo };
  usarHabilidade: (id: HeroiId) => void;
  alternarAutoSubir: () => void;
  desafiarChefe: () => void;
  mudarAndar: (delta: number) => void;
  irParaAndar: (andar: number) => void;
  comprarMelhor: () => void;
  equiparMelhores: () => void;
  equipar: (itemId: string, heroi: HeroiId) => void;
  desequipar: (heroi: HeroiId, slot: Slot) => void;
  desmontar: (itemId: string) => void;
  desmontarRaridade: (r: Raridade) => void;
  melhorar: (itemId: string, tudo?: boolean) => void;
  marcarItensVistos: () => void;
  setAba: (aba: Aba) => void;
  velocidade: number;
  setVelocidade: (v: number) => void;
  devAplicar: (fn: (e: GameState) => GameState) => void;
  setConfig: (c: Partial<Configuracoes>) => void;
  importarSave: (codigo: string) => boolean;
  /** Volta a uma cópia guardada neste aparelho. O progresso de agora fica guardado como o de antes da troca. */
  voltarACopia: (estado: GameState) => void;
  baixarBackup: () => void;
  conviteVisto: () => void;
  apagarProgresso: () => void;
  avancar: (dt: number, lutaParada?: boolean) => void;
  salvar: () => void;
  avisar: (texto: string, tipo?: Toast['tipo'], extra?: { icone?: NomeIcone; grupo?: GrupoAviso }) => void;
  removerToast: (id: number) => void;
  /** O nome de uma região nova está na tela: os avisos esperam ele sair. */
  anunciando: boolean;
  anunciar: (anunciando: boolean) => void;
}

let proximoToast = 1;
let avisouMochila = 0;

const inicial = lerSave();
const ganhosIniciais = inicial.novo ? null : calcularGanhosOffline(inicial.estado, tempoFora(Date.now(), inicial.estado.ultimoSave));

const ABERTURA: Leitura = { tipo: 'abertura', id: 'abertura' };
let relogioDoToque = 0;
let aoTerminarToque: (() => void) | null = null;

/** Conversas e vozes não interrompem quem está em outra tela: esperam a luta aparecer. */
const daHistoria = (l: Leitura) => l.tipo === 'cena' || l.tipo === 'voz' || l.tipo === 'final';
const naLuta = (): boolean => {
  const { aba, painel } = useJogo.getState();
  return painel === null && (aba === 'torre' || document.querySelector('.app.larga') !== null);
};

export const useJogo = create<StoreJogo>((set, get) => {
  /** Põe outro progresso no lugar do atual, que fica guardado para a pessoa poder voltar. */
  const trocarProgresso = (estado: GameState) => {
    guardarAntesDeImportar(get().guardado ?? get().estado);
    set({ estado, guardado: null, fimDeTentativa: null, reliquiaAberta: null, pautaAntes: null, ganhosOffline: null, painel: null, promovido: null, resultadoCamara: null, leitura: null, filaLeitura: [], aba: 'torre' });
    get().salvar();
  };
  /** Aplica um novo estado vindo de uma ação, conferindo conquistas e missões. */
  const aplicar = (novo: GameState, eventosExtras: EventoJogo[] = []) => {
    if (novo === get().estado && eventosExtras.length === 0) return;
    const r = atualizarProgresso(novo);
    const antes = get().estado;
    set({ estado: r.estado });
    processarEventos([...eventosExtras, ...r.eventos]);
    avisarViradas(antes, r.estado);
  };
  /** O que a pessoa arruma à mão fica: se o grupo fosse desfazer, quem para é o automático. */
  const respeitarEscolha = () => {
    const { estado } = get();
    if (!estado.configuracoes.equiparSozinho || equiparMelhores(estado) === estado) return;
    get().setConfig({ equiparSozinho: false });
    get().avisar('Equipar sozinho desligado: vale a sua escolha', 'info', { icone: 'mochila' });
  };
  return {
  estado: inicial.estado,
  guardado: null,
  abaPraca: 'semana',
  abrirPraca: (abaPraca = 'semana') => {
    set({ abaPraca, fimDeTentativa: null });
    get().abrirPainel('praca');
  },
  entrarNaSemana: () => {
    const principal = get().guardado ?? get().estado;
    if (!semanaLiberada(principal)) return;
    get().salvar();
    const guardado = get().guardado ?? sairDaCamara(get().estado);
    set({ guardado, estado: criarTentativa(guardado, semanaDe(Date.now())), painel: null, fimDeTentativa: null, resultadoCamara: null, aba: 'torre', toasts: [] });
    emitir({ tipo: 'chefeEntrou' });
  },
  sairDaSemana: () => {
    const { guardado, estado: tentativa } = get();
    if (!guardado || !tentativa.tentativa) return;
    const { semana } = tentativa.tentativa;
    const melhorAntes = semanaAtual(guardado, semana).melhor;
    const r = guardarTentativa(guardado, tentativa);
    const fragmentos = r.estado.fragmentos - guardado.fragmentos;
    const drop = r.eventos.find((e) => e.tipo === 'drop');
    // o grupo de verdade seguiu como quando o jogo está fechado
    const g = calcularGanhosOffline(r.estado, tempoFora(Date.now(), guardado.ultimoSave));
    const estado = aplicarGanhosOffline(r.estado, g);
    set({
      estado,
      guardado: null,
      aba: 'torre',
      painel: null,
      toasts: [],
      fimDeTentativa: { semana, segundos: SEMANA_TENTATIVA_S - tentativa.tentativa.resta, andar: tentativa.andarMax, melhorAntes, recorde: r.recorde, metas: semanaAtual(estado, semana).metas, metasNovas: r.metasNovas, fragmentos, peca: drop?.item ?? null, ouro: g.total },
    });
    get().salvar();
    vibrarSeLigado(r.metasNovas > 0 ? [40, 40, 40, 40, 160] : 120);
    if (r.recorde || r.metasNovas > 0) emitir({ tipo: 'melodia', dano: 0 });
  },
  fimDeTentativa: null,
  fecharFim: () => set({ fimDeTentativa: null }),
  mudarNome: (nome) => {
    set((s) => ({ estado: { ...s.estado, praca: { ...s.estado.praca, nome: limparNome(nome), id: s.estado.praca.id || novoIdDePraca() } } }));
    get().salvar();
  },
  receberAmigo: (texto) => {
    const { guardado } = get();
    const r = receberAmigo(guardado ?? get().estado, texto);
    if (r.resultado !== 'novo' && r.resultado !== 'atualizado') return r.resultado;
    if (guardado) set({ guardado: r.estado });
    else aplicar(r.estado);
    get().salvar();
    emitir({ tipo: 'compra' });
    get().avisar(r.resultado === 'novo' ? `O grupo de ${r.nome} chegou à praça` : `O grupo de ${r.nome} está em dia`, 'bom', { icone: 'amigos' });
    return r.resultado;
  },
  tirarAmigo: (id) => {
    aplicar(tirarAmigo(get().estado, id));
    get().salvar();
  },
  chamarAmigo: (id) => {
    aplicar(chamarAmigo(get().estado, id));
    get().salvar();
  },
  aba: 'torre',
  toasts: [],
  novidadesDiario: false,
  painel: null,
  trilha: [],
  voltarPainel: () => set((s) => (s.trilha.length > 0 ? { painel: s.trilha[s.trilha.length - 1], trilha: s.trilha.slice(0, -1) } : { painel: null })),
  abrirPainel: (painel) => {
    // na torre da semana só cabe o que é dela
    if (get().guardado && !['refroes', 'configuracoes', 'dev'].includes(painel)) return;
    const { painel: antes, trilha } = get();
    // reabrir um que já ficou para trás volta a ele, em vez de dar voltas
    const passou = trilha.indexOf(painel);
    const nova = antes === null ? [] : antes === painel ? trilha : passou >= 0 ? trilha.slice(0, passou) : [...trilha, antes];
    set({ painel, trilha: nova, resultadoCamara: null, ...(painel === 'diario' && { novidadesDiario: false }) });
  },
  fecharPainel: () => set((s) => ({ painel: null, trilha: [], estado: esperarDeNovo(s.estado) })),
  // quem fechou o jogo no meio do final volta para ele
  leitura: !inicial.estado.cenas.includes('abertura') ? ABERTURA : finalVisto(inicial.estado) && !inicial.estado.cenas.includes('final') ? { tipo: 'final', id: 'final' } : null,
  filaLeitura: [],
  anunciando: false,
  anunciar: (anunciando) => set({ anunciando }),
  ler: (leitura) => set({ leitura }),
  lerDepois: (l) => (get().leitura || (daHistoria(l) && !naLuta()) ? set((s) => ({ filaLeitura: [...s.filaLeitura, l] })) : set({ leitura: l })),
  fecharLeitura: () => {
    if (get().leitura?.tipo === 'abertura' && !get().estado.cenas.includes('abertura')) {
      set((s) => ({ estado: { ...s.estado, cenas: [...s.estado.cenas, 'abertura'] } }));
      get().salvar();
    }
    if (get().leitura?.tipo === 'margem' && !get().estado.cenas.includes(CENA_DA_VOLTA)) {
      get().ouvirMargem();
      get().verCena(CENA_DA_VOLTA);
    }
    const viuFinal = get().leitura?.tipo === 'final' && !get().estado.cenas.includes('final');
    set((s) => ({ leitura: s.filaLeitura[0] ?? null, filaLeitura: s.filaLeitura.slice(1), estado: esperarDeNovo(s.estado) }));
    if (!viuFinal) return;
    set((s) => ({ estado: { ...s.estado, cenas: [...s.estado.cenas, 'final'] } }));
    get().salvar();
    if (podeRefundir(get().estado)) avisarFornalha();
  },
  verCena: (id) => {
    set((s) => (s.estado.cenas.includes(id) ? {} : { estado: { ...s.estado, cenas: [...s.estado.cenas, id] } }));
    // foi a pessoa que abriu esta: não espera a luta
    set((s) => (s.leitura ? { filaLeitura: [...s.filaLeitura, { tipo: 'cena', id }] } : { leitura: { tipo: 'cena', id } }));
    get().salvar();
  },
  prepararCidade: (cidade, trio, casas) => {
    set((s) => ({ estado: prepararCidade(s.estado, cidade, trio, casas) }));
    get().salvar();
  },
  ouvirMargem: () => {
    if (get().estado.estrada.resposta) return;
    set((s) => ({ estado: { ...s.estado, estrada: { ...s.estado.estrada, resposta: true, naPraca: 'delas' } } }));
    get().salvar();
  },
  tocarNaPraca: (qual) => {
    set((s) => ({ estado: { ...s.estado, estrada: { ...s.estado.estrada, naPraca: s.estado.estrada.resposta ? qual : 'nossa' } } }));
    get().salvar();
  },
  guardarViagem: (estado) => {
    aplicar(estado);
    get().salvar();
  },
  guardarMinuto: () => {
    const antes = get().estado;
    const depois = guardarMinuto(antes);
    if (depois === antes) return;
    aplicar(depois);
    get().salvar();
  },
  festejar: () => {
    const antes = get().estado;
    const depois = festejar(antes);
    if (depois === antes) return;
    aplicar(depois);
    get().salvar();
  },
  atravessar: (id) => {
    const r = escolherPorta(get().estado, id);
    aplicar(r.estado, r.eventos);
    get().salvar();
  },
  preferirPorta: (tipo, direto) => {
    aplicar(preferirPorta(get().estado, tipo, direto));
    get().salvar();
  },
  escreverPauta: (qual, casas) => {
    set({ pautaAntes: null });
    aplicar(escreverPauta(get().estado, qual, casas));
    get().salvar();
  },
  escolherPauta: (qual) => {
    set({ pautaAntes: null });
    aplicar(escolherPauta(get().estado, qual));
    get().salvar();
  },
  adaptarPauta: () => {
    const { estado } = get();
    const { ativa, pautas } = estado.musica;
    const plateia = concertoAtual(estado) ?? proximoConcerto(estado).plateia;
    const casas = pautas[ativa];
    set({ pautaAntes: { qual: ativa, casas } });
    aplicar(escreverPauta(estado, ativa, adaptarPauta(estado, casas, plateia)));
    get().salvar();
    if (get().painel !== 'pauta') get().avisar('Pauta adaptada: vale a partir da próxima volta', 'bom', { icone: 'nota' });
  },
  pautaAntes: null,
  desfazerPauta: () => {
    const { pautaAntes } = get();
    if (pautaAntes) get().escreverPauta(pautaAntes.qual, pautaAntes.casas);
  },
  preferirEntrada: (direto) => {
    aplicar(preferirEntrada(get().estado, direto));
    get().salvar();
  },
  recolherMemoria: () => {
    const r = recolherMemoria(get().estado);
    aplicar(r.estado, r.eventos);
  },
  enviarExpedicao: (destino, heroi) => {
    const antes = get().estado;
    const depois = enviarExpedicao(antes, destino, heroi);
    if (depois === antes) return;
    emitir({ tipo: 'compra' });
    aplicar(depois);
    get().salvar();
  },
  receberExpedicao: (destino) => {
    const r = receberExpedicao(get().estado, destino);
    aplicar(r.estado, r.eventos);
    get().salvar();
  },
  tocarSino: (sino) => {
    const r = tocarSino(get().estado, sino);
    aplicar(r.estado, r.eventos);
  },
  escolherRefrao: (id) => {
    const r = escolherRefrao(get().estado, id);
    aplicar(r.estado, r.eventos);
    get().salvar();
  },
  trocarOferta: () => {
    aplicar(trocarOferta(get().estado));
    get().salvar();
  },
  escolherSozinho: (estilo) => {
    const r = escolherSozinho(get().estado, estilo);
    aplicar(r.estado, r.eventos);
    get().salvar();
  },
  escolherToada: (id) => {
    const r = escolherToada(get().estado, id);
    if (r.estado === get().estado) return;
    set({ painel: null });
    aplicar(r.estado, r.eventos);
    get().salvar();
  },
  toadaSozinha: (sozinho) => {
    aplicar(toadaSozinha(get().estado, sozinho));
    get().salvar();
  },
  emCanja: false,
  aceitarCanja: () => {
    const { estado, painel, leitura, animandoPrestigio, ganhosOffline } = get();
    const heroi = conviteDaCanja(estado);
    if (!heroi || painel || leitura || animandoPrestigio || ganhosOffline) return null;
    set({ emCanja: true });
    aplicar(aceitarCanja(estado));
    return heroi;
  },
  terminarCanja: (heroi, parte) => {
    const r = terminarCanja(get().estado, heroi, parte);
    aplicar(r.estado, r.eventos);
    get().salvar();
    return r.eventos.find((e) => e.tipo === 'canja') ?? null;
  },
  reliquiaAberta: null,
  olharReliquia: (reliquiaAberta) => {
    if (get().guardado) return;
    set({ reliquiaAberta });
    if (get().painel !== 'reliquias') get().abrirPainel('reliquias');
  },
  verReliquia: (id) => aplicar(verReliquia(get().estado, id)),
  levarReliquia: (id, sai) => {
    const antes = get().estado;
    const depois = levarReliquia(antes, id, sai);
    if (depois === antes) return;
    emitir({ tipo: 'compra' });
    aplicar(depois);
    get().salvar();
  },
  portaEscolhida: null,
  escolherPorta: (portaEscolhida) => set({ portaEscolhida }),
  resultadoCamara: null,
  fecharResultado: () => set({ resultadoCamara: null }),
  entrarNaCamara: (porta, nivel) => {
    const antes = get().estado;
    const depois = entrarNaCamara(antes, porta, nivel);
    if (depois === antes) return;
    set({ painel: null, resultadoCamara: null, portaEscolhida: porta, aba: 'torre' });
    aplicar(depois);
    emitir({ tipo: 'chefeEntrou' });
  },
  sairDaCamara: () => aplicar(sairDaCamara(get().estado)),
  repetirCamara: (porta, nivel) => {
    const r = repetirCamara(get().estado, porta, nivel);
    set({ painel: null });
    aplicar(r.estado, r.eventos);
    get().salvar();
  },
  baterCamara: () => {
    const r = baterCompasso(get().estado);
    aplicar(r.estado, r.eventos);
  },
  pecaComprada: null,
  abrirMercador: () => {
    if (!get().estado.mercador.visita) return;
    set({ pecaComprada: null });
    get().abrirPainel('mercador');
    aplicar(verMercador(get().estado));
  },
  chamarMercador: () => {
    const r = chamarMercador(get().estado);
    if (r.estado === get().estado) return;
    set({ pecaComprada: null });
    // a pessoa está olhando para a banca: o aviso de que ela chegou seria repetido
    emitir({ tipo: 'mercadorVendeu' });
    aplicar(verMercador(r.estado));
    get().salvar();
  },
  encomendar: (tipo) => aplicar(encomendar(get().estado, tipo)),
  fusao: null,
  abrirBancada: () => {
    if (!bancadaAberta(get().estado)) return;
    set({ fusao: null });
    get().abrirPainel('bancada');
  },
  fundir: (r, tipo) => {
    const antes = get().estado;
    const fusao = fundir(antes, r, tipo);
    if (fusao.estado === antes) return;
    set({ fusao });
    vibrarSeLigado(fusao.itens.some((i) => i.raridade === 'lendario') ? [40, 60, 160] : [30]);
    // um som só, o da melhor peça
    const melhor = fusao.eventos.reduce((a, b) => (a.tipo === 'fundiu' && b.tipo === 'fundiu' && RARIDADES.indexOf(b.item.raridade) > RARIDADES.indexOf(a.item.raridade) ? b : a));
    aplicar(fusao.estado, [melhor]);
    get().salvar();
  },
  comprarDoMercador: (oferta) => {
    const e = get().estado;
    const r = oferta === 'peca' || oferta === 'reserva' ? comprarPeca(e, oferta === 'reserva') : oferta === 'outra' ? trocarPecaDaBanca(e) : oferta === 'chave' || oferta === 'chaveFragmentos' ? comprarChave(e, oferta === 'chaveFragmentos') : oferta === 'reliquia' ? comprarReliquia(e) : trocarEpicas(e, oferta);
    if (r.estado === e) return;
    set({ pecaComprada: r.item });
    // a peça aparece na própria banca: o aviso por cima seria repetido
    aplicar(r.estado, r.eventos.filter((x) => x.tipo !== 'drop'));
    get().salvar();
  },
  promovido: null,
  fecharPromocao: () => set({ promovido: null }),
  promover: (classe) => {
    const antes = get().estado;
    const depois = promover(antes, classe);
    if (depois === antes) return;
    set({ promovido: classe });
    emitir({ tipo: 'promoveu', id: CLASSE_POR_ID[classe].heroi });
    vibrarSeLigado([40, 60, 160]);
    aplicar(depois);
    get().salvar();
  },
  trocarCaminho: (classe) => {
    const antes = get().estado;
    const depois = trocarCaminho(antes, classe);
    if (depois === antes) return;
    emitir({ tipo: 'recrutou', id: CLASSE_POR_ID[classe].heroi });
    aplicar(depois);
    get().salvar();
  },
  animandoPrestigio: false,
  falaDoToque: null,
  terminarToque: () => {
    if (!get().animandoPrestigio || !aoTerminarToque) return;
    window.clearTimeout(relogioDoToque);
    set({ animandoPrestigio: false });
    aoTerminarToque();
    aoTerminarToque = null;
  },
  desistirDoDesafio: () => {
    aplicar(desistirDoDesafio(get().estado));
    get().salvar();
  },
  prestigiar: (desafio) => {
    const antes = get().estado;
    const ganho = ecosAoPrestigiar(antes);
    const forca = forcaDoSino(antes);
    const chegadas: EventoJogo[] = [];
    const agora = Date.now();
    const depois = prestigiar(antes, agora, chegadas, Math.random, desafio ?? '');
    if (depois === antes || get().animandoPrestigio) return;
    const fala = falaDoSino(antes, agora);
    const nova = !antes.falasDoSino.includes(fala.id);
    set({ animandoPrestigio: true, painel: null, falaDoToque: { texto: fala.texto, quem: antes.cenas.includes('verdade') ? 'A Regente' : 'Alguém, lá em cima', duraMs: nova ? 6200 : 4200, ganho: `+${ganho} ${ganho === 1 ? 'Eco' : 'Ecos'}: dano e ouro ${formatarGanho(forca)}, para sempre` } });
    emitir({ tipo: 'sino' });
    // troca o estado no meio da animação
    setTimeout(() => {
      set({ aba: 'torre' });
      aplicar(depois, chegadas);
      get().salvar();
      aoTerminarToque = () => {
        if (desafio) get().avisar(`${DESAFIO_POR_ID[desafio].nome}: chegue ao andar ${proximaMeta(depois, desafio)}`, 'info', { icone: DESAFIO_POR_ID[desafio].icone });
        const { estado, leitura, painel } = get();
        if (estado.toada.mesa.length > 0 && estado.toada.atual === '' && !leitura && !painel) get().abrirPainel('toadas');
      };
    }, 1300);
    relogioDoToque = window.setTimeout(() => get().terminarToque(), nova ? 6200 : 4200);
  },
  fundindo: null,
  refundir: () => {
    if (get().fundindo !== null) return;
    const eventos: EventoJogo[] = [];
    const depois = refundir(get().estado, Date.now(), eventos);
    const fundiu = eventos.find((e) => e.tipo === 'refundiu');
    if (!fundiu) return;
    set({ fundindo: fundiu.bronze, painel: null });
    emitir(fundiu);
    vibrarSeLigado([60, 300, 60, 300, 200]);
    // troca o estado no meio da cena, atrás do clarão
    setTimeout(() => {
      set({ aba: 'sino' });
      aplicar(depois, eventos.filter((e) => e !== fundiu));
      get().salvar();
    }, 1800);
    setTimeout(() => set({ fundindo: null, painel: 'metal', trilha: [] }), 4400);
  },
  comprarMetal: (id) => {
    const antes = get().estado;
    const depois = comprarMetal(antes, id);
    if (depois === antes) return;
    emitir({ tipo: 'compra' });
    aplicar(depois);
    get().salvar();
  },
  comprarNo: (id) => {
    const antes = get().estado;
    const depois = comprarNo(antes, id);
    if (depois !== antes) emitir({ tipo: 'compra' });
    aplicar(depois);
  },
  alternarDueto: (id) => {
    aplicar(alternarDueto(get().estado, id));
    get().salvar();
  },
  refazerPartitura: () => aplicar(refazerPartitura(get().estado)),
  ganhosOffline: ganhosIniciais && ganhosIniciais.segundosFora >= VOLTA_COM_JANELA_S ? ganhosIniciais : null,
  coletarOffline: (reenviar = false) => {
    const g = get().ganhosOffline;
    if (!g) return;
    let estado = aplicarGanhosOffline(get().estado, g);
    const eventos: EventoJogo[] = [];
    for (const { destino, heroi } of estado.expedicoes.filter((e) => e.resta <= 0)) {
      const r = receberExpedicao(estado, destino);
      eventos.push(...r.eventos);
      estado = reenviar ? enviarExpedicao(r.estado, destino, heroi) : r.estado;
    }
    set({ ganhosOffline: null });
    emitir({ tipo: 'compra' });
    aplicar(estado, eventos);
    get().salvar();
  },
  voltarDeAusencia: (segundos) => {
    if (get().guardado) return; // o relógio da tentativa espera a pessoa voltar
    if (segundos < OFFLINE_MIN_S_JANELA) {
      get().avancar(segundos, true);
      return;
    }
    const pendente = get().ganhosOffline;
    if (segundos < VOLTA_COM_JANELA_S) {
      // saiu rapidinho: nada de janela
      const g = calcularGanhosOffline(get().estado, segundos);
      set((s) => ({ estado: aplicarGanhosOffline(s.estado, g) }));
      if (g.total > 0) get().avisar(`${formatarTempo(segundos)} fora: +${formatarNumero(g.total, get().estado.configuracoes.notacao)} de ouro`, 'bom', { icone: 'ouro' });
      return;
    }
    const estado = pendente ? aplicarGanhosOffline(get().estado, pendente) : get().estado;
    set({ estado, ganhosOffline: calcularGanhosOffline(estado, segundos) });
  },
  modoCompra: usePreferencias.getState().modoCompra,
  setModoCompra: (modoCompra) => {
    if (get().modoCompra === modoCompra) return;
    set({ modoCompra });
    mudarPreferencias({ modoCompra });
  },
  comprarConstrucao: (id) => {
    const antes = get().estado;
    const depois = comprarConstrucao(antes, id);
    if (depois !== antes) emitir({ tipo: 'compra' });
    aplicar(depois);
  },
  comprarHeroi: (id) => {
    const antes = get().estado;
    const depois = comprarNiveisHeroi(antes, id, get().modoCompra);
    if (depois !== antes) emitir(antes.herois[id].nivel === 0 ? { tipo: 'recrutou', id } : { tipo: 'compra' });
    if (depois !== antes && antes.herois[id].nivel === 0) receberHeroi(antes, depois, id);
    aplicar(depois);
  },
  aparelhoLento: false,
  marcarAparelhoLento: () => set({ aparelhoLento: true }),
  tocar: (pedido = 'normal') => {
    const ritmo = compassoAtivo(get().estado) ? pedido : 'normal';
    const r = tocarInimigo(get().estado, Math.random, ritmo);
    if (r.dano > 0) emitir({ tipo: 'toque', critico: r.critico, ritmo: r.ritmo, sequencia: r.estado.combate.sequencia });
    aplicar(r.estado, r.eventos);
    return { dano: r.dano, critico: r.critico, ritmo: r.ritmo };
  },
  usarHabilidade: (id) => {
    const e = get().estado;
    const noCompasso = compassoAtivo(e) && julgarToque(desvioDoAnel(agoraS()), janelaDoCompasso(e)) === 'perfeito';
    const r = usarHabilidade(e, id, Math.random, noCompasso);
    aplicar(r.estado, r.eventos);
  },
  alternarAutoSubir: () => aplicar(alternarAutoSubir(get().estado)),
  desafiarChefe: () => aplicar(desafiarChefe(get().estado)),
  mudarAndar: (delta) => aplicar(mudarAndar(get().estado, delta)),
  irParaAndar: (andar) => aplicar(mudarAndar(get().estado, andar - get().estado.andarAtual)),
  comprarMelhor: () => {
    const antes = get().estado;
    const sug = melhorCompra(antes);
    if (!sug?.podeComprar) return;
    emitir(sug.tipo === 'heroi' && antes.herois[sug.id].nivel === 0 ? { tipo: 'recrutou', id: sug.id } : { tipo: 'compra' });
    const depois = comprarSugestao(antes, sug);
    if (sug.tipo === 'heroi' && antes.herois[sug.id].nivel === 0) receberHeroi(antes, depois, sug.id);
    aplicar(depois);
  },
  equiparMelhores: () => aplicar(equiparMelhores(get().estado)),
  equipar: (itemId, heroi) => {
    aplicar(equipar(get().estado, itemId, heroi));
    respeitarEscolha();
  },
  desequipar: (heroi, slot) => {
    const antes = get().estado;
    const depois = desequipar(antes, heroi, slot);
    if (depois === antes) get().avisar('A mochila está cheia.', 'ruim');
    aplicar(depois);
    if (depois !== antes) respeitarEscolha();
  },
  desmontar: (itemId) => aplicar(desmontar(get().estado, itemId)),
  desmontarRaridade: (r) => {
    const antes = get().estado.fragmentos;
    aplicar(desmontarRaridade(get().estado, r));
    get().avisar(`Peças desmontadas: +${formatarNumero(get().estado.fragmentos - antes, get().estado.configuracoes.notacao)} fragmentos`, 'bom', { icone: 'fragmento' });
  },
  melhorar: (itemId, tudo) => aplicar(melhorar(get().estado, itemId, tudo)),
  marcarItensVistos: () => aplicar(marcarItensVistos(get().estado)),
  setAba: (aba) => {
    if (get().guardado && aba !== 'torre' && aba !== 'herois') return;
    // ao sair da Mochila, os itens deixam de ser "novos"
    if (get().aba === 'mochila' && aba !== 'mochila') get().marcarItensVistos();
    set({ aba });
  },
  velocidade: 1,
  setVelocidade: (velocidade) => set({ velocidade }),
  devAplicar: (fn) => aplicar(fn(get().estado)),
  setConfig: (c) =>
    set((s) => {
      const mudar = (e: GameState): GameState => ({ ...e, configuracoes: { ...e.configuracoes, ...c } });
      return { estado: mudar(s.estado), guardado: s.guardado && mudar(s.guardado) };
    }),
  importarSave: (codigo) => {
    const r = importarBase64(codigo);
    if (!r.ok) return false;
    trocarProgresso(r.estado);
    return true;
  },
  voltarACopia: (estado) => trocarProgresso(estado),
  baixarBackup: () => {
    const agora = Date.now();
    // na torre da semana, o progresso que vale é o guardado, e não o grupo emprestado
    const deVerdade = () => get().guardado ?? get().estado;
    const anotar = () => set((s) => (s.guardado ? { guardado: { ...s.guardado, ultimoBackup: agora } } : { estado: { ...s.estado, ultimoBackup: agora } }));
    if (!PODE_BAIXAR) {
      // a página de teste por link não pode baixar arquivos: copia o mesmo código
      navigator.clipboard.writeText(exportarBase64(deVerdade())).then(
        () => {
          anotar();
          get().avisar('Código copiado. Guarde em um lugar seguro.', 'bom');
        },
        () => get().avisar('Não deu para copiar aqui.', 'ruim'),
      );
      return;
    }
    anotar();
    get().salvar();
    baixarTexto(exportarBase64(deVerdade()));
  },
  conviteVisto: () => {
    set((s) => ({ estado: { ...s.estado, conviteInstalar: true } }));
    get().salvar();
  },
  apagarProgresso: () => {
    guardarAntesDeImportar(get().guardado ?? get().estado);
    set({ estado: criarEstadoInicial(), guardado: null, fimDeTentativa: null, ganhosOffline: null, painel: null, aba: 'torre', toasts: [], leitura: ABERTURA, filaLeitura: [] });
    get().salvar();
  },
  avancar: (dt, saiu = false) => {
    const antes = get().estado;
    // a primeira luta espera a abertura terminar
    if (get().leitura?.tipo === 'abertura' && !antes.cenas.includes('abertura')) return;
    // o Sino já calculou a subida nova: o que o grupo vencesse até ela entrar se perderia
    if (get().animandoPrestigio && !aoTerminarToque) return;
    // nas duas, uma janela aberta para o relógio
    const naCamara = antes.camaras.luta !== null || antes.tentativa !== null;
    const r = tick(antes, dt * (antes.camaras.luta ? 1 : get().velocidade), Math.random, (naCamara && (saiu || camaraParada())) || get().emCanja || get().leitura !== null || useAjuda.getState().ligada);
    set({ estado: r.estado });
    // a história que esperou a pessoa voltar para a luta
    if (get().leitura === null && get().filaLeitura.length > 0 && naLuta()) set((s) => ({ leitura: s.filaLeitura[0], filaLeitura: s.filaLeitura.slice(1) }));
    processarEventos(r.eventos);
    avisarViradas(antes, r.estado);
  },
  salvar: () => {
    const { guardado } = get();
    if (guardado) {
      // fechar o jogo no meio não perde o que a tentativa já alcançou
      gravarSave(guardarTentativa(guardado, get().estado).estado);
      return;
    }
    const agora = Date.now();
    const estado = { ...get().estado, ultimoSave: agora };
    set({ estado });
    // ganhos offline ainda não coletados vão para o save, para nunca se perderem
    const pendente = get().ganhosOffline;
    gravarSave(pendente ? { ...aplicarGanhosOffline(estado, pendente), ultimoSave: agora } : estado);
  },
  // Só o primeiro da fila aparece na tela; os outros esperam a vez.
  avisar: (texto, tipo = 'info', extra = {}) => {
    const fila = get().toasts;
    const igual = extra.grupo ? fila.slice(1).find((t) => t.grupo === extra.grupo) : undefined;
    if (igual && extra.grupo) {
      const quantos = igual.quantos + 1;
      const resumo = RESUMO[extra.grupo](quantos);
      set({ toasts: fila.map((t) => (t === igual ? { ...t, quantos, texto: resumo } : t)) });
      return;
    }
    const novo: Toast = { id: proximoToast++, texto, tipo, quantos: 1, ...extra };
    // fila cheia: sai o recado comum mais antigo que ainda não apareceu, e nunca o que acabou de chegar
    const cheia = fila.length >= 5;
    const comum = fila.findIndex((t, i) => i > 0 && t.tipo === 'info');
    set({ toasts: [...(cheia ? fila.filter((_, i) => i !== (comum > 0 ? comum : 1)) : fila), novo] });
  },
  removerToast: (id) => {
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
  },
  };
});

if (ganhosIniciais && ganhosIniciais.segundosFora < VOLTA_COM_JANELA_S) useJogo.getState().voltarDeAusencia(ganhosIniciais.segundosFora);

/** Quem chega diz a que veio: o que faz pelo grupo e o dano antes e depois. */
function receberHeroi(antes: GameState, depois: GameState, id: HeroiId): void {
  const vezes = calcularDPS(depois) / calcularDPS(antes);
  useJogo.getState().avisar(`${HEROI_POR_ID[id].nome} entrou no grupo${vezes >= 1.01 ? `: dano ${formatarGanho(vezes)}` : ''}. ${HEROI_POR_ID[id].passiva}`, 'raro', { icone: 'espadas' });
}

/** A câmara espera quando algo cobre a luta. */
export function camaraParada(): boolean {
  return useJogo.getState().leitura !== null || document.querySelector('.painel-fundo, .modal-fundo') !== null;
}

function avisarFornalha(): void {
  useJogo.getState().avisar('A fornalha acendeu: veja Refundir o Sino, na aba Sino', 'raro', { icone: 'bronze' });
}

/** O que vira de um instante para o outro e a pessoa precisa saber. */
function avisarViradas(antes: GameState, depois: GameState): void {
  if (minutoLiberado(depois) && !minutoLiberado(antes)) useJogo.getState().avisar('O Silêncio espera por vocês: veja em Agora, no Diário', 'raro', { icone: 'lua' });
  if (pautaAberta(depois) && !pautaAberta(antes) && !antes.tentativa && !depois.tentativa) useJogo.getState().avisar('Os seis instrumentos voltaram: escreva a música da luta', 'raro', { icone: 'nota' });
  const carta = CIDADES.find((c) => cidadeAberta(depois, c.id) && !cidadeAberta(antes, c.id));
  if (carta && !antes.tentativa && !depois.tentativa) useJogo.getState().avisar(`Carta de ${carta.nome}: veja A estrada, na Vila`, 'raro', { icone: 'estrada' });
  for (const a of abriram(antes, depois)) useJogo.getState().avisar(`Novidade: ${a.nome}, ${a.onde}`, 'raro', { icone: a.icone });
  if (depois.cenas.includes('final') && depois.metal.recorde !== antes.metal.recorde && podeRefundir(depois) && !podeRefundir(antes)) avisarFornalha();
  const proeza = proezaAtual(depois);
  // contra chefes ela já aparece no placar, e o nome dele fala primeiro
  if (proeza && !comecando(depois) && antes.andarMax !== depois.andarMax && depois.combate.chefeTempoRestante === null) useJogo.getState().avisar(`Proeza deste andar: ${proeza.texto}`, 'info', { icone: 'medalha' });
  if (depois.combate.chefeTempoRestante !== null && antes.combate.chefeTempoRestante === null) emitir({ tipo: 'chefeEntrou' });
}

function processarEventos(eventos: EventoJogo[]): void {
  if (eventos.length === 0) return;
  const { avisar } = useJogo.getState();
  const fmt = (n: number) => formatarNumero(n, useJogo.getState().estado.configuracoes.notacao);
  let novidade = false;
  for (const e of eventos) {
    emitir(e);
    if (e.tipo === 'abate' && e.chefe) vibrarSeLigado([40, 40, 80]);
    if (e.tipo === 'golpeAnunciado') vibrarSeLigado([30, 50, 30]);
    if (e.tipo === 'dueto') {
      vibrarSeLigado([25, 40, 90]);
      if (e.afinou) avisar(`${DUETO_POR_ID[e.id].nome} ficou mais afinado: efeito mais forte`, 'bom', { icone: 'nota' });
    }
    if (e.tipo === 'refraoChegou') {
      vibrarSeLigado([30, 40, 60]);
      if (!e.sozinho && useJogo.getState().painel !== 'refroes') avisar('Três cartas na mesa: escolha uma', 'raro', { icone: 'nota' });
      continue;
    }
    if (e.tipo === 'refrao') {
      // com a tela dos refrões aberta, a pessoa acabou de ver a carta
      if (useJogo.getState().painel !== 'refroes') avisar(`Carta nova: ${REFRAO_POR_ID[e.id].nome}`, 'bom', { icone: REFRAO_POR_ID[e.id].icone });
      continue;
    }
    if (e.tipo === 'despertou') {
      vibrarSeLigado([40, 40, 40, 40, 140]);
      avisar(`${ESTILO_POR_ID[e.id].desperto} despertou`, 'raro', { icone: ESTILO_POR_ID[e.id].icone });
      continue;
    }
    if (e.tipo === 'dominou') {
      vibrarSeLigado([40, 40, 40, 40, 200]);
      avisar(`${ESTILO_POR_ID[e.id].dominio}: o último efeito de ${ESTILO_POR_ID[e.id].nome} é do grupo`, 'raro', { icone: ESTILO_POR_ID[e.id].icone });
      continue;
    }
    if (e.tipo === 'golpeDeRefrao' && e.id in ESTILO_POR_ID) vibrarSeLigado([25, 40, 70]);
    if (e.tipo === 'pergunta') vibrarSeLigado(e.id === 'psiu' ? 20 : [30, 50, 30]);
    if (e.tipo === 'respostaErrada') vibrarSeLigado(120);
    if (e.tipo === 'golpeInterrompido') vibrarSeLigado(60);
    if (e.tipo === 'drop' && e.item.raridade === 'lendario') vibrarSeLigado([80, 60, 160]);
    if (e.tipo === 'cena' && plateiaDoAndar(CENA_POR_ID[e.id].andar)) {
      // primeiro o aplauso, depois a conversa
      window.setTimeout(() => useJogo.getState().lerDepois({ tipo: 'cena', id: e.id }), useJogo.getState().estado.combate.espera * 1000 + 100);
      continue;
    }
    if (e.tipo === 'memoria' || e.tipo === 'cena') {
      if (e.tipo === 'memoria' && e.completou) vibrarSeLigado([40, 40, 40, 40, 120]);
      // a memória abre no toque de quem pegou e passa na frente; a cena espera a vez
      if (e.tipo === 'memoria') useJogo.getState().ler({ tipo: e.tipo, id: e.id });
      else useJogo.getState().lerDepois({ tipo: e.tipo, id: e.id });
      continue;
    }
    if (e.tipo === 'voz') {
      vibrarSeLigado([40, 60, 140]);
      useJogo.getState().lerDepois({ tipo: 'voz', id: e.id });
      if (finalVisto(useJogo.getState().estado)) useJogo.getState().lerDepois({ tipo: 'final', id: 'final' });
      continue;
    }
    if (e.tipo === 'encruzilhada') vibrarSeLigado([30, 50, 30]);
    // depois do Sino as cartas se abrem sozinhas
    if (e.tipo === 'toadaChegou' && !useJogo.getState().animandoPrestigio) avisar('Escolha a toada desta subida', 'raro', { icone: 'tambor' });
    if (e.tipo === 'toada') avisar(e.sozinho ? `O grupo puxou ${TOADA_POR_ID[e.id].nome}` : `${TOADA_POR_ID[e.id].nome}: ${TOADA_POR_ID[e.id].jeito}`, 'bom', { icone: 'tambor' });
    if (e.tipo === 'canjaChegou') vibrarSeLigado([20, 60, 20]);
    if (e.tipo === 'premioDaPorta') {
      const { premio, nome } = PORTA_POR_ID[e.porta];
      const { valor } = e;
      // a peça se anuncia sozinha
      const texto = { fragmentos: `+${fmt(valor)} fragmentos`, ouro: `+${fmt(valor)} de ouro`, chave: valor > 1 ? `${valor} chaves das câmaras` : 'uma chave das câmaras', refrao: valor > 1 ? `${valor} cartas a mais` : valor > 0 ? 'uma carta a mais' : 'as cartas a mais já acabaram', peca: valor > 1 ? 'duas peças raras' : 'uma peça rara' }[premio.tipo];
      avisar(`Saída de ${nome}: ${texto}${e.dobrado ? ', em dobro pelo Realejo' : ''}`, 'bom', { icone: ICONE_PREMIO[premio.tipo] });
      continue;
    }
    if (e.tipo === 'instrumento') {
      vibrarSeLigado([40, 60, 40, 60, 160]);
      const { nome } = INSTRUMENTO_POR_HEROI[e.id];
      // espera o guardião terminar de cair
      if (e.nivel === 1) window.setTimeout(() => useJogo.getState().lerDepois({ tipo: 'instrumento', id: e.id }), useJogo.getState().estado.combate.espera * 1000 + 100);
      else avisar(`${nome}: afinação ${e.nivel}`, 'raro', { icone: 'nota' });
      useJogo.getState().salvar();
      continue;
    }
    if (e.tipo === 'concerto') {
      vibrarSeLigado([40, 40, 40, 40, 40, 40, 160]);
      const plateia = plateiaDoAndar(e.andar);
      const espera = useJogo.getState().estado.combate.espera * 1000;
      // a primeira vez para a cidade: antes de tudo, a praça toca
      if (plateia?.id === 'cidade' && e.novas.length > 0) window.setTimeout(() => useJogo.getState().lerDepois({ tipo: 'praca', id: 'praca' }), espera + 50);
      if (e.novas.length > 0) window.setTimeout(() => useJogo.getState().lerDepois({ tipo: 'concerto', id: String(e.andar) }), espera + 150);
      else if (e.afinou.length > 0) avisar(`Bis! ${e.afinou.map((id) => `${FRASE_POR_ID[id].nome}: afinação ${useJogo.getState().estado.musica.frases[id]}`).join('. ')}`, 'raro', { icone: 'nota' });
      useJogo.getState().salvar();
      continue;
    }
    if (e.tipo === 'segundaFrase') {
      vibrarSeLigado([40, 40, 120]);
      window.setTimeout(() => useJogo.getState().lerDepois({ tipo: 'segundaFrase', id: e.id }), useJogo.getState().estado.combate.espera * 1000 + 150);
      useJogo.getState().salvar();
      continue;
    }
    if (e.tipo === 'entradaDireta') {
      avisar(`O grupo entrou direto pelo andar ${e.andar}${e.bis > 0 ? `. Os bis do caminho afinaram ${e.bis} ${e.bis === 1 ? 'frase' : 'frases'}` : ''}`, 'bom', { icone: 'escada' });
      continue;
    }
    if (e.tipo === 'boaHoraDoSino') {
      // na primeira vez, quem conta é a novidade do Grande Sino
      const s = useJogo.getState().estado;
      if (s.estatisticas.prestigios > 0) avisar(`${e.cheio ? 'O Sino está no ponto' : 'Boa hora para tocar o Sino'}: +${fmt(ecosAoPrestigiar(s))} Ecos`, 'bom', { icone: 'sino' });
      continue;
    }
    if (e.tipo === 'reflexo') {
      vibrarSeLigado([40, 60, 40, 60, 160]);
      window.setTimeout(() => {
        const jogo = useJogo.getState();
        // quem passa correndo pelos andares não ganha uma pilha de conversas: elas esperam no Diário
        if (jogo.leitura) jogo.avisar(`${REFLEXO_POR_HEROI[e.id].chefe.nome} veio junto: conversa no Diário`, 'raro', { icone: 'eco' });
        else jogo.ler({ tipo: 'reflexo', id: e.id });
      }, useJogo.getState().estado.combate.espera * 1000 + 100);
      novidade = true;
      useJogo.getState().salvar();
      continue;
    }
    if (e.tipo === 'desafio') {
      vibrarSeLigado([40, 40, 40, 40, 120]);
      const d = DESAFIO_POR_ID[e.id];
      avisar(`${d.nome}, andar ${e.meta}: ${d.premio(useJogo.getState().estado.desafiosFeitos[e.id])}, para sempre`, 'raro', { icone: 'trofeu' });
      continue;
    }
    if (e.tipo === 'tentativaAcabou') {
      useJogo.getState().sairDaSemana();
      return;
    }
    if (e.tipo === 'passouAmigo') {
      vibrarSeLigado([40, 40, 120]);
      avisar(`Você passou de ${e.nome}, que parou no andar ${e.andar}`, 'raro', { icone: 'amigos' });
      continue;
    }
    if (e.tipo === 'chave') {
      const s = useJogo.getState().estado;
      if (camarasAbertas(s)) avisar(`Chave das câmaras. Você tem ${s.camaras.chaves}`, 'bom', { icone: 'chave' });
      continue;
    }
    if (e.tipo === 'mercadorChegou') {
      avisar(`${NOME_MERCADORA}, a mercadora, está na Vila`, 'bom', { icone: 'presente' });
      continue;
    }
    if (e.tipo === 'camarasAbertas') {
      vibrarSeLigado([40, 60, 140]);
      avisar('Três câmaras se abriram na torre', 'raro', { icone: 'chave' });
      continue;
    }
    if (e.tipo === 'mania' && e.fim === 'bem') vibrarSeLigado(50);
    if (e.tipo === 'proeza') {
      vibrarSeLigado([40, 40, 100]);
      avisar(`Proeza feita: +${fmt(e.ouro)} de ouro e +${BONUS_PROEZA * 100}% de dano para sempre`, 'bom', { icone: 'medalha' });
      continue;
    }
    if (e.tipo === 'golpeCamara') vibrarSeLigado(120);
    if (e.tipo === 'camaraVencida' || e.tipo === 'camaraPerdida') {
      vibrarSeLigado(e.tipo === 'camaraVencida' ? [40, 40, 40, 40, 160] : 200);
      useJogo.setState({ resultadoCamara: e, painel: null });
      useJogo.getState().salvar();
      continue;
    }
    if (e.tipo === 'expedicaoVoltou') {
      avisar(`${HEROI_POR_ID[e.heroi].nome} voltou de ${DESTINO_POR_ID[e.destino].nome}`, 'bom', { icone: 'bussola' });
      continue;
    }
    if (e.tipo === 'expedicaoRecebida') {
      if (e.fragmentos > 0) avisar(`${HEROI_POR_ID[e.heroi].nome} trouxe ${fmt(e.fragmentos)} fragmentos${e.chave ? ' e uma chave das câmaras' : ''}`, 'bom', { icone: 'fragmento' });
      if (e.lembranca) useJogo.getState().lerDepois({ tipo: 'lembranca', id: e.lembranca });
      continue;
    }
    if (e.tipo === 'conquista') {
      novidade = true;
      if (comecando(useJogo.getState().estado)) continue;
      const c = CONQUISTA_POR_ID[e.id];
      if (c) avisar(`Conquista, +1% de dano: ${c.descricao}`, 'bom', { icone: 'trofeu', grupo: 'conquista' });
      continue;
    }
    if (e.tipo === 'missao') {
      novidade = true;
      if (comecando(useJogo.getState().estado)) continue;
      const r = e.missao.recompensa;
      avisar(`Missão feita: +${fmt(r.valor)} ${r.tipo === 'ouro' ? 'de ouro' : 'fragmentos'}`, 'bom', { icone: 'pergaminho', grupo: 'missao' });
      continue;
    }
    if (e.tipo === 'reliquiaAchada') {
      const { estado } = useJogo.getState();
      vibrarSeLigado([40, 60, 40, 60, 160]);
      // espera o chefe terminar de cair
      window.setTimeout(() => {
        const jogo = useJogo.getState();
        // quem deixou o jogo aberto não volta para uma pilha de cartas: as outras esperam na estante
        if ([jogo.leitura, ...jogo.filaLeitura].some((l) => l?.tipo === 'reliquia')) jogo.avisar(`Relíquia: ${RELIQUIA_POR_ID[e.id].nome}`, 'raro', { icone: 'cofre' });
        else jogo.lerDepois({ tipo: 'reliquia', id: e.id });
      }, estado.combate.espera * 1000 + 100);
      useJogo.getState().salvar();
      continue;
    }
    if (e.tipo === 'chefeFalhou') avisar(`O chefe do andar ${e.andar} resistiu. ${useJogo.getState().estado.configuracoes.voltarSozinho ? 'O grupo tenta de novo já já.' : 'Fique mais forte e volte.'}`, 'ruim', { icone: 'relogio' });
    else if (e.tipo === 'drop' && (e.item.raridade === 'epico' || e.item.raridade === 'lendario')) {
      // o aviso do prêmio espera o chefe terminar de cair
      const { item } = e;
      window.setTimeout(() => avisar(`${NOMES_RARIDADE[item.raridade]}: ${nomeDaPeca(item.nome)}`, 'raro', { icone: 'estrela', grupo: 'item' }), useJogo.getState().estado.combate.espera * 1000);
    } else if (e.tipo === 'drop' && e.desmontadoAuto && e.item.raridade !== 'comum' && useJogo.getState().estado.inventario.length >= INVENTARIO_MAX) {
      // com a mochila cheia isto acontece a toda hora: um aviso por minuto basta
      if (Date.now() - avisouMochila < 60_000) continue;
      avisouMochila = Date.now();
      avisar(`Mochila cheia: ${nomeDaPeca(e.item.nome)} virou fragmentos.`, 'info', { icone: 'mochila' });
    }
  }
  if (novidade && useJogo.getState().painel !== 'diario') useJogo.setState({ novidadesDiario: true });
}

function vibrarSeLigado(padrao: number | number[]): void {
  // durante o minuto de silêncio, nem isso; e a torre não treme na mão de quem está em outra cidade
  const { estado, leitura } = useJogo.getState();
  if (!estado.configuracoes.vibracao || estado.estrada.fora.length > 0 || leitura?.tipo === 'minuto') return;
  try {
    navigator.vibrate?.(padrao);
  } catch {
    /* sem suporte */
  }
}

/** Atalho para ler o estado do jogo em componentes. */
export function useEstado<T>(seletor: (s: GameState) => T): T {
  return useJogo((s) => seletor(s.estado));
}
