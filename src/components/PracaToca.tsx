import { useEffect, useRef, useState } from 'react';
import { arte, prepararArte } from '../arte';
import { chaveDaPauta, ensaiar, pautaDaChave, type Voz } from '../audio/som';
import { COMPASSO_S, PAUTA_COMPASSOS } from '../game/config';
import { FRASE_POR_ID } from '../game/data/frases';
import { IDS_HEROIS } from '../game/data/herois';
import { LINHAS_DA_PRACA } from '../game/data/minuto';
import { PLATEIAS } from '../game/data/plateias';
import { useJogo } from '../store/jogo';

import { useFocoPreso } from './foco';
import { Icone } from './Icone';
import { BotaoSom } from './Som';
import { Figura } from './Retrato';
import { Tira } from './Tira';
import { useVoltarFecha } from './voltar';

/** O final da turnê: a praça toca, do começo ao fim, a música que a pessoa escreveu. */
export function PracaToca() {
  const fechar = useJogo((s) => s.fecharLeitura);
  const chave = useJogo((s) => chaveDaPauta(s.estado.musica.daCidade));
  const casas = pautaDaChave(chave);
  const mudo = useJogo((s) => s.estado.configuracoes.volumeMusica <= 0);
  const [quadro, setQuadro] = useState<'toca' | 'fim'>('toca');
  const vez = useVolta(chave, 'grupo', quadro === 'toca', () => setQuadro('fim'));
  const ref = useFocoPreso<HTMLDivElement>();
  useVoltarFecha(true, fechar);
  useEffect(() => prepararArte(['praca-festa', 'chefe-plateia-cidade', 'chefe-silencio', 'regente-sem-coroa']), []);
  const agora = quadro === 'toca' ? (casas[vez] ?? '') : '';
  return (
    <div ref={ref} tabIndex={-1} className={`final praca-toca q-${quadro}`} role="dialog" aria-modal="true" aria-label="A praça toca a sua música">
      <BotaoSom />
      <div className="praca-toca-fundo" style={{ backgroundImage: `url(${arte('praca-festa')})` }} aria-hidden="true" />
      <div className="praca-toca-palco" aria-hidden="true">
        {/* quem já ouviu vai chegando, um grupo por compasso */}
        {PLATEIAS.slice(0, 5).map((p, i) => (
          <img key={p.id} className={`praca-toca-plateia p${i} ${quadro === 'fim' || vez > i ? 'chegou' : ''}`} src={arte(p.chefe.arte)} alt="" />
        ))}
        <img className={`praca-toca-convidado silencio ${quadro === 'fim' || vez >= 6 ? 'chegou' : ''}`} src={arte('chefe-silencio')} alt="" />
        <img className={`praca-toca-convidado regente ${quadro === 'fim' || vez >= 7 ? 'chegou' : ''}`} src={arte('regente-sem-coroa')} alt="" />
        <div className="praca-toca-grupo">
          {IDS_HEROIS.map((id) => (
            <Figura key={id} heroi={id} className={quadro === 'fim' || (agora !== '' && FRASE_POR_ID[agora].heroi === id) ? 'tocando' : ''} />
          ))}
        </div>
      </div>
      {quadro === 'toca' ? (
        <div className="praca-toca-baixo">
          <Tira casas={casas} vez={vez} />
          <p key={vez} aria-live="polite">
            {LINHAS_DA_PRACA[vez]}
          </p>
          {mudo && <small>A música está desligada nas configurações.</small>}
          <button className="botao botao-sec" onClick={() => setQuadro('fim')}>
            Pular
          </button>
        </div>
      ) : (
        <div className="final-fim">
          <h2>A praça sabe de cor</h2>
          <p>Agora ela é da cidade também. Toca na Vila sempre que você passar por lá.</p>
          <ul className="minuto-premios">
            <li>
              <Icone nome="nota" tam={24} />
              <span>
                <strong>Cada bis afina duas frases</strong> em vez de uma, para sempre.
              </span>
            </li>
            <li>
              <Icone nome="som" tam={24} />
              <span>
                <strong>Quer que eles cantem outra?</strong> Toque a nova no andar 700, em outra subida.
              </span>
            </li>
          </ul>
          <QualNaVila />
          <button className="botao botao-eco botao-largo" onClick={fechar}>
            Voltar para a torre
          </button>
        </div>
      )}
    </div>
  );
}

/** Depois que Outra Margem responde, a Vila tem duas músicas para tocar. */
export function QualNaVila() {
  const { resposta, naPraca } = useJogo((s) => s.estado.estrada);
  const tocar = useJogo((s) => s.tocarNaPraca);
  if (!resposta) return null;
  return (
    <div className="qual-na-vila">
      <span id="qual-na-vila">Na Vila toca</span>
      <div className="seletor" role="group" aria-labelledby="qual-na-vila">
        {([['nossa', 'A de vocês'], ['delas', 'A de Outra Margem']] as const).map(([id, nome]) => (
          <button key={id} className={naPraca === id ? 'ativo' : ''} aria-pressed={naPraca === id} onClick={() => tocar(id)}>
            {nome}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Toca a música uma vez e avisa quando termina. Conta pelo relógio: sem som, a cena anda igual. */
export function useVolta(chave: string, voz: Voz, toca: boolean, aoFim: () => void): number {
  const [vez, setVez] = useState(0);
  const fim = useRef(aoFim);
  fim.current = aoFim;
  useEffect(() => {
    if (!toca) return;
    ensaiar(pautaDaChave(chave), voz);
    const inicio = performance.now();
    const id = window.setInterval(() => {
      const agora = Math.floor((performance.now() - inicio) / 1000 / COMPASSO_S);
      if (agora < PAUTA_COMPASSOS) setVez(agora);
      else fim.current();
    }, 80);
    return () => {
      window.clearInterval(id);
      ensaiar(null);
    };
  }, [toca, chave, voz]);
  return vez;
}
