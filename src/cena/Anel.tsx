import { useEffect, useRef } from 'react';
import { aberturaDoAnel, agoraS, anelUsado, periodoDoAnel } from '../audio/relogio';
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
    // o navegador move o anel sozinho: ele não engasga quando a luta pesa. Aqui só se confere a hora.
    const anel = movel.current!.animate(
      [
        { transform: 'scale(2.5)', opacity: 0 },
        { opacity: escuro ? 0 : 1, offset: escuro ? 0.7 : 1 / 1.3 },
        { transform: 'scale(1)', opacity: 1 },
      ],
      { duration: periodoDoAnel() * 1000, iterations: Infinity },
    );
    let duracao = 0;
    let raf = 0;
    const quadro = () => {
      raf = requestAnimationFrame(quadro);
      const t = agoraS();
      const inicio = aberturaDoAnel(t) * 1000;
      const nova = periodoDoAnel() * 1000;
      if (nova !== duracao) {
        duracao = nova;
        anel.effect!.updateTiming({ duration: duracao });
        anel.startTime = inicio;
      } else {
        const voltas = (inicio - Number(anel.startTime)) / duracao;
        const desvio = (voltas - Math.round(voltas)) * duracao;
        if (Math.abs(desvio) > 5) anel.startTime = Number(anel.startTime) + desvio;
      }
      const ritmo = anelUsado(t);
      if (caixa.current && caixa.current.dataset.ritmo !== ritmo) caixa.current.dataset.ritmo = ritmo;
    };
    raf = requestAnimationFrame(quadro);
    return () => {
      cancelAnimationFrame(raf);
      anel.cancel();
    };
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
