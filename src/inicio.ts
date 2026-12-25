// Escolhe o idioma antes de carregar o jogo: os textos das listas são lidos uma vez só, quando os arquivos abrem.
import { CHAVE_SAVE } from './game/config';
import { idiomaDoAparelho, usarIdioma, type Idioma } from './idioma';

const DICIONARIOS: Record<Exclude<Idioma, 'pt'>, () => Promise<{ default: Record<string, string> }>> = {
  en: () => import('../idiomas/en.json'),
  es: () => import('../idiomas/es.json'),
};

async function iniciar(): Promise<void> {
  const id = idiomaDoAparelho(CHAVE_SAVE);
  if (id !== 'pt') {
    try {
      usarIdioma(id, (await DICIONARIOS[id]()).default);
    } catch {
      // sem o arquivo do idioma o jogo abre em português
    }
  }
  await import('./main');
}
void iniciar();
