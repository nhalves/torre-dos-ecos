import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { arte, prepararArte } from '../arte';
import { Icone } from '../components/Icone';
import { useFormato } from '../components/useFormato';
import { MONSTROS_POR_ANDAR } from '../game/config';
import { IDS_HEROIS } from '../game/data/herois';
import { TEMAS } from '../game/data/temas';
import { tempoChefe } from '../game/herois';
import { aparenciaInimigo, temaDoAndar } from '../game/monstros';
import type { HeroiId } from '../game/types';
import { ouvir } from '../store/eventos';
import { useJogo } from '../store/jogo';
import { useModoLeve } from './hooks';
import { Particulas } from './particulas';
import { ALTURA_FIGURA, BASE_FIGURA, LARGURA_FIGURA, PAISAGEM, RETRATO, type Palco } from './posicoes';

const COR_HEROI: Record<HeroiId, string> = { bruna: '#ffb35c', ravi: '#b5e36a', lucia: '#7fe0ff', tome: '#ffe9a3', kira: '#d59bff', icaro: '#fff1c4' };
const CADENCIA_S: Record<HeroiId, number> = { bruna: 1.1, ravi: 0.85, lucia: 1.5, tome: 1.9, kira: 0.65, icaro: 1.35 };
const COR_ECO = ['#9ff0c8', '#a8c8ff', '#ffe08a', '#ff9a5c', '#c9b6ff'];

interface Medidas {
  w: number;
  h: number;
  palco: Palco;
  esc: number; // pixels por unidade da arte
  x0: number;
  y0: number;
  placar: number; // altura ocupada pelo placar, em pixels
}

function medir(w: number, h: number, placar = 150): Medidas {
  const palco = w / Math.max(1, h) > 0.86 ? PAISAGEM : RETRATO;
  const esc = Math.max(w / palco.largura, h / palco.visivel);
  return { w, h, palco, esc, x0: (w - palco.largura * esc) / 2, y0: h - palco.visivel * esc, placar };
}

export function Cena() {
  const caixa = useRef<HTMLDivElement>(null);
  const palcoRef = useRef<HTMLDivElement>(null);
  const monstroRef = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const numeros = useRef<HTMLDivElement>(null);
  const alvo = useRef<HTMLButtonElement>(null);
  const particulas = useRef<Particulas | null>(null);
  const [m, setM] = useState<Medidas>(() => medir(390, 560));
  const medidas = useRef(m);
  medidas.current = m;

  const leve = useModoLeve();
  const leveRef = useRef(leve);
  leveRef.current = leve;

  const andar = useJogo((s) => s.estado.andarAtual);
  const derrotados = useJogo((s) => s.estado.estatisticas.monstrosDerrotados);
  const surgindo = useJogo((s) => s.estado.combate.espera > 0);
  const chefe = useJogo((s) => s.estado.combate.chefeTempoRestante !== null);
  const presentes = useJogo((s) => IDS_HEROIS.filter((id) => s.estado.herois[id].nivel > 0).join(' '));
  const ensinar = useJogo((s) => s.estado.estatisticas.toques < 3 && s.estado.andarMax < 5);
  const inimigo = aparenciaInimigo(andar, derrotados);
  const tema = temaDoAndar(andar);
  const { palco, esc } = m;

  useLayoutEffect(() => {
    const el = caixa.current!;
    const ajustar = () => setM(medir(el.clientWidth, el.clientHeight, (el.querySelector('.placar')?.clientHeight ?? 176) - 26));
    ajustar();
    const obs = new ResizeObserver(ajustar);
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    particulas.current ??= new Particulas(canvas.current!);
    particulas.current.leve = leve;
    particulas.current.redimensionar(m.w, m.h);
    particulas.current.corPoeira = COR_ECO[tema.indice];
  }, [m.w, m.h, leve, tema.indice]);

  useEffect(() => {
    // esta região e a seguinte, que começa logo depois do chefe
    for (const i of [tema.indice, tema.indice + 1]) {
      const t = TEMAS[i];
      if (t) prepararArte([`fundo${i}${palco.sufixo}`, `frente${i}${palco.sufixo}`, ...t.arte, ...t.chefes.map((c) => c.arte)]);
    }
  }, [tema.indice, palco.sufixo]);

  // Ataques dos heróis, partículas e detecção de aparelho lento, tudo em um só laço.
  useEffect(() => {
    let raf = 0;
    let antes = performance.now();
    let quadros = 0;
    let inicioJanela = antes;
    let janelasLentas = 0;
    const proximoGolpe = {} as Record<HeroiId, number>;
    IDS_HEROIS.forEach((id, i) => (proximoGolpe[id] = antes / 1000 + 0.4 + i * 0.17));

    const quadro = (agora: number) => {
      raf = requestAnimationFrame(quadro);
      const dt = Math.min(0.1, (agora - antes) / 1000);
      antes = agora;
      quadros++;
      if (agora - inicioJanela > 2000) {
        const fps = (quadros * 1000) / (agora - inicioJanela);
        // janelas com aba escondida ou congelada não contam
        if (agora - inicioJanela < 4000) janelasLentas = fps < 36 ? janelasLentas + 1 : 0;
        if (janelasLentas >= 3) useJogo.getState().marcarAparelhoLento();
        quadros = 0;
        inicioJanela = agora;
      }
      const s = useJogo.getState().estado;
      const { palco: p, esc: e, x0, y0 } = medidas.current;
      const t = agora / 1000;
      if (s.combate.espera <= 0) {
        for (const id of IDS_HEROIS) {
          if (s.herois[id].nivel === 0 || t < proximoGolpe[id]) continue;
          proximoGolpe[id] = t + CADENCIA_S[id] * (0.85 + Math.random() * 0.3);
          const x = p.herois[id];
          const lado = Math.sign(p.largura / 2 - x);
          caixa.current
            ?.querySelector(`[data-heroi="${id}"]`)
            ?.animate([{ transform: 'none' }, { transform: `translate(${lado * 5}%, -9%) rotate(${lado * 5}deg)`, offset: 0.35 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
          const ax = x0 + (p.largura / 2 + (Math.random() - 0.5) * 150) * e;
          const ay = y0 + (p.baseMonstro - 200 - Math.random() * 130) * e;
          particulas.current?.golpe(x0 + x * e, y0 + (p.chao - p.tamHeroi * 0.65) * e, ax, ay, COR_HEROI[id], () => {
            particulas.current?.explosao(ax, ay, COR_HEROI[id], 5, 0.5);
            if (!leveRef.current) sacudir(2.5);
          });
        }
      }
      particulas.current?.quadro(dt);
    };
    raf = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(raf);
  }, []);

  const sacudir = (px: number) => {
    monstroRef.current?.firstElementChild?.animate(
      [{ transform: 'none' }, { transform: `translate(${-px}px, ${px / 2}px) scale(.985)` }, { transform: `translate(${px}px, 0)` }, { transform: 'none' }],
      { duration: 150 },
    );
  };

  useEffect(() => {
    const centro = () => {
      const { palco: p, esc: e, x0, y0 } = medidas.current;
      return { x: x0 + (p.largura / 2) * e, y: y0 + (p.baseMonstro - 220) * e };
    };
    const alvoOuro = () => {
      const c = caixa.current!.getBoundingClientRect();
      const o = document.getElementById('contador-ouro')?.getBoundingClientRect();
      return o ? { x: o.left + 13 - c.left, y: o.top + o.height / 2 - c.top } : { x: 30, y: 0 };
    };
    return ouvir((e) => {
      const p = particulas.current;
      if (!p) return;
      if (e.tipo === 'abate') {
        const c = centro();
        // o vulto que se desfaz é uma cópia: o monstro seguinte já pode entrar
        const el = monstroRef.current;
        if (el && !leveRef.current) {
          const vulto = el.cloneNode(true) as HTMLElement;
          vulto.classList.remove('surgindo', 'entrando');
          vulto.classList.add('vulto');
          el.parentElement!.insertBefore(vulto, el);
          vulto.animate(
            [
              { opacity: 1, filter: 'brightness(1)', transform: 'none' },
              { opacity: 0.9, filter: 'brightness(3)', transform: 'scale(1.04)', offset: 0.25 },
              { opacity: 0, filter: 'brightness(4)', transform: 'translateY(-9%) scale(1.12)' },
            ],
            { duration: e.chefe ? 1100 : 380, easing: 'ease-out' },
          ).onfinish = () => vulto.remove();
        }
        p.explosao(c.x, c.y, COR_ECO[temaDoAndar(useJogo.getState().estado.andarAtual).indice], e.chefe ? 60 : 16, e.chefe ? 2 : 1);
        p.moedas(c.x, c.y + 20, alvoOuro(), e.chefe ? 16 : 3);
      } else if (e.tipo === 'novoAndar' && !leveRef.current) {
        palcoRef.current?.animate([{ transform: 'translateY(7%)', filter: 'brightness(.35)' }, { transform: 'none', filter: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' });
      } else if (e.tipo === 'chefeFalhou') {
        caixa.current?.animate([{ filter: 'none' }, { filter: 'saturate(.25) brightness(.45)' }, { filter: 'none' }], { duration: 900 });
      } else if (e.tipo === 'recrutou') {
        const { palco: q, esc: k, x0, y0 } = medidas.current;
        p.explosao(x0 + q.herois[e.id] * k, y0 + (q.chao - q.tamHeroi / 2) * k, COR_HEROI[e.id], 34, 1.2);
      }
    });
  }, []);

  const atacar = (x: number, y: number) => {
    const r = useJogo.getState().tocar();
    if (r.dano <= 0) return;
    const c = useJogo.getState().estado.configuracoes;
    if (c.vibracao) {
      try {
        navigator.vibrate?.(r.critico ? 25 : 8);
      } catch {
        /* sem suporte */
      }
    }
    sacudir(r.critico ? 11 : 6);
    particulas.current?.explosao(x, y, r.critico ? '#ffd27a' : '#fff6dc', r.critico ? 20 : 8, r.critico ? 1.3 : 0.8);
    if (!c.numerosFlutuantes || !numeros.current || numeros.current.childElementCount > 14) return;
    const n = document.createElement('span');
    n.className = `dano ${r.critico ? 'critico' : ''}`;
    n.textContent = fmtRef.current(r.dano) + (r.critico ? '!' : '');
    n.style.left = `${x + (Math.random() - 0.5) * 30}px`;
    n.style.top = `${y - 18}px`;
    numeros.current.append(n);
    window.setTimeout(() => n.remove(), 750);
  };
  const fmt = useFormato();
  const fmtRef = useRef(fmt);
  fmtRef.current = fmt;
  const atacarRef = useRef(atacar);
  atacarRef.current = atacar;

  useEffect(() => {
    const el = alvo.current!;
    const pelaTecla = () => {
      const { palco: p, esc: e, x0, y0 } = medidas.current;
      atacarRef.current(x0 + (p.largura / 2 + (Math.random() - 0.5) * 120) * e, y0 + (p.baseMonstro - 220) * e);
    };
    el.addEventListener('atacar', pelaTecla);
    return () => el.removeEventListener('atacar', pelaTecla);
  }, []);

  const u = (v: number) => v * esc;
  const base = chefe ? palco.baseChefe : palco.baseMonstro;
  // em telas baixas o inimigo encolhe para não ficar atrás do placar
  const cabe = (m.y0 + u(base) - m.placar) / u(BASE_FIGURA * 0.94);
  const tam = Math.max(0.3, Math.min(cabe, chefe ? 1 : palco.escalaMonstro));

  return (
    <div ref={caixa} className={`cena ${leve ? 'leve' : ''} ${chefe ? 'com-chefe' : ''}`}>
      <div ref={palcoRef} className="palco" style={{ left: m.x0, top: m.y0, width: u(palco.largura), height: u(palco.altura) }}>
        <img key={`f${tema.indice}${palco.sufixo}`} className="camada fundo" src={arte(`fundo${tema.indice}${palco.sufixo}`)} alt="" decoding="sync" draggable={false} />
        <div
          key={`${andar}-${chefe ? 'chefe' : derrotados}`}
          ref={monstroRef}
          className={`monstro ${surgindo ? 'surgindo' : 'entrando'} ${chefe ? 'chefe' : ''}`}
          style={{
            width: u(LARGURA_FIGURA * tam),
            height: u(ALTURA_FIGURA * tam),
            left: u(palco.largura / 2 - (LARGURA_FIGURA * tam) / 2),
            top: u(base - BASE_FIGURA * tam),
            transformOrigin: `50% ${(BASE_FIGURA / ALTURA_FIGURA) * 100}%`,
          }}
        >
          <img src={arte(inimigo.arte)} alt="" decoding="sync" draggable={false} />
        </div>
        <img key={`p${tema.indice}${palco.sufixo}`} className="camada frente" src={arte(`frente${tema.indice}${palco.sufixo}`)} alt="" decoding="sync" draggable={false} />
        {IDS_HEROIS.filter((id) => presentes.split(' ').includes(id)).map((id) => (
          <div
            key={id}
            className="heroi-cena"
            style={{ width: u(palco.tamHeroi), height: u(palco.tamHeroi), left: u(palco.herois[id] - palco.tamHeroi / 2), top: u(palco.chao - palco.tamHeroi * 0.953) }}
          >
            <img data-heroi={id} src={arte(`heroi-${id}`)} alt="" decoding="sync" draggable={false} />
          </div>
        ))}
      </div>
      <canvas ref={canvas} className="particulas" aria-hidden="true" />
      <button
        id="alvo-monstro"
        ref={alvo}
        className="alvo"
        aria-label={`Atacar ${inimigo.nome}`}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          const r = e.currentTarget.getBoundingClientRect();
          atacar(e.clientX - r.left, e.clientY - r.top);
        }}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
            e.preventDefault();
            e.currentTarget.dispatchEvent(new CustomEvent('atacar'));
          }
        }}
      />
      <div ref={numeros} className="numeros" aria-hidden="true" />
      {ensinar && <div className="ensinar">Toque no monstro para ajudar o grupo</div>}
      <Placar nome={inimigo.nome} chefe={chefe} />
      {chefe && (
        <div key={`anuncio${andar}`} className="anuncio-chefe" aria-hidden="true">
          <strong>{inimigo.nome}</strong>
          <span>guarda a escada do andar {andar}</span>
        </div>
      )}
    </div>
  );
}

/** Andar, nome e vida do inimigo, por cima do cenário. */
function Placar({ nome, chefe }: { nome: string; chefe: boolean }) {
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  const mudarAndar = useJogo((s) => s.mudarAndar);
  const abrirPainel = useJogo((s) => s.abrirPainel);
  const { andarAtual, andarMax, combate, monstrosNoAndar } = estado;
  const vida = combate.hpMax > 0 ? combate.hp / combate.hpMax : 0;
  const tempo = combate.chefeTempoRestante ?? 0;
  const total = tempoChefe(estado);
  return (
    <div className="placar">
      <div className="andar-linha">
        <button className="seta" aria-label="Andar anterior" disabled={andarAtual <= 1} onClick={() => mudarAndar(-1)}>
          <Icone nome="esquerda" tam={24} />
        </button>
        <button className="andar-info" aria-label={`Andar ${andarAtual}. Abrir o mapa da torre`} onClick={() => abrirPainel('mapa')}>
          <span className="andar-numero">Andar {andarAtual}</span>
          <span className="andar-regiao">
            {temaDoAndar(andarAtual).nome} <Icone nome="escada" tam={15} />
          </span>
        </button>
        <button className="seta" aria-label="Próximo andar" disabled={andarAtual >= andarMax} onClick={() => mudarAndar(1)}>
          <Icone nome="direita" tam={24} />
        </button>
      </div>
      <div className="vida-bloco">
        <div className="vida-nomes">
          <span className="vida-nome">{nome}</span>
          <span className="vida-numero">{fmt(Math.ceil(combate.hp))}</span>
        </div>
        <div className="vida" role="progressbar" aria-label="Vida do inimigo" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(vida * 100)}>
          <div className="vida-rastro" style={{ transform: `scaleX(${vida})` }} />
          <div className="vida-cheia" style={{ transform: `scaleX(${vida})` }} />
        </div>
        {chefe ? (
          <div className={`chefe-tempo ${tempo < 8 ? 'acabando' : ''}`}>
            <div className="chefe-tempo-barra">
              <div style={{ transform: `scaleX(${total > 0 ? Math.min(1, tempo / total) : 0})` }} />
            </div>
            <span>{Math.ceil(tempo)} s</span>
          </div>
        ) : (
          <div className="passos" aria-label={`${monstrosNoAndar} de ${MONSTROS_POR_ANDAR} monstros`}>
            {Array.from({ length: MONSTROS_POR_ANDAR }, (_, i) => (
              <span key={i} className={i < monstrosNoAndar ? 'feito' : ''} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
