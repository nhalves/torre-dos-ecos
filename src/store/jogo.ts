import { create } from 'zustand';
import { comprarConstrucao } from '../game/acampamento';
import { alternarAutoSubir, desafiarChefe, mudarAndar, tocarInimigo } from '../game/combate';
import { comprarNiveisHeroi } from '../game/herois';
import { tick } from '../game/tick';
import type { ConstrucaoId, EventoJogo, GameState, HeroiId, ModoCompra } from '../game/types';
import { gravarSave, lerSave } from './persistencia';

export type Aba = 'torre' | 'herois' | 'acampamento' | 'mochila' | 'mais';

export interface Toast {
  id: number;
  texto: string;
  tipo: 'info' | 'bom' | 'raro' | 'ruim';
}

interface StoreJogo {
  estado: GameState;
  aba: Aba;
  toasts: Toast[];
  modoCompra: ModoCompra;
  setModoCompra: (m: ModoCompra) => void;
  comprarConstrucao: (id: ConstrucaoId) => void;
  comprarHeroi: (id: HeroiId) => void;
  tocar: () => { dano: number; critico: boolean };
  alternarAutoSubir: () => void;
  desafiarChefe: () => void;
  mudarAndar: (delta: number) => void;
  setAba: (aba: Aba) => void;
  avancar: (dt: number) => void;
  salvar: () => void;
  avisar: (texto: string, tipo?: Toast['tipo']) => void;
  removerToast: (id: number) => void;
}

let proximoToast = 1;

const inicial = lerSave();

export const useJogo = create<StoreJogo>((set, get) => ({
  estado: inicial.estado,
  aba: 'torre',
  toasts: [],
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
  setAba: (aba) => set({ aba }),
  avancar: (dt) => {
    const r = tick(get().estado, dt);
    set({ estado: r.estado });
    processarEventos(r.eventos);
  },
  salvar: () => {
    const estado = { ...get().estado, ultimoSave: Date.now() };
    gravarSave(estado);
    set({ estado });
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
    else if (e.tipo === 'novoAndar' && e.andar % 10 === 0) avisar(`⚠️ Andar ${e.andar}: um chefe se aproxima!`, 'info');
  }
}

/** Atalho para ler o estado do jogo em componentes. */
export function useEstado<T>(seletor: (s: GameState) => T): T {
  return useJogo((s) => seletor(s.estado));
}
