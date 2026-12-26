// Desenha o cartão da subida: uma imagem para mandar, feita só com a arte do próprio jogo.
import { SEM_LINKS } from '../loja';
import { arte } from '../arte';
import { nomeDaArte } from '../components/Retrato';
import { ICONES, type NomeIcone } from '../game/data/icones';
import { IDS_HEROIS } from '../game/data/herois';
import { REFRAO_POR_ID } from '../game/data/refroes';
import { temaDoAndar } from '../game/monstros';
import { nomeDaTorre, semanaAtual, torreDaSemana } from '../game/semana';
import type { ClasseId, GameState, HeroiId, ReliquiaId } from '../game/types';
import { datasDaSemana } from './datas';

export type TipoCartao = 'subida' | 'semana';

const W = 1080;
const H = 1350;
const TITULO = "'Grenze Gotisch', Georgia, serif";
const CORPO = "'Alegreya Sans', sans-serif";
const CLARO = '#f3ead7';

interface Dados {
  andar: number;
  acima: string; // linha sobre o número
  abaixo: string; // linha sob o número
  grupo: { heroi: HeroiId; classe: ClasseId | ''; instrumento?: boolean }[];
  selos: { icone: NomeIcone; nome: string }[];
  reliquias: ReliquiaId[];
}

function dadosDoCartao(s: GameState, tipo: TipoCartao, semana: number): Dados {
  const quem = s.praca.nome;
  if (tipo === 'semana') {
    const t = torreDaSemana(semana);
    const { melhor, metas } = semanaAtual(s, semana);
    return {
      andar: Math.max(t.andar, melhor),
      acima: quem ? `${quem} na torre da semana: andar` : 'Torre da semana: andar',
      abaixo: `${Math.max(0, melhor - t.andar)} andares em 10 minutos, ${metas} de ${t.metas.length} metas`,
      grupo: t.herois.map((heroi) => ({ heroi, classe: t.classes[heroi] })),
      selos: [],
      reliquias: t.reliquias,
    };
  }
  const andar = s.andarMax;
  const recorde = Math.max(andar, s.estatisticas.andarMaxHistorico);
  return {
    andar,
    acima: quem ? `${quem} chegou ao andar` : 'Meu grupo chegou ao andar',
    abaixo: andar >= recorde ? `${temaDoAndar(andar).nome}, o meu recorde` : `${temaDoAndar(andar).nome}. Recorde: andar ${recorde}`,
    grupo: IDS_HEROIS.filter((id) => s.herois[id].nivel > 0).map((heroi) => ({ heroi, classe: s.classes.caminho[heroi], instrumento: s.instrumentos.niveis[heroi] > 0 })),
    selos: s.refroes.meus.map((id) => ({ icone: REFRAO_POR_ID[id].icone, nome: REFRAO_POR_ID[id].nome })),
    reliquias: s.reliquias.usando,
  };
}

async function imagem(src: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}

const icone = (nome: NomeIcone, cor: string) => imagem(`data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 24 24" fill="none" stroke="${cor}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONES[nome]}</svg>`)}`);

/** Diminui a letra até a linha caber. */
function linha(c: CanvasRenderingContext2D, texto: string, x: number, y: number, peso: number, tam: number, fonte: string, max: number): void {
  do c.font = `${peso} ${tam}px ${fonte}`;
  while (c.measureText(texto).width > max && --tam > 20);
  c.fillText(texto, x, y);
}

/** Devolve a imagem como endereço `data:`, que a página de teste também aceita mostrar. */
export async function desenharCartao(s: GameState, tipo: TipoCartao, semana: number): Promise<string> {
  const d = dadosDoCartao(s, tipo, semana);
  const regiao = temaDoAndar(d.andar).indice;
  const [fundo, frente, figuras, selos, reliquias] = await Promise.all([
    imagem(arte(`fundo${regiao}r`)),
    imagem(arte(`frente${regiao}r`)),
    Promise.all(d.grupo.map((g) => imagem(arte(nomeDaArte('heroi', g.heroi, g.classe, g.instrumento))))),
    Promise.all(d.selos.map((x) => icone(x.icone, '#9ff0c8'))),
    Promise.all(d.reliquias.map((id) => imagem(arte(`reliquia-${id}`)))),
    document.fonts.load(`600 200px ${TITULO}`, '0123456789Torre'),
    document.fonts.load(`700 40px ${CORPO}`, 'andar'),
    document.fonts.load(`800 40px ${CORPO}`, 'andar'),
  ]);
  const tela = document.createElement('canvas');
  tela.width = W;
  tela.height = H;
  const c = tela.getContext('2d')!;
  // a cena desce até o pé do cartão, com o chão atrás do grupo
  const altura = (W / fundo.naturalWidth) * fundo.naturalHeight;
  const CHAO = 1110;
  const topo = CHAO - altura * 0.952;
  c.fillStyle = '#0a1a1d';
  c.fillRect(0, 0, W, H);
  c.drawImage(fundo, 0, topo, W, altura);
  c.drawImage(frente, 0, topo, W, altura);

  const ceu = c.createLinearGradient(0, 0, 0, 760);
  ceu.addColorStop(0, 'rgba(6, 18, 21, 0.94)');
  ceu.addColorStop(0.62, 'rgba(6, 18, 21, 0.72)');
  ceu.addColorStop(1, 'rgba(6, 18, 21, 0)');
  c.fillStyle = ceu;
  c.fillRect(0, 0, W, 760);

  // o grupo, em pé na borda da cena
  const passo = Math.min(168, 960 / Math.max(1, figuras.length));
  const tam = 250;
  figuras.forEach((f, i) => {
    const x = W / 2 + (i - (figuras.length - 1) / 2) * passo;
    c.save();
    c.shadowColor = 'rgba(159, 240, 200, 0.55)';
    c.shadowBlur = 26;
    c.drawImage(f, x - tam / 2, CHAO - tam * 0.953, tam, tam);
    c.restore();
  });

  // faixa de baixo
  c.fillStyle = '#0a1a1d';
  c.fillRect(0, CHAO + 8, W, H - CHAO - 8);

  c.textAlign = 'center';
  c.fillStyle = CLARO;
  linha(c, d.acima, W / 2, 128, 700, 52, CORPO, 940);
  c.save();
  c.shadowColor = 'rgba(159, 240, 200, 0.7)';
  c.shadowBlur = 60;
  c.fillStyle = '#d8ffec';
  linha(c, String(d.andar), W / 2, 420, 600, 360, TITULO, 960);
  c.restore();
  c.fillStyle = CLARO;
  if (tipo === 'semana') {
    linha(c, `${nomeDaTorre(torreDaSemana(semana))}, ${datasDaSemana(semana)}`, W / 2, 508, 800, 44, CORPO, 960);
    linha(c, d.abaixo, W / 2, 566, 700, 40, CORPO, 960);
  } else linha(c, d.abaixo, W / 2, 508, 700, 44, CORPO, 960);

  // refrões desta subida e relíquias que o grupo leva
  const pecas = [...selos.map((img) => ({ img, t: 52, fundo: '#1a3639' })), ...reliquias.map((img) => ({ img, t: 84, fundo: '#38231a' }))];
  const vao = 104;
  pecas.forEach((p, i) => {
    const x = W / 2 + (i - (pecas.length - 1) / 2) * vao;
    const y = 1186;
    c.fillStyle = p.fundo;
    c.beginPath();
    c.arc(x, y, 46, 0, Math.PI * 2);
    c.fill();
    c.drawImage(p.img, x - p.t / 2, y - p.t / 2, p.t, p.t);
  });

  c.textAlign = 'left';
  c.fillStyle = CLARO;
  c.font = `600 60px ${TITULO}`;
  c.fillText('Torre dos Ecos', 60, 1308);
  c.textAlign = 'right';
  c.fillStyle = '#9ff0c8';
  c.font = `700 30px ${CORPO}`;
  if (!SEM_LINKS) c.fillText('nhalves.github.io/torre-dos-ecos', W - 60, 1304);
  return tela.toDataURL('image/jpeg', 0.9);
}

export async function arquivoDoCartao(endereco: string): Promise<File> {
  const bin = atob(endereco.split(',')[1]);
  return new File([Uint8Array.from(bin, (x) => x.charCodeAt(0))], 'torre-dos-ecos.jpg', { type: 'image/jpeg' });
}
