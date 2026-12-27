import { useJogo } from '../store/jogo';
import { PODE_BAIXAR } from '../pwa';
import { Icone } from './Icone';

function desde(quando: number): string {
  if (quando <= 0) return 'Você ainda não guardou uma cópia do progresso fora do navegador.';
  const dias = Math.floor((Date.now() - quando) / 86_400_000);
  if (dias <= 0) return 'Última cópia do progresso: hoje.';
  return `Última cópia do progresso: há ${dias} ${dias === 1 ? 'dia' : 'dias'}.`;
}

/** Quanto tempo faz desde a última cópia, com o botão para baixar outra. */
export function BaixarBackup() {
  // na torre da semana o progresso de verdade está guardado ao lado
  const quando = useJogo((s) => (s.guardado ?? s.estado).ultimoBackup);
  const baixar = useJogo((s) => s.baixarBackup);
  return (
    <div className="backup">
      <button className="botao botao-largo" onClick={baixar}>
        <span className="com-icone"><Icone nome="baixar" /> {PODE_BAIXAR ? 'Baixar cópia' : 'Copiar progresso'}</span>
      </button>
      <span className="texto-2">{desde(quando)}</span>
    </div>
  );
}
