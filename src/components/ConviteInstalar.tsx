import { useState } from 'react';
import { jaInstalado, PODE_VIRAR_APP } from '../pwa';
import { SecaoInstalar } from '../screens/mais/PainelConfiguracoes';
import { useJogo } from '../store/jogo';
import { BaixarBackup } from './Backup';
import { Painel } from './Painel';

const IPHONE = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/** Aparece uma vez, depois do primeiro chefe, e só entre uma luta de chefe e outra. */
export function ConviteInstalar() {
  const hora = useJogo(
    (s) =>
      !s.estado.conviteInstalar && s.estado.estatisticas.chefesDerrotados > 0 && s.estado.combate.chefeTempoRestante === null &&
      !s.leitura && !s.ganhosOffline && !s.painel && !s.animandoPrestigio && s.aba === 'torre',
  );
  const visto = useJogo((s) => s.conviteVisto);
  const [cabe] = useState(() => PODE_VIRAR_APP && !jaInstalado());
  if (!cabe || !hora) return null;
  return (
    <Painel titulo="Guarde seu progresso" aoFechar={visto} rodape={<button className="botao botao-sec cresce" onClick={visto}>Agora não</button>}>
      {IPHONE ? (
        <>
          <p>O Safari pode apagar o progresso de um jogo que fica dias sem ser aberto. Instalado na tela de início, ele fica bem mais seguro.</p>
          <p>O jogo instalado começa com um progresso separado. Baixe a cópia antes e, no jogo instalado, use Configurações, Importar save.</p>
          <BaixarBackup />
        </>
      ) : (
        <p>Instalado, o jogo abre em tela cheia, funciona sem internet e o navegador tende a proteger melhor o seu progresso.</p>
      )}
      <SecaoInstalar />
    </Painel>
  );
}
