// Quem pode gravar o progresso: só a última aba aberta, e nunca por cima de um save que esta versão não sabe ler.
import { create } from 'zustand';

export type Parada = 'outraAba' | 'versaoNova';

interface Guarda {
  /** O jogo parou de rodar e de gravar nesta aba. */
  parada: Parada | null;
  /** O navegador recusou a última gravação. */
  semGravar: boolean;
}

export const useGuarda = create<Guarda>(() => ({ parada: null, semGravar: false }));

export const parado = (): boolean => useGuarda.getState().parada !== null;

export function parar(parada: Parada): void {
  if (!parado()) useGuarda.setState({ parada });
}

const CHAVE_ABA = 'torre-dos-ecos:aba';
const minha = `${Date.now()}-${Math.random().toString(36).slice(2)}`;

function conferirVez(): void {
  try {
    const dona = localStorage.getItem(CHAVE_ABA);
    if (dona && dona !== minha) parar('outraAba');
  } catch {
    // sem armazenamento, as abas não disputam nada
  }
}

/** A última aba aberta fica com o jogo. As outras param antes de gravar por cima dela. */
export function tomarVez(): void {
  try {
    localStorage.setItem(CHAVE_ABA, minha);
  } catch {
    return;
  }
  window.addEventListener('storage', (e) => {
    if (e.key === CHAVE_ABA) conferirVez();
  });
  // uma página que o navegador congelou não recebe o aviso: confere ao voltar
  window.addEventListener('pageshow', conferirVez);
  document.addEventListener('visibilitychange', conferirVez);
}
