import { useEstado, useJogo, type Aba } from '../store/jogo';

const ABAS: { id: Aba; rotulo: string; icone: string }[] = [
  { id: 'torre', rotulo: 'Torre', icone: '🗼' },
  { id: 'herois', rotulo: 'Heróis', icone: '⚔️' },
  { id: 'acampamento', rotulo: 'Acampamento', icone: '⛺' },
  { id: 'mochila', rotulo: 'Mochila', icone: '🎒' },
  { id: 'mais', rotulo: 'Mais', icone: '☰' },
];

export function BarraAbas() {
  const aba = useJogo((s) => s.aba);
  const setAba = useJogo((s) => s.setAba);
  const itensNovos = useEstado((s) => s.inventario.some((i) => i.novo));
  const novidadesMais = useJogo((s) => s.novidadesMais);
  const bolinhas: Partial<Record<Aba, boolean>> = { mochila: itensNovos && aba !== 'mochila', mais: novidadesMais };
  return (
    <nav className="abas" aria-label="Navegação">
      {ABAS.map((a) => (
        <button
          key={a.id}
          className={`aba ${aba === a.id ? 'ativa' : ''}`}
          onPointerDown={() => setAba(a.id)}
          onClick={() => setAba(a.id)}
          aria-current={aba === a.id ? 'page' : undefined}
        >
          <span className="aba-icone">{a.icone}</span>
          <span className="aba-rotulo">{a.rotulo}</span>
          {bolinhas[a.id] && <span className="bolinha" />}
        </button>
      ))}
    </nav>
  );
}
