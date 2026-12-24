import { useEffect, useRef, useState } from 'react';
import { arte, prepararArte } from '../arte';
import { calar } from '../audio/som';
import { MINUTO_HORAS, MINUTO_S } from '../game/config';
import { DEPOIS_DO_MINUTO, LINHAS_DO_MINUTO, PSIU } from '../game/data/minuto';
import { HEROI_POR_ID, IDS_HEROIS } from '../game/data/herois';
import { useJogo } from '../store/jogo';
import { useFocoPreso } from './foco';
import { Icone } from './Icone';
import { Figura, Rosto } from './Retrato';
import { useVoltarFecha } from './voltar';

type Quadro = 'convite' | 'minuto' | 'acabou' | 'noite' | 'depois' | 'fim';

/** Quanto o tempo para de andar depois de um barulho. */
const PAUSA_MS = 2200;

/** O segundo final: sessenta segundos de verdade sem tocar em nada, e a noite que vem depois. */
export function Minuto() {
  const fechar = useJogo((s) => s.fecharLeitura);
  const guardar = useJogo((s) => s.guardarMinuto);
  const [quadro, setQuadro] = useState<Quadro>('convite');
  const ref = useFocoPreso<HTMLDivElement>();
  useVoltarFecha(true, fechar);
  useEffect(() => prepararArte(['praca-noite', 'chefe-silencio', 'regente-sem-coroa']), []);
  useEffect(() => {
    calar(quadro === 'minuto' || quadro === 'acabou');
    return () => calar(false);
  }, [quadro]);

  const naTorre = quadro === 'convite' || quadro === 'minuto' || quadro === 'acabou';
  return (
    <div ref={ref} tabIndex={-1} className={`final noturno q-${quadro}`} role="dialog" aria-modal="true" aria-label="O minuto de silêncio">
      <div className="final-praca" style={{ backgroundImage: `url(${arte('praca-noite')})` }} aria-hidden="true" />
      {naTorre && <Roda contando={quadro === 'minuto'} aoAcabar={() => {
        guardar();
        setQuadro('acabou');
      }} />}

      {quadro === 'convite' && (
        <div className="final-fala">
          <p>Todos chegaram, dos dois lados. O Silêncio arrumou um lugar para sentar. Falta só ficar quieto com ele por um minuto inteiro.</p>
          <div className="minuto-acoes">
            <button className="botao botao-sec" onClick={fechar}>
              Agora não
            </button>
            <button className="botao botao-eco" onClick={() => setQuadro('minuto')}>
              Guardar o minuto <Icone nome="lua" tam={20} />
            </button>
          </div>
        </div>
      )}
      {quadro === 'acabou' && <Cartoes aoFim={() => setQuadro('noite')} />}
      {quadro === 'noite' && (
        <div className="final-fala">
          <p aria-live="polite">A cidade dormiu. De madrugada caiu uma panela, e ninguém virou para olhar.</p>
          <button className="botao botao-eco" onClick={() => setQuadro('depois')}>
            Continuar <Icone nome="direita" tam={20} />
          </button>
        </div>
      )}
      {quadro === 'depois' && (
        <div className="final-depois">
          <h2>O que cada um fez com o silêncio</h2>
          <ul>
            {DEPOIS_DO_MINUTO.map((d, i) => (
              <li key={d.heroi} style={{ '--i': i } as React.CSSProperties}>
                <Rosto heroi={d.heroi} />
                <span>
                  <strong>{HEROI_POR_ID[d.heroi].nome}</strong>
                  {d.texto}
                </span>
              </li>
            ))}
          </ul>
          <button className="botao botao-eco botao-largo" onClick={() => setQuadro('fim')}>
            Continuar <Icone nome="direita" tam={20} />
          </button>
        </div>
      )}
      {quadro === 'fim' && (
        <div className="final-fim">
          <h2>Boa noite</h2>
          <p>O Silêncio ganhou uma chave da cidade. Chega depois do jantar e sai antes do galo.</p>
          <ul className="minuto-premios">
            <li>
              <Icone nome="armadura" tam={24} />
              <span>
                <strong>Ele segura o primeiro golpe</strong> de cada chefe da torre, para sempre.
              </span>
            </li>
            <li>
              <Icone nome="lua" tam={24} />
              <span>
                <strong>Mais {MINUTO_HORAS} horas de ganhos</strong> com o jogo fechado. Agora dá para descansar.
              </span>
            </li>
          </ul>
          <button className="botao botao-eco botao-largo" onClick={fechar}>
            Voltar para a torre
          </button>
        </div>
      )}
      {quadro === 'minuto' && (
        <button className="conversa-pular" data-livre onClick={fechar}>
          Deixar para depois
        </button>
      )}
    </div>
  );
}

/** O grupo em cima, os reflexos embaixo e a lua, que atravessa o céu em um minuto. */
function Roda({ contando, aoAcabar }: { contando: boolean; aoAcabar: () => void }) {
  const caixa = useRef<HTMLDivElement>(null);
  const passou = useRef(0);
  const parado = useRef(0); // até quando o tempo espera, depois de um barulho
  const [linha, setLinha] = useState(0);
  const [psiu, setPsiu] = useState<{ n: number; x: number; y: number } | null>(null);
  const acabar = useRef(aoAcabar);
  acabar.current = aoAcabar;

  useEffect(() => {
    if (!contando) return;
    passou.current = 0;
    let antes = performance.now();
    let trava: WakeLockSentinel | null = null;
    // sem toque nenhum, a tela do celular apagaria no meio
    const segurarTela = () => {
      navigator.wakeLock?.request('screen').then((t) => (trava = t)).catch(() => {});
    };
    segurarTela();
    const passo = () => {
      const agora = performance.now();
      const dt = agora - antes;
      antes = agora;
      // com a tela escondida ou um barulho no ar, o minuto espera
      if (document.visibilityState === 'hidden' || agora < parado.current || dt > 1500) return;
      passou.current += dt / 1000;
      caixa.current?.style.setProperty('--passou', String(Math.min(1, passou.current / MINUTO_S)));
      setLinha(LINHAS_DO_MINUTO.reduce((r, l, i) => (l.em <= passou.current ? i : r), 0));
      if (passou.current >= MINUTO_S) {
        window.clearInterval(id);
        acabar.current();
      }
    };
    const id = window.setInterval(passo, 100);
    let n = 0;
    const barulho = (x: number, y: number) => {
      parado.current = performance.now() + PAUSA_MS;
      setPsiu({ n: n++, x, y });
    };
    const aoApontar = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest('[data-livre]')) barulho(e.clientX, e.clientY);
    };
    const aoTeclar = (e: KeyboardEvent) => {
      if (['Escape', 'Tab'].includes(e.key) || e.repeat || (e.target as HTMLElement).closest('[data-livre]')) return;
      barulho(window.innerWidth / 2, window.innerHeight * 0.4);
    };
    const aoVoltar = () => {
      antes = performance.now();
      if (document.visibilityState === 'visible') segurarTela();
    };
    window.addEventListener('pointerdown', aoApontar);
    window.addEventListener('keydown', aoTeclar);
    document.addEventListener('visibilitychange', aoVoltar);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('pointerdown', aoApontar);
      window.removeEventListener('keydown', aoTeclar);
      document.removeEventListener('visibilitychange', aoVoltar);
      void trava?.release().catch(() => {});
    };
  }, [contando]);

  useEffect(() => {
    if (!psiu) return;
    const id = window.setTimeout(() => setPsiu(null), PAUSA_MS);
    return () => window.clearTimeout(id);
  }, [psiu]);

  const fila = (espelho: boolean) => (
    <div className={espelho ? 'minuto-fila espelho' : 'minuto-fila'}>
      {IDS_HEROIS.slice(0, 3).map((id) => (
        <Figura key={id} heroi={id} />
      ))}
      {IDS_HEROIS.slice(3).map((id) => (
        <Figura key={id} heroi={id} />
      ))}
    </div>
  );
  return (
    <div ref={caixa} className="minuto-cena">
      <span className="minuto-lua" aria-hidden="true" />
      <div className="minuto-fundo" aria-hidden="true">
        <img className="minuto-regente" src={arte('regente-sem-coroa')} alt="" />
        <img className="minuto-silencio" src={arte('chefe-silencio')} alt="" />
      </div>
      <div aria-hidden="true">
        {fila(false)}
        {fila(true)}
      </div>
      {contando && (
        <p key={linha} className="minuto-linha" aria-live="polite">
          {LINHAS_DO_MINUTO[linha].texto}
        </p>
      )}
      {psiu && (
        <span key={psiu.n} className="minuto-psiu" style={{ left: psiu.x, top: psiu.y }} role="status">
          <i />
          <em>{PSIU[psiu.n % PSIU.length]}</em>
        </span>
      )}
    </div>
  );
}

const TROCA: { quem: 'silencio' | 'regente'; texto: string }[] = [
  { quem: 'silencio', texto: 'Já acabou?' },
  { quem: 'regente', texto: 'Já. Obrigada por esperar.' },
  { quem: 'silencio', texto: 'De nada. Foi um bom minuto.' },
];

function Cartoes({ aoFim }: { aoFim: () => void }) {
  const [i, setI] = useState(0);
  const { quem, texto } = TROCA[i];
  return (
    <div key={i} className={`final-fala ${quem === 'silencio' ? 'cartao' : ''}`}>
      <p aria-live="polite">
        <strong className="minuto-quem">{quem === 'silencio' ? 'O Silêncio' : 'A Regente'}</strong>
        {texto}
      </p>
      <button autoFocus className="botao botao-eco" onClick={() => (i < TROCA.length - 1 ? setI(i + 1) : aoFim())}>
        Continuar <Icone nome="direita" tam={20} />
      </button>
    </div>
  );
}
