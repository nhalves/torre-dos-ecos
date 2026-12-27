import { useEffect, useState } from 'react';
import '../screens/margem.css';
import { arte, prepararArte } from '../arte';
import { chaveDaPauta } from '../audio/som';
import { LINHAS_DA_MARGEM, MUSICA_DA_MARGEM } from '../game/data/cenas-estrada';
import { IDS_HEROIS } from '../game/data/herois';
import { useJogo } from '../store/jogo';
import { useFocoPreso } from './foco';
import { Icone } from './Icone';
import { BotaoSom } from './Som';
import { QualNaVila, useVolta } from './PracaToca';
import { Figura } from './Retrato';
import { useVoltarFecha } from './voltar';

/** Onde estão as casas no desenho da margem (1200×900) e o tamanho de cada uma. Acendem do começo ao fim da rua. */
const CASAS: [number, number, number][] = [[110, 500, 0.8], [255, 494, 0.62], [385, 498, 0.86], [535, 490, 0.66], [670, 494, 0.9], [815, 490, 0.62], [950, 494, 0.84], [1095, 490, 0.72]];
const CHAVE = chaveDaPauta(MUSICA_DA_MARGEM);

/** O fim da estrada: a outra margem toca, e quem escuta é o grupo. */
export function MargemResponde() {
  const fechar = useJogo((s) => s.fecharLeitura);
  const mudo = useJogo((s) => s.estado.configuracoes.volumeMusica <= 0);
  const [quadro, setQuadro] = useState<'toca' | 'fim'>('toca');
  const [primeira] = useState(() => !useJogo.getState().estado.estrada.resposta);
  const vez = useVolta(CHAVE, 'margem', quadro === 'toca', () => setQuadro('fim'));
  const ref = useFocoPreso<HTMLDivElement>();
  useVoltarFecha(true, fechar);
  const guardar = useJogo((s) => s.ouvirMargem);
  useEffect(() => {
    if (quadro === 'fim') guardar();
  }, [quadro, guardar]);
  useEffect(() => prepararArte(['margem', 'chefe-silencio']), []);
  const acesas = quadro === 'fim' ? CASAS.length : vez + 1;
  return (
    <div ref={ref} tabIndex={-1} className={`final margem q-${quadro}`} role="dialog" aria-modal="true" aria-label="Outra Margem toca para vocês">
      <BotaoSom />
      <svg className="margem-rio" style={{ '--onde': acesas / CASAS.length } as React.CSSProperties} viewBox="0 0 1200 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <defs>
          <radialGradient id="halo-da-janela">
            <stop offset="0" stopColor="#ffd98a" stopOpacity="0.75" />
            <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
          </radialGradient>
        </defs>
        <image href={arte('margem')} width="1200" height="900" />
        {CASAS.map(([x, y, s], i) => (
          <g key={x} className={`margem-casa ${i < acesas ? 'acesa' : ''} ${quadro === 'toca' && i === vez ? 'canta' : ''}`}>
            <ellipse className="halo" cx={x} cy={y - 40 * s} rx={130 * s} ry={86 * s} fill="url(#halo-da-janela)" />
            {[-38, 38].map((d) => (
              <path key={d} d={`M${x + (d - 15) * s} ${y - 25 * s}V${y - 50 * s}a${15 * s} ${15 * s} 0 0 1 ${30 * s} 0V${y - 25 * s}Z`} fill="#ffe2a0" />
            ))}
            {[0, 1, 2, 3, 4].map((n) => (
              <path key={n} className="reflexo" d={`M${x - (40 - n * 6) * s} ${y + 78 + n * 32}h${(80 - n * 12) * s}`} stroke="#ffd58a" strokeWidth={6 - n} strokeLinecap="round" opacity={0.62 - n * 0.11} />
            ))}
          </g>
        ))}
      </svg>
      <div className="margem-grupo" aria-hidden="true">
        {IDS_HEROIS.map((id) => (
          <Figura key={id} heroi={id} />
        ))}
        <img className="margem-silencio" src={arte('chefe-silencio')} alt="" />
      </div>
      {quadro === 'toca' ? (
        <div className="margem-baixo">
          <p key={vez} aria-live="polite">
            {LINHAS_DA_MARGEM[vez]}
          </p>
          {mudo && <small>A música está desligada nas configurações.</small>}
          <button className="botao botao-sec" onClick={() => setQuadro('fim')}>
            Pular
          </button>
        </div>
      ) : (
        <div className="final-fim">
          <h2>Do outro lado também tem música</h2>
          <p>Ela não é de vocês. Eles ensinaram assim mesmo, e o grupo leva para casa.</p>
          {primeira && (
            <ul className="minuto-premios">
              <li>
                <Icone nome="som" tam={24} />
                <span>
                  <strong>A Vila aprende a música deles.</strong> Troque quando quiser pelo botão da nota, na Vila.
                </span>
              </li>
            </ul>
          )}
          <QualNaVila />
          <button className="botao botao-eco botao-largo" onClick={fechar}>
            {primeira ? 'Voltar para casa' : 'Fechar'}
          </button>
        </div>
      )}
    </div>
  );
}
