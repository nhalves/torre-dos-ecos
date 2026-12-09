import { useJogo } from '../store/jogo';

export function Toasts() {
  const toasts = useJogo((s) => s.toasts);
  const remover = useJogo((s) => s.removerToast);
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.tipo}`} onClick={() => remover(t.id)}>
          {t.texto}
        </div>
      ))}
    </div>
  );
}
