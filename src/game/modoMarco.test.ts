import { describe, expect, it } from 'vitest';
import { comprarConstrucao, ofertaConstrucao } from './acampamento';
import { MARCOS_HEROI } from './config';
import { criarEstadoInicial } from './estado';
import { comprarNiveisHeroi, ofertaHeroi } from './herois';

const estado = (nivel: number, ouro: number) => {
  const s = criarEstadoInicial(0);
  s.herois.bruna.nivel = nivel;
  s.ouro = ouro;
  return s;
};

describe('comprar até dobrar', () => {
  it('leva o herói exatamente ao próximo marco', () => {
    const s = estado(12, 1e9);
    expect(ofertaHeroi(s, 'bruna', 'marco').quantidade).toBe(13);
    expect(comprarNiveisHeroi(s, 'bruna', 'marco').herois.bruna.nivel).toBe(25);
  });
  it('sem ouro para chegar lá, mostra o preço e não compra nada', () => {
    const s = estado(12, 100);
    expect(ofertaHeroi(s, 'bruna', 'marco')).toMatchObject({ quantidade: 13, podeComprar: false });
    expect(comprarNiveisHeroi(s, 'bruna', 'marco')).toBe(s);
  });
  it('quem ainda não entrou é recrutado, e depois do último marco vale um nível', () => {
    expect(ofertaHeroi(estado(0, 1e9), 'bruna', 'marco').quantidade).toBe(1);
    expect(ofertaHeroi(estado(MARCOS_HEROI[MARCOS_HEROI.length - 1], 1), 'bruna', 'marco').quantidade).toBe(1);
  });
  it('vale também na Vila', () => {
    const s = estado(1, 1e12);
    s.construcoes.fogueira = 3;
    expect(ofertaConstrucao(s, 'fogueira', 'marco').quantidade).toBe(22);
    expect(comprarConstrucao(s, 'fogueira', 'marco').construcoes.fogueira).toBe(25);
  });
});
