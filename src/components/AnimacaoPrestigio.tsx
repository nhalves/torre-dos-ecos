import { arte } from '../arte';
import { useJogo } from '../store/jogo';

export function AnimacaoPrestigio() {
  const ativa = useJogo((s) => s.animandoPrestigio);
  if (!ativa) return null;
  return (
    <div className="animacao-prestigio" aria-hidden="true">
      <div className="sino-palco">
        <div className="anel a1" />
        <div className="anel a2" />
        <div className="anel a3" />
        <img className="sino" src={arte('sino')} alt="" />
      </div>
      <div className="texto-eco">O Grande Sino toca</div>
    </div>
  );
}
