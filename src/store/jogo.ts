import { create } from 'zustand';
import { tick } from '../game/tick';
import type { EventoJogo, GameState } from '../game/types';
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
  // preenchido nas próximas fases
}

/** Atalho para ler o estado do jogo em componentes. */
export function useEstado<T>(seletor: (s: GameState) => T): T {
  return useJogo((s) => seletor(s.estado));
}
