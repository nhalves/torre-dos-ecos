/** Fone sem fio atrasa o som, e o navegador nem sempre sabe quanto. O ajuste é deste aparelho, então fica fora do save. */
const CHAVE = 'torre-dos-ecos:atraso-som';
export const ATRASO_MAX_S = 0.5;
/** Menos que isto é a mão da pessoa, e não o fone. */
const ATRASO_MIN_S = 0.04;
export const TOQUES_PARA_MEDIR = 8;

const limitar = (s: number) => (Number.isFinite(s) && s >= ATRASO_MIN_S ? Math.min(ATRASO_MAX_S, s) : 0);

let atraso = ler();

function ler(): number {
  try {
    return limitar(Number(localStorage.getItem(CHAVE)) / 1000);
  } catch {
    return 0;
  }
}

/** Segundos que o som leva a mais para chegar ao ouvido. */
export const atrasoDoSom = (): number => atraso;

export function guardarAtraso(segundos: number): void {
  atraso = limitar(segundos);
  try {
    if (atraso === 0) localStorage.removeItem(CHAVE);
    else localStorage.setItem(CHAVE, String(Math.round(atraso * 1000)));
  } catch {
    // vale até fechar o jogo
  }
}

/**
 * Quanto o som atrasa, pelos toques de quem acompanha uma batida regular.
 * Devolve null se os toques não concordam entre si: melhor pedir de novo que gravar um número qualquer.
 */
export function medirAtraso(toques: readonly number[], primeira: number, intervalo: number): number | null {
  if (toques.length < TOQUES_PARA_MEDIR) return null;
  // os dois primeiros são de quem ainda está pegando o ritmo
  const d = toques
    .slice(2)
    .map((t) => {
      const q = (t - primeira) / intervalo;
      // de um pouco antes da batida até quase a próxima
      const f = q - Math.floor(q);
      return (f > 0.85 ? f - 1 : f) * intervalo;
    })
    .sort((a, b) => a - b);
  const meio = d[Math.floor(d.length / 2)];
  const concordam = d.filter((x) => Math.abs(x - meio) < 0.07).length;
  return concordam >= d.length * 0.6 ? limitar(meio) : null;
}
