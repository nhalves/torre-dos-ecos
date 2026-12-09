import { create } from 'zustand';
import { comprarConstrucao } from '../game/acampamento';
import { alternarAutoSubir, desafiarChefe, mudarAndar, tocarInimigo } from '../game/combate';
import { comprarNiveisHeroi } from '../game/herois';
import { desequipar, desmontar, desmontarRaridade, equipar, marcarItensVistos, melhorar } from '../game/itens';
import { NOMES_RARIDADE } from '../game/data/itens';
import { OFFLINE_MIN_S_JANELA } from '../game/config';
import { aplicarGanhosOffline, calcularGanhosOffline, tempoFora, type GanhosOffline } from '../game/offline';
import { comprarNo, ecosAoPrestigiar, prestigiar } from '../game/prestigio';
import { atualizarProgresso, descricaoMissao } from '../game/progresso';
import { CONQUISTA_POR_ID } from '../game/data/conquistas';
import { formatarNumero } from '../game/format';
import { tick } from '../game/tick';
import type { ConstrucaoId, EventoJogo, GameState, HeroiId, ModoCompra, NoEcoId, Raridade, Slot } from '../game/types';
import { criarEstadoInicial } from '../game/estado';
import { importarBase64 } from '../game/save';
import type { Configuracoes } from '../game/types';
import { gravarSave, lerSave } from './persistencia';

export type Aba = 'torre' | 'herois' | 'acampamento' | 'mochila' | 'mais';

export type PainelMais = 'prestigio' | 'missoes' | 'conquistas' | 'estatisticas' | 'configuracoes' | 'dev';

export interface Toast {
  id: number;
  texto: string;
  tipo: 'info' | 'bom' | 'raro' | 'ruim';
}

interface StoreJogo {
  estado: GameState;
  aba: Aba;
  toasts: Toast[];
  novidadesMais: boolean;
  painel: PainelMais | null;
  abrirPainel: (p: PainelMais) => void;
  fecharPainel: () => void;
  animandoPrestigio: boolean;
  prestigiar: () => void;
  comprarNo: (id: NoEcoId) => void;
  ganhosOffline: GanhosOffline | null;
  coletarOffline: () => void;
  voltarDeAusencia: (segundos: number) => void;
  modoCompra: ModoCompra;
  setModoCompra: (m: ModoCompra) => void;
  comprarConstrucao: (id: ConstrucaoId) => void;
  comprarHeroi: (id: HeroiId) => void;
  tocar: () => { dano: number; critico: boolean };
  alternarAutoSubir: () => void;
  desafiarChefe: () => void;
  mudarAndar: (delta: number) => void;
  equipar: (itemId: string, heroi: HeroiId) => void;
  desequipar: (heroi: HeroiId, slot: Slot) => void;
  desmontar: (itemId: string) => void;
  desmontarRaridade: (r: Raridade) => void;
  melhorar: (itemId: string) => void;
  marcarItensVistos: () => void;
  setAba: (aba: Aba) => void;
  velocidade: number;
  setVelocidade: (v: number) => void;
  devAplicar: (fn: (e: GameState) => GameState) => void;
  setConfig: (c: Partial<Configuracoes>) => void;
  importarSave: (codigo: string) => boolean;
  apagarProgresso: () => void;
  avancar: (dt: number) => void;
  salvar: () => void;
  avisar: (texto: string, tipo?: Toast['tipo']) => void;
  removerToast: (id: number) => void;
}

let proximoToast = 1;

const inicial = lerSave();
const ganhosIniciais = inicial.novo ? null : calcularGanhosOffline(inicial.estado, tempoFora(Date.now(), inicial.estado.ultimoSave));

export const useJogo = create<StoreJogo>((set, get) => {
  /** Aplica um novo estado vindo de uma ação, conferindo conquistas e missões. */
  const aplicar = (novo: GameState, eventosExtras: EventoJogo[] = []) => {
    if (novo === get().estado && eventosExtras.length === 0) return;
    const r = atualizarProgresso(novo);
    set({ estado: r.estado });
    processarEventos([...eventosExtras, ...r.eventos]);
  };
  return {
  estado: inicial.estado,
  aba: 'torre',
  toasts: [],
  novidadesMais: false,
  painel: null,
  abrirPainel: (painel) => set({ painel }),
  fecharPainel: () => set({ painel: null }),
  animandoPrestigio: false,
  prestigiar: () => {
    const antes = get().estado;
    const ganho = ecosAoPrestigiar(antes);
    const depois = prestigiar(antes);
    if (depois === antes) return;
    set({ animandoPrestigio: true, painel: null });
    // troca o estado no meio da animação
    setTimeout(() => {
      set({ aba: 'torre' });
      aplicar(depois);
      get().salvar();
      get().avisar(`🌀 Você ecoou e ganhou ${ganho} Eco${ganho === 1 ? '' : 's'}!`, 'bom');
    }, 900);
    setTimeout(() => set({ animandoPrestigio: false }), 2000);
  },
  comprarNo: (id) => aplicar(comprarNo(get().estado, id)),
  ganhosOffline: ganhosIniciais && ganhosIniciais.segundosFora >= OFFLINE_MIN_S_JANELA ? ganhosIniciais : null,
  coletarOffline: () => {
    const g = get().ganhosOffline;
    if (!g) return;
    set((s) => ({ estado: aplicarGanhosOffline(s.estado, g), ganhosOffline: null }));
  },
  voltarDeAusencia: (segundos) => {
    if (segundos < OFFLINE_MIN_S_JANELA) {
      get().avancar(segundos);
      return;
    }
    const pendente = get().ganhosOffline;
    const estado = pendente ? aplicarGanhosOffline(get().estado, pendente) : get().estado;
    set({ estado, ganhosOffline: calcularGanhosOffline(estado, segundos) });
  },
  modoCompra: 1,
  setModoCompra: (modoCompra) => set({ modoCompra }),
  comprarConstrucao: (id) => aplicar(comprarConstrucao(get().estado, id, get().modoCompra)),
  comprarHeroi: (id) => aplicar(comprarNiveisHeroi(get().estado, id, get().modoCompra)),
  tocar: () => {
    const r = tocarInimigo(get().estado);
    aplicar(r.estado, r.eventos);
    return { dano: r.dano, critico: r.critico };
  },
  alternarAutoSubir: () => aplicar(alternarAutoSubir(get().estado)),
  desafiarChefe: () => aplicar(desafiarChefe(get().estado)),
  mudarAndar: (delta) => aplicar(mudarAndar(get().estado, delta)),
  equipar: (itemId, heroi) => aplicar(equipar(get().estado, itemId, heroi)),
  desequipar: (heroi, slot) => {
    const antes = get().estado;
    const depois = desequipar(antes, heroi, slot);
    if (depois === antes) get().avisar('A mochila está cheia.', 'ruim');
    aplicar(depois);
  },
  desmontar: (itemId) => aplicar(desmontar(get().estado, itemId)),
  desmontarRaridade: (r) => aplicar(desmontarRaridade(get().estado, r)),
  melhorar: (itemId) => aplicar(melhorar(get().estado, itemId)),
  marcarItensVistos: () => aplicar(marcarItensVistos(get().estado)),
  setAba: (aba) => {
    // ao sair da Mochila, os itens deixam de ser "novos"
    if (get().aba === 'mochila' && aba !== 'mochila') get().marcarItensVistos();
    set(aba === 'mais' ? { aba, novidadesMais: false } : { aba });
  },
  velocidade: 1,
  setVelocidade: (velocidade) => set({ velocidade }),
  devAplicar: (fn) => aplicar(fn(get().estado)),
  setConfig: (c) => set((s) => ({ estado: { ...s.estado, configuracoes: { ...s.estado.configuracoes, ...c } } })),
  importarSave: (codigo) => {
    const r = importarBase64(codigo);
    if (!r.ok) return false;
    set({ estado: r.estado, ganhosOffline: null, painel: null, aba: 'torre' });
    get().salvar();
    return true;
  },
  apagarProgresso: () => {
    set({ estado: criarEstadoInicial(), ganhosOffline: null, painel: null, aba: 'torre', toasts: [] });
    get().salvar();
  },
  avancar: (dt) => {
    const r = tick(get().estado, dt * get().velocidade);
    set({ estado: r.estado });
    processarEventos(r.eventos);
  },
  salvar: () => {
    const agora = Date.now();
    const estado = { ...get().estado, ultimoSave: agora };
    set({ estado });
    // ganhos offline ainda não coletados vão para o save, para nunca se perderem
    const pendente = get().ganhosOffline;
    gravarSave(pendente ? { ...aplicarGanhosOffline(estado, pendente), ultimoSave: agora } : estado);
  },
  avisar: (texto, tipo = 'info') => {
    const id = proximoToast++;
    set((s) => ({ toasts: [...s.toasts.slice(-3), { id, texto, tipo }] }));
    setTimeout(() => get().removerToast(id), 3500);
  },
  removerToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  };
});

function processarEventos(eventos: EventoJogo[]): void {
  if (eventos.length === 0) return;
  const { avisar } = useJogo.getState();
  const fmt = (n: number) => formatarNumero(n, useJogo.getState().estado.configuracoes.notacao);
  let novidade = false;
  for (const e of eventos) {
    if (e.tipo === 'abate' && e.chefe) vibrarSeLigado([40, 40, 80]);
    if (e.tipo === 'drop' && e.item.raridade === 'lendario') vibrarSeLigado([80, 60, 160]);
    if (e.tipo === 'conquista') {
      const c = CONQUISTA_POR_ID[e.id];
      if (c) avisar(`🏆 Conquista: ${c.nome} (+1% de dano)`, 'bom');
      novidade = true;
      continue;
    }
    if (e.tipo === 'missao') {
      const r = e.missao.recompensa;
      avisar(`📜 Missão concluída: ${descricaoMissao(e.missao, fmt)} → +${fmt(r.valor)} ${r.tipo === 'ouro' ? 'de ouro' : 'fragmentos'}`, 'bom');
      novidade = true;
      continue;
    }
    if (e.tipo === 'chefeFalhou') avisar(`⏱️ O chefe do andar ${e.andar} venceu. Fique mais forte e desafie de novo!`, 'ruim');
    else if (e.tipo === 'drop' && (e.item.raridade === 'epico' || e.item.raridade === 'lendario')) {
      avisar(`${e.item.raridade === 'lendario' ? '🌟' : '💜'} Item ${NOMES_RARIDADE[e.item.raridade]}: ${e.item.nome}!${e.desmontadoAuto ? ' (mochila cheia: virou fragmentos)' : ''}`, 'raro');
    } else if (e.tipo === 'drop' && e.desmontadoAuto && e.item.raridade !== 'comum') {
      avisar(`🎒 Mochila cheia: ${e.item.nome} virou fragmentos.`, 'info');
    } else if (e.tipo === 'novoAndar' && e.andar % 10 === 0) avisar(`⚠️ Andar ${e.andar}: um chefe se aproxima!`, 'info');
  }
  if (novidade && useJogo.getState().aba !== 'mais') useJogo.setState({ novidadesMais: true });
}

function vibrarSeLigado(padrao: number | number[]): void {
  if (!useJogo.getState().estado.configuracoes.vibracao) return;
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
