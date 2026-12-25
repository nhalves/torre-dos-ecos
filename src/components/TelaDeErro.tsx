import { Component, type ReactNode } from 'react';
import { baixarSaveGuardado } from '../store/persistencia';

/** Se a tela quebrar, a pessoa vê o que fazer em vez de uma página vazia. O save fica como estava. */
export class TelaDeErro extends Component<{ children: ReactNode }, { quebrou: boolean }> {
  state = { quebrou: false };

  static getDerivedStateFromError() {
    return { quebrou: true };
  }

  render() {
    if (!this.state.quebrou) return this.props.children;
    return (
      <div className="tela-de-erro" role="alert">
        <h1>O jogo tropeçou</h1>
        <p>Seu progresso está guardado, com no máximo alguns segundos de diferença.</p>
        <button className="botao botao-ouro" onClick={() => location.reload()}>
          Abrir de novo
        </button>
        <button className="botao botao-sec" onClick={baixarSaveGuardado}>
          Baixar cópia
        </button>
        <a href="https://github.com/nhalves/torre-dos-ecos/issues" target="_blank" rel="noopener noreferrer">
          Contar o que aconteceu
        </a>
      </div>
    );
  }
}
