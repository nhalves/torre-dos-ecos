import { lerCodigo } from '../game/amigos';
import { SEM_LINKS } from '../loja';
import { useJogo } from '../store/jogo';

export const ENDERECO = 'https://nhalves.github.io/torre-dos-ecos/';

export type Envio = 'mandado' | 'copiado' | 'cancelado' | 'falhou';

/** Abre a folha de compartilhar do aparelho ou, sem ela, copia o texto. */
export async function mandarTexto(text: string): Promise<Envio> {
  if (navigator.share && matchMedia('(pointer: coarse)').matches) {
    try {
      await navigator.share({ text });
      return 'mandado';
    } catch (e) {
      if ((e as DOMException).name === 'AbortError') return 'cancelado';
      // sem permissão nesta página: copia
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    return 'copiado';
  } catch {
    return 'falhou';
  }
}

/** A mensagem inteira pode ser colada na praça: o código é achado dentro dela. */
export function mensagemDoEco(codigo: string, andar: number): string {
  if (SEM_LINKS) return `Meu grupo já subiu até o andar ${andar} da Torre dos Ecos. Copie esta mensagem, cole em Praça, Amigos, e o meu eco luta do seu lado.\n#${codigo}`;
  return `Meu grupo já subiu até o andar ${andar} da Torre dos Ecos. Abra o link e o meu eco luta do seu lado:\n${ENDERECO}#${codigo}\n\nJá joga? Copie esta mensagem e cole em Praça, Amigos.`;
}

/** Quem abre o link de um amigo já encontra o eco dele na praça. */
function lerEndereco(): void {
  if (!lerCodigo(location.hash)) return;
  const texto = location.hash;
  history.replaceState(history.state, '', location.pathname + location.search);
  useJogo.getState().receberAmigo(texto);
}

export function iniciarConvites(): void {
  lerEndereco();
  window.addEventListener('hashchange', lerEndereco);
}
