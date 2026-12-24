// Sorteio com semente: a mesma chave dá a mesma sequência em qualquer aparelho.

/** Texto → semente de 32 bits (FNV-1a). */
function semente(chave: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < chave.length; i++) h = Math.imul(h ^ chave.charCodeAt(i), 0x01000193);
  return h >>> 0;
}

/** Gerador mulberry32: só contas inteiras, para não variar entre navegadores. */
export function sorteioDe(chave: string): () => number {
  let a = semente(chave);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const umDe = <T>(lista: readonly T[], rng: () => number): T => lista[Math.min(lista.length - 1, Math.floor(rng() * lista.length))];

/** Os mesmos itens em outra ordem. */
export function embaralhar<T>(lista: readonly T[], rng: () => number): T[] {
  const r = [...lista];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}
