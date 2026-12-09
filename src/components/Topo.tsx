import { calcularOuroPorSegundo } from '../game/acampamento';
import { useEstado } from '../store/jogo';
import { useFormato } from './useFormato';

export function Topo() {
  const fmt = useFormato();
  const ouro = useEstado((s) => s.ouro);
  const ecos = useEstado((s) => s.ecos);
  const ouroPorSegundo = useEstado(calcularOuroPorSegundo);
  return (
    <header className="topo">
      <div className="topo-item">
        <span className="topo-icone">🪙</span>
        <div>
          <div className="topo-valor ouro">{fmt(ouro)}</div>
          <div className="topo-rotulo">+{fmt(ouroPorSegundo)}/s</div>
        </div>
      </div>
      <div className="topo-item">
        <span className="topo-icone">🌀</span>
        <div>
          <div className="topo-valor eco">{fmt(ecos)}</div>
          <div className="topo-rotulo">Ecos</div>
        </div>
      </div>
    </header>
  );
}
