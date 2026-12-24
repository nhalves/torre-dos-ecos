import { Rosto } from '../components/Retrato';
import { COMPASSO_S, PAUTA_COMPASSOS } from '../game/config';
import { FRASE_POR_ID } from '../game/data/frases';
import { andamentoDaPauta, compassoDaVez, musicaAgora, musicaToca } from '../game/pauta';
import { useJogo } from '../store/jogo';
import { COR_HEROI } from './coreografia';

/** A música da luta passando, um compasso por vez. Tocar nela abre a pauta. */
export function FaixaPauta() {
  const toca = useJogo((s) => musicaToca(s.estado) && s.estado.musica.tocando.length > 0);
  const casas = useJogo((s) => s.estado.musica.tocando);
  const vez = useJogo((s) => compassoDaVez(s.estado));
  // o dano inteiro da frase, arredondado para não redesenhar a cada passo
  const dano = useJogo((s) => Math.round(1 + musicaAgora(s.estado).dano));
  const duracao = useJogo((s) => Math.round(1000 / andamentoDaPauta(s.estado)));
  const abrir = useJogo((s) => s.abrirPainel);
  if (!toca) return null;
  const daVez = casas[vez];
  return (
    <button className="faixa-pauta" aria-label={`Sua música. Compasso ${vez + 1} de ${PAUTA_COMPASSOS}: ${daVez === '' ? 'pausa' : FRASE_POR_ID[daVez].nome}. Abrir a pauta`} onClick={() => abrir('pauta')}>
      {casas.map((c, i) => (
        <span key={i} className={`faixa-casa ${i === vez ? 'vez' : ''} ${c === '' ? 'pausa' : ''}`} style={{ '--cor': c === '' ? undefined : COR_HEROI[FRASE_POR_ID[c].heroi], '--dura': `${duracao || COMPASSO_S * 1000}ms` } as React.CSSProperties}>
          <i>{c !== '' && <Rosto heroi={FRASE_POR_ID[c].heroi} draggable={false} />}</i>
          {i === vez && dano > 1 && <b>×{dano}</b>}
        </span>
      ))}
    </button>
  );
}
