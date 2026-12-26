import { create } from 'zustand';
import type { ModoCompra } from '../game/types';

// O que é do aparelho, e não do progresso: fica fora do save, para o tamanho do texto do celular não ir junto para o computador.
export interface Preferencias {
  textoGrande: boolean;
  telaAcesa: boolean;
  modoCompra: ModoCompra;
}

const CHAVE = 'torre-dos-ecos:aparelho';
const MODOS: ModoCompra[] = [1, 10, 'marco', 'max'];

/** Só entra o que tem o formato certo: o resto fica no padrão. */
export function lerPreferencias(texto: string | null): Preferencias {
  let lido: Partial<Record<keyof Preferencias, unknown>> = {};
  try {
    lido = (JSON.parse(texto ?? '{}') ?? {}) as typeof lido;
  } catch {
    // texto estragado vale como vazio
  }
  return {
    textoGrande: lido.textoGrande === true,
    telaAcesa: lido.telaAcesa === true,
    modoCompra: MODOS.find((m) => m === lido.modoCompra) ?? 1,
  };
}

function guardadas(): string | null {
  try {
    return localStorage.getItem(CHAVE);
  } catch {
    return null;
  }
}

export const usePreferencias = create<Preferencias>(() => lerPreferencias(guardadas()));

export function mudarPreferencias(p: Partial<Preferencias>): void {
  usePreferencias.setState(p);
  try {
    localStorage.setItem(CHAVE, JSON.stringify(usePreferencias.getState()));
  } catch {
    // sem armazenamento, vale só para esta visita
  }
}
