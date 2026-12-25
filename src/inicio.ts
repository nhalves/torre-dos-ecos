// Escolhe o idioma antes de carregar o jogo: os textos das listas são lidos uma vez só, quando os arquivos abrem.
import './tradutor';
import { CHAVE_SAVE } from './game/config';
import { idiomaDoAparelho, usarIdioma, type Idioma } from './idioma';
import { perguntarIdioma } from './idioma-escolha';

const DICIONARIOS: Record<Exclude<Idioma, 'pt'>, () => Promise<{ default: Record<string, string> }>> = {
  en: () => import('../idiomas/en.json'),
  es: () => import('../idiomas/es.json'),
};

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
  } catch {
    // o jogo mudou no servidor ou a internet caiu no meio: tenta mais uma vez e depois explica
    if (new URLSearchParams(location.search).has('de-novo')) {
      document.getElementById('root')!.textContent = 'Não deu para abrir o jogo. Confira a internet e recarregue a página. / Could not load the game. Check your connection and reload.';
      return;
    }
    const url = new URL(location.href);
    url.searchParams.set('de-novo', '1');
    location.replace(url);
  }
}
void iniciar();
