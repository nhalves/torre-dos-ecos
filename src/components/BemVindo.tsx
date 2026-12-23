import { Icone } from './Icone';
import { formatarTempo } from '../game/format';
import type { GanhosOffline } from '../game/offline';
import { useJogo } from '../store/jogo';
import { useFocoPreso } from './foco';
import { useFormato } from './useFormato';
import { useVoltarFecha } from './voltar';

export function BemVindo() {
  const g = useJogo((s) => s.ganhosOffline);
  const coletar = useJogo((s) => s.coletarOffline);
  useVoltarFecha(g !== null, coletar);
  if (!g) return null;
  return <Ganhos g={g} coletar={coletar} />;
}

function Ganhos({ g, coletar }: { g: GanhosOffline; coletar: () => void }) {
  const fmt = useFormato();
  const ref = useFocoPreso<HTMLDivElement>();
  const limitado = g.segundosFora > g.limiteS;
  return (
    <div className="modal-fundo">
      <div ref={ref} tabIndex={-1} className="modal" role="dialog" aria-modal="true" aria-labelledby="bemvindo-titulo">
        <Icone nome="lua" tam={44} classe="modal-icone" />
        <h2 id="bemvindo-titulo">Bem-vindo de volta!</h2>
        <p className="texto-2">
          Você ficou fora por <strong>{formatarTempo(g.segundosFora)}</strong>.
          {limitado && ` Seus heróis trabalharam pelo máximo de ${formatarTempo(g.limiteS)}.`}
        </p>
        <div className="ganhos">
          <div className="linha-entre">
            <span className="com-icone"><Icone nome="tenda" /> Vila</span>
            <span className="ouro"><Icone nome="ouro" tam={16} /> {fmt(g.ouroAcampamento)}</span>
          </div>
          <div className="linha-entre">
            <span className="com-icone"><Icone nome="espadas" /> Combate ({fmt(g.abates)} monstros)</span>
            <span className="ouro"><Icone nome="ouro" tam={16} /> {fmt(g.ouroCombate)}</span>
          </div>
          <div className="linha-entre total">
            <span>Total</span>
            <span className="ouro"><Icone nome="ouro" tam={16} /> {fmt(g.total)}</span>
          </div>
        </div>
        <button className="botao botao-ouro botao-largo" onClick={coletar}>
          Coletar
        </button>
      </div>
    </div>
  );
}
