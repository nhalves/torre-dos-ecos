import { calcularOuroPorSegundo } from '../game/acampamento';
import { useEstado, useJogo } from '../store/jogo';
import { Icone } from './Icone';
import { useFormato } from './useFormato';

/** `sobreposto`: fica por cima do cenário da luta, sem faixa de fundo. */
export function Topo({ sobreposto }: { sobreposto: boolean }) {
  const fmt = useFormato();
  const ouro = useEstado((s) => s.ouro);
  const ecos = useEstado((s) => s.ecos);
  const ouroPorSegundo = useEstado(calcularOuroPorSegundo);
  const velocidade = useJogo((s) => s.velocidade);
  return (
    <header className={`topo ${sobreposto ? 'sobreposto' : ''}`}>
      <div className="topo-item" id="contador-ouro">
        <Icone nome="ouro" tam={26} classe="ouro" />
        <div>
          <div className="topo-valor">{fmt(ouro)}</div>
          <div className="topo-rotulo">+{fmt(ouroPorSegundo)} por segundo</div>
        </div>
      </div>
      {velocidade !== 1 && <span className="selo-velocidade">×{velocidade}</span>}
      <div className="topo-item" title="Ecos: deixam a próxima subida mais forte">
        <Icone nome="eco" tam={26} classe="eco" />
        <div>
          <div className="topo-valor">{fmt(ecos)}</div>
          <div className="topo-rotulo">Ecos</div>
        </div>
      </div>
    </header>
  );
}
