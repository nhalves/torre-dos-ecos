// Na versão em um arquivo só, todos os idiomas vão dentro da página.
import en from '../idiomas/en.json';
import es from '../idiomas/es.json';
import { CHAVE_SAVE } from './game/config';
import { idiomaDoAparelho, usarIdioma } from './idioma';
import { perguntarIdioma } from './idioma-escolha';

const visita = idiomaDoAparelho(CHAVE_SAVE);
// o resto da página só roda depois da resposta
const id = visita.perguntar ? await perguntarIdioma(visita.id) : visita.id;
if (id !== 'pt') usarIdioma(id, { en, es }[id]);
