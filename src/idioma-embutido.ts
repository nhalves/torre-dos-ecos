// Na versão em um arquivo só, todos os idiomas vão dentro da página.
import en from '../idiomas/en.json';
import es from '../idiomas/es.json';
import { CHAVE_SAVE } from './game/config';
import { idiomaDoAparelho, usarIdioma } from './idioma';

const id = idiomaDoAparelho(CHAVE_SAVE);
if (id !== 'pt') usarIdioma(id, { en, es }[id]);
