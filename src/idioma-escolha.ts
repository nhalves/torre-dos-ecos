// A pergunta de quem abre o jogo pela primeira vez. Vem antes do jogo, porque os textos são lidos uma vez só.
// É feita sem React, para aparecer enquanto o resto nem começou a baixar.
import '@fontsource/grenze-gotisch/latin-600.css';
import '@fontsource/alegreya-sans/latin-500.css';
import '@fontsource/alegreya-sans/latin-800.css';
import praca from './assets/arte/praca-festa.webp';
import sino from './assets/arte/sino-festa.webp';
import { guardarIdioma, IDIOMAS, type Idioma } from './idioma';
import './idioma-escolha.css';

const TEXTOS: Record<Idioma, { jogar: string; depois: string }> = {
  pt: { jogar: 'Jogar em português', depois: 'Dá para trocar depois nas Configurações.' },
  en: { jogar: 'Play in English', depois: 'You can change it later in Settings.' },
  es: { jogar: 'Jugar en español', depois: 'Puedes cambiarlo después en Configuración.' },
};

/** Mostra os idiomas, com o sugerido em destaque, e espera a escolha. A tela fica até o jogo entrar no lugar dela. */
export function perguntarIdioma(sugerido: Idioma): Promise<Idioma> {
  return new Promise((responder) => {
    const tela = document.createElement('main');
    tela.className = 'escolha';
    tela.translate = false; // cada língua fica no próprio nome, mesmo com o tradutor do navegador ligado
    tela.style.backgroundImage = `url("${praca}")`;

    const figura = document.createElement('img');
    figura.src = sino;
    figura.alt = '';
    const titulo = document.createElement('h1');
    const opcoes = document.createElement('div');
    opcoes.className = 'escolha-opcoes';
    opcoes.setAttribute('role', 'group');
    opcoes.setAttribute('aria-label', 'Idioma / Language');
    const depois = document.createElement('p');
    const falarEm = (id: Idioma) => {
      const { local, jogo } = IDIOMAS.find((i) => i.id === id)!;
      titulo.textContent = document.title = jogo;
      depois.textContent = TEXTOS[id].depois;
      titulo.lang = depois.lang = local;
    };
    falarEm(sugerido);

    let respondido = false;
    for (const { id, local } of IDIOMAS) {
      const botao = document.createElement('button');
      botao.type = 'button';
      botao.lang = local;
      botao.textContent = TEXTOS[id].jogar;
      if (id === sugerido) botao.className = 'sugerido';
      botao.addEventListener('click', () => {
        if (respondido) return;
        respondido = true;
        botao.classList.add('escolhido');
        tela.setAttribute('aria-busy', 'true');
        falarEm(id);
        guardarIdioma(id);
        responder(id);
      });
      opcoes.append(botao);
    }
    tela.append(figura, titulo, opcoes, depois);
    document.getElementById('root')!.replaceChildren(tela);
  });
}
