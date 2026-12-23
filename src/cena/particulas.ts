/** Partículas de luz em canvas: golpes, ecos soltos, moedas e poeira no ar. */
type Tipo = 'clima' | 'luz' | 'moeda' | 'golpe';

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
}

type Forma = 'luz' | 'folha' | 'papel' | 'gota' | 'caco';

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
];

const entre = ([a, b]: [number, number]) => a + Math.random() * (b - a);

export class Particulas {
  private lista: P[] = [];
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

  golpe(x: number, y: number, ax: number, ay: number, cor: string, aoChegar: () => void): void {
    const dur = 0.24;
    this.por({ tipo: 'golpe', x, y, vx: (ax - x) / dur, vy: (ay - y) / dur, vida: dur, total: dur, tam: 9, cor, aoChegar });
  }

  explosao(x: number, y: number, cor: string, n: number, forca = 1): void {
    for (let i = 0; i < (this.leve ? Math.ceil(n / 5) : n); i++) {
      const a = Math.random() * Math.PI * 2;
      const v = (40 + Math.random() * 150) * forca;
      const vida = 0.5 + Math.random() * 0.6;
      this.por({ tipo: 'luz', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, vida, total: vida, tam: 4 + Math.random() * 8, cor });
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
    else {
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
      if (p.tipo === 'golpe' && !this.leve) {
        for (let i = 1; i < 4; i++) {
          g.globalAlpha = 0.5 / i;
          g.drawImage(b, p.x - p.vx * 0.014 * i - t * 0.7, p.y - p.vy * 0.014 * i - t * 0.7, t * 1.4, t * 1.4);
        }
      }
      vivas.push(p);
    }
    g.globalAlpha = 1;
    this.lista = vivas;
  }
}
