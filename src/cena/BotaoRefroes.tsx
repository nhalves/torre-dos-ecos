import { Icone } from '../components/Icone';
import { andaresDosRefroes, refroesConhecidos } from '../game/refroes';
import { useJogo } from '../store/jogo';

/** Entrada dos refrões na luta. Com cartas na mesa ele cresce e chama, sem parar a luta. */
export function BotaoRefroes() {
  const visivel = useJogo((s) => refroesConhecidos(s.estado));
  const meus = useJogo((s) => s.estado.refroes.meus.length);
  const total = useJogo((s) => andaresDosRefroes(s.estado).length + s.estado.portas.refroes);
  const espera = useJogo((s) => s.estado.refroes.oferta.length > 0);
  const abrir = useJogo((s) => s.abrirPainel);
  if (!visivel) return null;
  return (
    <button className={`botao-refroes ${espera ? 'chamando' : ''}`} aria-label={espera ? 'Escolher um refrão' : `Refrões desta subida: ${meus} de ${total}`} onClick={() => abrir('refroes')}>
      <Icone nome="nota" tam={24} />
      <span>{espera ? (meus === 0 ? 'Escolher carta' : 'Escolher refrão') : `${meus}/${total}`}</span>
    </button>
  );
}
