import { useJogo } from '../store/jogo';

export function AnimacaoPrestigio() {
  const ativa = useJogo((s) => s.animandoPrestigio);
  if (!ativa) return null;
  return (
    <div className="animacao-prestigio" aria-hidden="true">
      <div className="espiral">🌀</div>
      <div className="anel a1" />
      <div className="anel a2" />
      <div className="anel a3" />
      <div className="texto-eco">A torre ecoa…</div>
    </div>
  );
}
