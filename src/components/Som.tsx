import { useEffect, useRef, useState } from 'react';
import { useJogo } from '../store/jogo';
import { Icone } from './Icone';
import './som.css';

export function Volume({ rotulo, valor, aoMudar }: { rotulo: string; valor: number; aoMudar: (v: number) => void }) {
  return (
    <label className="volume">
      <Icone nome={valor > 0 ? 'som' : 'mudo'} />
      <span className="nome">{rotulo}</span>
      <input type="range" min={0} max={100} step={5} value={Math.round(valor * 100)} onChange={(e) => aoMudar(Number(e.target.value) / 100)} />
      <span className="volume-valor">{Math.round(valor * 100)}</span>
    </label>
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
    window.addEventListener('pointerdown', fora);
    return () => window.removeEventListener('pointerdown', fora);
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
