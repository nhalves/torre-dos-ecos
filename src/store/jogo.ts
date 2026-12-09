import { create } from 'zustand';
import { comprarConstrucao } from '../game/acampamento';
import { alternarAutoSubir, desafiarChefe, mudarAndar, tocarInimigo } from '../game/combate';
import { comprarNiveisHeroi } from '../game/herois';
import { desequipar, desmontar, desmontarRaridade, equipar, marcarItensVistos, melhorar } from '../game/itens';
import { NOMES_RARIDADE } from '../game/data/itens';
import { OFFLINE_MIN_S_JANELA } from '../game/config';
import { aplicarGanhosOffline, calcularGanhosOffline, tempoFora, type GanhosOffline } from '../game/offline';
import { comprarNo, ecosAoPrestigiar, prestigiar } from '../game/prestigio';
import { tick } from '../game/tick';
import type { ConstrucaoId, EventoJogo, GameState, HeroiId, ModoCompra, NoEcoId, Raridade, Slot } from '../game/types';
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
  avancar: (dt: number) => void;
  salvar: () => void;
  avisar: (texto: string, tipo?: Toast['tipo']) => void;
  removerToast: (id: number) => void;
}

let proximoToast = 1;

const inicial = lerSave();
const ganhosIniciais = inicial.novo ? null : calcularGanhosOffline(inicial.estado, tempoFora(Date.now(), inicial.estado.ultimoSave));

export const useJogo = create<StoreJogo>((set, get) => ({
  estado: inicial.estado,
  aba: 'torre',
  toasts: [],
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
      set({ estado: depois, aba: 'torre' });
      get().salvar();
      get().avisar(`🌀 Você ecoou e ganhou ${ganho} Eco${ganho === 1 ? '' : 's'}!`, 'bom');
    }, 900);
    setTimeout(() => set({ animandoPrestigio: false }), 2000);
  },
  comprarNo: (id) => set((s) => ({ estado: comprarNo(s.estado, id) })),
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
  comprarConstrucao: (id) => set((s) => ({ estado: comprarConstrucao(s.estado, id, s.modoCompra) })),
  comprarHeroi: (id) => set((s) => ({ estado: comprarNiveisHeroi(s.estado, id, s.modoCompra) })),
  tocar: () => {
    const r = tocarInimigo(get().estado);
    if (r.estado !== get().estado) set({ estado: r.estado });
    processarEventos(r.eventos);
    return { dano: r.dano, critico: r.critico };
  },
  alternarAutoSubir: () => set((s) => ({ estado: alternarAutoSubir(s.estado) })),
  desafiarChefe: () => set((s) => ({ estado: desafiarChefe(s.estado) })),
  mudarAndar: (delta) => set((s) => ({ estado: mudarAndar(s.estado, delta) })),
  equipar: (itemId, heroi) => set((s) => ({ estado: equipar(s.estado, itemId, heroi) })),
  desequipar: (heroi, slot) => {
    const antes = get().estado;
    const depois = desequipar(antes, heroi, slot);
    if (depois === antes) get().avisar('A mochila está cheia.', 'ruim');
    set({ estado: depois });
  },
  desmontar: (itemId) => set((s) => ({ estado: desmontar(s.estado, itemId) })),
  desmontarRaridade: (r) => set((s) => ({ estado: desmontarRaridade(s.estado, r) })),
  melhorar: (itemId) => set((s) => ({ estado: melhorar(s.estado, itemId) })),
  marcarItensVistos: () => set((s) => ({ estado: marcarItensVistos(s.estado) })),
  setAba: (aba) => {
    // ao sair da Mochila, os itens deixam de ser "novos"
    if (get().aba === 'mochila' && aba !== 'mochila') get().marcarItensVistos();
    set({ aba });
  },
  avancar: (dt) => {
    const r = tick(get().estado, dt);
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
}));

function processarEventos(eventos: EventoJogo[]): void {
  if (eventos.length === 0) return;
  const { avisar } = useJogo.getState();
  for (const e of eventos) {
    if (e.tipo === 'chefeFalhou') avisar(`⏱️ O chefe do andar ${e.andar} venceu. Fique mais forte e desafie de novo!`, 'ruim');
    else if (e.tipo === 'drop' && (e.item.raridade === 'epico' || e.item.raridade === 'lendario')) {
      avisar(`${e.item.raridade === 'lendario' ? '🌟' : '💜'} Item ${NOMES_RARIDADE[e.item.raridade]}: ${e.item.nome}!${e.desmontadoAuto ? ' (mochila cheia: virou fragmentos)' : ''}`, 'raro');
    } else if (e.tipo === 'drop' && e.desmontadoAuto && e.item.raridade !== 'comum') {
      avisar(`🎒 Mochila cheia: ${e.item.nome} virou fragmentos.`, 'info');
    } else if (e.tipo === 'novoAndar' && e.andar % 10 === 0) avisar(`⚠️ Andar ${e.andar}: um chefe se aproxima!`, 'info');
  }
}

/** Atalho para ler o estado do jogo em componentes. */
export function useEstado<T>(seletor: (s: GameState) => T): T {
  return useJogo((s) => seletor(s.estado));
}
