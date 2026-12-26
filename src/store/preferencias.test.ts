import { describe, expect, it } from 'vitest';
import { lerPreferencias } from './preferencias';

const padrao = { textoGrande: false, telaAcesa: false, modoCompra: 1 };

describe('preferências do aparelho', () => {
  it('guarda e lê de volta', () => {
    const p = { textoGrande: true, telaAcesa: true, modoCompra: 'marco' as const };
    expect(lerPreferencias(JSON.stringify(p))).toEqual(p);
  });
  it('texto vazio, estragado ou de outro formato vira o padrão', () => {
    for (const t of [null, '', '{', 'null', '[]', '7', '{"modoCompra":999,"textoGrande":"sim"}']) expect(lerPreferencias(t)).toEqual(padrao);
  });
});
