import { useEffect } from 'react';
import { DURACAO_AVISO_MS, useJogo } from '../store/jogo';
import { Icone } from './Icone';

/** Um aviso por vez, em uma linha, sem bloquear toques. Espera a conversa aberta ou o nome da região saírem da tela. */
export function Toasts() {
  const aviso = useJogo((s) => (s.leitura || s.anunciando ? undefined : s.toasts[0]));
  const remover = useJogo((s) => s.removerToast);
  const id = aviso?.id;
  useEffect(() => {
    if (id === undefined) return;
    const sai = window.setTimeout(() => remover(id), DURACAO_AVISO_MS);
    return () => window.clearTimeout(sai);
  }, [id, remover]);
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
