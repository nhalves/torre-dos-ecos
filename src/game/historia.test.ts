import { describe, expect, it } from 'vitest';
import { CENAS } from './data/regente';
import { CENAS_DA_ESTRADA } from './data/cenas-estrada';
import { CENAS_DA_MANHA } from './data/manha';
import { MARCOS } from './data/marcos';
import { CENAS_DO_AVESSO, CENAS_DOS_CONCERTOS } from './data/minuto';
import { PALAVRAS, palavrasConhecidas } from './data/palavras';
import { CENAS_DO_TEATRO } from './data/teatro';
import { criarEstadoInicial } from './estado';
import { historiaAteAqui, ultimoMarco } from './historia';

const com = (cenas: string[]) => ({ ...criarEstadoInicial(0), cenas });

describe('a história até aqui', () => {
  it('todo marco é uma cena que existe', () => {
    const cenas = [CENAS, CENAS_DO_AVESSO, CENAS_DOS_CONCERTOS, CENAS_DO_TEATRO, CENAS_DA_ESTRADA, CENAS_DA_MANHA].flat().map((c) => c.id);
    expect(MARCOS.map((m) => m.id).filter((id) => ![...cenas, 'abertura', 'final', 'minuto', 'festa'].includes(id))).toEqual([]);
  });

  it('conta só o que a pessoa já viu, na ordem da história', () => {
    expect(historiaAteAqui(com([])).map((m) => m.id)).toEqual(['abertura']);
    expect(historiaAteAqui(com(['baile', 'voz', 'abertura'])).map((m) => m.id)).toEqual(['abertura', 'voz', 'baile']);
  });

  it('lembra o último marco, mesmo com cenas guardadas fora de ordem', () => {
    expect(ultimoMarco(com([]))).toBeNull();
    expect(ultimoMarco(com(['voz', 'insonia', 'abertura', 'final', 'cena-que-nao-existe']))?.id).toBe('insonia');
  });
});

describe('palavras da torre', () => {
  it('entram na ordem em que aparecem, sem contar o que vem pela frente', () => {
    expect(PALAVRAS.map((p) => p.andar)).toEqual(PALAVRAS.map((p) => p.andar).sort((a, b) => a - b));
    expect(palavrasConhecidas(1).map((p) => p.nome)).toEqual(['Anel', 'Sequência', 'Fragmentos']);
    expect(palavrasConhecidas(9999)).toHaveLength(PALAVRAS.length);
  });
});
