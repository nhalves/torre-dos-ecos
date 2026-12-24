import { arte } from '../arte';
import { INSTRUMENTO_MAX } from '../game/config';
import { INSTRUMENTO_POR_HEROI } from '../game/data/instrumentos';
import { HEROI_POR_ID } from '../game/data/herois';
import { andarDoInstrumento, instrumento } from '../game/instrumentos';
import type { HeroiId } from '../game/types';
import { useJogo } from '../store/jogo';
import { Figura } from './Retrato';
import { useVoltarFecha } from './voltar';

/** Cinco pinos de afinação. */
export function Afinacao({ nivel }: { nivel: number }) {
  return (
    <span className="afinacao" role="img" aria-label={`Afinação ${nivel} de ${INSTRUMENTO_MAX}`}>
      {Array.from({ length: INSTRUMENTO_MAX }, (_, i) => (
        <i key={i} className={i < nivel ? 'tem' : ''} />
      ))}
    </span>
  );
}

/** O instrumento na ficha do herói: o que ele faz, ou quem está com ele. */
export function InstrumentoDaFicha({ id }: { id: HeroiId }) {
  const nivel = useJogo((s) => instrumento(s.estado, id));
  const def = INSTRUMENTO_POR_HEROI[id];
  return (
    <div className={`ficha-instrumento ${nivel > 0 ? '' : 'falta'}`}>
      <img src={arte(`instrumento-${id}`)} alt="" />
      <div>
        <strong>{def.nome}</strong>
        {nivel > 0 ? <Afinacao nivel={nivel} /> : <span className="texto-2">Com {def.guardiao.nome}, no andar {andarDoInstrumento(id)}</span>}
        <p>{def.efeito(Math.max(1, nivel))}</p>
        {nivel > 0 && <p className="texto-2">{nivel < INSTRUMENTO_MAX ? `Na próxima afinação: ${diferenca(def.efeito(nivel), def.efeito(nivel + 1))}. Cada vitória sobre ${def.guardiao.nome} afina um ponto.` : 'Afinação perfeita.'}</p>}
      </div>
    </div>
  );
}

/** Só o número que muda de um nível para o outro. */
function diferenca(antes: string, depois: string): string {
  const a = antes.split(' ');
  return depois
    .split(' ')
    .filter((p, i) => p !== a[i] && /\d/.test(p))
    .map((p) => p.replace(/[.,]$/, ''))
    .join(' e ');
}

/** A primeira vez que o herói pega o instrumento dele. */
export function InstrumentoGanho({ id }: { id: HeroiId }) {
  const fechar = useJogo((s) => s.fecharLeitura);
  useVoltarFecha(true, fechar);
  const def = INSTRUMENTO_POR_HEROI[id];
  return (
    <div className="modal-fundo achado" onClick={fechar}>
      <div className="achado-carta instrumento-carta" role="dialog" aria-modal="true" aria-labelledby="instrumento-nome" onClick={(e) => e.stopPropagation()}>
        <span className="achado-luz" aria-hidden="true" />
        <div className="instrumento-encontro" aria-hidden="true">
          <img src={arte(`instrumento-${id}`)} alt="" />
          <Figura heroi={id} />
        </div>
        <h2 id="instrumento-nome">{def.nome}</h2>
        <p className="instrumento-dono">{HEROI_POR_ID[id].nome} encontrou o que procurava</p>
        <p>{def.historia}</p>
        <p className="reliquia-efeito">{def.efeito(1)}</p>
        <button autoFocus className="botao botao-eco botao-largo" onClick={fechar}>
          Levar para a luta
        </button>
      </div>
    </div>
  );
}
