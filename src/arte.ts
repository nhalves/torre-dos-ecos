// Imagens do jogo (geradas por scripts/gerar-arte.cjs), buscadas pelo nome do arquivo.
const ARQUIVOS = import.meta.glob<string>('./assets/arte/*.webp', { eager: true, query: '?url', import: 'default' });

const prontas = new Map<string, HTMLImageElement>();

/** Deixa as imagens já decodificadas, para a troca de região não piscar. */
export function prepararArte(nomes: string[]): void {
  for (const nome of nomes) {
    if (prontas.has(nome)) continue;
    const img = new Image();
    img.src = arte(nome);
    prontas.set(nome, img);
    void img.decode?.().catch(() => {});
  }
}

export function arte(nome: string): string {
  return ARQUIVOS[`./assets/arte/${nome}.webp`] ?? '';
}
