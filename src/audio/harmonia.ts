/** A escala e o acorde que a trilha toca agora. Os efeitos seguem isto para soar como parte da música, em qualquer região. */
export interface Harmonia {
  tom: number; // nota MIDI da tônica
  escala: readonly number[]; // sete graus, em semitons
  grau: number; // onde começa o acorde do compasso
}

export function notaDoGrau(h: Harmonia, grau: number): number {
  const g = h.grau + grau;
  return h.tom + 12 * Math.floor(g / 7) + h.escala[((g % 7) + 7) % 7];
}

/** A nota da escala mais perto desta. */
export function afinar(h: Harmonia, midi: number): number {
  for (const d of [0, 1, -1, 2, -2]) if (h.escala.includes((((midi + d - h.tom) % 12) + 12) % 12)) return midi + d;
  return midi;
}

const DEGRAUS = [0, 2, 4, 7, 9, 11, 14, 16];

/** Acertos seguidos no anel sobem pelo acorde que está soando. `sequencia` começa em 1. */
export function notaDoAcerto(h: Harmonia, sequencia: number): number {
  const base = notaDoGrau(h, 0);
  const subir = 12 * Math.ceil((64 - base) / 12); // a primeira fica entre 64 e 75
  return notaDoGrau(h, DEGRAUS[Math.min(DEGRAUS.length, Math.max(1, sequencia)) - 1]) + subir;
}
