import { useEffect, useState } from 'react';
import { Icone } from '../../components/Icone';
import { ABERTURAS, afazeres, proximaAbertura, recordeDe, type Afazer, type AfazerId } from '../../game/agora';
import { useEstado, useJogo } from '../../store/jogo';

/** A lista não precisa mudar a cada passo da luta: uma conta por segundo basta. */
export function useAfazeres(): Afazer[] {
  const [lista, setLista] = useState(() => afazeres(useJogo.getState().estado));
  useEffect(() => {
    const ver = () => setLista((antes) => {
      const nova = afazeres(useJogo.getState().estado);
      return JSON.stringify(nova) === JSON.stringify(antes) ? antes : nova;
    });
    const id = window.setInterval(ver, 1000);
    return () => window.clearInterval(id);
  }, []);
  return lista;
}

const ABRE_JANELA: AfazerId[] = ['refrao', 'viagem', 'mercadora', 'reliquia', 'chaves', 'concerto', 'estrada', 'semana'];

function ir(id: AfazerId): void {
  const jogo = useJogo.getState();
  // uma janela abre por cima do Diário, e a seta volta a ele; para uma aba, o Diário fecha
  if (!ABRE_JANELA.includes(id)) jogo.fecharPainel();
  if (id === 'minuto') jogo.ler({ tipo: 'minuto', id: 'minuto' });
  else if (id === 'refrao') jogo.abrirPainel('refroes');
  else if (id === 'viagem') jogo.abrirPainel('expedicoes');
  else if (id === 'mercadora') jogo.abrirMercador();
  else if (id === 'promocao' || id === 'dueto') jogo.setAba('herois');
  else if (id === 'pecas') jogo.setAba('mochila');
  else if (id === 'reliquia') jogo.olharReliquia(null);
  else if (id === 'chaves') jogo.abrirPainel('camaras');
  else if (id === 'concerto') jogo.abrirPainel('pauta');
  else if (id === 'estrada') jogo.abrirPainel('estrada');
  else if (id === 'semana') jogo.abrirPraca('semana');
  else jogo.setAba('sino');
}

export function Agora({ maximo }: { maximo?: number }) {
  const lista = useAfazeres();
  if (lista.length === 0) return maximo === undefined ? <p className="agora-vazio">Nada esperando por você. O grupo segue subindo.</p> : null;
  return (
    <ul className="agora">
      {lista.slice(0, maximo).map((a) => (
        <li key={a.id}>
          <button onClick={() => ir(a.id)}>
            <span className={`agora-icone ${a.conta ? 'espera' : ''}`}>
              <Icone nome={a.icone} tam={24} />
            </span>
            <span className="cresce">
              <strong>{a.titulo}</strong>
              {maximo === undefined && <small>{a.texto}</small>}
            </span>
            <Icone nome="direita" tam={20} />
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Quanto falta para a próxima novidade da torre. */
export function ProximaAbertura() {
  const recorde = useEstado(recordeDe);
  const prox = useEstado(proximaAbertura);
  if (!prox) return null;
  const de = ABERTURAS[ABERTURAS.indexOf(prox) - 1]?.andar ?? 1;
  return (
    <div className="abertura">
      <span className="agora-icone">
        <Icone nome={prox.icone} tam={24} />
      </span>
      <div className="cresce">
        <div className="linha-entre">
          <strong>{prox.nome}</strong>
          <span className="texto-2">andar {prox.andar}</span>
        </div>
        <small>{prox.texto}</small>
        <div className="barra-mini grossa" role="img" aria-label={`Recorde no andar ${recorde} de ${prox.andar}`}>
          <div style={{ width: `${Math.max(4, ((recorde - de) / (prox.andar - de)) * 100)}%` }} />
        </div>
      </div>
    </div>
  );
}
