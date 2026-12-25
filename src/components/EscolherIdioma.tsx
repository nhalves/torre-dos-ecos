import { IDIOMAS, idiomaAtual, trocarIdioma } from '../idioma';

/** Cada idioma aparece no próprio nome, para quem caiu na língua errada se achar. */
export function EscolherIdioma({ classe = '' }: { classe?: string }) {
  return (
    <div className={`seletor idiomas ${classe}`} role="group" aria-label="Idioma">
      {IDIOMAS.map((i) => (
        <button key={i.id} lang={i.local} className={i.id === idiomaAtual() ? 'ativo' : ''} aria-pressed={i.id === idiomaAtual()} onClick={() => trocarIdioma(i.id)}>
          {i.nome}
        </button>
      ))}
    </div>
  );
}
