/** Partículas de luz em canvas: golpes, ecos soltos, moedas e poeira no ar. */
type Tipo = 'clima' | 'luz' | 'moeda' | 'golpe' | 'caco';

/** Riscos do impacto: duram um instante e não se movem. */
interface Traco {
  tipo: 'corte' | 'risco' | 'onda';
  x: number;
  y: number;
  ang: number;
  tam: number;
  cor: string;
  vida: number;
  total: number;
}

interface P {
  tipo: Tipo;
  x: number;
  y: number;
  vx: number;
  vy: number;
  vida: number;
  total: number;
  tam: number;
  cor: string;
  alvo?: { x: number; y: number };
  aoChegar?: () => void;
  forma?: Forma;
  fase?: number;
  desenho?: 'flecha' | 'caco' | 'luz';
}

type Forma = 'luz' | 'folha' | 'papel' | 'gota' | 'caco' | 'bolha' | 'linha';

interface Clima {
  forma: Forma;
  cores: string[];
  n: number; // quantas ao mesmo tempo
  vy: [number, number]; // pixels por segundo, de cima para baixo
  vx: [number, number];
  tam: [number, number];
}

/** O que anda no ar em cada região. */
const CLIMAS: Clima[][] = [
  [
    { forma: 'luz', cores: ['#9ff0c8'], n: 14, vy: [-13, -4], vx: [-4, 4], tam: [2, 6] },
    { forma: 'gota', cores: ['#bfeee2'], n: 3, vy: [430, 560], vx: [0, 0], tam: [1.2, 1.8] },
  ],
  [
    { forma: 'luz', cores: ['#ffd9a0', '#ffb3c8'], n: 24, vy: [-7, 5], vx: [-9, 9], tam: [2, 6] },
    { forma: 'folha', cores: ['#c2456b', '#8f2f56'], n: 6, vy: [16, 34], vx: [-14, 10], tam: [3.5, 6] },
  ],
  [
    { forma: 'luz', cores: ['#ffe58a', '#d8f08a'], n: 14, vy: [-9, 4], vx: [-8, 8], tam: [2, 5] },
    { forma: 'folha', cores: ['#8fa83e', '#c9a23a', '#6b8430'], n: 7, vy: [20, 42], vx: [-18, 14], tam: [4, 8] },
    { forma: 'papel', cores: ['#f3e8c0'], n: 3, vy: [14, 28], vx: [-12, 12], tam: [6, 10] },
  ],
  [{ forma: 'luz', cores: ['#ffb13f', '#ff7a2e', '#ffd98a'], n: 40, vy: [-120, -35], vx: [-16, 22], tam: [1.5, 5] }],
  [
    { forma: 'luz', cores: ['#ffffff', '#c9e8ff'], n: 16, vy: [-6, 6], vx: [14, 40], tam: [2, 6] },
    { forma: 'caco', cores: ['#7d6fae', '#a598cf'], n: 6, vy: [-16, -6], vx: [-5, 5], tam: [4, 9] },
  ],
  [
    { forma: 'luz', cores: ['#ffe2b8', '#9fe8d4'], n: 16, vy: [-5, 5], vx: [-6, 6], tam: [2, 5] },
    { forma: 'caco', cores: ['#b27a43', '#d9b06a'], n: 6, vy: [10, 24], vx: [-5, 5], tam: [2.5, 5] },
  ],
  [
    { forma: 'bolha', cores: ['#dff8ff'], n: 13, vy: [-70, -26], vx: [-5, 5], tam: [2, 7] },
    { forma: 'luz', cores: ['#8fd8ff', '#c9f4ff'], n: 12, vy: [-6, 6], vx: [-10, 10], tam: [2, 5] },
  ],
  [
    { forma: 'linha', cores: ['#d8465a', '#ff8f98'], n: 9, vy: [-26, -8], vx: [-10, 10], tam: [8, 18] },
    { forma: 'luz', cores: ['#ffffff', '#f0d8f0'], n: 14, vy: [-9, 3], vx: [-6, 6], tam: [2, 5] },
  ],
  [
    { forma: 'luz', cores: ['#fff3d0', '#ffd9a0'], n: 20, vy: [-8, 4], vx: [4, 18], tam: [2, 6] },
    { forma: 'papel', cores: ['#ffffff', '#ffe9d6'], n: 4, vy: [10, 26], vx: [12, 34], tam: [4, 8] },
  ],
];

const entre = ([a, b]: [number, number]) => a + Math.random() * (b - a);

export class Particulas {
  private lista: P[] = [];
  private tracos: Traco[] = [];
  private parado = 0;
  private limpa = false;
  private brilhos = new Map<string, HTMLCanvasElement>();
  private ctx: CanvasRenderingContext2D | null;
  private w = 0;
  private h = 0;
  leve = false;
  regiao = 0;

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d');
  }

  redimensionar(w: number, h: number): void {
    const dpr = Math.min(this.leve ? 1 : 1.5, window.devicePixelRatio || 1);
    this.w = w;
    this.h = h;
    this.canvas.width = Math.max(1, Math.round(w * dpr));
    this.canvas.height = Math.max(1, Math.round(h * dpr));
    this.limpa = false;
    this.ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  get vazia(): boolean {
    return this.lista.length === 0;
  }

  /** Mancha de luz pronta: desenhar imagem é muito mais barato que borrar a cada quadro. */
  private brilho(cor: string): HTMLCanvasElement {
    let c = this.brilhos.get(cor);
    if (!c) {
      c = document.createElement('canvas');
      c.width = c.height = 32;
      const g = c.getContext('2d')!;
      const r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      r.addColorStop(0, '#ffffff');
      r.addColorStop(0.25, cor);
      r.addColorStop(1, `${cor}00`);
      g.fillStyle = r;
      g.fillRect(0, 0, 32, 32);
      this.brilhos.set(cor, c);
    }
    return c;
  }

  private por(p: P): void {
    if (this.lista.length >= (this.leve ? 24 : 210)) {
      p.aoChegar?.();
      return;
    }
    this.lista.push(p);
  }

  /** Segura tudo por um instante: o peso do golpe. */
  congelar(ms: number): void {
    if (!this.leve) this.parado = Math.max(this.parado, ms / 1000);
  }

  private tracar(t: Omit<Traco, 'total'>): void {
    if (this.tracos.length < (this.leve ? 3 : 26)) this.tracos.push({ ...t, total: t.vida });
  }

  /** Meia-lua da lâmina. */
  corte(x: number, y: number, ang: number, tam: number, cor: string): void {
    this.tracar({ tipo: 'corte', x, y, ang, tam, cor, vida: 0.2 });
  }

  risco(x: number, y: number, ang: number, tam: number, cor: string): void {
    this.tracar({ tipo: 'risco', x, y, ang, tam, cor, vida: 0.24 });
  }

  onda(x: number, y: number, raio: number, cor: string, vida: number): void {
    this.tracar({ tipo: 'onda', x, y, ang: 0, tam: raio, cor, vida });
  }

  /** Três riscos paralelos. */
  garras(x: number, y: number, tam: number, cor: string): void {
    for (let i = -1; i < 2; i++) this.tracar({ tipo: 'risco', x: x + i * tam * 0.3, y, ang: 1.9, tam, cor, vida: 0.26 });
  }

  /** Faíscas que saem para o lado do golpe. */
  faiscas(x: number, y: number, cor: string, n: number, lado: number): void {
    for (let i = 0; i < (this.leve ? 1 : n); i++) {
      const vida = 0.25 + Math.random() * 0.25;
      this.por({ tipo: 'luz', x, y, vx: lado * (90 + Math.random() * 230), vy: -160 + Math.random() * 230, vida, total: vida, tam: 3 + Math.random() * 4, cor });
    }
  }

  /** Pedaços do monstro, que caem. */
  cacos(x: number, y: number, cor: string, n: number): void {
    for (let i = 0; i < (this.leve ? 0 : n); i++) {
      const vida = 0.6 + Math.random() * 0.5;
      this.por({ tipo: 'caco', x: x + (Math.random() - 0.5) * 80, y: y + (Math.random() - 0.5) * 80, vx: (Math.random() - 0.5) * 420, vy: -120 - Math.random() * 300, vida, total: vida, tam: 5 + Math.random() * 8, cor, fase: Math.random() * 6 });
    }
  }

  disparo(x: number, y: number, ax: number, ay: number, cor: string, desenho: 'flecha' | 'caco' | 'luz', aoChegar: () => void): void {
    const dur = desenho === 'flecha' ? 0.15 : 0.22;
    this.por({ tipo: 'golpe', desenho, x, y, vx: (ax - x) / dur, vy: (ay - y) / dur, vida: dur, total: dur, tam: 9, cor, aoChegar });
  }

  golpe(x: number, y: number, ax: number, ay: number, cor: string, aoChegar: () => void): void {
    const dur = 0.24;
    this.por({ tipo: 'golpe', x, y, vx: (ax - x) / dur, vy: (ay - y) / dur, vida: dur, total: dur, tam: 9, cor, aoChegar });
  }

  explosao(x: number, y: number, cor: string, n: number, forca = 1): void {
    // com muita luz já na tela, a nova sai menor: o monstro nunca some atrás do clarão
    const folga = Math.max(n >= 40 ? 0.55 : 0.15, 1 - this.lista.length / 55);
    const quantas = this.leve ? Math.ceil(n / 5) : Math.ceil(n * folga);
    for (let i = 0; i < quantas; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = (60 + Math.random() * 170) * forca;
      const vida = 0.3 + Math.random() * 0.45;
      const r = (8 + Math.random() * 22) * forca;
      this.por({ tipo: 'luz', x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, vida, total: vida, tam: 3 + Math.random() * 6, cor });
    }
  }

  moedas(x: number, y: number, alvo: { x: number; y: number }, n: number): void {
    for (let i = 0; i < (this.leve ? Math.min(2, n) : n); i++) {
      const vida = 0.7 + Math.random() * 0.35;
      this.por({ tipo: 'moeda', x, y, vx: (Math.random() - 0.5) * 220, vy: -80 - Math.random() * 120, vida, total: vida, tam: 5 + Math.random() * 3, cor: '#e0b25c', alvo });
    }
  }

  /** Repõe o que anda no ar, aos poucos, até a quantidade da região. */
  private soprarClima(): void {
    CLIMAS[this.regiao]?.forEach((c, i) => {
      const id = `${this.regiao}-${i}`;
      if (this.lista.reduce((n, p) => n + (p.cor.endsWith(id) ? 1 : 0), 0) >= c.n || Math.random() > 0.25) return;
      const vy = entre(c.vy);
      // as rápidas atravessam a tela; as lentas nascem em qualquer lugar
      const rapida = Math.abs(vy) > 100;
      const vida = rapida ? (this.h * 1.1) / Math.abs(vy) : 5 + Math.random() * 5;
      const y = rapida && vy > 0 ? 0 : vy < -30 ? this.h * (0.6 + Math.random() * 0.4) : this.h * (0.15 + Math.random() * 0.65);
      this.lista.push({ tipo: 'clima', forma: c.forma, x: Math.random() * this.w, y, vx: entre(c.vx), vy, vida, total: vida, tam: entre(c.tam), cor: `${c.cores[Math.floor(Math.random() * c.cores.length)]}|${id}`, fase: Math.random() * 6 });
    });
  }

  private desenharClima(g: CanvasRenderingContext2D, p: P, f: number, dt: number): void {
    const cor = p.cor.slice(0, 7);
    const giro = (p.fase ?? 0) + p.vida * 1.3;
    p.x += (p.vx + (p.forma === 'luz' || p.forma === 'gota' ? 0 : Math.sin(giro) * 22)) * dt;
    p.y += p.vy * dt;
    g.globalAlpha = p.forma === 'gota' ? 0.45 : Math.sin(f * Math.PI) * (p.forma === 'luz' ? 0.7 : 0.85);
    if (p.forma === 'luz') {
      g.drawImage(this.brilho(cor), p.x - p.tam, p.y - p.tam, p.tam * 2, p.tam * 2);
      return;
    }
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = cor;
    g.save();
    g.translate(p.x, p.y);
    if (p.forma === 'gota') g.fillRect(-p.tam / 2, 0, p.tam, p.tam * 9);
    else if (p.forma === 'bolha') {
      g.strokeStyle = cor;
      g.lineWidth = 1.2;
      g.beginPath();
      g.arc(0, 0, p.tam, 0, Math.PI * 2);
      g.moveTo(-p.tam * 0.2, -p.tam * 0.6);
      g.arc(0, 0, p.tam * 0.62, -1.9, -2.9, true);
      g.stroke();
    } else if (p.forma === 'linha') {
      // um fio solto da costura, ondulando
      g.rotate(giro * 0.3);
      g.strokeStyle = cor;
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(-p.tam, 0);
      g.bezierCurveTo(-p.tam * 0.3, -p.tam * Math.sin(giro), p.tam * 0.3, p.tam * Math.sin(giro), p.tam, 0);
      g.stroke();
    } else {
      g.rotate(giro * (p.forma === 'caco' ? 0.4 : 0.8));
      g.scale(1, p.forma === 'caco' ? 1 : Math.max(0.15, Math.abs(Math.cos(giro * 1.4))));
      g.beginPath();
      if (p.forma === 'papel') g.rect(-p.tam, -p.tam * 0.7, p.tam * 2, p.tam * 1.4);
      else if (p.forma === 'caco') {
        g.moveTo(-p.tam, -p.tam * 0.4);
        g.lineTo(p.tam * 0.8, -p.tam * 0.6);
        g.lineTo(p.tam * 0.5, p.tam * 0.6);
        g.lineTo(-p.tam * 0.6, p.tam * 0.5);
      } else g.ellipse(0, 0, p.tam, p.tam * 0.5, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
    g.globalCompositeOperation = 'lighter';
  }

  quadro(dt: number): void {
    const g = this.ctx;
    if (!g) return;
    if (this.parado > 0) {
      this.parado -= dt;
      return;
    }
    const nada = this.leve && this.lista.length === 0 && this.tracos.length === 0;
    if (nada && this.limpa) return;
    this.limpa = nada;
    g.clearRect(0, 0, this.w, this.h);
    if (!this.leve) this.soprarClima();
    g.globalCompositeOperation = 'lighter';
    const vivas: P[] = [];
    for (const p of this.lista) {
      p.vida -= dt;
      if (p.vida <= 0) {
        p.aoChegar?.();
        continue;
      }
      const f = p.vida / p.total;
      if (p.forma) {
        this.desenharClima(g, p, f, dt);
        vivas.push(p);
        continue;
      }
      if (p.tipo === 'moeda' && p.alvo) {
        const k = 1 - f;
        p.vx += (p.alvo.x - p.x) * k * dt * 60;
        p.vy += (p.alvo.y - p.y) * k * dt * 60;
        p.vx *= 0.9;
        p.vy *= 0.9;
      } else if (p.tipo === 'caco') {
        p.vy += 900 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        this.desenharCaco(g, p, f);
        vivas.push(p);
        continue;
      } else if (p.tipo === 'luz') {
        p.vx *= 0.97;
        p.vy = p.vy * 0.97 - 60 * dt;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const t = p.tipo === 'golpe' ? p.tam * 2 : p.tam * 2 * (0.4 + f * 0.6);
      g.globalAlpha = Math.min(1, f * 1.8);
      const b = this.brilho(p.cor);
      g.drawImage(b, p.x - t, p.y - t, t * 2, t * 2);
      if (p.desenho === 'flecha' || p.desenho === 'caco') this.desenharDisparo(g, p);
      if (p.tipo === 'golpe' && !this.leve) {
        for (let i = 1; i < 4; i++) {
          g.globalAlpha = 0.5 / i;
          g.drawImage(b, p.x - p.vx * 0.014 * i - t * 0.7, p.y - p.vy * 0.014 * i - t * 0.7, t * 1.4, t * 1.4);
        }
      }
      vivas.push(p);
    }
    this.desenharTracos(g, dt);
    g.globalAlpha = 1;
    this.lista = vivas;
  }

  private desenharCaco(g: CanvasRenderingContext2D, p: P, f: number): void {
    g.save();
    g.globalAlpha = Math.min(1, f * 2);
    g.fillStyle = p.cor;
    g.translate(p.x, p.y);
    g.rotate((p.fase ?? 0) + f * 9);
    g.beginPath();
    g.moveTo(-p.tam, -p.tam * 0.3);
    g.lineTo(p.tam * 0.7, -p.tam * 0.6);
    g.lineTo(p.tam * 0.2, p.tam * 0.8);
    g.fill();
    g.restore();
  }

  private desenharDisparo(g: CanvasRenderingContext2D, p: P): void {
    const a = Math.atan2(p.vy, p.vx);
    const n = p.desenho === 'flecha' ? 34 : 20;
    g.save();
    g.translate(p.x, p.y);
    g.rotate(a);
    g.globalAlpha = 1;
    g.fillStyle = '#fffbe8';
    g.beginPath();
    g.moveTo(8, 0);
    g.lineTo(p.desenho === 'flecha' ? -4 : -8, p.desenho === 'flecha' ? -5 : -7);
    g.lineTo(-n, 0);
    g.lineTo(p.desenho === 'flecha' ? -4 : -8, p.desenho === 'flecha' ? 5 : 7);
    g.fill();
    g.restore();
  }

  private desenharTracos(g: CanvasRenderingContext2D, dt: number): void {
    this.tracos = this.tracos.filter((t) => (t.vida -= dt) > 0);
    for (const t of this.tracos) {
      const f = t.vida / t.total;
      const k = 1 - f;
      g.save();
      g.translate(t.x, t.y);
      g.rotate(t.ang);
      g.globalAlpha = Math.min(1, f * 1.6);
      if (t.tipo === 'onda') {
        g.strokeStyle = t.cor;
        // as ondas pequenas são finas: grossas, passavam pelo anel do compasso
        const pequena = t.tam < 70;
        if (pequena) g.globalAlpha *= 0.6;
        g.lineWidth = pequena ? 1 + 3 * f : 2 + 9 * f;
        g.beginPath();
        g.arc(0, 0, Math.max(0, t.tam * (0.25 + 0.75 * (1 - f * f))), 0, Math.PI * 2);
        g.stroke();
      } else if (t.tipo === 'risco') {
        const c = t.tam * (0.3 + 0.7 * k);
        g.fillStyle = t.cor;
        g.beginPath();
        g.moveTo(-c * 0.5 * f, 0);
        g.lineTo(c * 0.1, -4.5 * f);
        g.lineTo(c * 0.6, 0);
        g.lineTo(c * 0.1, 4.5 * f);
        g.fill();
      } else {
        // a lâmina varre o arco e afina
        const de = -1.25 + k * 0.5;
        const ate = -1.25 + 2.5 * Math.min(1, k * 2.4 + 0.25);
        const passo = (cor: string, largura: number) => {
          g.fillStyle = cor;
          g.beginPath();
          g.arc(0, 0, t.tam, de, ate);
          g.arc(t.tam * 0.28 * largura, 0, t.tam * (1 - 0.16 * largura), ate, de, true);
          g.fill();
        };
        passo(t.cor, 1.5 * f + 0.3);
        passo('#ffffff', 0.7 * f);
      }
      g.restore();
    }
  }
}
