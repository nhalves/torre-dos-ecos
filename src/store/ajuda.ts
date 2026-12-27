import { create } from 'zustand';

/** O modo "o que é isto?": com ele ligado, tocar em algo explica em vez de usar, e a luta espera. */
export const useAjuda = create<{ ligada: boolean; alternar: () => void; desligar: () => void }>((set) => ({
  ligada: false,
  alternar: () => set((s) => ({ ligada: !s.ligada })),
  desligar: () => set({ ligada: false }),
}));
