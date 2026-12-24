import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { agoraS, tentar } from '../audio/relogio';
import { arte, prepararArte } from '../arte';
import { Icone } from '../components/Icone';
import { useFormato } from '../components/useFormato';
import { AVISO_GOLPE_S, CAMARA_PARTES, JANELA_DEFESA_S, SEGUNDOS_CORO } from '../game/config';
import { camarasAbertas, marcaAtual, tempoCamara } from '../game/camaras';
import { compassoAtivo } from '../game/compasso';
import { IDS_HEROIS } from '../game/data/herois';
import { CAMARA_POR_PORTA } from '../game/data/camaras';
import { DESAFIO_POR_ID } from '../game/data/desafios';
import { proximaMeta } from '../game/desafios';
import { CLASSE_POR_ID } from '../game/data/classes';
import { DUETO_POR_ID } from '../game/data/duetos';
import { HABILIDADES } from '../game/data/habilidades';
import { EFEITO_GOLPE, TEMAS } from '../game/data/temas';
import { esperandoResposta } from '../game/duetos';
import { forcaDoEco, limiteDoEco } from '../game/ecoAnterior';
import { janelaDoCompasso } from '../game/partitura';
import { podeUsarHabilidade } from '../game/habilidades';
import { lutando, tempoChefe } from '../game/herois';
import { aparenciaInimigo, temaDoAndar } from '../game/monstros';
import { monstrosPorAndar } from '../game/refroes';
import { golpeAtual, regraAtual } from '../game/regras';
import type { GameState, GolpeId, HeroiId } from '../game/types';
import { ouvir } from '../store/eventos';
import { useJogo } from '../store/jogo';
import { Folego } from '../screens/Camaras';
import { Anel } from './Anel';
import { Sequencia } from './Camara';
import { Habilidades } from './Habilidades';
import { useModoLeve } from './hooks';
import { Particulas } from './particulas';
import { AnuncioRegiao, BrilhoMemoria, Clima, Sinos, SituacaoRegra } from './Regra';
import { ALTURA_FIGURA, BASE_FIGURA, LARGURA_FIGURA, PAISAGEM, RETRATO, type Palco } from './posicoes';
import { Figura } from '../components/Retrato';

const COR_HEROI: Record<HeroiId, string> = { bruna: '#ffb35c', ravi: '#b5e36a', lucia: '#7fe0ff', tome: '#ffe9a3', kira: '#d59bff', icaro: '#fff1c4' };
const CADENCIA_S: Record<HeroiId, number> = { bruna: 1.1, ravi: 0.85, lucia: 1.5, tome: 1.9, kira: 0.65, icaro: 1.35 };
const COR_ECO = ['#9ff0c8', '#a8c8ff', '#ffe08a', '#ff9a5c', '#c9b6ff'];

const TEXTO_GOLPE: Record<GolpeId, string> = { engolir: '-3 s', escudo: 'Protegido', cura: 'Recuperou vida', silencio: 'Habilidades +8 s' };

/** Uma dica por vez, só enquanto a pessoa ainda não fez aquilo. */
function dica(s: GameState): string | null {
  const e = s.estatisticas;
  const { luta } = s.camaras;
  if (luta) {
    const marca = marcaAtual(luta);
    if (e.camaras >= 3) return null;
    if (marca === 'finta') return 'Golpe falso: não toque';
    if (marca === 'golpe') return luta.respondida ? null : 'Defenda: toque quando o anel fechar';
    if (luta.sequencia.length > 0) return 'Ele vai atacar: olhe as marcas';
    return 'Ele descansa: ataque no anel';
  }
  if (e.toques < 3 && s.andarMax < 5) return 'Toque no monstro para ajudar o grupo';
  if (s.combate.aviso > 0 && e.golpesInterrompidos < 3) return 'Interrompa: acerte o anel ou use uma habilidade';
  if (e.habilidadesUsadas === 0 && !s.configuracoes.habilidadesAuto && IDS_HEROIS.some((id) => podeUsarHabilidade(s, id))) return 'Habilidade pronta: toque no botão ao lado';
  if (IDS_HEROIS.some((id) => esperandoResposta(s, id) && podeUsarHabilidade(s, id)) && Object.values(s.duetosTocados).every((n) => n < 3)) return 'Agora o par: toque no botão com o arco branco';
  if (e.melodias < 2 && regraAtual(s) === 'melodia') return 'Toque os sinos na ordem das notas';
  if (e.perfeitos < 3 && compassoAtivo(s)) return 'Toque quando o anel fechar no círculo';
  return null;
}

/** Quem não pisa no chão balança no ar em vez de respirar. */
const VOADORES = new Set(['fantasma', 'traca', 'pena', 'livro', 'morcego', 'faisca', 'vortice', 'olho', 'tempestade', 'brasa', 'regente', 'anjo'].map((n) => (n === 'regente' || n === 'anjo' ? `chefe-${n}` : `monstro-${n}`)));

/** Classe do monstro conforme o que está acontecendo com ele. */
function situacao(s: GameState): string {
  const c = s.combate;
  if (c.sumido > 0) return 'sumido';
  if (c.aviso > 0) return c.copiando ? 'anunciando copiando' : 'anunciando';
  if (c.atordoado > 0) return 'atordoado';
  if (c.escudo > 0) return 'protegido';
  if (c.exposto > 0) return 'exposto';
  return c.estilhaco > 0 ? 'estilhacado' : '';
}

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
  const alvorada = useRef({ dano: 0, em: -1000 });
  const alvo = useRef<HTMLButtonElement>(null);
  const particulas = useRef<Particulas | null>(null);
  const [m, setM] = useState<Medidas>(() => medir(390, 560));
  const medidas = useRef(m);
  medidas.current = m;

  const centroAnel = useRef(0);

  const leve = useModoLeve();
  const leveRef = useRef(leve);
  leveRef.current = leve;

  const andar = useJogo((s) => s.estado.andarAtual);
  const derrotados = useJogo((s) => s.estado.estatisticas.monstrosDerrotados);
  const surgindo = useJogo((s) => s.estado.combate.espera > 0);
  const chefe = useJogo((s) => s.estado.combate.chefeTempoRestante !== null);
  const presentes = useJogo((s) => IDS_HEROIS.filter((id) => lutando(s.estado, id)).join(' '));
  const ensinar = useJogo((s) => dica(s.estado));
  const alvoEstado = useJogo((s) => situacao(s.estado));
  // em degraus, para não redesenhar a cena a cada andar
  const forcaEco = useJogo((s) => Math.ceil(forcaDoEco(s.estado) * 4) / 4);
  const grupoEco = useJogo((s) => s.estado.ecoAnterior.herois.join(' '));
  const ateEco = useJogo((s) => limiteDoEco(s.estado));
  const porta = useJogo((s) => s.estado.camaras.luta?.porta ?? null);
  const nivelCamara = useJogo((s) => s.estado.camaras.luta?.nivel ?? 0);
  const camara = porta ? CAMARA_POR_PORTA[porta] : null;
  const inimigo = camara ? { arte: camara.arte, nome: camara.guardiao } : aparenciaInimigo(andar, derrotados);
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
    particulas.current.regiao = camara?.regiao ?? tema.indice;
  }, [m.w, m.h, leve, tema.indice, camara]);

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
    let proximoEco = 0;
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
      if (s.combate.espera <= 0 && s.combate.sumido <= 0) {
        for (const id of IDS_HEROIS) {
          if (!lutando(s, id) || t < proximoGolpe[id]) continue;
          proximoGolpe[id] = t + CADENCIA_S[id] * (0.85 + Math.random() * 0.3) * (s.combate.rufar > 0 ? 0.45 : 1);
          const critico = s.combate.certeira > 0;
          const cor = critico ? '#ffd27a' : COR_HEROI[id];
          const x = p.herois[id];
          const lado = Math.sign(p.largura / 2 - x);
          caixa.current
            ?.querySelector(`[data-heroi="${id}"]`)
            ?.animate([{ transform: 'none' }, { transform: `translate(${lado * 5}%, -9%) rotate(${lado * 5}deg)`, offset: 0.35 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
          const ax = x0 + (p.largura / 2 + (Math.random() - 0.5) * 150) * e;
          const ay = y0 + (p.baseMonstro - 200 - Math.random() * 130) * e;
          particulas.current?.golpe(x0 + x * e, y0 + (p.chao - p.tamHeroi * 0.65) * e, ax, ay, cor, () => {
            particulas.current?.explosao(ax, ay, cor, critico ? 11 : 5, critico ? 0.9 : 0.5);
            if (!leveRef.current) sacudir(2.5);
          });
        }
      }
      // o eco ataca no contratempo do grupo, com luz mais fraca
      const forca = s.combate.espera <= 0 && s.combate.sumido <= 0 ? forcaDoEco(s) : 0;
      if (forca > 0 && t > proximoEco) {
        proximoEco = t + 0.32;
        const id = s.ecoAnterior.herois[Math.floor(Math.random() * s.ecoAnterior.herois.length)];
        if (id) {
          caixa.current?.querySelector(`[data-eco="${id}"]`)?.animate([{ transform: 'none' }, { transform: 'translateY(-10%)', offset: 0.35 }, { transform: 'none' }], { duration: 320, easing: 'ease-out' });
          const ax = x0 + (p.largura / 2 + (Math.random() - 0.5) * 170) * e;
          const ay = y0 + (p.baseMonstro - 200 - Math.random() * 130) * e;
          particulas.current?.golpe(x0 + (p.herois[id] + p.tamHeroi * 0.38) * e, y0 + (p.chao - p.tamHeroi * 0.9) * e, ax, ay, '#a8ecff', () => particulas.current?.explosao(ax, ay, '#a8ecff', 3, 0.4));
        }
      }
      particulas.current?.quadro(dt);
    };
    raf = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(raf);
  }, []);

  /** O guardião avança sobre o grupo e volta. */
  const investir = () => {
    if (leveRef.current) return;
    monstroRef.current?.animate([{ transform: 'none' }, { transform: 'translateY(9%) scale(1.09)', offset: 0.3 }, { transform: 'none' }], { duration: 340, easing: 'ease-out' });
  };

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
      } else if (e.tipo === 'habilidade') {
        const { palco: q, esc: k, x0, y0 } = medidas.current;
        const x = x0 + q.herois[e.id] * k;
        const y = y0 + (q.chao - q.tamHeroi) * k;
        const c = centro();
        p.explosao(x, y + q.tamHeroi * 0.5 * k, COR_HEROI[e.id], 30, 1.3);
        caixa.current
          ?.querySelector(`[data-heroi="${e.id}"]`)
          ?.animate([{ transform: 'none' }, { transform: 'translateY(-26%) scale(1.14)', offset: 0.35, filter: 'brightness(1.8)' }, { transform: 'none' }], { duration: 520, easing: 'ease-out' });
        // perto da borda o nome não pode sair da tela
        flutuarRef.current(HABILIDADES[e.id].nome, Math.min(medidas.current.w - 138, Math.max(138, x)), y - 8, 'grito');
        if (e.id === 'lucia') p.explosao(c.x, c.y, COR_HEROI.lucia, 40, 1.6);
        if (e.id === 'tome') flutuarRef.current(`+${SEGUNDOS_CORO} s`, c.x, c.y - 60, 'critico');
        if (e.id === 'icaro') {
          alvorada.current = { dano: e.dano, em: performance.now() };
          flutuarRef.current(fmtRef.current(e.dano), c.x, c.y, 'perfeito grito');
          p.explosao(c.x, c.y, '#fff1c4', 50, 2.2);
          if (!leveRef.current) {
            const luz = document.createElement('div');
            luz.className = 'clarao';
            caixa.current?.append(luz);
            luz.animate([{ opacity: 0 }, { opacity: 0.85, offset: 0.15 }, { opacity: 0 }], { duration: 650, easing: 'ease-out' }).onfinish = () => luz.remove();
          }
        }
      } else if (e.tipo === 'classe') {
        const { palco: q, esc: k, x0, y0, w } = medidas.current;
        const { heroi } = CLASSE_POR_ID[e.id];
        const x = Math.min(w - 138, Math.max(138, x0 + q.herois[heroi] * k));
        const y = y0 + (q.chao - q.tamHeroi) * k;
        if (e.id === 'arauto') flutuarRef.current('No compasso!', centro().x, centro().y + 54, 'grito');
        else flutuarRef.current(e.id === 'sentinela' ? 'Rufar' : 'Uma peça a mais!', x, y - 8, 'grito');
        p.explosao(x, y + q.tamHeroi * 0.5 * k, COR_HEROI[heroi], 26, 1.3);
      } else if (e.tipo === 'dueto') {
        const { palco: q, esc: k, x0, y0, w, placar } = medidas.current;
        const c = centro();
        const { nome, par } = DUETO_POR_ID[e.id];
        const y = y0 + (q.chao - q.tamHeroi * 0.7) * k;
        for (const id of par) {
          const x = x0 + q.herois[id] * k;
          p.explosao(x, y, COR_HEROI[id], 26, 1.4);
          for (let i = 0; i < 5; i++) p.golpe(x, y, c.x + (i - 2) * 16, c.y + (i % 2) * 22, COR_HEROI[id], () => p.explosao(c.x, c.y, COR_HEROI[id], 9, 1.5));
          caixa.current
            ?.querySelector(`[data-heroi="${id}"]`)
            ?.animate([{ transform: 'none' }, { transform: 'translateY(-34%) scale(1.22)', offset: 0.4, filter: 'brightness(2)' }, { transform: 'none' }], { duration: 760, easing: 'ease-out' });
        }
        // em tela baixa, sem subir por cima do placar
        const alto = Math.max(placar + 62, c.y - 74);
        // o dueto fala sozinho: sai o que a habilidade que o completou acabou de escrever, e os danos se somam
        numeros.current?.querySelectorAll('.grito').forEach((n) => n.remove());
        const junto = performance.now() - alvorada.current.em < 100 ? alvorada.current.dano : 0;
        flutuarRef.current(nome, w / 2, alto, 'grito nome-dueto');
        if (e.dano + junto > 0) flutuarRef.current(fmtRef.current(e.dano + junto), c.x, Math.max(c.y, alto + 56), 'perfeito grito');
        if (!leveRef.current) sacudir(13);
      } else if (e.tipo === 'golpeInterrompido') {
        const c = centro();
        p.explosao(c.x, c.y, '#9ff0c8', 40, 1.8);
        flutuarRef.current('Interrompido!', c.x, c.y - 10, 'grito');
      } else if (e.tipo === 'defesa') {
        const { palco: q, esc: k, y0, w } = medidas.current;
        const c = centro();
        investir();
        p.explosao(c.x, y0 + (q.chao - q.tamHeroi * 1.05) * k, '#9ff0c8', 26, 1.5);
        // aos pés do grupo: em cima dele sai o nome da habilidade
        flutuarRef.current('Defendeu', w / 2, y0 + (q.chao - q.tamHeroi * 0.3) * k, 'defesa');
      } else if (e.tipo === 'golpeCamara') {
        const { palco: q, esc: k, x0, y0, w } = medidas.current;
        investir();
        for (const id of IDS_HEROIS) p.explosao(x0 + q.herois[id] * k, y0 + (q.chao - q.tamHeroi * 0.5) * k, '#ff7a5c', 7, 1);
        flutuarRef.current('-1 de fôlego', w / 2, y0 + (q.chao - q.tamHeroi * 1.25) * k, 'grito ferida');
        if (!leveRef.current) caixa.current?.animate([{ transform: 'none', filter: 'none' }, { transform: 'translate(-9px, 5px)', filter: 'saturate(.4) brightness(.7)' }, { transform: 'translate(7px, -4px)' }, { transform: 'none', filter: 'none' }], { duration: 300 });
      } else if (e.tipo === 'sequenciaDefendida') {
        const c = centro();
        p.explosao(c.x, c.y, '#fff1c4', 50, 2);
        flutuarRef.current(useJogo.getState().estado.camaras.luta?.porta === 'armadura' ? 'A couraça abriu!' : 'Guarda aberta!', c.x, c.y - 84, 'grito');
      } else if (e.tipo === 'ecoPartiu') {
        const { palco: q, esc: k, x0, y0 } = medidas.current;
        for (const id of IDS_HEROIS) p.explosao(x0 + (q.herois[id] + q.tamHeroi * 0.4) * k, y0 + (q.chao - q.tamHeroi * 0.7) * k, '#a8ecff', 12, 0.9);
        flutuarRef.current('O eco se despede', medidas.current.w / 2, y0 + (q.chao - q.tamHeroi * 1.4) * k, 'grito');
      } else if (e.tipo === 'reapareceu') {
        const c = centro();
        p.explosao(c.x, c.y, COR_ECO[1], 26, 1.4);
      } else if (e.tipo === 'nota' && !e.certa) {
        const c = centro();
        flutuarRef.current('desafinou', c.x, c.y + 40, 'aviso-curto');
      } else if (e.tipo === 'melodia' || e.tipo === 'notaCheia') {
        const c = centro();
        p.explosao(c.x, c.y, '#a8ecff', 60, 2.2);
        flutuarRef.current(fmtRef.current(e.dano), c.x, c.y, 'perfeito grito');
        if (!leveRef.current) sacudir(12);
      } else if (e.tipo === 'golpeAcertou') {
        const c = centro();
        flutuarRef.current(TEXTO_GOLPE[e.golpe], c.x, c.y - 70, 'grito');
        if (!leveRef.current) caixa.current?.animate([{ transform: 'none' }, { transform: 'translate(-7px, 4px)' }, { transform: 'translate(6px, -3px)' }, { transform: 'none' }], { duration: 260 });
      } else if (e.tipo === 'recrutou') {
        const { palco: q, esc: k, x0, y0 } = medidas.current;
        p.explosao(x0 + q.herois[e.id] * k, y0 + (q.chao - q.tamHeroi / 2) * k, COR_HEROI[e.id], 34, 1.2);
      }
    });
  }, []);

  /** Texto que sobe e some, em pixels da cena. */
  const flutuar = (texto: string, x: number, y: number, classe = '') => {
    if (!numeros.current) return;
    const n = document.createElement('span');
    n.className = `dano ${classe}`;
    n.textContent = texto;
    n.style.left = `${x}px`;
    n.style.top = `${y}px`;
    numeros.current.append(n);
    window.setTimeout(() => n.remove(), classe.includes('grito') ? 1300 : 750);
  };

  const atacar = (x: number, y: number, t: number) => {
    const s = useJogo.getState().estado;
    const janela = janelaDoCompasso(s);
    const r = useJogo.getState().tocar(tentar(t, marcaAtual(s.camaras.luta) === 'golpe' ? Math.max(JANELA_DEFESA_S, janela) : janela));
    if (r.dano <= 0) {
      if (useJogo.getState().estado.combate.sumido > 0) flutuar('sumiu', x, y - 18, 'aviso-curto');
      return;
    }
    const c = useJogo.getState().estado.configuracoes;
    if (c.vibracao) {
      try {
        navigator.vibrate?.(r.critico ? 25 : 8);
      } catch {
        /* sem suporte */
      }
    }
    if (r.ritmo === 'perfeito') {
      const { palco: p, esc: e, x0 } = medidas.current;
      particulas.current?.explosao(x0 + (p.largura / 2) * e, centroAnel.current, '#ffd27a', 26, 1.7);
    }
    sacudir(r.critico ? 11 : 6);
    particulas.current?.explosao(x, y, r.critico ? '#ffd27a' : '#fff6dc', r.critico ? 20 : 8, r.critico ? 1.3 : 0.8);
    if (!c.numerosFlutuantes || !numeros.current || numeros.current.childElementCount > 14) return;
    if (r.ritmo === 'cedo') flutuar('cedo', x, y - 44, 'aviso-curto');
    flutuar(fmtRef.current(r.dano) + (r.critico ? '!' : ''), x + (Math.random() - 0.5) * 30, y - 18, r.ritmo === 'perfeito' ? 'perfeito' : r.critico ? 'critico' : '');
  };
  const fmt = useFormato();
  const fmtRef = useRef(fmt);
  fmtRef.current = fmt;
  const flutuarRef = useRef(flutuar);
  flutuarRef.current = flutuar;
  const atacarRef = useRef(atacar);
  atacarRef.current = atacar;

  useEffect(() => {
    const el = alvo.current!;
    const pelaTecla = () => {
      const { palco: p, esc: e, x0, y0 } = medidas.current;
      atacarRef.current(x0 + (p.largura / 2 + (Math.random() - 0.5) * 120) * e, y0 + (p.baseMonstro - 220) * e, agoraS());
    };
    el.addEventListener('atacar', pelaTecla);
    return () => el.removeEventListener('atacar', pelaTecla);
  }, []);

  const u = (v: number) => v * esc;
  const base = chefe ? palco.baseChefe : palco.baseMonstro;
  // em telas baixas o inimigo encolhe para não ficar atrás do placar
  const cabe = (m.y0 + u(base) - m.placar) / u(BASE_FIGURA * 0.94);
  const tam = Math.max(0.3, Math.min(cabe, chefe ? 1 : palco.escalaMonstro));

  const anelY = m.y0 + u(base - BASE_FIGURA * tam * 0.42);
  centroAnel.current = anelY;
  const tamAnel = Math.min(104, Math.max(66, u(BASE_FIGURA * tam * 0.34)));

  return (
    <div ref={caixa} className={`cena ${leve ? 'leve' : ''} ${chefe ? 'com-chefe' : ''} ${porta ? `na-camara c-${porta}` : ''}`}>
      <div ref={palcoRef} className="palco" style={{ left: m.x0, top: m.y0, width: u(palco.largura), height: u(palco.altura) }}>
        <img key={`f${porta ?? tema.indice}${palco.sufixo}`} className="camada fundo" src={arte(porta ? `camara-${porta}-${palco.sufixo}` : `fundo${tema.indice}${palco.sufixo}`)} alt="" decoding="sync" draggable={false} />
        {!porta && <Clima regiao={tema.indice} />}
        <div
          key={porta ? `${porta}${nivelCamara}` : `${andar}-${chefe ? 'chefe' : derrotados}`}
          ref={monstroRef}
          className={`monstro ${surgindo ? 'surgindo' : 'entrando'} ${chefe ? 'chefe' : ''} ${VOADORES.has(inimigo.arte) ? 'voa' : ''} ${alvoEstado}`}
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
        {!porta && <img key={`p${tema.indice}${palco.sufixo}`} className="camada frente" src={arte(`frente${tema.indice}${palco.sufixo}`)} alt="" decoding="sync" draggable={false} />}
        {forcaEco > 0 &&
          IDS_HEROIS.filter((id) => grupoEco.split(' ').includes(id)).map((id) => (
            <div
              key={`eco-${id}`}
              className="heroi-cena heroi-eco"
              style={{ '--forca': 0.25 + forcaEco * 0.45, width: u(palco.tamHeroi), height: u(palco.tamHeroi), left: u(palco.herois[id] - palco.tamHeroi * 0.12), top: u(palco.chao - palco.tamHeroi * 1.22) } as React.CSSProperties}
            >
              <Figura data-eco={id} heroi={id} decoding="sync" draggable={false} />
            </div>
          ))}
        {IDS_HEROIS.filter((id) => presentes.split(' ').includes(id)).map((id) => (
          <div
            key={id}
            className="heroi-cena"
            style={{ width: u(palco.tamHeroi), height: u(palco.tamHeroi), left: u(palco.herois[id] - palco.tamHeroi / 2), top: u(palco.chao - palco.tamHeroi * 0.953) }}
          >
            <Figura data-heroi={id} heroi={id} decoding="sync" draggable={false} />
          </div>
        ))}
      </div>
      {alvoEstado !== 'sumido' && <Anel x={m.x0 + u(palco.largura / 2)} y={anelY} tam={tamAnel} />}
      {porta && <Sequencia x={m.x0 + u(palco.largura / 2)} y={anelY + tamAnel / 2 + 30} />}
      <canvas ref={canvas} className="particulas" aria-hidden="true" />
      <button
        id="alvo-monstro"
        ref={alvo}
        className="alvo"
        aria-label={`Atacar ${inimigo.nome}`}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          const r = e.currentTarget.getBoundingClientRect();
          atacar(e.clientX - r.left, e.clientY - r.top, e.timeStamp / 1000);
        }}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
            e.preventDefault();
            e.currentTarget.dispatchEvent(new CustomEvent('atacar'));
          }
        }}
      />
      <div ref={numeros} className="numeros" aria-hidden="true" />
      {ensinar ? <div className="ensinar">{ensinar}</div> : forcaEco > 0 && <div className="ensinar do-eco">O eco da última subida luta até o andar {ateEco - 1}</div>}
      <Placar nome={inimigo.nome} chefe={chefe} />
      {chefe && (
        <div key={`anuncio${porta ?? andar}${nivelCamara}`} className="anuncio-chefe" aria-hidden="true">
          <strong>{inimigo.nome}</strong>
          <span>{camara ? `${camara.nome}, nível ${nivelCamara}` : `guarda a escada do andar ${andar}`}</span>
        </div>
      )}
      <AnuncioRegiao regiao={tema.indice} chefe={chefe} />
      {!porta && <BrilhoMemoria topo={m.placar + 34} />}
      <Sinos />
      <Habilidades />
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
  const porAndar = monstrosPorAndar(estado);
  const { luta } = estado.camaras;
  const total = luta ? tempoCamara(estado) : tempoChefe(estado);
  const chaves = camarasAbertas(estado) ? estado.camaras.chaves : 0;
  return (
    <div className="placar">
      {luta ? (
        <div className="andar-linha">
          <div className="andar-info">
            <span className="andar-numero">{CAMARA_POR_PORTA[luta.porta].nome}</span>
            <span className="andar-regiao">Nível {luta.nivel}</span>
          </div>
        </div>
      ) : (
      <div className="andar-linha">
        <button className="seta" aria-label="Andar anterior" disabled={andarAtual <= 1} onClick={() => mudarAndar(-1)}>
          <Icone nome="esquerda" tam={24} />
        </button>
        <button className="andar-info" aria-label={`Andar ${andarAtual}. Abrir o mapa da torre${chaves > 0 ? `. Chaves das câmaras: ${chaves}` : ''}`} onClick={() => abrirPainel('mapa')}>
          <span className="andar-numero">Andar {andarAtual}</span>
          <span className="andar-regiao">
            {temaDoAndar(andarAtual).nome} <Icone nome="escada" tam={15} />
            {chaves > 0 && (
              <span className="andar-chaves">
                <Icone nome="chave" tam={15} /> {chaves}
              </span>
            )}
          </span>
          {estado.desafio !== '' && (
            <span className="andar-desafio">
              <Icone nome={DESAFIO_POR_ID[estado.desafio].icone} tam={15} /> {DESAFIO_POR_ID[estado.desafio].nome}
              {proximaMeta(estado, estado.desafio) !== null && `: meta ${proximaMeta(estado, estado.desafio)}`}
            </span>
          )}
        </button>
        <button className="seta" aria-label="Próximo andar" disabled={andarAtual >= andarMax} onClick={() => mudarAndar(1)}>
          <Icone nome="direita" tam={24} />
        </button>
      </div>
      )}
      <div className="vida-bloco">
        <div className="vida-nomes">
          <span className="vida-nome">{nome}</span>
          <span className="vida-numero">{fmt(Math.ceil(combate.hp))}</span>
        </div>
        <div className="vida" role="progressbar" aria-label="Vida do inimigo" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(vida * 100)}>
          <div className="vida-rastro" style={{ transform: `scaleX(${vida})` }} />
          <div className="vida-cheia" style={{ transform: `scaleX(${vida})` }} />
          {luta && Array.from({ length: CAMARA_PARTES - 1 }, (_, i) => <i key={i} className="vida-corte" style={{ left: `${((i + 1) / CAMARA_PARTES) * 100}%` }} />)}
        </div>
        {chefe ? (
          <div className={`chefe-tempo ${tempo < 8 ? 'acabando' : ''}`}>
            <div className="chefe-tempo-barra">
              <div style={{ transform: `scaleX(${total > 0 ? Math.min(1, tempo / total) : 0})` }} />
            </div>
            <span>{Math.ceil(tempo)} s</span>
          </div>
        ) : (
          <div className="passos" role="img" aria-label={`${monstrosNoAndar} de ${porAndar} monstros`}>
            {Array.from({ length: porAndar }, (_, i) => (
              <span key={i} className={i < monstrosNoAndar ? 'feito' : ''} />
            ))}
          </div>
        )}
      </div>
      {combate.aviso > 0 && (
        <div className="golpe" role="status">
          <strong>{golpeAtual(estado).nome}</strong>
          {EFEITO_GOLPE[golpeAtual(estado).golpe]}
          <span className="golpe-tempo" style={{ transform: `scaleX(${combate.aviso / AVISO_GOLPE_S})` }} />
        </div>
      )}
      {luta && <Folego folego={luta.folego} />}
      {combate.atordoado > 0 && <div className="estado-chefe bom">{luta ? 'Guarda aberta' : 'Atordoado'}: +50% de dano</div>}
      {combate.escudo > 0 && <div className="estado-chefe ruim">{luta ? 'Couraça fechada' : 'Protegido'}: metade do dano</div>}
      <SituacaoRegra />
    </div>
  );
}
