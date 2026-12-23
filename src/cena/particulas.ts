/** Partículas de luz em canvas: golpes, ecos soltos, moedas e poeira no ar. */
type Tipo = 'poeira' | 'luz' | 'moeda' | 'golpe';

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
}

export class Particulas {
  private lista: P[] = [];
  private brilhos = new Map<string, HTMLCanvasElement>();
  private ctx: CanvasRenderingContext2D | null;
  private w = 0;
  private h = 0;
  leve = false;
  corPoeira = '#f4ffd9';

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
    if (this.lista.length >= (this.leve ? 24 : 170)) {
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

  quadro(dt: number): void {
    const g = this.ctx;
    if (!g) return;
    g.clearRect(0, 0, this.w, this.h);
    if (!this.leve && this.lista.reduce((n, p) => n + (p.tipo === 'poeira' ? 1 : 0), 0) < 18) {
      const vida = 4 + Math.random() * 5;
      this.lista.push({ tipo: 'poeira', x: Math.random() * this.w, y: this.h * (0.2 + Math.random() * 0.7), vx: (Math.random() - 0.5) * 8, vy: -4 - Math.random() * 9, vida, total: vida, tam: 2 + Math.random() * 4, cor: this.corPoeira });
    }
    g.globalCompositeOperation = 'lighter';
    const vivas: P[] = [];
    for (const p of this.lista) {
      p.vida -= dt;
      if (p.vida <= 0) {
        p.aoChegar?.();
        continue;
      }
      const f = p.vida / p.total;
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
      const t = p.tipo === 'golpe' ? p.tam * 2 : p.tam * 2 * (p.tipo === 'poeira' ? 1 : 0.4 + f * 0.6);
      g.globalAlpha = p.tipo === 'poeira' ? Math.sin(f * Math.PI) * 0.6 : Math.min(1, f * 1.8);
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
