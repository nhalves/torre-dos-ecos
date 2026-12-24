import { useEffect } from 'react';
import { agoraS, numeroDoAnel, periodoDoAnel } from '../audio/relogio';
import { Icone } from '../components/Icone';
import { useVoltarFecha } from '../components/voltar';
import { JANELA_DEFESA_S } from '../game/config';
import { CAMARA_POR_PORTA } from '../game/data/camaras';
import { janelaDoCompasso } from '../game/partitura';
import type { MarcaCamara } from '../game/types';
import { LegendaMarcas } from '../screens/Camaras';
import { camaraParada, useJogo } from '../store/jogo';

const NOMES_MARCA: Record<MarcaCamara, string> = { golpe: 'golpe', pausa: 'pausa', finta: 'golpe falso' };

/** Conta as batidas da música para a luta: cada uma vale depois que a janela de toque passou. */
function useBatidas(): void {
  useEffect(() => {
    let raf = 0;
    let ultimo: number | null = null;
    let em = 0;
    const quadro = () => {
      raf = requestAnimationFrame(quadro);
      const jogo = useJogo.getState();
      const agora = agoraS();
      const n = numeroDoAnel(agora - Math.max(JANELA_DEFESA_S, janelaDoCompasso(jogo.estado)) - 0.02);
      if (n === ultimo) return;
      const primeira = ultimo === null;
      ultimo = n;
      // o relógio se acerta com a música de vez em quando: isso não pode virar uma batida a mais
      if (primeira || agora - em < periodoDoAnel() * 0.6) return;
      em = agora;
      if (!camaraParada()) jogo.baterCamara();
    };
    raf = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(raf);
  }, []);
}

/** A frase do guardião, logo abaixo do anel. */
export function Sequencia({ x, y }: { x: number; y: number }) {
  useBatidas();
  const luta = useJogo((s) => s.estado.camaras.luta);
  if (!luta || luta.sequencia.length === 0) return null;
  const { sequencia, posicao, respostas } = luta;
  return (
    <div className={`sequencia-golpes ${posicao < 0 ? 'chegando' : ''}`} style={{ left: x, top: y }} role="img" aria-label={`Sequência: ${sequencia.map((m) => NOMES_MARCA[m]).join(', ')}`}>
      {sequencia.map((m, i) => (
        <i key={i} className={`marca mq-${m} ${i === posicao ? 'agora' : ''} ${i < respostas.length ? (respostas[i] ? 'boa' : 'ruim') : ''}`} />
      ))}
    </div>
  );
}

/** No lugar dos comandos da torre, enquanto a câmara dura. */
export function PainelCamara() {
  const luta = useJogo((s) => s.estado.camaras.luta);
  const sair = useJogo((s) => s.sairDaCamara);
  useVoltarFecha(true, sair);
  if (!luta) return null;
  const def = CAMARA_POR_PORTA[luta.porta];
  return (
    <div className="painel-luta painel-camara">
      <div className="cresce">
        <p>
          <strong>{def.regra}</strong>
        </p>
        <LegendaMarcas porta={luta.porta} />
        <p className={`guarda ${luta.guarda ? 'pronta' : ''}`}>
          <Icone nome="armadura" tam={18} /> {luta.guarda ? 'O próximo golpe está coberto' : 'Usar uma habilidade cobre o próximo golpe'}
        </p>
      </div>
      <button className="botao botao-sec" onClick={sair}>
        <span>Sair</span>
        <small>sem gastar a chave</small>
      </button>
    </div>
  );
}
