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
  const novidades = useJogo((s) => s.novidadesDiario);
  const abrirPainel = useJogo((s) => s.abrirPainel);
  return (
    <header className={`topo ${sobreposto ? 'sobreposto' : ''}`}>
      <div className="topo-item" id="contador-ouro">
        <Icone nome="ouro" tam={26} classe="ouro" />
        <div>
          <div className="topo-valor">{fmt(ouro)}</div>
          <div className="topo-rotulo">+{fmt(ouroPorSegundo)}/s</div>
        </div>
      </div>
      <div className="topo-item">
        <Icone nome="eco" tam={26} classe="eco" />
        <div>
          <div className="topo-valor">{fmt(ecos)}</div>
          <div className="topo-rotulo">{ecos === 1 ? 'Eco' : 'Ecos'}</div>
        </div>
      </div>
      <div className="topo-botoes">
        {velocidade !== 1 && <span className="selo-velocidade">×{velocidade}</span>}
        <button aria-label={novidades ? 'Diário: há novidades' : 'Diário: missões e conquistas'} onClick={() => abrirPainel('diario')}>
          <Icone nome="pergaminho" tam={25} />
          {novidades && <span className="bolinha" />}
        </button>
        <button aria-label="Configurações" onClick={() => abrirPainel('configuracoes')}>
          <Icone nome="engrenagem" tam={25} />
        </button>
      </div>
    </header>
  );
}
