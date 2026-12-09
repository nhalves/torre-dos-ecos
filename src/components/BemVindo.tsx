import { formatarTempo } from '../game/format';
import { useJogo } from '../store/jogo';
import { useFormato } from './useFormato';
import { useVoltarFecha } from './voltar';

export function BemVindo() {
  const fmt = useFormato();
  const g = useJogo((s) => s.ganhosOffline);
  const coletar = useJogo((s) => s.coletarOffline);
  useVoltarFecha(g !== null, coletar);
  if (!g) return null;
  const limitado = g.segundosFora > g.limiteS;
  return (
    <div className="modal-fundo">
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="bemvindo-titulo">
        <div className="modal-emoji">🌙</div>
        <h2 id="bemvindo-titulo">Bem-vindo de volta!</h2>
        <p className="texto-2">
          Você ficou fora por <strong>{formatarTempo(g.segundosFora)}</strong>.
          {limitado && ` Seus heróis trabalharam pelo máximo de ${formatarTempo(g.limiteS)}.`}
        </p>
        <div className="ganhos">
          <div className="linha-entre">
            <span>⛺ Acampamento</span>
            <span className="ouro">🪙 {fmt(g.ouroAcampamento)}</span>
          </div>
          <div className="linha-entre">
            <span>⚔️ Combate ({fmt(g.abates)} monstros)</span>
            <span className="ouro">🪙 {fmt(g.ouroCombate)}</span>
          </div>
          <div className="linha-entre total">
            <span>Total</span>
            <span className="ouro">🪙 {fmt(g.total)}</span>
          </div>
        </div>
        <button className="botao botao-ouro botao-largo" onClick={coletar}>
          Coletar
        </button>
      </div>
    </div>
  );
}
