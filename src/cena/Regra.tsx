import { useEffect, useRef, useState } from 'react';
import { Icone } from '../components/Icone';
import { CALOR_MAX, CALOR_PENALIDADE, MELODIA_ESPERA_S } from '../game/config';
import { TEMAS } from '../game/data/temas';
import { memoriaAqui } from '../game/memorias';
import { nivelCalor, regraDoAndar } from '../game/regras';
import { useJogo } from '../store/jogo';
import { TECLAS_SINO } from '../useAtalhos';

/** Ao entrar em outra região: o nome dela e a regra que vale ali. */
export function AnuncioRegiao({ regiao, chefe }: { regiao: number; chefe: boolean }) {
  const anterior = useRef(regiao);
  const [mostrar, setMostrar] = useState<number | null>(null);
  useEffect(() => {
    if (anterior.current === regiao) return;
    anterior.current = regiao;
    setMostrar(regiao);
    const t = window.setTimeout(() => setMostrar(null), 5200);
    return () => window.clearTimeout(t);
  }, [regiao]);
  if (mostrar === null || chefe) return null;
  const t = TEMAS[mostrar];
  return (
    <div className="anuncio-regiao" role="status">
      <strong>{t.nome}</strong>
      {t.regra && <span>{t.regra.texto}</span>}
    </div>
  );
}

const NOMES_SINO = ['Sino grave', 'Sino médio', 'Sino agudo'];

/** Os três sinos soltos do Céu Partido e a melodia pedida. */
export function Sinos() {
  const ativo = useJogo((s) => regraDoAndar(s.estado.andarAtual) === 'melodia');
  const { melodia, melodiaFeitas, melodiaEspera } = useJogo((s) => s.estado.combate);
  const tocar = useJogo((s) => s.tocarSino);
  if (!ativo) return null;
  const esperando = melodiaEspera > 0;
  return (
    <div className={`sinos ${esperando ? 'esperando' : ''}`}>
      <div className="pauta" aria-hidden="true">
        {esperando ? (
          <span className="pauta-espera" style={{ transform: `scaleX(${1 - melodiaEspera / MELODIA_ESPERA_S})` }} />
        ) : (
          melodia.map((n, i) => <span key={i} className={`nota n${n} ${i < melodiaFeitas ? 'tocada' : ''} ${i === melodiaFeitas ? 'agora' : ''}`} />)
        )}
      </div>
      <div className="sinos-linha">
        {NOMES_SINO.map((nome, i) => (
          <button
            key={nome}
            className={`sino-solto n${i} ${!esperando && melodia[melodiaFeitas] === i ? 'proximo' : ''}`}
            aria-label={nome}
            onPointerDown={(e) => {
              if (e.button !== 0) return;
              e.currentTarget.firstElementChild?.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-16deg)' }, { transform: 'rotate(11deg)' }, { transform: 'rotate(0)' }], { duration: 380, easing: 'ease-out' });
              tocar(i);
            }}
            onClick={(e) => {
              if (e.detail === 0) tocar(i);
            }}
          >
            <Icone nome="sino" tam={34 - i * 5} />
            <kbd>{TECLAS_SINO[i]}</kbd>
          </button>
        ))}
      </div>
    </div>
  );
}

/** Fragmento de história brilhando no andar. */
export function BrilhoMemoria({ topo }: { topo: number }) {
  const memoria = useJogo((s) => memoriaAqui(s.estado)?.id ?? null);
  const recolher = useJogo((s) => s.recolherMemoria);
  if (!memoria) return null;
  const lado = memoria.charCodeAt(memoria.length - 1) % 2 ? 'esq' : 'dir';
  return (
    <button className={`brilho-memoria ${lado}`} style={{ top: topo }} aria-label="Recolher a memória que brilha neste andar" onClick={recolher}>
      <Icone nome="pergaminho" tam={24} />
    </button>
  );
}

/** Uma linha embaixo da vida dizendo o que a regra está fazendo agora. */
export function SituacaoRegra() {
  const c = useJogo((s) => s.estado.combate);
  if (c.aviso > 0 || c.atordoado > 0 || c.escudo > 0) return null;
  if (c.sumido > 0) return <div className="estado-chefe ruim">Sumiu! Espere ele voltar</div>;
  if (c.exposto > 0) return <div className="estado-chefe bom">Voltou desprevenido: dano em dobro</div>;
  const calor = nivelCalor(c);
  if (calor === 0) return null;
  return (
    <div className="estado-chefe calor" role="status">
      <span className="calor-pontos" aria-hidden="true">
        {Array.from({ length: CALOR_MAX }, (_, i) => (
          <i key={i} className={i < calor ? 'aceso' : ''} />
        ))}
      </span>
      Calor: -{Math.round(calor * CALOR_PENALIDADE * 100)}% de dano
    </div>
  );
}

/** Luz e névoa próprias da região, entre o fundo e o monstro. */
export function Clima({ regiao }: { regiao: number }) {
  const calor = useJogo((s) => (regraDoAndar(s.estado.andarAtual) === 'calor' ? nivelCalor(s.estado.combate) : 0));
  return (
    <div className={`clima r${regiao}`} aria-hidden="true">
      <i />
      <i />
      {regiao === 3 && <b style={{ opacity: calor / CALOR_MAX }} />}
    </div>
  );
}

