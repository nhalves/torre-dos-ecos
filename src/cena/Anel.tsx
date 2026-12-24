import { useEffect, useRef } from 'react';
import { agoraS, anelUsado, progressoDoAnel } from '../audio/relogio';
import { marcaAtual } from '../game/camaras';
import { compassoAtivo } from '../game/compasso';
import { naPorta } from '../game/portas';
import { feiticoAtual, pedeSilencio } from '../game/regras';
import { pedePsiu, perguntaAgora } from '../game/teatro';
import { Icone } from '../components/Icone';
import { useJogo } from '../store/jogo';

/** Anel que se fecha no compasso da música. O movimento é a própria regra, então fica também no modo leve. */
export function Anel({ x, y, tam }: { x: number; y: number; tam: number }) {
  const caixa = useRef<HTMLDivElement>(null);
  const movel = useRef<HTMLSpanElement>(null);
  const ativo = useJogo((s) => compassoAtivo(s.estado));
  const aviso = useJogo((s) => s.estado.combate.aviso > 0);
  const quieto = useJogo((s) => pedeSilencio(s.estado) || pedePsiu(s.estado));
  const replica = useJogo((s) => perguntaAgora(s.estado) === 'replica');
  const marca = useJogo((s) => marcaAtual(s.estado.camaras.luta));
  const escuro = useJogo((s) => naPorta(s.estado, 'escura') || feiticoAtual(s.estado) === 'noite');
  const sequencia = useJogo((s) => s.estado.combate.sequencia);

  useEffect(() => {
    if (!ativo) return;
    let raf = 0;
    const quadro = () => {
      raf = requestAnimationFrame(quadro);
      const t = agoraS();
      const p = progressoDoAnel(t);
      const el = movel.current;
      if (!el || !caixa.current) return;
      el.style.transform = `scale(${2.5 - 1.5 * p})`;
      el.style.opacity = String(escuro ? Math.max(0, p - 0.7) / 0.3 : Math.min(1, p * 1.3));
      caixa.current.dataset.ritmo = anelUsado(t);
    };
    raf = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(raf);
  }, [ativo, escuro]);

  if (!ativo) return null;
  return (
    <div ref={caixa} className={`compasso ${quieto ? 'quieto' : aviso ? 'urgente' : ''} ${marca ? `m-${marca}` : ''} ${replica ? 'm-replica' : ''}`} style={{ left: x, top: y, width: tam, height: tam }} aria-hidden="true">
      <span className="compasso-alvo" />
      {quieto && <Icone nome="lua" tam={Math.round(tam * 0.5)} />}
      <span ref={movel} className="compasso-movel" />
      {sequencia > 1 && (
        <span key={sequencia} className="compasso-sequencia">
          ×{sequencia}
        </span>
      )}
    </div>
  );
}
