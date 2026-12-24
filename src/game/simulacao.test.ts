import { describe, expect, it } from 'vitest';
import { criarEstadoInicial } from './estado';
import { prestigiar } from './prestigio';
import { simular } from './simulacao';

// Simulação headless de um jogador ativo (0 ou 2 toques/s), compra o que o botão "Melhor compra" sugere,
// equipa os melhores itens, desafia o chefe de novo quando fica mais forte e ecoa no andar 35.
// Metas: andar 30 em 25–50 min na 1ª run. Até a 2.8 o piso era 30 min, medido em 3 sementes que saíam lentas: com 16,
// a mediana da própria 2.8 é 27,5 min (os refrões da 3.0 dão 26,9). Até a 2.1 a simulação usava um comprador próprio, mais lento que o botão
// do jogo (45 min contra 35 min com as mesmas regras). Da 2ª em diante o eco da subida anterior
// refaz o caminho em poucos minutos (etapa 5), sem pular andares.
// Os drops são aleatórios, então usamos a mediana de 10 simulações (2 ritmos de toque × 5 sementes).

function mediana(v: number[]): number {
  const o = [...v].sort((a, b) => a - b);
  return o[Math.floor(o.length / 2)];
}

describe('balanceamento (simulação headless)', () => {
  it('ritmo das duas primeiras runs fica perto da meta', () => {
    const op = { segundosMax: 3 * 3600, marcos: [10, 30, 50], pararNoAndar: 35 };
    const linhas: Record<string, Record<string, number | string>> = {};
    const run1_10: number[] = [];
    const run1_30: number[] = [];
    const run2_10: number[] = [];
    const run2_30: number[] = [];
    for (const toquesPorSegundo of [0, 2]) for (const semente of [7, 42, 99, 123, 444]) {
      const r1 = simular(criarEstadoInicial(0), { ...op, toquesPorSegundo, semente });
      const r2 = simular(prestigiar(r1.estado, 0), { ...op, toquesPorSegundo, semente });
      const m = (s: number | null) => (s === null ? Infinity : s / 60);
      run1_10.push(m(r1.tempos[10]));
      run1_30.push(m(r1.tempos[30]));
      run2_10.push(m(r2.tempos[10]));
      run2_30.push(m(r2.tempos[30]));
      linhas[`${toquesPorSegundo} toque/s, semente ${semente}`] = {
        'run1 andar10 (min)': m(r1.tempos[10]).toFixed(1),
        'run1 andar30 (min)': m(r1.tempos[30]).toFixed(1),
        'run1 andar35 (min)': (r1.segundos / 60).toFixed(1),
        'run2 andar10 (min)': m(r2.tempos[10]).toFixed(1),
        'run2 andar30 (min)': m(r2.tempos[30]).toFixed(1),
      };
    }
    console.table(linhas);
    console.log(`Mediana: 1ª run andar 30 em ${mediana(run1_30).toFixed(1)} min · 2ª run andar 30 em ${mediana(run2_30).toFixed(1)} min`);
    expect(mediana(run1_10)).toBeLessThan(8);
    expect(mediana(run1_30)).toBeGreaterThanOrEqual(25);
    expect(mediana(run1_30)).toBeLessThanOrEqual(50);
    expect(mediana(run2_10)).toBeLessThan(mediana(run1_10));
    // com 16 sementes: 2,7 min na 2.8 e 2,5 com os refrões, de 1,1 (Dois degraus corta metade dos monstros) a 3,1
    expect(mediana(run2_30)).toBeGreaterThanOrEqual(1);
    expect(mediana(run2_30)).toBeLessThanOrEqual(32);
  }, 120_000);
});
