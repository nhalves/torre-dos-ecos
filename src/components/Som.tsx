import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useJogo } from '../store/jogo';
import { Icone } from './Icone';
import './som.css';

/** Para quem abre o jogo já com o som em zero. */
const VOLUME_AO_LIGAR = 0.6;

export function Volume({ rotulo, valor, aoMudar }: { rotulo: string; valor: number; aoMudar: (v: number) => void }) {
  const mudo = valor <= 0;
  const cem = Math.round(valor * 100);
  // tocar no alto-falante cala, e tocar de novo traz o volume de antes
  const antes = useRef(VOLUME_AO_LIGAR);
  if (!mudo) antes.current = valor;
  return (
    <div className="volume">
      <button aria-label={mudo ? `Ligar: ${rotulo}` : `Silenciar: ${rotulo}`} onClick={() => aoMudar(mudo ? antes.current : 0)}>
        <Icone nome={mudo ? 'mudo' : 'som'} tam={22} />
      </button>
      <label>
        <span className="nome">{rotulo}</span>
        <input type="range" min={0} max={100} step={5} value={cem} style={{ '--v': `${cem}%` } as CSSProperties} onChange={(e) => aoMudar(Number(e.target.value) / 100)} />
      </label>
      <span className="volume-valor">{cem}</span>
    </div>
  );
}

export function Volumes() {
  const musica = useJogo((s) => s.estado.configuracoes.volumeMusica);
  const efeitos = useJogo((s) => s.estado.configuracoes.volumeEfeitos);
  const setConfig = useJogo((s) => s.setConfig);
  return (
    <>
      <Volume rotulo="Música" valor={musica} aoMudar={(volumeMusica) => setConfig({ volumeMusica })} />
      <Volume rotulo="Efeitos" valor={efeitos} aoMudar={(volumeEfeitos) => setConfig({ volumeEfeitos })} />
    </>
  );
}

/** O volume ao alcance nas telas que cobrem a engrenagem. Fica dentro da tela, para o foco e o toque valerem nela. */
export function BotaoSom({ classe = '' }: { classe?: string }) {
  const [aberto, setAberto] = useState(false);
  const mudo = useJogo((s) => s.estado.configuracoes.volumeMusica <= 0 && s.estado.configuracoes.volumeEfeitos <= 0);
  const caixa = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!aberto) return;
    const fora = (e: PointerEvent) => {
      if (!caixa.current?.contains(e.target as Node)) setAberto(false);
    };
    // o primeiro Esc fecha só a caixa do volume, e não a janela inteira
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      setAberto(false);
    };
    window.addEventListener('pointerdown', fora);
    window.addEventListener('keydown', esc, true);
    return () => {
      window.removeEventListener('pointerdown', fora);
      window.removeEventListener('keydown', esc, true);
    };
  }, [aberto]);
  return (
    // o toque no volume não conta como toque na tela de trás, nem as setas dele como tecla do jogo
    <div ref={caixa} className={`som-rapido ${classe}`} onClick={(e) => e.stopPropagation()} onPointerDown={(e) => e.stopPropagation()}>
      <button aria-label="Volume" aria-expanded={aberto} onClick={() => setAberto(!aberto)}>
        <Icone nome={mudo ? 'mudo' : 'som'} tam={24} />
      </button>
      {aberto && (
        <div className="som-caixa" onKeyDown={(e) => e.key !== 'Tab' && e.key !== 'Escape' && e.nativeEvent.stopPropagation()}>
          <Volumes />
        </div>
      )}
    </div>
  );
}
