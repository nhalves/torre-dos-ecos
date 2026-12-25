import { LICOES, type LicaoId } from '../game/licoes';
import { useJogo } from '../store/jogo';

/** A frase da vez, embaixo do palco. O botão que ela pede acende pelo `data-luz` do App. */
export function Licao({ id }: { id: LicaoId }) {
  const vestir = useJogo((s) => s.equiparMelhores);
  const chamar = useJogo((s) => s.comprarHeroi);
  const setConfig = useJogo((s) => s.setConfig);
  const avisar = useJogo((s) => s.avisar);
  const { texto, acao } = LICOES[id];
  return (
    <div className={`licao ${acao ? 'com-acao' : ''}`} role="status">
      <span>{texto}</span>
      {acao === 'vestir' && (
        <button
          className="licao-vestir"
          onClick={() => {
            vestir();
            avisar('O grupo vestiu o que tinha de melhor', 'bom', { icone: 'mochila' });
          }}
        >
          Vestir
        </button>
      )}
      {acao === 'chamar' && (
        <button className="licao-vestir" onClick={() => chamar('ravi')}>
          Recrutar
        </button>
      )}
      {acao === 'pular' && (
        <button className="licao-pular" onClick={() => setConfig({ licoes: false })}>
          Já sei jogar
        </button>
      )}
    </div>
  );
}
