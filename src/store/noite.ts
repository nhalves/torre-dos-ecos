import { create } from 'zustand';
import type { CidadeId, HeroiId, MoradorId, Casa, Noite } from '../game/types';
import { aceitarAjuda, andarNoite, baterPalma, comecarNoite, desafiarAmigo, escreverNaNoite, guardarNoite, partir, prepararCidade, tentarRuaDeNovo, type Palma } from '../game/estrada';
import { CENA_DA_CIDADE } from '../game/data/cenas-estrada';
import { emitir } from './eventos';
import { useJogo } from './jogo';

/** Um relógio só para a noite: a torre segue no dela. */
interface StoreNoite {
  noite: Noite | null;
  parada: boolean;
  /** O que a noite que acabou de ser vencida trouxe, para a tela do fim. */
  ganho: { primeira: boolean; nova: boolean } | null;
  sair: () => void;
  /** O amigo cuja música a pessoa quer superar: o preparo da estrada abre para ela. */
  desafio: string | null;
  desafiar: (amigo: string | null) => void;
  comecar: (cidade: CidadeId, qual: number, trio: HeroiId[], escrita: Casa[]) => void;
  escrever: (casas: Casa[]) => void;
  aceitar: (id: MoradorId) => void;
  tentarDeNovo: () => void;
  pausar: (sim: boolean) => void;
  palma: () => Palma;
}

let vistaEm = 0; // performance.now() da última conta
const MAIOR_PASSO_S = 0.5;

export const useNoite = create<StoreNoite>((set, get) => ({
  noite: null,
  parada: false,
  ganho: null,
  desafio: null,
  desafiar: (desafio) => {
    set({ desafio });
    if (desafio) useJogo.getState().abrirPainel('estrada');
    else useJogo.getState().abrirPraca('amigos');
  },
  comecar: (cidade, qual, trio, escrita) => {
    const jogo = useJogo.getState();
    const { desafio } = get();
    const amigo = jogo.estado.praca.amigos.find((a) => a.id === desafio);
    const noite = desafio === null ? comecarNoite(jogo.estado, cidade, qual, trio, escrita) : amigo ? desafiarAmigo(jogo.estado, amigo, trio, escrita) : null;
    if (!noite) return;
    vistaEm = performance.now();
    set({ noite, parada: false, ganho: null, desafio: null });
    useJogo.setState((s) => ({ painel: null, toasts: [], estado: partir(prepararCidade(s.estado, cidade, trio, noite.escrita), trio) }));
    jogo.salvar();
    emitir({ tipo: 'rua', como: 'comeca' });
  },
  sair: () => {
    const { noite } = get();
    if (!noite) return;
    const primeira = get().ganho?.primeira ?? false;
    set({ noite: null, parada: false, ganho: null });
    useJogo.setState((s) => ({ estado: partir(prepararCidade(s.estado, noite.cidade, noite.trio, noite.escrita), []) }));
    const jogo = useJogo.getState();
    jogo.salvar();
    if (primeira) {
      jogo.verCena(CENA_DA_CIDADE[noite.cidade]);
      if (noite.cidade === 'outramargem') useJogo.getState().lerDepois({ tipo: 'margem', id: 'margem' });
    } else if (noite.amigo) jogo.abrirPraca('amigos');
    else jogo.abrirPainel('estrada');
  },
  escrever: (casas) => set((s) => (s.noite ? { noite: escreverNaNoite(useJogo.getState().estado, s.noite, casas) } : {})),
  aceitar: (id) => {
    const { noite } = get();
    if (!noite) return;
    vistaEm = performance.now();
    set({ noite: aceitarAjuda(noite, id) });
    emitir({ tipo: 'rua', como: 'comeca' });
  },
  tentarDeNovo: () => {
    const { noite } = get();
    if (!noite) return;
    vistaEm = performance.now();
    set({ noite: tentarRuaDeNovo(noite) });
    emitir({ tipo: 'rua', como: 'comeca' });
  },
  pausar: (parada) => {
    vistaEm = performance.now();
    set({ parada });
  },
  palma: () => {
    passarNoite();
    const { noite, parada } = get();
    if (!noite || parada) return 'fora';
    const r = baterPalma(noite);
    set({ noite: r.noite });
    emitir({ tipo: 'palma', como: r.palma });
    return r.palma;
  },
}));

/** Leva a noite até este instante. Chamado pelo laço do jogo e antes de cada palma. */
export function passarNoite(): void {
  const { noite, parada } = useNoite.getState();
  const agora = performance.now();
  const dt = Math.min(MAIOR_PASSO_S, (agora - vistaEm) / 1000);
  vistaEm = agora;
  if (!noite || parada || noite.fase !== 'toca') return;
  const depois = andarNoite(useJogo.getState().estado, noite, dt);
  useNoite.setState({ noite: depois });
  if (depois.fase === 'toca') return;
  emitir({ tipo: 'rua', como: depois.fase === 'perdeu' ? 'perdeu' : depois.fase === 'ganhou' ? 'noite' : 'venceu' });
  if (depois.fase !== 'ganhou') return;
  const jogo = useJogo.getState();
  const antes = jogo.estado.estrada.noites[depois.cidade];
  useNoite.setState({ ganho: { primeira: !depois.amigo && antes === 0, nova: !depois.amigo && depois.qual >= antes } });
  jogo.guardarViagem(guardarNoite(jogo.estado, depois));
}

/** Onde a noite está agora, entre uma conta e outra: para o anel correr liso. */
export function posicaoAgora(n: Noite, segundosPorCompasso: number): number {
  return n.fase === 'toca' && !useNoite.getState().parada ? n.posicao + Math.min(0.25, (performance.now() - vistaEm) / 1000) / segundosPorCompasso : n.posicao;
}
