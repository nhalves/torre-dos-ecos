import type { NomeIcone } from '../game/data/icones';
import { Icone } from './Icone';
import { useEstado, useJogo, type Aba } from '../store/jogo';

const ABAS: { id: Aba; rotulo: string; icone: NomeIcone }[] = [
  { id: 'torre', rotulo: 'Torre', icone: 'torre' },
  { id: 'herois', rotulo: 'Heróis', icone: 'espadas' },
  { id: 'acampamento', rotulo: 'Acampamento', icone: 'tenda' },
  { id: 'mochila', rotulo: 'Mochila', icone: 'mochila' },
  { id: 'mais', rotulo: 'Mais', icone: 'menu' },
];

export function BarraAbas({ aba, semTorre }: { aba: Aba; semTorre: boolean }) {
  const setAba = useJogo((s) => s.setAba);
  const itensNovos = useEstado((s) => s.inventario.some((i) => i.novo));
  const novidadesMais = useJogo((s) => s.novidadesMais);
  const bolinhas: Partial<Record<Aba, boolean>> = { mochila: itensNovos && aba !== 'mochila', mais: novidadesMais };
  return (
    <nav className="abas" aria-label="Navegação">
      {ABAS.filter((a) => !(semTorre && a.id === 'torre')).map((a) => (
        <button
          key={a.id}
          className={`aba ${aba === a.id ? 'ativa' : ''}`}
          onPointerDown={() => setAba(a.id)}
          onClick={() => setAba(a.id)}
          aria-current={aba === a.id ? 'page' : undefined}
        >
          <Icone nome={a.icone} tam={24} />
          <span className="aba-rotulo">{a.rotulo}</span>
          {bolinhas[a.id] && <span className="bolinha" />}
        </button>
      ))}
    </nav>
  );
}
