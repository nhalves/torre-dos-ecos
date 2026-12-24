import { arte } from '../arte';
import { HEROI_POR_ID } from '../game/data/herois';
import { efeitoDoReflexo, REFLEXO_POR_HEROI } from '../game/data/reflexos';
import { temReflexo } from '../game/reflexos';
import type { HeroiId } from '../game/types';
import { useJogo } from '../store/jogo';

/** O reflexo na ficha do herói: o que ele faz, ou onde está. */
export function ReflexoDaFicha({ id }: { id: HeroiId }) {
  const tem = useJogo((s) => temReflexo(s.estado, id));
  const ler = useJogo((s) => s.ler);
  const def = REFLEXO_POR_HEROI[id];
  return (
    <div className={`ficha-instrumento ficha-reflexo ${tem ? '' : 'falta'}`}>
      <img src={arte(def.chefe.arte)} alt="" />
      <div>
        <strong>{def.chefe.nome}</strong>
        {!tem && <span className="texto-2">Guarda o andar {def.andar}</span>}
        <p>{efeitoDoReflexo(id)}</p>
        {tem && (
          <button className="link-ler" onClick={() => ler({ tipo: 'reflexo', id })}>
            Reler a conversa com {HEROI_POR_ID[id].nome}
          </button>
        )}
      </div>
    </div>
  );
}
