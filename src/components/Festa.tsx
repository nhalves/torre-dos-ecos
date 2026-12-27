import { useEffect, useRef, useState } from 'react';
import { arte, prepararArte } from '../arte';
import { BADALADAS } from '../game/data/festa';
import { HEROI_POR_ID, IDS_HEROIS } from '../game/data/herois';
import type { HeroiId } from '../game/types';
import { emitir } from '../store/eventos';
import { useJogo } from '../store/jogo';
import { ARTE_DE_FORA, DE_FORA } from './elenco';
import { useFocoPreso } from './foco';
import { Icone } from './Icone';
import { Figura, Rosto } from './Retrato';
import { BotaoSom } from './Som';
import { useVoltarFecha } from './voltar';

type Quadro = 'convite' | 'doze' | 'todos' | 'fim';
/** Entre um puxão e outro a corda precisa voltar. */
const ESPERA_MS = 420;
const RUA = ['padeira', 'menino', 'relojoeiro', 'cachorro', 'moca', 'sapateiro', 'coro', 'vendedora'];

/** O final da história inteira: a festa do começo, desta vez com doze pares de mãos na corda. */
export function Festa() {
  const fechar = useJogo((s) => s.fecharLeitura);
  const festejar = useJogo((s) => s.festejar);
  const [quadro, setQuadro] = useState<Quadro>('convite');
  const [n, setN] = useState(0);
  const ultimo = useRef(0);
  const ref = useFocoPreso<HTMLDivElement>();
  useVoltarFecha(true, fechar);
  useEffect(() => prepararArte(['praca-festa', 'sino-inteiro', 'regente-sem-coroa', ...RUA.map((m) => `morador-${m}`), ...Object.values(ARTE_DE_FORA)]), []);
  const puxar = () => {
    const agora = performance.now();
    if (n >= BADALADAS.length || agora - ultimo.current < ESPERA_MS) return;
    ultimo.current = agora;
    emitir({ tipo: 'badaladaDaFesta', n: n + 1 });
    if (n + 1 === BADALADAS.length) festejar();
    setN(n + 1);
  };
  const acabou = n >= BADALADAS.length;
  // a última badalada tem o tempo dela: quem vinha tocando depressa não pula o fim
  const [soou, setSoou] = useState(false);
  useEffect(() => {
    if (!acabou) return;
    const id = window.setTimeout(() => setSoou(true), 2600);
    return () => window.clearTimeout(id);
  }, [acabou]);
  return (
    <div ref={ref} tabIndex={-1} className={`final festa q-${quadro} ${acabou ? 'inteira' : ''}`} role="dialog" aria-modal="true" aria-label="A festa da cidade">
      <BotaoSom />
      <div className="final-praca" style={{ backgroundImage: `url(${arte('praca-festa')})` }} aria-hidden="true" />

      {quadro === 'convite' && (
        <div className="final-fala">
          <p>A mesma praça, a mesma corda, a mesma hora. Da outra vez eram poucas mãos para tanto sino. Hoje são doze pessoas, e cada uma puxa uma vez.</p>
          <button className="botao botao-eco" onClick={() => setQuadro('doze')}>
            Segurar a corda <Icone nome="sino" tam={20} />
          </button>
        </div>
      )}

      {quadro === 'doze' && (
        <>
          {/* o sino inteiro é o botão: vale tocar nele ou no "Puxar" */}
          <button className="festa-sino" onPointerDown={puxar} tabIndex={-1} aria-hidden="true">
            {n > 0 && [0, 1].map((i) => <i key={`${n}-${i}`} className="festa-onda" style={{ '--i': i } as React.CSSProperties} />)}
            <img key={n} className={n > 0 ? (n % 2 ? 'puxado' : 'puxado ao-contrario') : ''} src={arte('sino-inteiro')} alt="" />
          </button>
          <ol className="festa-contagem" aria-hidden="true">
            {BADALADAS.map((b, i) => (
              <li key={b.quem} className={i < n ? 'soou' : ''} />
            ))}
          </ol>
          <Puxao n={n} />
          {acabou ? (
            <button autoFocus className={`botao botao-eco botao-largo festa-puxar ${soou ? '' : 'esperando'}`} aria-disabled={!soou} onClick={() => soou && setQuadro('todos')}>
              Continuar <Icone nome="direita" tam={20} />
            </button>
          ) : (
            <button
              autoFocus
              className="botao botao-eco botao-largo festa-puxar"
              onPointerDown={puxar}
              onKeyDown={(e) => {
                if (!e.repeat && (e.key === 'Enter' || e.key === ' ')) puxar();
              }}
            >
              Puxar <Icone nome="sino" tam={20} />
            </button>
          )}
        </>
      )}

      {quadro === 'todos' && (
        <>
          <div className="festa-gente" aria-hidden="true">
            <div className="festa-rua">
              {RUA.map((m, i) => (
                <img key={m} src={arte(`morador-${m}`)} alt="" style={{ '--i': i } as React.CSSProperties} />
              ))}
            </div>
            <div className="festa-grupo">
              {IDS_HEROIS.map((id, i) => (
                <Figura key={id} heroi={id} style={{ '--i': i + 4 } as React.CSSProperties} />
              ))}
            </div>
          </div>
          <div className="final-fala">
            <p aria-live="polite">A décima segunda ficou um tempo no ar, e ninguém se assustou. O Sino está inteiro. Lá no fundo da praça alguém derrubou uma panela, e a cidade bateu palmas.</p>
            <button className="botao botao-eco" onClick={() => setQuadro('fim')}>
              Continuar <Icone nome="direita" tam={20} />
            </button>
          </div>
        </>
      )}

      {quadro === 'fim' && (
        <div className="final-fim">
          <h2>Fim</h2>
          <p>Aurora desceu a torre e não ficou ninguém no topo. Pela primeira vez, isso não é um problema.</p>
          <div className="festa-elenco" aria-hidden="true">
            {IDS_HEROIS.map((id) => (
              <Rosto key={id} heroi={id} />
            ))}
            <img className="aurora" src={arte('regente-sem-coroa')} alt="" />
          </div>
          <p className="texto-2">A porta continua aberta. Quem sobe agora, sobe porque gosta. Obrigado por ter ficado até a última badalada.</p>
          <button className="botao botao-eco botao-largo" onClick={fechar}>
            Subir mais um pouco
          </button>
        </div>
      )}

      {quadro !== 'fim' && !acabou && (
        <button className="conversa-pular" onClick={fechar}>
          Agora não
        </button>
      )}
    </div>
  );
}

/** Quem puxou por último, o que disse e um número da jornada da pessoa. */
function Puxao({ n }: { n: number }) {
  const estado = useJogo((s) => s.estado);
  if (n === 0) return <p className="festa-puxao vazio">Uma badalada para cada um.</p>;
  const b = BADALADAS[n - 1];
  const heroi = b.quem in HEROI_POR_ID ? (b.quem as HeroiId) : null;
  return (
    <div key={n} className={`festa-puxao ${b.quem === 'silencio' ? 'cartao' : ''}`} aria-live="polite">
      {heroi ? <Rosto heroi={heroi} /> : <img className="de-fora" src={arte(ARTE_DE_FORA[b.quem as keyof typeof DE_FORA] ?? 'regente-sem-coroa')} alt="" />}
      <span>
        <strong>{heroi ? HEROI_POR_ID[heroi].nome : b.quem === 'regente' ? 'Aurora' : DE_FORA[b.quem as keyof typeof DE_FORA]}</strong>
        {b.fala}
      </span>
      <span className="festa-numero">
        <b>{b.valor(estado, estado.configuracoes.notacao)}</b>
        {b.rotulo}
      </span>
    </div>
  );
}
