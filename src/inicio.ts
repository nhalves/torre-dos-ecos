// Escolhe o idioma antes de carregar o jogo: os textos das listas são lidos uma vez só, quando os arquivos abrem.
import './tradutor';
import { CHAVE_SAVE } from './game/config';
import { idiomaDoAparelho, usarIdioma, type Idioma } from './idioma';
import { perguntarIdioma } from './idioma-escolha';

const DICIONARIOS: Record<Exclude<Idioma, 'pt'>, () => Promise<{ default: Record<string, string> }>> = {
  en: () => import('../idiomas/en.json'),
  es: () => import('../idiomas/es.json'),
};

/** Abriu: a próxima falha ganha outra tentativa, e o link copiado sai limpo. */
function limparTentativa(): void {
  const url = new URL(location.href);
  if (!url.searchParams.has('de-novo')) return;
  url.searchParams.delete('de-novo');
  history.replaceState(history.state, '', url);
}

/** Nada do jogo carregou, nem os textos nem os estilos. O progresso continua no navegador, e dá para levar uma cópia. */
function explicarFalha(): void {
  const raiz = document.getElementById('root')!;
  raiz.textContent = 'Não deu para abrir o jogo. Confira a internet e recarregue a página. / Could not load the game. Check your connection and reload.';
  let save: string | null = null;
  try {
    save = localStorage.getItem(CHAVE_SAVE);
  } catch {
    // sem armazenamento não há progresso para copiar
  }
  if (!save) return;
  const bytes = new TextEncoder().encode(save);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([btoa(bin)], { type: 'text/plain' }));
  link.download = 'torre-dos-ecos.txt';
  link.textContent = 'Baixar meu progresso / Download my progress';
  link.style.cssText = 'display:block;padding:16px 0;color:inherit';
  raiz.append(link);
}

async function iniciar(): Promise<void> {
  const visita = idiomaDoAparelho(CHAVE_SAVE);
  const id = visita.perguntar ? await perguntarIdioma(visita.id) : visita.id;
  if (id !== 'pt') {
    try {
      usarIdioma(id, (await DICIONARIOS[id]()).default);
    } catch {
      // sem o arquivo do idioma o jogo abre em português
    }
  }
  try {
    await import('./main');
    limparTentativa();
  } catch {
    // o jogo mudou no servidor ou a internet caiu no meio: tenta mais uma vez e depois explica
    if (new URLSearchParams(location.search).has('de-novo')) {
      explicarFalha();
      return;
    }
    const url = new URL(location.href);
    url.searchParams.set('de-novo', '1');
    location.replace(url);
  }
}
void iniciar();
