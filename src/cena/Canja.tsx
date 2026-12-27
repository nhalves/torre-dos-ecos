import { useEffect, useRef } from 'react';
import { Icone } from '../components/Icone';
import { BotaoSom } from '../components/Som';
import { Figura, Rosto } from '../components/Retrato';
import { useFocoPreso } from '../components/foco';
import { useFormato } from '../components/useFormato';
import { agoraS } from '../audio/relogio';
import { conviteDaCanja } from '../game/canja';
import { CANJA_CONVITE_S, CANJA_NIVEL_DANO, CANJA_NIVEL_MAX } from '../game/config';
import { HEROI_POR_ID } from '../game/data/herois';
import { ateANota, useCanja, type FimDaCanja, type SessaoDeCanja } from '../store/canja';
import { useJogo } from '../store/jogo';
import { COR_HEROI } from './coreografia';
import './canja.css';

/** Quem convida espera um pouco na beira da luta. Depois da canja, o mesmo lugar mostra o embalo. */
export function ConviteDaCanja() {
  const heroi = useJogo((s) => conviteDaCanja(s.estado));
  const resta = useJogo((s) => s.estado.canja.convite);
  const embalo = useJogo((s) => Math.ceil(s.estado.canja.embalo));
  const forca = useJogo((s) => s.estado.canja.forca);
  const comecar = useCanja((s) => s.comecar);
  if (heroi)
    return (
      <button className="canja-convite" style={{ '--cor': COR_HEROI[heroi], '--resta': resta / CANJA_CONVITE_S } as React.CSSProperties} aria-label={`Tocar uma canja com ${HEROI_POR_ID[heroi].nome}`} onClick={comecar}>
        <span className="canja-disco">
          <Rosto heroi={heroi} />
        </span>
        <span>Tocar junto</span>
      </button>
    );
  if (embalo <= 0) return null;
  return (
    <div className="canja-embalo" role="img" aria-label={`Embalo da canja: +${Math.round(forca * 100)}% de dano por ${embalo} segundos`}>
      <Icone nome="nota" tam={18} />
      <strong>+{Math.round(forca * 100)}%</strong>
      <span>{embalo} s</span>
    </div>
  );
}

/** Quanto uma nota leva do alto até a corda. */
const QUEDA_S = 1.7;
const TECLAS = ['J', 'K', 'L'];
const PELAS_TECLAS: Record<string, number> = { KeyJ: 0, KeyK: 1, KeyL: 2, ArrowLeft: 0, ArrowDown: 1, ArrowUp: 1, ArrowRight: 2 };

/** O palco: três cordas, as notas descem no compasso da música e a luta espera. */
export function PalcoDaCanja() {
  const sessao = useCanja((s) => s.sessao);
  if (!sessao) return null;
  return <Palco sessao={sessao} />;
}

function Palco({ sessao }: { sessao: SessaoDeCanja }) {
  const { heroi, notas, resposta, seguidas, fim } = sessao;
  const caixa = useFocoPreso<HTMLDivElement>();
  const cordas = useRef<HTMLDivElement>(null);
  const contagem = useRef<HTMLSpanElement>(null);
  const tocar = useCanja((s) => s.tocar);
  const sair = useCanja((s) => s.sair);
  const { nome } = HEROI_POR_ID[heroi];

  useEffect(() => {
    let raf = 0;
    const quadro = () => {
      raf = requestAnimationFrame(quadro);
      useCanja.getState().andar();
      const s = useCanja.getState().sessao;
      const el = cordas.current;
      if (!s || s.fim || !el) return;
      const t = agoraS();
      const alto = el.clientHeight;
      for (const no of el.querySelectorAll<HTMLElement>('.canja-nota')) {
        const falta = ateANota(s, Number(no.dataset.passo), t);
        const visivel = falta < QUEDA_S && falta > -0.3;
        no.style.visibility = visivel ? 'visible' : 'hidden';
        if (visivel) no.style.transform = `translate3d(-50%, ${(1 - falta / QUEDA_S) * alto}px, 0)`;
      }
      if (contagem.current) {
        const falta = ateANota(s, 0, t);
        contagem.current.textContent = falta > 0.35 ? String(Math.ceil(falta)) : '';
      }
    };
    raf = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return sair();
      const faixa = PELAS_TECLAS[e.code];
      if (faixa === undefined || e.repeat) return;
      e.preventDefault();
      tocar(faixa, e.timeStamp / 1000);
    };
    window.addEventListener('keydown', aoTeclar);
    return () => window.removeEventListener('keydown', aoTeclar);
  }, [sair, tocar]);

  return (
    <div ref={caixa} tabIndex={-1} className={`canja ${fim ? 'acabou' : ''}`} role="dialog" aria-modal="true" aria-label={`Canja com ${nome}`} style={{ '--cor': COR_HEROI[heroi] } as React.CSSProperties}>
      <BotaoSom />
      <div className="canja-quem">
        <Figura key={resposta?.n ?? 0} heroi={heroi} className={resposta && resposta.saiu !== 'fora' ? 'pulou' : ''} />
        <button className="canja-sair" aria-label="Sair da canja" onClick={sair}>
          <Icone nome="fechar" tam={24} />
        </button>
      </div>
      {fim ? (
        <Resultado fim={fim} aoSair={sair} />
      ) : (
        <>
          <div className="canja-topo">
            <strong>Canja com {nome}</strong>
            <span>{seguidas >= 3 ? `${seguidas} seguidas` : 'Toque na corda quando a nota chegar'}</span>
          </div>
          <div ref={cordas} className="canja-cordas">
            {[0, 1, 2].map((f) => (
              <i key={f} className={resposta?.faixa === f ? `vibra-${resposta.n % 2}` : ''} />
            ))}
            {notas.map((n) => (
              <span key={n.passo} data-passo={n.passo} className={`canja-nota f${n.faixa} ${n.saiu ?? ''}`} />
            ))}
            <span ref={contagem} className="canja-contagem" aria-hidden="true" />
            {resposta && resposta.saiu !== 'fora' && <b key={resposta.n} className={`canja-resposta f${resposta.faixa} ${resposta.saiu}`} />}
          </div>
          <div className="canja-toques">
            {[0, 1, 2].map((f) => (
              <button
                key={f}
                aria-label={`Corda ${f + 1}`}
                onPointerDown={(e) => {
                  if (e.button === 0) tocar(f, e.timeStamp / 1000);
                }}
              >
                <kbd>{TECLAS[f]}</kbd>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

const DITOS = ['Fica para a próxima', 'Deu para o gasto', 'Que canja!', 'Canja de mestre!'];
const VOLTA_SOZINHA_MS = 7000;

function Resultado({ fim, aoSair }: { fim: FimDaCanja; aoSair: () => void }) {
  const fmt = useFormato();
  // quem deixou o celular de lado não fica com a luta parada
  useEffect(() => {
    const t = window.setTimeout(aoSair, VOLTA_SOZINHA_MS);
    return () => window.clearTimeout(t);
  }, [aoSair]);
  const { nome } = HEROI_POR_ID[fim.id];
  return (
    <div className="canja-fim">
      <div className="canja-estrelas" role="img" aria-label={`${fim.estrelas} de 3 notas`}>
        {[1, 2, 3].map((n) => (
          <span key={n} className={n <= fim.estrelas ? 'tem' : ''}>
            <Icone nome="nota" tam={34} />
          </span>
        ))}
      </div>
      <h2>{DITOS[fim.estrelas]}</h2>
      <ul>
        {fim.ouro > 0 && (
          <li>
            <Icone nome="ouro" tam={22} classe="ouro" /> <strong>+{fmt(fim.ouro)}</strong> de ouro
          </li>
        )}
        {fim.forca > 0 && (
          <li>
            <Icone nome="espadas" tam={22} /> <strong>+{Math.round(fim.forca * 100)}%</strong> de dano por {Math.round(fim.segundos)} s
          </li>
        )}
        <li>
          <Icone nome="amigos" tam={22} />
          {fim.subiu ? (
            <span>
              Afinidade com {nome}: {fim.nivel} de {CANJA_NIVEL_MAX}. <strong>+{Math.round(CANJA_NIVEL_DANO * 100)}% de dano para sempre</strong>
            </span>
          ) : fim.nivel >= CANJA_NIVEL_MAX ? (
            <span>Você e {nome} já tocam de olhos fechados</span>
          ) : (
            <span>Com duas notas acesas, a afinidade com {nome} sobe</span>
          )}
        </li>
      </ul>
      <button className="botao" autoFocus onClick={aoSair}>
        Voltar à luta
      </button>
    </div>
  );
}
