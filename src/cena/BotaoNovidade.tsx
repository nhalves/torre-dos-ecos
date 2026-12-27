import { Icone } from '../components/Icone';
import { novidadeNaTela, type NovidadeId } from '../game/agora';
import { useEstado, useJogo } from '../store/jogo';

function abrir(id: NovidadeId): void {
  const jogo = useJogo.getState();
  if (id === 'toada') jogo.abrirPainel('toadas');
  else if (id === 'mercadora') jogo.abrirMercador();
  else if (id === 'semana') jogo.abrirPraca('semana');
  else if (id === 'expedicoes' || id === 'camaras' || id === 'estrada') jogo.abrirPainel(id);
  else jogo.setAba('herois');
}

/** O que acabou de abrir fica à mão na luta até a pessoa experimentar. */
export function BotaoNovidade() {
  const nova = useEstado(novidadeNaTela);
  if (!nova) return null;
  return (
    <button className="botao-novidade" data-dica="Algo novo abriu. O botão fica aqui até você experimentar" aria-label={nova.id === 'toada' ? 'Escolher a toada desta subida' : `Novidade: ${nova.nome}. Abrir`} onClick={() => abrir(nova.id)}>
      <em>{nova.id === 'toada' ? 'Escolha' : 'Novo'}</em>
      <Icone nome={nova.icone} tam={24} />
      <span>{nova.nome}</span>
    </button>
  );
}
