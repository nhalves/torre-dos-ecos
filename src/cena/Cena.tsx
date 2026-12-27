import { alguemVestido, licaoAtual } from '../game/licoes';
import { Licao } from './Licao';
import { decimal } from '../game/format';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { agoraS, tentar } from '../audio/relogio';
import { arte, prepararArte } from '../arte';
import { Icone } from '../components/Icone';
import { useFormato } from '../components/useFormato';
import { formatarNumero } from '../game/format';
import { descricaoMissao, missaoQuase, premioMissao, progressoMissao } from '../game/progresso';
import { proximaAbertura } from '../game/agora';
import { ANDAR_MANHA, JANELA_DANO, AVISO_GOLPE_S, CAMARA_PARTES, JANELA_DEFESA_S, PERGUNTA_ERRO_S, PSIU_S, REPLICA_ACERTOS, RELIQUIA_VELA_S, SEGUNDOS_CORO } from '../game/config';
import { camarasAbertas, marcaAtual, tempoCamara } from '../game/camaras';
import { compassoAtivo } from '../game/compasso';
import { HEROI_POR_ID, IDS_HEROIS } from '../game/data/herois';
import { CAMARA_POR_PORTA } from '../game/data/camaras';
import { DESAFIO_POR_ID } from '../game/data/desafios';
import { proximaMeta } from '../game/desafios';
import { CLASSE_POR_ID } from '../game/data/classes';
import { DUETO_POR_ID } from '../game/data/duetos';
import { HABILIDADES } from '../game/data/habilidades';
import { ESTILO_POR_ID, REFRAO_POR_ID } from '../game/data/refroes';
import { EFEITO_GOLPE, EFEITO_NO_CONCERTO, ANDARES_POR_LUGAR, TEMAS } from '../game/data/temas';
import { esperandoResposta } from '../game/duetos';
import { amigoJunto } from '../game/amigos';
import { torreDaSemana } from '../game/semana';
import { forcaDoEco, limiteDoEco } from '../game/ecoAnterior';
import { janelaDoCompasso } from '../game/partitura';
import { habilidadeAprendida, podeUsarHabilidade, semHabilidades } from '../game/habilidades';
import { conviteDaCanja } from '../game/canja';
import { lutando, tempoChefe } from '../game/herois';
import { aparenciaInimigo, lugarDoAvesso, temaDoAndar } from '../game/monstros';
import { reflexosSoltos } from '../game/reflexos';
import { monstrosPorAndar } from '../game/refroes';
import { cochilando, feiticoAtual, golpeAtual, naMare, pedeSilencio, temRegra } from '../game/regras';
import { RELIQUIA_POR_ID } from '../game/data/reliquias';
import type { EstiloId, GameState, GolpeId, HeroiId, RefraoId, ReliquiaId, ToadaId } from '../game/types';
import { ouvir } from '../store/eventos';
import { useJogo } from '../store/jogo';
import { PORTA_POR_ID, TIPO_POR_ID } from '../game/data/portas';
import { fimDoTrecho, inicioDoTrecho, naEncruzilhada, portaAtual, trechoDoAndar } from '../game/portas';
import { compassoDaVez, concertoAtual, musicaToca } from '../game/pauta';
import { FRASE_POR_ID } from '../game/data/frases';
import { Folego } from '../screens/Camaras';
import { TEATRO_POR_PERGUNTA } from '../game/data/teatro';
import { TECLAS_SINO } from '../useAtalhos';
import { elencoDoAndar, habilidadeChamada, notaCantada, metaDaPergunta, noEmbalo, pedePsiu, perguntaAgora, perguntasDaLuta, prazoDaPergunta } from '../game/teatro';
import type { PlateiaDef } from '../game/data/plateias';
import { MANIA_POR_ID } from '../game/data/manias';
import { maniaViva } from '../game/manias';
import { proezaAtual } from '../game/proezas';
import { Mania, useLicaoDaMania } from './Mania';
import { Anel } from './Anel';
import { BotaoNovidade } from './BotaoNovidade';
import { BotaoRefroes } from './BotaoRefroes';
import { ConviteDaCanja } from './Canja';
import { TOADA_POR_ID } from '../game/data/toadas';
import { toadaAgora } from '../game/toadas';
import { COR_ESTILO, COR_HEROI, COR_RELIQUIA, Coreografia, figuraDaLuta } from './coreografia';
import { Sequencia } from './Camara';
import { Encruzilhada } from './Encruzilhada';
import { Habilidades } from './Habilidades';
import { usePaisagemBaixa, useModoLeve } from './hooks';
import { Particulas } from './particulas';
import { AnuncioRegiao, BrilhoMemoria, Clima, Mare, NOMES_SINO, Sinos, SituacaoRegra } from './Regra';
import { ALTURA_FIGURA, BASE_FIGURA, LARGURA_FIGURA, PAISAGEM, RETRATO, type Palco } from './posicoes';
import { Figura, nomeDaArte, Rosto } from '../components/Retrato';

const CADENCIA_S: Record<HeroiId, number> = { bruna: 1.1, ravi: 0.85, lucia: 1.5, tome: 1.9, kira: 0.65, icaro: 1.35 };
const COR_ECO = ['#9ff0c8', '#a8c8ff', '#ffe08a', '#ff9a5c', '#c9b6ff', '#9fe8d4', '#8fd8ff', '#ffb0b8', '#ffd9a0'];

const TEXTO_GOLPE: Record<GolpeId, string> = { engolir: '-3 s', escudo: 'Protegido', cura: 'Recuperou vida', silencio: 'Habilidades +8 s', marcha: 'Relógio em dobro', cortar: 'Tudo cortado', vidro: 'Só o anel fere', acorde: 'Recuperando vida', noite: 'Escureceu', furto: 'Levou ouro' };
const TEXTO_NO_CONCERTO: Partial<Record<GolpeId, string>> = { escudo: 'De braços cruzados', cura: 'O aplauso esfriou' };

/** Ninguém usou habilidade ainda e uma já espera o toque. Não pisca entre um monstro e outro. */
const primeiraHabilidade = (s: GameState): boolean =>
  s.estatisticas.habilidadesUsadas === 0 && !s.configuracoes.habilidadesAuto && !semHabilidades(s) && IDS_HEROIS.some((id) => habilidadeAprendida(s, id) && lutando(s, id) && !HABILIDADES[id].soChefe);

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
  if (perguntaAgora(s) !== '') return e.decor === 0 ? 'Sem resposta, o grupo se vira sozinho, mais devagar' : null;
  if (pedeSilencio(s)) return s.reflexos.length < 2 ? 'Tire a mão da tela: ele só falha no silêncio' : null;
  if (s.andarMax < ANDAR_MANHA + 12 && temRegra(s, 'sono')) return 'Ele cochila: toque só quando o anel fechar';
  if (s.combate.aviso > 0 && e.golpesInterrompidos < 3) return 'Interrompa: acerte o anel ou use uma habilidade';
  const basico = s.configuracoes.licoes || e.prestigios > 0; // quem disse que já sabe jogar não recebe o básico
  if (basico && primeiraHabilidade(s)) return 'Habilidade pronta: toque no botão aceso';
  if (IDS_HEROIS.some((id) => esperandoResposta(s, id) && podeUsarHabilidade(s, id)) && Object.values(s.duetosTocados).every((n) => n < 3)) return 'Agora o par: toque no botão com o arco branco';
  if (e.melodias < 2 && temRegra(s, 'melodia')) return 'Toque os sinos na ordem das notas';
  if (musicaToca(s) && s.musica.sozinha && s.musica.concertos.length === 0) return 'Toque na faixa da música para escrever a sua';
  if (basico && e.perfeitos < 3 && compassoAtivo(s)) return 'Toque quando o anel fechar no círculo';
  return null;
}

/** Quem não pisa no chão balança no ar em vez de respirar. */
const VOADORES = new Set(['fantasma', 'traca', 'pena', 'livro', 'morcego', 'faisca', 'vortice', 'olho', 'tempestade', 'brasa', 'agua', 'lanterna', 'arraia', 'mascara', 'regente', 'anjo', 'baleia'].map((n) => (n === 'regente' || n === 'anjo' || n === 'baleia' ? `chefe-${n}` : `monstro-${n}`)));

/** Classe do monstro conforme o que está acontecendo com ele. */
function situacao(s: GameState): string {
  const c = s.combate;
  if (c.sumido > 0) return 'sumido';
  if (pedeSilencio(s) || pedePsiu(s)) return 'anunciando quieto';
  if (perguntaAgora(s) !== '') return 'perguntando';
  if (c.aviso > 0) return c.copiando ? 'anunciando copiando' : 'anunciando';
  if (c.atordoado > 0) return 'atordoado';
  if (c.escudo > 0) return 'protegido';
  if (c.exposto > 0) return 'exposto';
  if (cochilando(s)) return c.estilhaco > 0 ? 'cochilando estilhacado' : 'cochilando';
  const mania = maniaViva(c);
  if (mania === 'fujao' || mania === 'alarme') return mania;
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

  /** Até quando uma morte conta como de golpe forte e parte o monstro em dois. */
  const golpeForte = useRef(-1000);
  /** Quando cada relíquia se anunciou pela última vez. */
  const ultimaReliquia = useRef<Partial<Record<ReliquiaId, number>>>({});
  const centroAnel = useRef(0);

  const leve = useModoLeve();
  const leveRef = useRef(leve);
  leveRef.current = leve;
  /** A plateia ainda conta enquanto o aplauso final dura. */
  const plateiaRef = useRef(false);
  const coreo = useRef<Coreografia>(null!);
  coreo.current ??= new Coreografia({
    caixa: () => caixa.current,
    palco: () => palcoRef.current,
    monstro: () => monstroRef.current,
    particulas: () => particulas.current,
    medidas: () => medidas.current,
    leve: () => leveRef.current,
  });

  const baixa = usePaisagemBaixa();
  const dourado = useJogo((s) => s.estado.combate.dourado);
  const andar = useJogo((s) => s.estado.andarAtual);
  const derrotados = useJogo((s) => s.estado.estatisticas.monstrosDerrotados);
  const surgindo = useJogo((s) => s.estado.combate.espera > 0);
  const chefe = useJogo((s) => s.estado.combate.chefeTempoRestante !== null);
  const presentes = useJogo((s) => IDS_HEROIS.filter((id) => lutando(s.estado, id)).join(' '));
  const comReflexos = useJogo((s) => reflexosSoltos(s.estado));
  const reflexos = useJogo((s) => s.estado.reflexos);
  const daMare = useJogo((s) => IDS_HEROIS.filter((id) => naMare(s.estado, id)).join(' '));
  const licao = useJogo((s) => licaoAtual(s.estado));
  const licaoDaMania = useLicaoDaMania();
  // no primeiro de todos já há relógio, nome e uma frase na tela: o cartaz sobraria
  const primeiroChefe = useJogo((s) => s.estado.estatisticas.chefesDerrotados === 0);
  // a primeira canja diz o que é e o que rende, antes do toque
  const convida = useJogo((s) => (s.estado.canja.tocadas === 0 ? conviteDaCanja(s.estado) : null));
  const vez = useJogo((s) => s.estado.combate.maniaEm); // quem entra no lugar de um fujão não muda a contagem de vencidos
  const ensinar = useJogo((s) => dica(s.estado));
  // até o primeiro Sino, a linha das dicas também diz o que vem pela frente
  const aSeguir = useJogo((s) => {
    const a = s.estado.estatisticas.prestigios === 0 && !s.estado.tentativa && !s.estado.camaras.luta && (alguemVestido(s.estado) || s.estado.andarMax > 14) ? proximaAbertura(s.estado) : null;
    return a ? `No andar ${a.andar}: ${a.texto}` : '';
  });
  const poucosSinos = useJogo((s) => s.estado.estatisticas.prestigios <= 3);
  const missao = useJogo((s) => {
    const m = missaoQuase(s.estado);
    if (!m) return '';
    const fmt = (n: number) => formatarNumero(n, s.estado.configuracoes.notacao);
    const premio = premioMissao(s.estado, m);
    const falta = `Missão: ${descricaoMissao(m, fmt)}, ${fmt(Math.floor(progressoMissao(s.estado, m)))} de ${fmt(m.alvo)}`;
    return m.recompensa.tipo === 'ouro' ? `${falta}. Prêmio: ${fmt(premio)} de ouro` : `${falta}. Prêmio: ${fmt(premio)} fragmentos`;
  });
  const alvoEstado = useJogo((s) => situacao(s.estado));
  // em degraus, para não redesenhar a cena a cada andar
  const forcaEco = useJogo((s) => Math.ceil(forcaDoEco(s.estado) * 4) / 4);
  const grupoEco = useJogo((s) => s.estado.ecoAnterior.herois.join(' '));
  const ateEco = useJogo((s) => limiteDoEco(s.estado));
  const idDoAmigo = useJogo((s) => amigoJunto(s.estado)?.id ?? '');
  const amigo = idDoAmigo ? useJogo.getState().estado.praca.amigos.find((a) => a.id === idDoAmigo) : undefined;
  const porta = useJogo((s) => s.estado.camaras.luta?.porta ?? null);
  const nivelCamara = useJogo((s) => s.estado.camaras.luta?.nivel ?? 0);
  const encruzilhada = useJogo((s) => naEncruzilhada(s.estado));
  const sala = useJogo((s) => portaAtual(s.estado));
  const feitico = useJogo((s) => feiticoAtual(s.estado));
  const camara = porta ? CAMARA_POR_PORTA[porta] : null;
  const comMusica = useJogo((s) => musicaToca(s.estado));
  const plateia = useJogo((s) => concertoAtual(s.estado));
  plateiaRef.current = plateia !== null;
  const quantasPerguntas = useJogo((s) => perguntasDaLuta(s.estado).length);
  /** De quem é a frase que está soando. */
  const solista = useJogo((s) => {
    const { musica } = s.estado;
    const casa = musicaToca(s.estado) ? (musica.tocando[compassoDaVez(s.estado)] ?? '') : '';
    return casa === '' ? null : FRASE_POR_ID[casa].heroi;
  });
  const inimigo = camara ? { arte: camara.arte, nome: camara.guardiao } : aparenciaInimigo(andar, derrotados, chefe, comReflexos, comMusica);
  const tema = temaDoAndar(andar);
  const doAvesso = lugarDoAvesso(andar)?.regiao ?? null;
  const cenario = doAvesso ?? tema.indice;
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
    for (const i of new Set([cenario, tema.indice, lugarDoAvesso(andar + ANDARES_POR_LUGAR)?.regiao ?? tema.indice + 1])) {
      const t = TEMAS[i];
      if (t) prepararArte([`fundo${i}${palco.sufixo}`, `frente${i}${palco.sufixo}`, ...t.arte, ...t.chefes.map((c) => c.arte)]);
    }
  }, [cenario, tema.indice, palco.sufixo]);

  // Ataques dos heróis, partículas e detecção de aparelho lento, tudo em um só laço.
  useEffect(() => {
    let raf = 0;
    let antes = performance.now();
    let quadros = 0;
    let inicioJanela = antes;
    let janelasLentas = 0;
    let proximoEco = 0;
    let semDesenhar = 0;
    let proximoBote = antes / 1000 + 2.5;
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
      // entre um monstro e outro o braço não para; depois de um chefe, sim: é a hora da comemoração
      if (s.combate.espera < 0.6 && s.combate.sumido <= 0) {
        for (const id of IDS_HEROIS) {
          if (!lutando(s, id) || t < proximoGolpe[id]) continue;
          proximoGolpe[id] = t + CADENCIA_S[id] * (0.85 + Math.random() * 0.3) * (s.combate.rufar > 0 ? 0.45 : 1);
          coreo.current.atacar(id, s.classes.caminho[id], { maximo: CADENCIA_S[id] * (s.combate.rufar > 0 ? 400 : 900), ...(s.combate.certeira > 0 && { forca: 1.35, cor: '#ffd27a' }) });
        }
      }
      if (t > proximoBote && s.combate.espera <= 0 && s.combate.sumido <= 0 && s.combate.aviso <= 0 && s.combate.atordoado <= 0 && perguntaAgora(s) === '' && !s.camaras.luta && !concertoAtual(s)) {
        proximoBote = t + 3 + Math.random() * 2.6;
        const grupo = IDS_HEROIS.filter((id) => lutando(s, id));
        coreo.current.monstroAtaca(grupo.length > 0 ? [grupo[Math.floor(Math.random() * grupo.length)]] : []);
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
      // telas de 120 Hz não ganham nada com o dobro de desenhos, e no modo leve 30 por segundo bastam
      semDesenhar += dt;
      if (semDesenhar < (leveRef.current ? 0.03 : 0.0095)) return;
      particulas.current?.quadro(semDesenhar);
      semDesenhar = 0;
    };
    raf = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(raf);
  }, []);

  const clarear = (atraso: number, forca: number) => {
    if (leveRef.current) return;
    window.setTimeout(() => {
      const luz = document.createElement('div');
      luz.className = 'clarao';
      caixa.current?.append(luz);
      luz.animate([{ opacity: 0 }, { opacity: forca, offset: 0.12 }, { opacity: 0 }], { duration: 480, easing: 'ease-out' }).onfinish = () => luz.remove();
    }, atraso);
  };

  /** O guardião avança sobre o grupo e volta. */
  const investir = () => {
    if (leveRef.current) return;
    monstroRef.current?.animate([{ transform: 'none' }, { transform: 'translateY(9%) scale(1.09)', offset: 0.3 }, { transform: 'none' }], { duration: 340, easing: 'ease-out' });
  };

  useEffect(() => {
    const c3 = coreo.current;
    const centro = () => c3.centro();
    const classes = () => useJogo.getState().estado.classes.caminho;
    const grupo = () => IDS_HEROIS.filter((id) => lutando(useJogo.getState().estado, id));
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
        const cor = COR_ECO[temaDoAndar(useJogo.getState().estado.andarAtual).indice];
        const dourado = monstroRef.current?.classList.contains('dourado');
        if (!e.chefe) c3.cair(dourado ? '#ffd27a' : cor, performance.now() - golpeForte.current < 260);
        else if (useJogo.getState().estado.combate.espera > 1) {
          if (plateiaRef.current) c3.ovacao(grupo());
          else c3.finalDeChefe(cor, grupo());
          clarear(500, 0.5);
        } else {
          c3.cair(cor, true);
          p.explosao(c.x, c.y, cor, 40, 2);
        }
        p.moedas(c.x, c.y + 20, alvoOuro(), e.chefe ? 16 : dourado ? 12 : 3);
      } else if (e.tipo === 'novoAndar' && !leveRef.current) {
        palcoRef.current?.animate([{ transform: 'translateY(7%)', filter: 'brightness(.35)' }, { transform: 'none', filter: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' });
        c3.correr(grupo());
      } else if (e.tipo === 'chefeFalhou') {
        caixa.current?.animate([{ filter: 'none' }, { filter: 'saturate(.25) brightness(.45)' }, { filter: 'none' }], { duration: 900 });
      } else if (e.tipo === 'habilidade' && e.reflexo) {
        const h = c3.heroi(e.id);
        const { esc: k, palco: q, w } = medidas.current;
        // o reflexo se levanta do chão, repete o gesto e volta
        const el = caixa.current?.querySelector(`[data-reflexo="${e.id}"]`);
        const cheio = 'linear-gradient(#000, #000)';
        // a figura já está virada pelo CSS: aqui, para baixo é para cima
        if (!leveRef.current) el?.animate([{ transform: 'none', opacity: 0.85 }, { transform: 'translate(-30%, 100%) scale(1.2, -1.2)', opacity: 0.95, maskImage: cheio, offset: 0.28 }, { transform: 'translate(-42%, 150%) scale(1.35, -1.35)', opacity: 0.95, maskImage: cheio, offset: 0.68 }, { transform: 'none', opacity: 0.85 }], { duration: 1150, easing: 'ease-in-out' });
        p.explosao(h.x, h.y - 20, '#d9c6ff', 16, 1.1);
        flutuarRef.current(`Reflexo: ${HABILIDADES[e.id].nome}`, Math.min(w - 120, Math.max(120, h.x)), h.y - q.tamHeroi * 0.55 * k, 'grito do-reflexo');
        if (e.dano > 0) {
          const c = centro();
          flutuarRef.current(fmtRef.current(e.dano), c.x, c.y, 'critico');
          p.explosao(c.x, c.y, '#d9c6ff', 26, 1.6);
          c3.levar(10);
        }
      } else if (e.tipo === 'reflexo') {
        const h = c3.heroi(e.id);
        clarear(0, 0.5);
        p.explosao(h.x, h.y + 20, '#d9c6ff', 60, 2);
        p.onda(h.x, h.y + 20, 180, '#d9c6ff', 0.8);
      } else if (e.tipo === 'habilidade') {
        const { palco: q, esc: k, x0, y0 } = medidas.current;
        const x = x0 + q.herois[e.id] * k;
        const y = y0 + (q.chao - q.tamHeroi) * k;
        const c = centro();
        p.explosao(x, y + q.tamHeroi * 0.5 * k, COR_HEROI[e.id], 24, 1.3);
        golpeForte.current = performance.now() + 300;
        c3.habilidade(e.id, classes()[e.id]);
        // perto da borda o nome não pode sair da tela
        flutuarRef.current(HABILIDADES[e.id].nome, Math.min(medidas.current.w - 138, Math.max(138, x)), y - 8, 'grito');
        if (e.id === 'lucia') p.explosao(c.x, c.y, COR_HEROI.lucia, 40, 1.6);
        if (e.id === 'tome') flutuarRef.current(`+${SEGUNDOS_CORO} s`, c.x, c.y - 60, 'critico');
        if (e.id === 'icaro') {
          alvorada.current = { dano: e.dano, em: performance.now() };
          flutuarRef.current(fmtRef.current(e.dano), c.x, c.y, 'perfeito grito');
          p.explosao(c.x, c.y, '#fff1c4', 50, 2.2);
          clarear(0, 0.8);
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
        }
        c3.duplaAtaca([...par], classes(), 2.2);
        // em tela baixa, sem subir por cima do placar
        const alto = Math.max(placar + 62, c.y - 74);
        // o dueto fala sozinho: sai o que a habilidade que o completou acabou de escrever, e os danos se somam
        numeros.current?.querySelectorAll('.grito').forEach((n) => n.remove());
        const junto = performance.now() - alvorada.current.em < 100 ? alvorada.current.dano : 0;
        flutuarRef.current(nome, w / 2, alto, 'grito nome-dueto');
        if (e.dano + junto > 0) flutuarRef.current(fmtRef.current(e.dano + junto), c.x, Math.max(c.y, alto + 56), 'perfeito grito');
      } else if (e.tipo === 'golpeInterrompido') {
        const c = centro();
        p.explosao(c.x, c.y, '#9ff0c8', 40, 1.8);
        p.onda(c.x, c.y, 120, '#9ff0c8', 0.35);
        c3.levar(16);
        c3.impacto(1.2);
        flutuarRef.current(e.porque === 'quieto' ? 'Passou batido!' : e.porque === 'silencio' ? 'O Silêncio segurou' : 'Interrompido!', c.x, c.y - 10, `grito ${e.porque ? 'do-reflexo' : ''}`);
      } else if (e.tipo === 'defesa') {
        const { palco: q, esc: k, y0, w } = medidas.current;
        const c = centro();
        investir();
        p.explosao(c.x, y0 + (q.chao - q.tamHeroi * 1.05) * k, '#9ff0c8', 26, 1.5);
        // aos pés do grupo: em cima dele sai o nome da habilidade
        flutuarRef.current('Defendeu', w / 2, y0 + (q.chao - q.tamHeroi * 0.3) * k, 'defesa');
      } else if (e.tipo === 'golpeCamara') {
        const { palco: q, esc: k, x0, y0, w } = medidas.current;
        c3.monstroAtaca(grupo(), true);
        for (const id of IDS_HEROIS) p.explosao(x0 + q.herois[id] * k, y0 + (q.chao - q.tamHeroi * 0.5) * k, '#ff7a5c', 7, 1);
        flutuarRef.current('-1 de fôlego', w / 2, y0 + (q.chao - q.tamHeroi * 1.25) * k, 'grito ferida');
        if (!leveRef.current) caixa.current?.animate([{ transform: 'none', filter: 'none' }, { transform: 'translate(-9px, 5px)', filter: 'saturate(.4) brightness(.7)' }, { transform: 'translate(7px, -4px)' }, { transform: 'none', filter: 'none' }], { duration: 300 });
      } else if (e.tipo === 'sequenciaDefendida') {
        const c = centro();
        p.explosao(c.x, c.y, '#fff1c4', 50, 2);
        flutuarRef.current(useJogo.getState().estado.camaras.luta?.porta === 'armadura' ? 'A couraça abriu!' : 'Guarda aberta!', c.x, c.y - 84, 'grito');
      } else if (e.tipo === 'pergunta') {
        const c = centro();
        p.onda(c.x, c.y, 150, '#ffe9a3', 0.6);
      } else if (e.tipo === 'resposta') {
        const c = centro();
        p.explosao(c.x, c.y, e.sozinho ? '#c9d6d4' : '#ffe9a3', e.sozinho ? 14 : 46, 1.8);
        c3.levar(e.sozinho ? 6 : 16);
        flutuarRef.current(e.limpa ? 'Na ponta da língua!' : e.sozinho ? 'O grupo improvisou' : 'Respondido', medidas.current.w / 2, Math.max(medidas.current.placar + 40, c.y - 70), 'grito');
      } else if (e.tipo === 'respostaErrada') {
        const c = centro();
        c3.monstroAtaca(grupo(), true);
        flutuarRef.current(`-${PERGUNTA_ERRO_S} s`, medidas.current.w / 2, Math.max(medidas.current.placar + 70, c.y - 50), 'grito ferida');
      } else if (e.tipo === 'acordou') {
        const c = centro();
        p.onda(c.x, c.y, 90, '#fff1c4', 0.3);
      } else if (e.tipo === 'janela') {
        const { palco: q, esc: k, y0, w } = medidas.current;
        window.setTimeout(() => flutuarRef.current(`Janela aberta: ×${decimal(JANELA_DANO)}`, w / 2, y0 + (q.chao - q.tamHeroi * 1.7) * k, 'grito refrao', '#ffd9a0'), 900);
      } else if (e.tipo === 'deCor') {
        const { palco: q, esc: k, y0, w } = medidas.current;
        for (const id of grupo()) p.explosao(c3.heroi(id).x, c3.heroi(id).y - 30, '#ffe9a3', 14, 1.3);
        flutuarRef.current('De cor! Metade dos monstros', w / 2, y0 + (q.chao - q.tamHeroi * 1.4) * k, 'grito refrao', '#ffe9a3');
      } else if (e.tipo === 'mania') {
        if (e.fim === 'comecou') return;
        const c = centro();
        const { nome, bem, mal } = MANIA_POR_ID[e.id];
        const alto = Math.max(medidas.current.placar + 40, c.y - 84);
        if (e.fim === 'bem') {
          golpeForte.current = performance.now() + 300;
          p.explosao(c.x, c.y, e.id === 'casca' ? '#c3cfc4' : e.id === 'fujao' ? '#ffd27a' : '#9ff0c8', 40, 1.9);
          if (e.id === 'casca') for (const a of [0.5, 2.2, 3.9]) p.corte(c.x, c.y, a, 110, '#eef3e2');
          c3.levar(14);
          c3.impacto(1);
          // quem responde a estas duas atordoa, e a etiqueta de atordoado ocupa o alto
          const y = e.id === 'casca' ? c.y + 80 : e.id === 'alarme' ? c.y + 26 : alto; // no alarme, o nome da habilidade sobe logo abaixo
          flutuarRef.current(bem, medidas.current.w / 2, y, 'grito refrao', '#ffe9a3');
          return;
        }
        if (e.id === 'fujao' && !leveRef.current) {
          // sai correndo para o lado, enquanto o próximo já entra
          const el = monstroRef.current;
          const vulto = el?.cloneNode(true) as HTMLElement | undefined;
          if (el && vulto) {
            el.parentElement?.append(vulto);
            vulto.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(12%, -6%) rotate(5deg)', offset: 0.25 }, { transform: 'translateX(150%) rotate(9deg)', opacity: 0 }], { duration: 520, easing: 'ease-in' }).onfinish = () => vulto.remove();
          }
        }
        flutuarRef.current(mal || nome, medidas.current.w / 2, alto, e.id === 'casca' ? 'aviso-curto' : 'grito');
      } else if (e.tipo === 'proeza') {
        const { palco: q, esc: k, y0, w } = medidas.current;
        for (const id of grupo()) p.explosao(c3.heroi(id).x, c3.heroi(id).y - 30, '#ffe9a3', 16, 1.4);
        flutuarRef.current('Proeza!', w / 2, y0 + (q.chao - q.tamHeroi * 1.4) * k, 'grito refrao', '#ffe9a3');
      } else if (e.tipo === 'ecoPartiu') {
        const { palco: q, esc: k, x0, y0 } = medidas.current;
        for (const id of IDS_HEROIS) p.explosao(x0 + (q.herois[id] + q.tamHeroi * 0.4) * k, y0 + (q.chao - q.tamHeroi * 0.7) * k, '#a8ecff', 12, 0.9);
        flutuarRef.current('A velha guarda se despede', medidas.current.w / 2, y0 + (q.chao - q.tamHeroi * 1.4) * k, 'grito');
      } else if (e.tipo === 'mareMudou') {
        const { palco: q, esc: k, y0, w } = medidas.current;
        const daVez = grupo().filter((id) => naMare(useJogo.getState().estado, id));
        for (const id of daVez) p.explosao(c3.heroi(id).x, c3.heroi(id).y - 20, '#8fd8ff', 12, 1);
        p.onda(w / 2, y0 + (q.chao - q.tamHeroi * 0.3) * k, w * 0.5, '#8fd8ff', 0.7);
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
        c3.levar(14);
        c3.impacto(1.2);
        p.onda(c.x, c.y, 150, '#a8ecff', 0.45);
      } else if (e.tipo === 'golpeAcertou') {
        const c = centro();
        const { current: ouvindo } = plateiaRef;
        flutuarRef.current((ouvindo && TEXTO_NO_CONCERTO[e.golpe]) || TEXTO_GOLPE[e.golpe], c.x, c.y - 70, 'grito');
        if (!ouvindo) c3.monstroAtaca(grupo(), true);
      } else if (e.tipo === 'golpeDeRefrao') {
        const c = centro();
        const toada = TOADA_POR_ID[e.id as ToadaId];
        const estilo = ESTILO_POR_ID[e.id as EstiloId];
        const reliquia = RELIQUIA_POR_ID[e.id as ReliquiaId];
        const cor = toada ? '#9ff0c8' : reliquia ? COR_RELIQUIA : COR_ESTILO[estilo?.id ?? REFRAO_POR_ID[e.id as RefraoId].estilo];
        // o grupo inteiro só para os grandes; os outros são um baque com o nome da carta
        if (estilo || e.id === 'unissono' || e.id === 'valsa') c3.todosAtacam(grupo(), classes(), cor);
        else {
          c3.levar(12);
          c3.impacto(0.7);
          p.onda(c.x, c.y, 120, cor, 0.4);
          p.explosao(c.x, c.y, cor, 22, 1.5);
        }
        golpeForte.current = performance.now() + 300;
        flutuarRef.current(e.id === 'valsa' ? 'Um, dois, três!' : toada?.nome ?? reliquia?.nome ?? estilo?.desperto ?? REFRAO_POR_ID[e.id as RefraoId].nome, medidas.current.w / 2, Math.max(medidas.current.placar + 40, c.y - 96), 'grito refrao', cor);
        if (e.dano > 0) flutuarRef.current(fmtRef.current(e.dano), c.x, c.y - 36, estilo ? 'perfeito grito' : 'critico');
      } else if (e.tipo === 'porta') {
        clarear(0, 0.7);
        c3.correr(grupo());
        flutuarRef.current(PORTA_POR_ID[e.id].nome, medidas.current.w / 2, centro().y - 40, 'grito refrao');
      } else if (e.tipo === 'instrumento') {
        const h = c3.heroi(e.id);
        p.explosao(h.x, h.y - 30, COR_HEROI[e.id], 60, 2);
        p.onda(h.x, h.y - 30, 160, COR_HEROI[e.id], 0.7);
      } else if (e.tipo === 'rachadura') {
        const c = centro();
        clarear(0, 0.5);
        golpeForte.current = performance.now() + 300;
        for (const a of [0.6, 2.1, 4]) p.corte(c.x, c.y, a, 120, '#dffbff');
        p.explosao(c.x, c.y, COR_HEROI.lucia, 50, 2.2);
        c3.levar(16);
        flutuarRef.current('Rachou!', c.x, c.y - 84, 'grito refrao', COR_HEROI.lucia);
        flutuarRef.current(fmtRef.current(e.dano), c.x, c.y - 24, 'critico');
      } else if (e.tipo === 'furto') {
        flutuarRef.current(`-${fmtRef.current(e.ouro)}`, centro().x, centro().y - 24, 'critico');
      } else if (e.tipo === 'espelho') {
        const c = centro();
        p.explosao(c.x, c.y, '#bdf3e4', 14, 1.5);
      } else if (e.tipo === 'reliquia' || e.tipo === 'porquinho') {
        const c = centro();
        const w = medidas.current.w / 2;
        const alto = Math.max(medidas.current.placar + 40, c.y - 96);
        const id = e.tipo === 'porquinho' ? 'porquinho' : e.id;
        // com o jogo correndo pelos primeiros andares, estes aconteceriam a cada segundo
        if (performance.now() - (ultimaReliquia.current[id] ?? -1e9) < 6000) return;
        ultimaReliquia.current[id] = performance.now();
        flutuarRef.current(RELIQUIA_POR_ID[id].nome, w, alto, 'grito refrao', COR_RELIQUIA);
        p.onda(c.x, c.y, 130, COR_RELIQUIA, 0.5);
        if (e.tipo === 'porquinho') {
          flutuarRef.current(`+${fmtRef.current(e.ouro)}`, c.x, c.y - 30, 'perfeito grito');
          p.moedas(c.x, c.y + 20, alvoOuro(), 20);
        } else if (id === 'vela') {
          clarear(0, 0.6);
          flutuarRef.current(`+${RELIQUIA_VELA_S} s`, c.x, c.y - 40, 'critico');
          for (const h of grupo()) p.explosao(c3.heroi(h).x, c3.heroi(h).y - 20, COR_RELIQUIA, 14, 1.2);
        } else if (id === 'gude') {
          p.explosao(c.x, c.y, '#7fd6c4', 26, 1.6);
          c3.levar(10);
        }
      } else if (e.tipo === 'improviso') {
        const c = centro();
        c3.duplaAtaca([...e.par], classes(), 1.6);
        flutuarRef.current('Improviso', medidas.current.w / 2, Math.max(medidas.current.placar + 40, c.y - 96), 'grito refrao', COR_ESTILO.solo);
        flutuarRef.current(fmtRef.current(e.dano), c.x, c.y - 36, 'critico');
      } else if (e.tipo === 'despertou') {
        const c = centro();
        const { palco: q, esc: k, y0, w } = medidas.current;
        for (const id of grupo()) p.explosao(c3.heroi(id).x, c3.heroi(id).y - 30, COR_ESTILO[e.id], 16, 1.3);
        p.onda(w / 2, y0 + (q.chao - q.tamHeroi * 0.4) * k, w * 0.6, COR_ESTILO[e.id], 0.8);
        flutuarRef.current(`${ESTILO_POR_ID[e.id].desperto} despertou`, w / 2, c.y, 'grito refrao', COR_ESTILO[e.id]);
      } else if (e.tipo === 'compasso') {
        const { tocando } = useJogo.getState().estado.musica;
        const casa = tocando[e.casa];
        if (!casa || leveRef.current) return;
        const { heroi } = FRASE_POR_ID[casa];
        const h = c3.heroi(heroi);
        const depoisDePausa = tocando[(e.casa + tocando.length - 1) % tocando.length] === '';
        p.onda(h.x, h.y - 10, depoisDePausa ? 58 : 36, COR_HEROI[heroi], 0.5);
        if (depoisDePausa) p.explosao(h.x, h.y - 20, COR_HEROI[heroi], 14, 1.1);
      } else if (e.tipo === 'concerto') {
        flutuarRef.current(e.novas.length > 0 ? 'De pé!' : 'Bis!', medidas.current.w / 2, centro().y - 60, 'grito refrao', '#ffe9a3');
      } else if (e.tipo === 'entradaDireta') {
        clarear(0, 0.6);
        c3.correr(grupo());
      } else if (e.tipo === 'recrutou') {
        const { palco: q, esc: k, x0, y0 } = medidas.current;
        p.explosao(x0 + q.herois[e.id] * k, y0 + (q.chao - q.tamHeroi / 2) * k, COR_HEROI[e.id], 34, 1.2);
      }
    });
  }, []);

  /** Texto que sobe e some, em pixels da cena. */
  const flutuar = (texto: string, x: number, y: number, classe = '', cor = '') => {
    if (!numeros.current) return;
    const n = document.createElement('span');
    n.className = `dano ${classe}`;
    n.textContent = texto;
    n.style.color = cor;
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
    coreo.current.levar(r.critico ? 12 : 6);
    if (r.critico) {
      golpeForte.current = performance.now();
      coreo.current.impacto(r.ritmo === 'perfeito' ? 0.7 : 0.45);
      particulas.current?.corte(x, y, Math.random() * 6.3, 54, '#ffd27a');
    }
    particulas.current?.explosao(x, y, r.critico ? '#ffd27a' : '#fff6dc', r.critico ? 12 : 6, r.critico ? 1.3 : 0.8);
    if (!c.numerosFlutuantes || !numeros.current || numeros.current.childElementCount > 14) return;
    if (r.ritmo === 'cedo') flutuar('cedo', x, y - 44, 'aviso-curto');
    flutuar(fmtRef.current(r.dano) + (r.critico ? '!' : ''), x + (Math.random() - 0.5) * 120, y - 18 + (Math.random() - 0.5) * 46, r.ritmo === 'perfeito' ? 'perfeito' : r.critico ? 'critico' : '');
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
    <div ref={caixa} className={`cena ${leve ? 'leve' : ''} ${chefe ? 'com-chefe' : ''} ${porta ? `na-camara c-${porta}` : ''} ${encruzilhada ? 'na-encruzilhada' : ''} ${plateia ? 'no-concerto' : ''} ${sala ? `sala-${sala}` : ''} ${feitico ? `feitico-${feitico}` : ''}`}>
      <div ref={palcoRef} className="palco" style={{ left: m.x0, top: m.y0, width: u(palco.largura), height: u(palco.altura) }}>
        <img key={`f${porta ?? cenario}${palco.sufixo}`} className={`camada fundo ${doAvesso !== null && !porta ? 'avessado' : ''}`} src={arte(porta ? `camara-${porta}-${palco.sufixo}` : `fundo${cenario}${palco.sufixo}`)} alt="" decoding="sync" draggable={false} />
        {!porta && <Clima regiao={tema.indice} />}
        <div
          key={porta ? `${porta}${nivelCamara}` : `${andar}-${chefe ? 'chefe' : `${derrotados}-${vez}`}`}
          ref={monstroRef}
          className={`monstro ${surgindo ? 'surgindo' : 'entrando'} ${chefe ? 'chefe' : ''} ${dourado ? 'dourado' : ''} ${VOADORES.has(inimigo.arte) ? 'voa' : ''} ${alvoEstado}`}
          style={{
            width: u(LARGURA_FIGURA * tam),
            height: u(ALTURA_FIGURA * tam),
            left: u(palco.largura / 2 - (LARGURA_FIGURA * tam) / 2),
            top: u(base - BASE_FIGURA * tam),
            transformOrigin: `50% ${(BASE_FIGURA / ALTURA_FIGURA) * 100}%`,
          }}
        >
          <img src={arte(inimigo.arte)} alt="" decoding="sync" draggable={false} />
          {!porta && <Mania />}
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
        {amigo && (
          <div className="heroi-cena eco-amigo" style={{ width: u(palco.tamHeroi), height: u(palco.tamHeroi), left: u(Math.min(palco.largura - palco.tamHeroi, palco.largura / 2 + palco.tamHeroi * 1.9)), top: u(palco.chao - palco.tamHeroi * 1.62) }}>
            <Figura heroi={amigo.herois[amigo.herois.length - 1]} classe={amigo.classes[amigo.classes.length - 1]} decoding="sync" draggable={false} />
            <em>{amigo.nome}</em>
          </div>
        )}
        {IDS_HEROIS.filter((id) => presentes.split(' ').includes(id)).map((id) => (
          <div
            key={id}
            className={`heroi-cena ${daMare.includes(id) ? 'na-mare' : ''} ${solista === id ? 'solista' : ''}`}
            style={{ width: u(palco.tamHeroi), height: u(palco.tamHeroi), left: u(palco.herois[id] - palco.tamHeroi / 2), top: u(palco.chao - palco.tamHeroi * 0.953) }}
          >
            {reflexos.includes(id) && <Figura className="reflexo-chao" data-reflexo={id} heroi={id} decoding="sync" draggable={false} />}
            <Ator heroi={id} />
          </div>
        ))}
      </div>
      {!porta && <Mare />}
      {alvoEstado !== 'sumido' && !encruzilhada && <Anel x={m.x0 + u(palco.largura / 2)} y={anelY} tam={tamAnel} />}
      {porta && <Sequencia x={m.x0 + u(palco.largura / 2)} y={anelY + tamAnel / 2 + 30} />}
      <canvas ref={canvas} className="particulas" aria-hidden="true" />
      <button
        id="alvo-monstro"
        ref={alvo}
        className="alvo"
        data-dica="Cada toque no monstro tira vida dele. Se tocar quando o anel fecha no círculo, o golpe sai bem mais forte"
        aria-label={plateia ? `Tocar para: ${inimigo.nome}` : `Atacar ${inimigo.nome}`}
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
      {encruzilhada ? null : convida ? <div className="licao" role="status">{`${HEROI_POR_ID[convida].nome} quer tocar com você: acerte as notas e ganhe ouro e dano`}</div> : licaoDaMania ? <div className="ensinar">{licaoDaMania}</div> : licao ? <Licao key={licao} id={licao} /> : ensinar ? <div className="ensinar">{ensinar}</div> : missao ? <div className="ensinar do-eco">{missao}</div> : aSeguir ? <div className="ensinar do-eco">{aSeguir}</div> : forcaEco > 0 && poucosSinos && <div className="ensinar do-eco">{ateEco === Infinity ? 'A velha guarda, o grupo da última subida, luta até o fim' : `A velha guarda, o grupo da última subida, luta até o andar ${ateEco - 1}`}</div>}
      <Encruzilhada />
      <Pergunta />
      <Placar nome={inimigo.nome} chefe={chefe} />
      {chefe && !encruzilhada && !primeiroChefe && (
        <div key={`anuncio${porta ?? andar}${nivelCamara}`} className="anuncio-chefe" aria-hidden="true">
          <strong>{inimigo.nome}</strong>
          <span>{camara ? `${camara.nome}, nível ${nivelCamara}` : plateia ? plateia.fala : quantasPerguntas > 0 ? `vai fazer ${quantasPerguntas} perguntas` : `guarda a escada do andar ${andar}`}</span>
        </div>
      )}
      {plateia && <PedidoNaLuta plateia={plateia} />}
      <AnuncioRegiao regiao={tema.indice} chefe={chefe} />
      {!porta && !chefe && <BrilhoMemoria topo={m.placar + 34} />}
      <Sinos />
      {!porta && <BotaoRefroes />}
      {!porta && !encruzilhada && <BotaoNovidade />}
      {!porta && <ConviteDaCanja />}
      {baixa && <Habilidades colunas />}
    </div>
  );
}

/** O herói da luta: corpo e arma separados, para a arma girar na mão. */
function Ator({ heroi }: { heroi: HeroiId }) {
  const classe = useJogo((s) => s.estado.classes.caminho[heroi]);
  const leva = useJogo((s) => s.estado.instrumentos.niveis[heroi] > 0);
  const [x, y] = figuraDaLuta(heroi, classe).mao;
  return (
    <div className="ator" data-ator={heroi}>
      <img src={arte(nomeDaArte('corpo', heroi, classe))} alt="" decoding="sync" draggable={false} />
      {leva && <img src={arte(nomeDaArte('leva', heroi, classe))} alt="" decoding="sync" draggable={false} />}
      <img className="arma" src={arte(nomeDaArte('arma', heroi, classe))} alt="" decoding="sync" draggable={false} style={{ transformOrigin: `${x}% ${y}%` }} />
    </div>
  );
}

/** O que a pauta escolhida ainda não atende, com o conserto ao alcance do dedo. */
function PedidoNaLuta({ plateia }: { plateia: PlateiaDef }) {
  const musica = useJogo((s) => s.estado.musica);
  const adaptar = useJogo((s) => s.adaptarPauta);
  const faltam = musica.sozinha ? [] : plateia.pedidos.filter((p) => !p.cumpre(musica.pautas[musica.ativa]));
  if (faltam.length === 0) return null;
  return (
    <div className="pedido-luta">
      <span>
        <small>A plateia pede</small>
        {faltam.map((p) => p.texto).join('. ')}
      </span>
      <button className="ficha" onClick={adaptar}>
        Adaptar
      </button>
    </div>
  );
}

/** O que o chefe do teatro está esperando, quanto já foi e quanto falta para o grupo responder sozinho. */
function Pergunta() {
  const estado = useJogo((s) => s.estado);
  const tocarSino = useJogo((s) => s.tocarSino);
  const { pergunta, heroi, feito, tempo } = estado.combate.teatro;
  if (pergunta === '') return null;
  const canto = estado.combate.teatro.canto;
  const meta = metaDaPergunta(pergunta, canto.length);
  const figura = elencoDoAndar(estado.andarAtual).find((f) => f.pergunta === pergunta) ?? TEATRO_POR_PERGUNTA[pergunta];
  const soando = notaCantada(estado);
  const deManha = estado.andarAtual > ANDAR_MANHA;
  return (
    <div className={`golpe pergunta q-${pergunta}`} role="status">
      {heroi && <Rosto heroi={heroi} />}
      <span className="pergunta-texto">
        <strong>{pergunta === 'deixa' && heroi ? `${deManha ? 'Carta para' : 'É a deixa de'} ${HEROI_POR_ID[heroi].nome}` : figura.titulo}</strong>
        {pergunta === 'replica' && `Acerte o anel ${REPLICA_ACERTOS} vezes`}
        {pergunta === 'psiu' && `Silêncio por ${PSIU_S} segundos`}
        {pergunta === 'canto' && (soando >= 0 ? 'Escute e decore' : 'Sua vez, na mesma ordem')}
        {pergunta === 'deixa' && `Use ${habilidadeChamada(estado)}`}
      </span>
      {pergunta === 'canto' && (
        <span className={`canto ${soando >= 0 ? 'cantando' : ''}`}>
          {NOMES_SINO.map((nome, i) => (
            <button
              key={nome}
              className={`n${i} ${soando >= 0 && canto[soando] === i ? `soa v${soando % 2}` : ''}`}
              aria-label={nome}
              disabled={soando >= 0}
              onPointerDown={(e) => {
                e.stopPropagation();
                if (e.button === 0) tocarSino(i);
              }}
              onClick={(e) => {
                if (e.detail === 0) tocarSino(i);
              }}
            >
              <Icone nome="sino" tam={30 - i * 4} />
              <kbd>{TECLAS_SINO[i]}</kbd>
            </button>
          ))}
        </span>
      )}
      {pergunta !== 'deixa' && (
        <span className="pergunta-feito" aria-hidden="true">
          {Array.from({ length: meta }, (_, i) => (
            <i key={i}>
              <b style={{ transform: `scaleX(${Math.min(1, Math.max(0, feito - i))})` }} />
            </i>
          ))}
        </span>
      )}
      <span className="golpe-tempo" style={{ transform: `scaleX(${Math.max(0, 1 - tempo / prazoDaPergunta(estado))})` }} />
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
  const metaDaSemana = estado.tentativa ? torreDaSemana(estado.tentativa.semana).metas.find((x) => x > andarMax) : undefined;
  const sala = portaAtual(estado);
  const parado = naEncruzilhada(estado);
  const feitico = feiticoAtual(estado);
  const { luta } = estado.camaras;
  const plateia = concertoAtual(estado);
  const aplauso = Math.round((1 - vida) * 100);
  const faltam = plateia ? plateia.pedidos.filter((p) => !p.cumpre(estado.musica.tocando)).length : 0;
  const agrada = plateia !== null && faltam === 0;
  // com duas plateias os nomes não cabem ao lado da barra: quem chegou, o anúncio já disse
  const situacaoDoPedido = plateia?.id.includes('+') ? (agrada ? 'Os dois pedidos atendidos' : `Dois pedidos: ${faltam === 1 ? 'falta um' : 'faltam os dois'}`) : `${nome}: ${agrada ? 'pedido atendido' : 'falta o pedido'}`;
  const perguntas = perguntasDaLuta(estado).length;
  const perguntando = perguntaAgora(estado) !== '';
  const total = luta ? tempoCamara(estado) : tempoChefe(estado);
  const proeza = proezaAtual(estado);
  const toada = toadaAgora(estado);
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
        <button className="seta" aria-label="Andar anterior" disabled={andarAtual <= (estado.tentativa?.de ?? 1)} onClick={() => mudarAndar(-1)}>
          <Icone nome="esquerda" tam={24} />
        </button>
        <button className="andar-info" data-dica="O andar em que vocês estão. Toque para ver o mapa da torre" aria-label={`${parado ? 'Encruzilhada. ' : ''}Andar ${andarAtual}. Abrir o mapa da torre${chaves > 0 ? `. Chaves das câmaras: ${chaves}` : ''}`} onClick={() => abrirPainel('mapa')}>
          <span className="andar-numero">{parado ? 'Encruzilhada' : `Andar ${andarAtual}`}</span>
          <span className="andar-regiao">
            {parado ? `Andares ${inicioDoTrecho(trechoDoAndar(andarAtual))} a ${fimDoTrecho(trechoDoAndar(andarAtual))}` : plateia ? 'Concerto' : temaDoAndar(andarAtual).nome} <Icone nome="escada" tam={15} />
            {toada !== '' && (
              <span className={`andar-toada t-${toada}`}>
                <Icone nome="tambor" tam={16} rotulo={TOADA_POR_ID[toada].nome} />
              </span>
            )}
            {chaves > 0 && (
              <span className="andar-chaves">
                <Icone nome="chave" tam={15} /> {chaves}
              </span>
            )}
          </span>
          {proeza && (
            <span className="andar-desafio andar-proeza">
              <Icone nome="medalha" tam={16} /> {proeza.texto}
              {proeza.alvo > 0 && proeza.conta !== 'tempo' && (
                <b>
                  {Math.min(proeza.alvo, estado.proeza.feito)}/{proeza.alvo}
                </b>
              )}
            </span>
          )}
          {estado.tentativa && (
            <span className="andar-desafio">
              <Icone nome="bandeira" tam={15} />
              {metaDaSemana === undefined ? 'Três metas cumpridas' : `Meta: andar ${metaDaSemana}`}
            </span>
          )}
          {sala && (
            <span className={`andar-desafio andar-porta p-${PORTA_POR_ID[sala].tipo}`}>
              <Icone nome={TIPO_POR_ID[PORTA_POR_ID[sala].tipo].icone} tam={15} /> {PORTA_POR_ID[sala].curta}
            </span>
          )}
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
      <div className="vida-bloco" data-dica={chefe ? 'A vida do chefe e o tempo para vencê-lo. Perder não tira nada: o grupo tenta de novo' : 'A vida do monstro. Cada quadradinho é um monstro vencido; com todos, o grupo sobe'}>
        <div className="vida-nomes">
          <span className={`vida-nome ${agrada ? 'agrada' : ''}`}>{plateia ? situacaoDoPedido : nome}</span>
          <span className="vida-numero">{plateia ? `Aplauso ${aplauso}%` : fmt(Math.ceil(combate.hp))}</span>
        </div>
        <div className="vida" role="progressbar" aria-label={plateia ? 'Aplauso' : 'Vida do inimigo'} aria-valuemin={0} aria-valuemax={100} aria-valuenow={plateia ? aplauso : Math.round(vida * 100)}>
          {!plateia && <div className="vida-rastro" style={{ transform: `scaleX(${vida})` }} />}
          <div className="vida-cheia" style={{ transform: `scaleX(${plateia ? 1 - vida : vida})` }} />
          {luta && Array.from({ length: CAMARA_PARTES - 1 }, (_, i) => <i key={i} className="vida-corte" style={{ left: `${((i + 1) / CAMARA_PARTES) * 100}%` }} />)}
          {perguntas > 0 && Array.from({ length: perguntas }, (_, i) => <i key={i} className={`vida-corte ${i < perguntas - combate.teatro.respondidas ? '' : 'aberto'}`} style={{ left: `${((i + 1) / (perguntas + 1)) * 100}%` }} />)}
        </div>
        {chefe ? (
          <div className={`chefe-tempo ${tempo < 8 ? 'acabando' : ''}`}>
            <div className="chefe-tempo-barra">
              <div style={{ transform: `scaleX(${total > 0 ? Math.min(1, tempo / total) : 0})` }} />
            </div>
            <span>{Math.ceil(tempo)} s</span>
          </div>
        ) : (
          <div className={`passos ${noEmbalo(estado) ? 'no-embalo' : ''}`} role="img" aria-label={`${monstrosNoAndar} de ${porAndar} monstros`}>
            {Array.from({ length: porAndar }, (_, i) => (
              <span key={i} className={i < monstrosNoAndar ? 'feito' : ''} />
            ))}
          </div>
        )}
      </div>
      {combate.aviso > 0 && (
        <div className={`golpe ${golpeAtual(estado).quieto ? 'pede-silencio' : ''}`} role="status">
          <strong>{golpeAtual(estado).quieto ? 'Não toque em nada' : golpeAtual(estado).nome}</strong>
          {golpeAtual(estado).quieto ? 'Qualquer barulho faz o golpe sair' : (plateia && EFEITO_NO_CONCERTO[golpeAtual(estado).golpe]) || EFEITO_GOLPE[golpeAtual(estado).golpe]}
          <span className="golpe-tempo" style={{ transform: `scaleX(${combate.aviso / AVISO_GOLPE_S})` }} />
        </div>
      )}
      {luta && <Folego folego={luta.folego} />}
      {combate.atordoado > 0 && !perguntando && <div className="estado-chefe bom">{luta ? 'Guarda aberta' : plateia ? 'Encantados' : 'Atordoado'}: +50% de {plateia ? 'aplauso' : 'dano'}</div>}
      {combate.escudo > 0 && !perguntando && <div className="estado-chefe ruim">{luta ? 'Couraça fechada' : plateia ? 'De braços cruzados' : 'Protegido'}: metade do {plateia ? 'aplauso' : 'dano'}</div>}
      {feitico && !perguntando && combate.atordoado <= 0 && <div className="estado-chefe ruim">{TEXTO_GOLPE[feitico]}</div>}
      {!feitico && <SituacaoRegra />}
    </div>
  );
}
