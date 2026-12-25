import { useState } from 'react';
import { jaInstalado, PODE_VIRAR_APP } from '../pwa';
import { SecaoInstalar } from '../screens/mais/PainelConfiguracoes';
import { recordeDe } from '../game/agora';
import { useJogo } from '../store/jogo';
import { BaixarBackup } from './Backup';
import { Painel } from './Painel';

const IPHONE = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/** Depois do primeiro Sino, para não disputar com as lições. Quem não toca o Sino recebe mais adiante. */
const ANDAR_CONVITE = 45;

/** Aparece uma vez, e só quando mais nada pede atenção. */
export function ConviteInstalar() {
  const hora = useJogo(
    (s) =>
      !s.estado.conviteInstalar && (s.estado.estatisticas.prestigios > 0 || recordeDe(s.estado) >= ANDAR_CONVITE) && s.estado.combate.chefeTempoRestante === null &&
      !s.leitura && !s.anunciando && s.toasts.length === 0 && !s.ganhosOffline && !s.painel && !s.animandoPrestigio && s.aba === 'torre',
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
