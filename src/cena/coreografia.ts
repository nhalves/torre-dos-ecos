// Quem bate, como bate e como o monstro sente. Só imagem: o dano é todo de src/game.
import type { ClasseId, EstiloId, HeroiId } from '../game/types';
import type { Palco } from './posicoes';
import type { Particulas } from './particulas';

export const COR_HEROI: Record<HeroiId, string> = { bruna: '#ffb35c', ravi: '#b5e36a', lucia: '#7fe0ff', tome: '#ffe9a3', kira: '#d59bff', icaro: '#fff1c4' };

/** Igual às cores `.e-*` do CSS. */
export const COR_RELIQUIA = '#ffce80';
export const COR_ESTILO: Record<EstiloId, string> = { compasso: '#ff9f86', solo: '#86cbff', coro: '#c8b2ff', feira: '#bfe06e' };

type Ataque = 'corte' | 'estocada' | 'duplo' | 'investida' | 'flecha' | 'magia' | 'som';

interface Figura {
  ataque: Ataque;
  /** Onde a mão segura a arma, em % do quadro da figura. */
  mao: [number, number];
}

/** x e y no desenho (origem no pé) viram % do quadro de 300×300. */
const mao = (pe: number, x: number, y: number, escala = 1.95): [number, number] => [(pe + x * escala) / 3, ((escala === 1.95 ? 286 : 288) + y * escala) / 3];
const deClasse = (pe: number, x: number, y: number) => mao(pe, x, y, 1.8);

const FIGURAS: Record<HeroiId | ClasseId, Figura> = {
  bruna: { ataque: 'corte', mao: mao(126, 38, -16) },
  capita: { ataque: 'corte', mao: deClasse(126, 42, -20) },
  sentinela: { ataque: 'estocada', mao: deClasse(146, 52, -50) },
  ravi: { ataque: 'flecha', mao: mao(166, -50, -60) },
  solista: { ataque: 'flecha', mao: deClasse(162, -56, -62) },
  batedor: { ataque: 'flecha', mao: deClasse(146, -44, -54) },
  lucia: { ataque: 'magia', mao: mao(146, 39, -40) },
  vidreira: { ataque: 'magia', mao: deClasse(142, 43, -40) },
  arcanista: { ataque: 'magia', mao: deClasse(142, 48, -40) },
  tome: { ataque: 'som', mao: mao(146, -40, -46) },
  mestre: { ataque: 'som', mao: deClasse(150, 32, -62) },
  capelao: { ataque: 'som', mao: deClasse(162, -52, -46) },
  kira: { ataque: 'duplo', mao: mao(146, 0, -34) },
  gatuna: { ataque: 'duplo', mao: deClasse(140, -4, -36) },
  negociante: { ataque: 'corte', mao: deClasse(146, 48, -40) },
  icaro: { ataque: 'investida', mao: mao(168, -38, -42) },
  arauto: { ataque: 'som', mao: deClasse(128, 30, -72) },
  estandarte: { ataque: 'corte', mao: deClasse(122, 46, -50) },
};

export const figuraDaLuta = (heroi: HeroiId, classe: ClasseId | ''): Figura => FIGURAS[classe || heroi];

/** Duração do golpe inteiro e a fração dela em que ele acerta. */
const TEMPOS: Record<Ataque, [number, number]> = { corte: [620, 0.46], estocada: [560, 0.44], duplo: [440, 0.42], investida: [680, 0.46], flecha: [420, 0.4], magia: [560, 0.42], som: [600, 0.4] };
const DE_PERTO: Ataque[] = ['corte', 'estocada', 'duplo', 'investida'];

export interface MedidasCena {
  w: number;
  h: number;
  palco: Palco;
  esc: number;
  x0: number;
  y0: number;
}

interface Refs {
  caixa: () => HTMLElement | null;
  palco: () => HTMLElement | null;
  monstro: () => HTMLElement | null;
  particulas: () => Particulas | null;
  medidas: () => MedidasCena;
  leve: () => boolean;
}

const espera = (ms: number, fn: () => void) => window.setTimeout(fn, ms);
const sorteio = (v: number) => (Math.random() - 0.5) * v;

export class Coreografia {
  private ultimaQueda = 0;
  private pesado = false;
  private ultimoClarao = 0;

  constructor(private r: Refs) {}

  centro(): { x: number; y: number } {
    const { palco, esc, x0, y0 } = this.r.medidas();
    return { x: x0 + (palco.largura / 2) * esc, y: y0 + (palco.baseMonstro - 220) * esc };
  }

  heroi(id: HeroiId): { x: number; y: number; alto: number } {
    const { palco, esc, x0, y0 } = this.r.medidas();
    return { x: x0 + palco.herois[id] * esc, y: y0 + palco.chao * esc, alto: palco.tamHeroi * esc };
  }

  private ator(id: HeroiId): HTMLElement | null {
    return this.r.caixa()?.querySelector(`[data-ator="${id}"]`) ?? null;
  }

  /** O herói ataca de verdade: quem luta de perto vai até o monstro e volta. `forca` 1 é o golpe comum. */
  atacar(id: HeroiId, classe: ClasseId | '', op: { maximo?: number; forca?: number; cor?: string; aoAcertar?: (x: number, y: number) => void } = {}): void {
    const el = this.ator(id);
    if (!el) return;
    const { ataque } = figuraDaLuta(id, classe);
    const forca = op.forca ?? 1;
    const cor = op.cor ?? COR_HEROI[id];
    const [base, quando] = TEMPOS[ataque];
    const duration = Math.max(170, Math.min(base * (forca > 1 ? 1.15 : 1), op.maximo ?? Infinity));
    const c = this.centro();
    const h = this.heroi(id);
    const { esc } = this.r.medidas();
    const lado = Math.sign(c.x - h.x) || 1;
    const arma = el.querySelector<HTMLElement>('.arma');
    const perto = DE_PERTO.includes(ataque) && !this.r.leve();
    // o golpe cai no corpo do monstro, do lado de onde o herói vem
    const ax = c.x - lado * (30 + Math.random() * 60) * esc;
    const ay = c.y + sorteio(110) * esc;

    if (perto) {
      const dx = (ax - lado * 62 * esc - h.x) * 0.86;
      const dy = ay + 118 * esc - (h.y - h.alto * 0.4);
      const gira = lado * (ataque === 'investida' ? 14 : 9);
      const la = `translate(${dx}px, ${dy}px) scale(${forca > 1 ? 1 : 0.86}) rotate(${gira}deg)`;
      el.animate(
        [
          { transform: 'none', easing: 'ease-out' },
          { transform: 'translateY(4%) scale(1.07, .88)', offset: 0.13, easing: 'cubic-bezier(.3,0,.5,1)' },
          { transform: la, offset: quando, easing: 'linear' },
          { transform: la, offset: quando + 0.13, easing: 'cubic-bezier(.4,0,.4,1)' },
          { transform: 'translateY(2%) scale(1.04, .93)', offset: 0.94 },
          { transform: 'none' },
        ],
        { duration },
      );
    } else {
      const passo = this.r.leve() ? 6 : 13;
      el.animate(
        [{ transform: 'none' }, { transform: 'translateY(3%) scale(1.03, .94)', offset: 0.16 }, { transform: `translate(${lado * 5}%, ${-passo}%) rotate(${lado * 5}deg)`, offset: quando }, { transform: 'none' }],
        { duration, easing: 'ease-out' },
      );
    }
    if (arma) this.mexerArma(arma, ataque, lado, duration, quando);

    const acerta = () => {
      this.levar(forca * (ataque === 'investida' ? 5 : 3), lado);
      op.aoAcertar?.(ax, ay);
    };
    if (perto) {
      espera(duration * quando, () => {
        const q = this.r.particulas();
        if (ataque === 'investida') q?.onda(ax, ay, 56 * forca, cor, 0.26);
        else if (ataque === 'estocada') q?.risco(ax, ay, -Math.PI / 2 + lado * 0.5, 84 * forca, cor);
        else q?.corte(ax, ay, lado > 0 ? 0.5 : Math.PI - 0.5, 58 * forca, cor);
        if (ataque === 'duplo') espera(70, () => this.r.particulas()?.corte(ax + sorteio(20), ay + 8, lado > 0 ? 2.3 : 0.9, 50 * forca, cor));
        q?.faiscas(ax, ay, cor, Math.round(5 * forca), lado);
        acerta();
      });
      return;
    }
    // de longe: o disparo sai da arma e só machuca quando chega
    espera(duration * quando, () => {
      const q = this.r.particulas();
      const ox = h.x + lado * h.alto * 0.12;
      const oy = h.y - h.alto * 0.92;
      const chegou = () => {
        const z = this.r.particulas();
        if (ataque === 'som') z?.onda(ax, ay, 50 * forca, cor, 0.3);
        z?.explosao(ax, ay, cor, Math.round(5 * forca), 0.6);
        acerta();
      };
      if (!q) return;
      if (ataque === 'som') q.onda(ox, oy, 30, cor, 0.22);
      q.disparo(ox, oy, ax, ay, cor, ataque === 'flecha' ? 'flecha' : ataque === 'magia' ? 'caco' : 'luz', chegou);
    });
  }

  private mexerArma(arma: HTMLElement, ataque: Ataque, lado: number, duration: number, quando: number): void {
    const q = (antes: string, golpe: string, depois: string): Keyframe[] => [
      { transform: 'none' },
      { transform: antes, offset: quando * 0.62, easing: 'cubic-bezier(.6,0,.9,.4)' },
      { transform: golpe, offset: quando + 0.05 },
      { transform: depois, offset: quando + 0.2 },
      { transform: 'none' },
    ];
    const quadros: Record<Ataque, Keyframe[]> = {
      corte: q('rotate(38deg)', 'rotate(-96deg) scale(1.12)', 'rotate(-112deg)'),
      duplo: q(`rotate(${-34 * lado}deg) scale(1.1)`, `rotate(${70 * lado}deg) scale(1.3)`, `rotate(${-50 * lado}deg) scale(1.2)`),
      estocada: q('translateY(14%)', 'translateY(-26%) scale(1.06)', 'translateY(-20%)'),
      investida: q('translateX(-4%) scale(.94)', `translate(${lado * 10}%, -14%) scale(1.3)`, 'translateY(-6%) scale(1.1)'),
      flecha: q('scaleX(1.28) rotate(6deg)', 'scaleX(.8) rotate(-4deg)', 'scaleX(1.08)'),
      magia: q('rotate(16deg) translateY(4%)', 'rotate(-14deg) translateY(-10%) scale(1.1)', 'rotate(-6deg)'),
      som: q('rotate(-20deg)', 'rotate(24deg) translateY(-5%)', 'rotate(-10deg)'),
    };
    arma.animate(quadros[ataque], { duration });
  }

  /** O monstro sente o golpe: vai para trás, achata e volta. `px` diz o peso. */
  levar(px: number, lado = 0): void {
    const img = this.r.monstro()?.firstElementChild;
    if (!img || this.pesado) return;
    if (this.r.leve()) px = Math.min(px, 5);
    const forte = px >= 10;
    const agora = performance.now();
    const clarao = forte && agora - this.ultimoClarao > 420;
    if (clarao) this.ultimoClarao = agora;
    if (forte) {
      this.pesado = true;
      espera(120, () => (this.pesado = false));
    }
    const x = (lado || Math.sign(sorteio(1))) * px;
    img.animate(
      [
        { transform: 'none', ...(clarao && { filter: 'brightness(1.9) saturate(.5)' }) },
        { transform: `translate(${x}px, ${-px * 0.7}px) scale(${1 - px * 0.0035}, ${1 + px * 0.003}) rotate(${x * 0.28}deg)`, offset: 0.22, ...(clarao && { filter: 'brightness(1.25)' }) },
        { transform: `translate(${-x * 0.35}px, ${px * 0.2}px) scale(${1 + px * 0.002}, ${1 - px * 0.0025})`, offset: 0.62 },
        { transform: 'none' },
      ],
      { duration: forte ? 330 : 190, easing: 'ease-out' },
    );
  }

  /** O instante em que tudo para, a câmera avança e treme. */
  impacto(forca: number): void {
    if (this.r.leve()) return;
    this.r.particulas()?.congelar(40 + forca * 40);
    const px = 4 * forca;
    this.r.palco()?.animate(
      [{ transform: 'none' }, { transform: `scale(${1 + 0.022 * forca}) translate(${-px}px, ${px * 0.6}px)`, offset: 0.15 }, { transform: `scale(${1 + 0.014 * forca}) translate(${px * 0.8}px, ${-px * 0.4}px)`, offset: 0.4 }, { transform: 'none' }],
      { duration: 180 + 110 * forca, easing: 'ease-out' },
    );
  }

  /** Os seis de uma vez. */
  todosAtacam(ids: HeroiId[], classes: Record<HeroiId, ClasseId | ''>, cor: string): void {
    ids.forEach((id, i) => this.atacar(id, classes[id], { forca: 1.5, maximo: 560 + i * 12 }));
    espera(270, () => {
      const c = this.centro();
      const p = this.r.particulas();
      p?.onda(c.x, c.y, 150, cor, 0.45);
      p?.explosao(c.x, c.y, cor, 34, 1.9);
      this.levar(15);
      this.impacto(1.6);
    });
  }

  /** O monstro também bate: avança sobre alguém do grupo, que balança com o golpe. */
  monstroAtaca(alvos: HeroiId[], forte = false): void {
    const m = this.r.monstro();
    if (!m || alvos.length === 0 || this.r.leve()) return;
    const c = this.centro();
    const meio = alvos.reduce((t, id) => t + this.heroi(id).x, 0) / alvos.length;
    const dx = Math.max(-34, Math.min(34, (meio - c.x) * 0.3));
    const duration = forte ? 620 : 520;
    m.animate(
      [
        { transform: 'none', easing: 'ease-in-out' },
        { transform: 'translateY(-3.5%) scale(.96, 1.03)', offset: 0.36, easing: 'cubic-bezier(.7,0,1,.6)' },
        { transform: `translate(${dx}px, ${forte ? 15 : 9}%) scale(${forte ? 1.16 : 1.08}) rotate(${Math.sign(dx) * -3}deg)`, offset: 0.54, easing: 'ease-out' },
        { transform: 'none' },
      ],
      { duration },
    );
    espera(duration * 0.52, () => {
      for (const id of alvos) {
        const h = this.heroi(id);
        const p = this.r.particulas();
        p?.garras(h.x, h.y - h.alto * 0.75, h.alto * (forte ? 0.5 : 0.36), '#ff8b6b');
        const lado = Math.sign(h.x - c.x) || 1;
        this.ator(id)?.animate([{ transform: 'none', filter: 'brightness(2.2)' }, { transform: `translate(${lado * 9}%, ${forte ? 9 : 5}%) rotate(${lado * (forte ? 13 : 8)}deg)`, offset: 0.25, filter: 'brightness(1)' }, { transform: 'none' }], { duration: forte ? 420 : 320, easing: 'ease-out' });
      }
      if (forte) this.impacto(1.3);
    });
  }

  /** Cópia do monstro de agora, ou de outra cópia: o seguinte já pode ter entrado no lugar dele. */
  private copia(corte?: string, fonte: HTMLElement | null = this.r.monstro()): HTMLElement | null {
    const el = fonte;
    if (!el) return null;
    const v = el.cloneNode(true) as HTMLElement;
    v.className = `${el.className.replace(/surgindo|entrando|vulto/g, '')} vulto`;
    v.style.opacity = '1';
    if (corte) v.style.clipPath = corte;
    el.parentElement!.insertBefore(v, el);
    return v;
  }

  /** Um dueto, um improviso: os dois chegam juntos. */
  duplaAtaca(par: HeroiId[], classes: Record<HeroiId, ClasseId | ''>, forca: number): void {
    par.forEach((id) => this.atacar(id, classes[id], { forca, maximo: 620 }));
    espera(290, () => {
      const c = this.centro();
      const p = this.r.particulas();
      par.forEach((id, i) => p?.onda(c.x, c.y, 80 + i * 46, COR_HEROI[id], 0.4));
      this.levar(7 * forca);
      this.impacto(forca * 0.7);
    });
  }

  /** Cada habilidade tem o seu desenho, além do golpe de quem a usou. */
  habilidade(id: HeroiId, classe: ClasseId | ''): void {
    const c = this.centro();
    const h = this.heroi(id);
    const cor = COR_HEROI[id];
    const p = this.r.particulas();
    const peito = h.y - h.alto * 0.6;
    p?.onda(h.x, peito, h.alto * 0.9, cor, 0.4);
    this.atacar(id, classe, { forca: 1.8, aoAcertar: () => this.impacto(0.8) });
    if (this.r.leve()) return;
    if (id === 'bruna') for (let i = 1; i < 4; i++) espera(i * 130, () => this.r.particulas()?.onda(h.x, peito, h.alto * (0.9 + i * 0.5), cor, 0.4));
    if (id === 'ravi' || id === 'lucia')
      for (let i = 0; i < 6; i++)
        espera(200 + i * 55, () => {
          const [x, y] = [c.x + sorteio(130), c.y + sorteio(130)];
          this.r.particulas()?.disparo(h.x + sorteio(30), peito - h.alto * 0.3, x, y, cor, id === 'ravi' ? 'flecha' : 'caco', () => {
            this.r.particulas()?.explosao(x, y, cor, 6, 1);
            this.levar(4);
          });
        });
    if (id === 'tome') for (let i = 0; i < 3; i++) espera(180 + i * 110, () => this.r.particulas()?.onda(c.x, c.y, 90 + i * 55, cor, 0.45));
    if (id === 'kira') for (let i = 0; i < 6; i++) espera(170 + i * 50, () => this.r.particulas()?.corte(c.x + sorteio(90), c.y + sorteio(110), Math.random() * 6.3, 62, cor));
    if (id === 'icaro') espera(300, () => {
      this.r.particulas()?.onda(c.x, c.y, 230, cor, 0.6);
      this.impacto(1.6);
    });
  }

  /** Monstro comum: tomba para o lado ou, em golpe forte, parte em dois. */
  cair(cor: string, partido: boolean): void {
    const agora = performance.now();
    const pressa = agora - this.ultimaQueda < 320;
    this.ultimaQueda = agora;
    const c = this.centro();
    const p = this.r.particulas();
    if (this.r.leve()) return;
    if (pressa) {
      const v = this.copia();
      if (v) v.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-8%) scale(1.06)' }], { duration: 200 }).onfinish = () => v.remove();
      p?.explosao(c.x, c.y, cor, 8, 1);
      return;
    }
    if (partido) {
      this.partir(420, 1);
      p?.corte(c.x, c.y, -0.4, 120, '#fff6dc');
      p?.cacos(c.x, c.y, cor, 9);
    } else {
      const lado = Math.random() < 0.5 ? -1 : 1;
      const v = this.copia();
      if (v)
        v.animate(
          [
            { transform: 'none', filter: 'brightness(2.2)' },
            { transform: `translate(${lado * 5}%, -7%) rotate(${lado * 11}deg)`, offset: 0.26, filter: 'brightness(1)', easing: 'cubic-bezier(.5,0,.9,.5)' },
            { transform: `translate(${lado * 15}%, 5%) rotate(${lado * 58}deg) scale(.92, .8)`, opacity: 1, offset: 0.72 },
            { transform: `translate(${lado * 17}%, 11%) rotate(${lado * 66}deg) scale(.9, .6)`, opacity: 0 },
          ],
          { duration: 460 },
        ).onfinish = () => v.remove();
    }
    p?.explosao(c.x, c.y, cor, 14, 1);
  }

  private partir(duration: number, distancia: number, fonte?: HTMLElement): void {
    const metades: [string, number][] = [
      ['polygon(0 0, 100% 0, 100% 34%, 0 62%)', -1],
      ['polygon(0 62%, 100% 34%, 100% 100%, 0 100%)', 1],
    ];
    for (const [corte, s] of metades) {
      const v = this.copia(corte, fonte);
      if (!v) continue;
      v.animate(
        [
          { transform: 'none', filter: 'brightness(3) saturate(.2)', opacity: 1 },
          { transform: `translate(${s * -5 * distancia}%, ${s * 2}%) rotate(${s * -3}deg)`, filter: 'brightness(1.6)', opacity: 1, offset: 0.35 },
          { transform: `translate(${s * -15 * distancia}%, ${s > 0 ? 9 : 3}%) rotate(${s * -13 * distancia}deg)`, filter: 'brightness(.7)', opacity: 0 },
        ],
        { duration, easing: 'ease-out' },
      ).onfinish = () => v.remove();
    }
  }

  /** O golpe final do chefe: ele trinca de luz, racha e cai, e o grupo comemora. */
  finalDeChefe(cor: string, ids: HeroiId[]): void {
    const c = this.centro();
    const p = this.r.particulas();
    if (this.r.leve()) {
      p?.explosao(c.x, c.y, cor, 40, 2);
      return;
    }
    p?.congelar(110);
    const v = this.copia();
    if (v)
      v.animate(
        [
          { transform: 'none', filter: 'brightness(4) saturate(0)' },
          { transform: 'translate(-7px, 3px)', filter: 'brightness(.25)', offset: 0.18 },
          { transform: 'translate(8px, -3px) scale(1.02)', filter: 'brightness(.3)', offset: 0.4 },
          { transform: 'translate(-8px, 2px) scale(1.035)', filter: 'brightness(.6)', offset: 0.65 },
          { transform: 'translate(7px, 0) scale(1.05)', filter: 'brightness(4) saturate(.2)' },
        ],
        { duration: 520 },
      ).onfinish = () => {
        this.partir(820, 1.35, v);
        v.remove();
        const q = this.r.particulas();
        q?.onda(c.x, c.y, 210, '#fff6dc', 0.55);
        q?.onda(c.x, c.y, 130, cor, 0.4);
        q?.explosao(c.x, c.y, cor, 60, 2.4);
        q?.cacos(c.x, c.y, cor, 22);
        q?.corte(c.x, c.y, -0.4, 190, '#ffffff');
        this.impacto(2.4);
      };
    for (let i = 0; i < 7; i++) espera(60 + i * 62, () => this.r.particulas()?.risco(c.x + sorteio(50), c.y + sorteio(60), Math.random() * Math.PI * 2, 90 + i * 16, '#fff6dc'));
    this.r.palco()?.animate([{ transform: 'none' }, { transform: 'scale(1.07)', offset: 0.35, easing: 'ease-out' }, { transform: 'scale(1.07)', offset: 0.5 }, { transform: 'none' }], { duration: 1000, easing: 'ease-in-out' });
    ids.forEach((id, i) =>
      espera(760 + i * 55, () =>
        this.ator(id)?.animate([{ transform: 'none' }, { transform: 'translateY(-26%) rotate(-5deg)', offset: 0.28 }, { transform: 'scale(1.06,.92)', offset: 0.52 }, { transform: 'translateY(-15%) rotate(4deg)', offset: 0.74 }, { transform: 'none' }], { duration: 640, easing: 'ease-out' }),
      ),
    );
  }

  /** A plateia fica de pé: ela pula, chovem flores e o grupo agradece. */
  ovacao(ids: HeroiId[]): void {
    const c = this.centro();
    const p = this.r.particulas();
    const FLORES = ['#ffb3c7', '#ffe9a3', '#bfe0ff', '#fff6dc'];
    if (this.r.leve()) {
      p?.explosao(c.x, c.y, FLORES[1], 40, 2);
      return;
    }
    const v = this.copia();
    if (v)
      v.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-7%) scale(1.03,1.06)', offset: 0.14 }, { transform: 'none', offset: 0.28 }, { transform: 'translateY(-6%) scale(1.03,1.05)', offset: 0.42 }, { transform: 'none', offset: 0.56 }, { transform: 'translateY(-5%)', opacity: 1, offset: 0.72 }, { transform: 'none', opacity: 0 }], { duration: 1500, easing: 'ease-in-out', fill: 'forwards' }).onfinish = () => v.remove();
    for (let i = 0; i < 9; i++) espera(i * 120, () => this.r.particulas()?.explosao(c.x + sorteio(240), c.y - 40 + sorteio(110), FLORES[i % FLORES.length], 14, 1.5));
    p?.onda(c.x, c.y, 210, '#fff6dc', 0.7);
    // os seis se curvam juntos
    ids.forEach((id) => espera(420, () => this.ator(id)?.animate([{ transform: 'none' }, { transform: 'rotate(16deg) scaleY(.93)', offset: 0.35 }, { transform: 'rotate(16deg) scaleY(.93)', offset: 0.65 }, { transform: 'none' }], { duration: 900, easing: 'ease-in-out' })));
  }

  /** O grupo corre para o andar seguinte. */
  correr(ids: HeroiId[]): void {
    if (this.r.leve()) return;
    ids.forEach((id, i) => this.ator(id)?.animate([{ transform: 'none' }, { transform: 'translateY(-9%) rotate(-4deg)' }, { transform: 'none' }, { transform: 'translateY(-9%) rotate(4deg)' }, { transform: 'none' }], { duration: 440, delay: i * 22, easing: 'ease-in-out' }));
  }
}
