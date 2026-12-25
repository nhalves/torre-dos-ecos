import { useEffect, useRef, useState } from 'react';
import { arte, prepararArte } from '../arte';
import { calar } from '../audio/som';
import { ABERTURA_TEXTOS } from '../game/data/abertura';
import { emitir } from '../store/eventos';
import { useJogo } from '../store/jogo';
import { EscolherIdioma } from './EscolherIdioma';
import { useFocoPreso } from './foco';
import { Icone } from './Icone';
import { Figura } from './Retrato';
import { useVoltarFecha } from './voltar';

type Quadro = keyof typeof ABERTURA_TEXTOS;

const BOTAO = { festa: 'Tocar o Sino', rachou: 'Continuar', porta: 'Subir a torre' } as const;
const NOTAS = [0, 1, 2, 3, 4, 5, 6, 7, 8];

/** Os três quadros antes da primeira luta. Quem toca o Sino é a pessoa, e é nesse toque que o som vai embora. */
export function Abertura() {
  const fechar = useJogo((s) => s.fecharLeitura);
  const [quadro, setQuadro] = useState<Quadro>('festa');
  const ref = useFocoPreso<HTMLDivElement>();
  const botao = useRef<HTMLButtonElement>(null);
  useVoltarFecha(true, fechar);
  // Enter ou espaço seguem a história sem procurar o botão
  useEffect(() => botao.current?.focus({ preventScroll: true }), [quadro]);
  useEffect(() => prepararArte(['praca-festa', 'porta-torre', 'sino', 'sino-festa']), []);
  useEffect(() => {
    if (quadro === 'festa') return;
    // a badalada começa e é cortada no meio
    const id = window.setTimeout(() => calar(true), quadro === 'rachou' ? 1100 : 0);
    return () => {
      window.clearTimeout(id);
      calar(false);
    };
  }, [quadro]);

  const avancar = () => {
    if (quadro === 'festa') {
      emitir({ tipo: 'sino' });
      setQuadro('rachou');
    } else if (quadro === 'rachou') setQuadro('porta');
    else fechar();
  };
  return (
    <div ref={ref} tabIndex={-1} className={`final abertura-cena q-${quadro}`} role="dialog" aria-modal="true" aria-label="A noite em que o Sino rachou">
      <div key={quadro === 'porta' ? 'porta' : 'praca'} className="abertura-fundo" style={{ backgroundImage: `url(${arte(quadro === 'porta' ? 'porta-torre' : 'praca-festa')})` }} aria-hidden="true" />
      {quadro !== 'porta' && (
        <div className="abertura-sino" aria-hidden="true">
          <img className="rachado" src={arte('sino')} alt="" />
          <img className="inteiro" src={arte('sino-festa')} alt="" />
        </div>
      )}
      {quadro !== 'festa' && (
        <div key={`notas-${quadro}`} className="abertura-notas" aria-hidden="true">
          {NOTAS.map((i) => (
            <span key={i} style={{ '--i': i, '--x': ((i * 37) % 80) - 40 } as React.CSSProperties}>
              <Icone nome="nota" tam={22 + ((i * 5) % 14)} />
            </span>
          ))}
        </div>
      )}
      {quadro === 'porta' && <Figura className="abertura-bruna" heroi="bruna" aria-hidden="true" />}
      <div key={quadro} className="final-fala">
        <p aria-live="polite">{ABERTURA_TEXTOS[quadro]}</p>
        <button ref={botao} className="botao botao-eco" onClick={avancar}>
          {BOTAO[quadro]} <Icone nome={quadro === 'festa' ? 'sino' : quadro === 'porta' ? 'escada' : 'direita'} tam={20} />
        </button>
      </div>
      {quadro === 'festa' && <EscolherIdioma classe="abertura-idiomas" />}
      <button className="conversa-pular" onClick={fechar}>
        Pular
      </button>
    </div>
  );
}
