import { useEffect, useMemo } from 'react';
import { DURACAO_AVISO_MS, useJogo } from '../store/jogo';
import { Icone } from './Icone';

/** Um aviso por vez, em uma linha, sem bloquear toques. Espera a conversa aberta ou o nome da região saírem da tela. */
export function Toasts() {
  const aviso = useJogo((s) => (s.leitura || s.anunciando ? undefined : s.toasts[0]));
  const remover = useJogo((s) => s.removerToast);
  const id = aviso?.id;
  // frase comprida fica mais tempo, se não houver fila esperando
  const fila = useJogo((s) => s.toasts.length > 1);
  const dura = useMemo(() => (aviso && !fila ? Math.max(DURACAO_AVISO_MS, 900 + aviso.texto.length * 55) : DURACAO_AVISO_MS), [id]);
  useEffect(() => {
    if (id === undefined) return;
    const sai = window.setTimeout(() => remover(id), dura);
    return () => window.clearTimeout(sai);
  }, [id, dura, remover]);
  return (
    <div className="toasts" aria-live="polite">
      {aviso && (
        <div key={aviso.id} className={`toast toast-${aviso.tipo}`} style={{ animationDuration: `${dura}ms` }}>
          {aviso.icone && <Icone nome={aviso.icone} tam={18} />}
          <span>{aviso.texto}</span>
        </div>
      )}
    </div>
  );
}
