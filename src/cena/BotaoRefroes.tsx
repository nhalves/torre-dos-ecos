import { Icone } from '../components/Icone';
import { andaresDosRefroes, refroesConhecidos } from '../game/refroes';
import { useJogo } from '../store/jogo';

/** Entrada dos refrões na luta. Com cartas na mesa ele cresce e chama, sem parar a luta. */
export function BotaoRefroes() {
  const visivel = useJogo((s) => refroesConhecidos(s.estado));
  const meus = useJogo((s) => s.estado.refroes.meus.length);
  // uma subida começada numa versão com mais cartas não pode mostrar "6 de 4"
  const total = useJogo((s) => Math.max(s.estado.refroes.meus.length, andaresDosRefroes(s.estado).length + s.estado.portas.refroes));
  const espera = useJogo((s) => s.estado.refroes.oferta.length > 0);
  const abrir = useJogo((s) => s.abrirPainel);
  if (!visivel) return null;
  return (
    <button className={`botao-refroes ${espera ? 'chamando' : ''}`} aria-label={espera ? 'Escolher uma carta' : `Cartas desta subida: ${meus} de ${total}`} data-dica="As cartas desta subida. Cada uma muda uma regra da luta, até você tocar o Sino" onClick={() => abrir('refroes')}>
      <Icone nome="carta" tam={24} />
      <span>{espera ? 'Escolher carta' : `${meus}/${total}`}</span>
    </button>
  );
}
