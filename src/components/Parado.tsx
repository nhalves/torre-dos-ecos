import { useState } from 'react';
import { atualizarJogo } from '../pwa';
import { useGuarda } from '../store/guarda';
import { useJogo } from '../store/jogo';
import { baixarSaveGuardado } from '../store/persistencia';
import { BaixarBackup } from './Backup';
import { useFocoPreso } from './foco';
import { Painel } from './Painel';

/** O jogo parou nesta aba: outra assumiu, ou o progresso é de uma versão mais nova. */
export function Parado() {
  const parada = useGuarda((s) => s.parada);
  return parada ? <Janela outraAba={parada === 'outraAba'} /> : null;
}

function Janela({ outraAba }: { outraAba: boolean }) {
  const ref = useFocoPreso<HTMLDivElement>();
  return (
    <div className="modal-fundo parado">
      <div ref={ref} tabIndex={-1} className="modal" role="alertdialog" aria-modal="true" aria-labelledby="parado-titulo">
        <h2 id="parado-titulo">{outraAba ? 'O jogo está aberto em outra aba' : 'Este progresso é de uma versão mais nova'}</h2>
        <p>{outraAba ? 'Esta aba parou, para não gravar por cima do seu progresso.' : 'Atualize o jogo para continuar. Nada foi apagado.'}</p>
        <button className="botao botao-ouro botao-largo" onClick={() => (outraAba ? location.reload() : void atualizarJogo())}>
          {outraAba ? 'Continuar aqui' : 'Atualizar o jogo'}
        </button>
        {!outraAba && (
          <button className="botao botao-sec botao-largo" onClick={baixarSaveGuardado}>
            Baixar cópia
          </button>
        )}
      </div>
    </div>
  );
}

/** O navegador recusou gravar: a pessoa precisa saber antes de fechar o jogo. */
export function SemGravar() {
  const semGravar = useGuarda((s) => s.semGravar);
  const [visto, setVisto] = useState(false);
  const lendo = useJogo((s) => s.leitura !== null); // a abertura cobre a tela toda
  if (!semGravar || visto || lendo) return null;
  const fechar = () => setVisto(true);
  return (
    <Painel titulo="Seu progresso não está sendo salvo" aoFechar={fechar} rodape={<button className="botao botao-sec cresce" onClick={fechar}>Jogar assim mesmo</button>}>
      <p>Este navegador não deixou o jogo guardar nada. Pode ser uma aba anônima ou falta de espaço no aparelho. Se fechar agora, você perde o que jogou nesta visita.</p>
      <p>Baixe uma cópia ou abra o jogo em uma aba comum.</p>
      <BaixarBackup />
    </Painel>
  );
}
