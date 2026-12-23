import { Icone } from '../../components/Icone';
import { CONQUISTAS } from '../../game/data/conquistas';
import { useJogo } from '../../store/jogo';

export function PainelConquistas() {
  const conquistas = useJogo((s) => s.estado.conquistas);
  return (
    <>
      <p className="texto-2">
        {conquistas.length} de {CONQUISTAS.length} desbloqueadas · bônus atual: <strong>+{conquistas.length}% de dano</strong>
      </p>
      <div className="lista-conquistas">
        {CONQUISTAS.map((c) => {
          const ok = conquistas.includes(c.id);
          return (
            <div key={c.id} className={`conquista ${ok ? 'feita' : ''}`}>
              <Icone nome={ok ? c.icone : 'cadeado'} tam={28} classe="conquista-icone" />
              <span>
                <span className="nome">{c.nome}</span>
                <br />
                <span className="texto-2">{c.descricao}</span>
              </span>
            </div>
          );
        })}
      </div>
    </>
  );
}
