import { useJogo } from '../store/jogo';
import { Icone } from './Icone';
import { Sino } from './Sino';

export function AnimacaoPrestigio() {
  const ativa = useJogo((s) => s.animandoPrestigio);
  const fala = useJogo((s) => s.falaDoToque);
  const terminar = useJogo((s) => s.terminarToque);
  if (!ativa) return null;
  return (
    <div className="animacao-prestigio" style={{ animationDuration: `${fala?.duraMs ?? 3000}ms` }} onClick={terminar}>
      <div className="sino-palco" aria-hidden="true">
        <div className="anel a1" />
        <div className="anel a2" />
        <div className="anel a3" />
        <Sino classe="sino" />
      </div>
      <div className="texto-eco">O Grande Sino toca</div>
      {fala && (
        <p className="ganho-do-sino">
          <Icone nome="eco" tam={26} /> {fala.ganho}
        </p>
      )}
      {fala && (
        <p className="fala-do-sino" role="status">
          <strong>{fala.quem}</strong>
          {fala.texto}
        </p>
      )}
    </div>
  );
}
