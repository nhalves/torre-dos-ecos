import { Component, type ReactNode } from 'react';
import { SEM_LINKS } from '../loja';
import { baixarSaveGuardado, voltarACopia } from '../store/persistencia';

/** Se a tela quebrar, a pessoa vê o que fazer em vez de uma página vazia. O save fica como estava. */
export class TelaDeErro extends Component<{ children: ReactNode }, { quebrou: boolean; semCopia: boolean }> {
  state = { quebrou: false, semCopia: false };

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
        <button className="botao botao-sec" disabled={this.state.semCopia} onClick={() => (voltarACopia() ? location.reload() : this.setState({ semCopia: true }))}>
          {this.state.semCopia ? 'Nenhuma cópia para usar' : 'Voltar à última cópia do dia'}
        </button>
        {!SEM_LINKS && (
          <a href="https://github.com/nhalves/torre-dos-ecos/issues" target="_blank" rel="noopener noreferrer">
            Contar o que aconteceu
          </a>
        )}
      </div>
    );
  }
}
