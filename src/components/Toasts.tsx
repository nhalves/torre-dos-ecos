import { useJogo } from '../store/jogo';
import { Icone } from './Icone';

/** Um aviso por vez, em uma linha, sem bloquear toques. */
export function Toasts() {
  const aviso = useJogo((s) => s.toasts[0]);
  return (
    <div className="toasts" aria-live="polite">
      {aviso && (
        <div key={aviso.id} className={`toast toast-${aviso.tipo}`}>
          {aviso.icone && <Icone nome={aviso.icone} tam={18} />}
          <span>{aviso.texto}</span>
        </div>
      )}
    </div>
  );
}
