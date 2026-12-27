import { useEffect, useState } from 'react';
import { arte, prepararArte } from '../arte';
import { DEPOIS, FINAL_TEXTOS } from '../game/data/regente';
import { HEROI_POR_ID, IDS_HEROIS } from '../game/data/herois';
import { formatarTempo } from '../game/format';
import { emitir } from '../store/eventos';
import { useJogo } from '../store/jogo';
import { useFocoPreso } from './foco';
import { Icone } from './Icone';
import { BotaoSom } from './Som';
import { useFormato } from './useFormato';
import { useVoltarFecha } from './voltar';
import { Figura, Rosto } from './Retrato';

type Quadro = 'coroa' | 'badalada' | 'panela' | 'depois' | 'fim';
const QUADROS: Quadro[] = ['coroa', 'badalada', 'panela', 'depois', 'fim'];

/** O final da história, em cinco quadros. A luta segue atrás, sem pressa. */
export function Final() {
  const fmt = useFormato();
  const fechar = useJogo((s) => s.fecharLeitura);
  const [quadro, setQuadro] = useState<Quadro>('coroa');
  const ref = useFocoPreso<HTMLDivElement>();
  useVoltarFecha(true, fechar);
  useEffect(() => prepararArte(['praca', 'sino-inteiro', 'regente-sem-coroa']), []);
  const avancar = () => {
    const proximo = QUADROS[QUADROS.indexOf(quadro) + 1];
    if (proximo === 'badalada') emitir({ tipo: 'sino' });
    setQuadro(proximo);
  };
  const naTorre = quadro === 'coroa' || quadro === 'badalada';
  return (
    <div ref={ref} tabIndex={-1} className={`final q-${quadro}`} role="dialog" aria-modal="true" aria-label="O final da história">
      <BotaoSom />
      <div className="final-praca" style={{ backgroundImage: `url(${arte('praca')})` }} aria-hidden="true" />
      {naTorre && (
        <div className="final-torre" aria-hidden="true">
          {quadro === 'badalada' && [0, 1, 2, 3].map((i) => <i key={i} className="final-onda" style={{ '--i': i } as React.CSSProperties} />)}
          <div className="final-sino">
            <img src={arte('sino')} alt="" />
            <img className="inteiro" src={arte('sino-inteiro')} alt="" />
          </div>
          <img className="final-regente" src={arte('regente-sem-coroa')} alt="" />
        </div>
      )}

      {quadro === 'panela' && (
        <div className="final-grupo" aria-hidden="true">
          {IDS_HEROIS.map((id, i) => (
            <Figura key={id} heroi={id} style={{ '--i': i } as React.CSSProperties} />
          ))}
        </div>
      )}
      {quadro !== 'depois' && quadro !== 'fim' && (
        <div key={quadro} className="final-fala">
          <p aria-live="polite">{FINAL_TEXTOS[quadro]}</p>
          <button className="botao botao-eco" onClick={avancar}>
            {quadro === 'coroa' ? 'Tocar o Sino' : 'Continuar'} <Icone nome={quadro === 'coroa' ? 'sino' : 'direita'} tam={20} />
          </button>
        </div>
      )}

      {quadro === 'depois' && (
        <div className="final-depois">
          <h2>O que cada um fez com a voz</h2>
          <ul>
            {DEPOIS.map((d, i) => (
              <li key={d.heroi} style={{ '--i': i } as React.CSSProperties}>
                <Rosto heroi={d.heroi} />
                <span>
                  <strong>{HEROI_POR_ID[d.heroi].nome}</strong>
                  {d.texto}
                </span>
              </li>
            ))}
          </ul>
          <button className="botao botao-eco botao-largo" onClick={avancar}>
            Continuar <Icone nome="direita" tam={20} />
          </button>
        </div>
      )}

      {quadro === 'fim' && <Fim fmt={fmt} fechar={fechar} />}

      {quadro !== 'fim' && (
        <button className="conversa-pular" onClick={fechar}>
          Pular
        </button>
      )}
    </div>
  );
}

function Fim({ fmt, fechar }: { fmt: (n: number) => string; fechar: () => void }) {
  const e = useJogo((s) => s.estado.estatisticas);
  const numeros: [string, string][] = [
    [fmt(e.prestigios), e.prestigios === 1 ? 'badalada' : 'badaladas'],
    [fmt(e.monstrosDerrotados), 'ecos soltos'],
    [fmt(e.perfeitos), 'acertos no compasso'],
    [formatarTempo(e.tempoJogadoS), 'de torre'],
  ];
  return (
    <div className="final-fim">
      <h2>Fim</h2>
      <p>A Regente ficou na torre. Alguém precisa ensinar o caminho a quem ainda vai subir.</p>
      <dl>
        {numeros.map(([n, r]) => (
          <div key={r}>
            <dt>{r}</dt>
            <dd>{n}</dd>
          </div>
        ))}
      </dl>
      <p className="texto-2">A praça agora ouve tudo, e já tem pedidos.</p>
      <button
        className="botao botao-eco botao-largo"
        onClick={() => {
          fechar();
          useJogo.setState({ aba: 'sino', painel: 'desafios' });
        }}
      >
        Ouvir os pedidos
      </button>
      <button className="botao botao-sec botao-largo" onClick={fechar}>
        Voltar para a torre
      </button>
    </div>
  );
}
