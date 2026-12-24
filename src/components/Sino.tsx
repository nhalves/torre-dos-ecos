import { arte } from '../arte';
import { useJogo } from '../store/jogo';

/** O Grande Sino. Rachado até a primeira fundição; depois dela, o de metal novo. */
export function Sino({ classe }: { classe: string }) {
  const novo = useJogo((s) => s.estado.metal.refundicoes > 0);
  return <img className={classe} src={arte(novo ? 'sino-novo' : 'sino')} alt="" />;
}
