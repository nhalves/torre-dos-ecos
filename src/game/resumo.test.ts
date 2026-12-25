import { describe, expect, it } from 'vitest';
import { criarEstadoInicial } from './estado';
import { listar } from '../idioma';
import { navegadorCurto, resumoDoTeste } from './resumo';

describe('resumo do teste', () => {
  it('conta a versão, o andar e o tempo, sem dado da pessoa', () => {
    const s = criarEstadoInicial(0);
    s.praca.nome = 'Segredo';
    s.estatisticas.tempoJogadoS = 3_900;
    const r = resumoDoTeste(s, '7.0', { largura: 390, altura: 844, navegador: 'Mozilla/5.0 (Linux; Android 15; Pixel) AppleWebKit/537.36 Chrome/143.0.0.0 Mobile Safari/537.36' });
    expect(r).toContain('Torre dos Ecos 7.0');
    expect(r).toContain('Played 1h05');
    expect(r).toContain('Chrome 143, Android 15');
    expect(r).not.toContain('Segredo');
    expect(r).not.toContain('Pixel');
  });

  it('reconhece os navegadores comuns', () => {
    expect(navegadorCurto('Mozilla/5.0 (Windows NT 10.0) Chrome/143.0 Safari/537.36 Edg/143.0')).toBe('Edge 143, Windows');
    expect(navegadorCurto('Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) Version/26.1 Safari/604.1')).toBe('Safari 26, iPhone OS 26');
    expect(navegadorCurto('')).toBe('?, ?');
  });

  it('junta nomes', () => {
    expect(listar([])).toBe('');
    expect(listar(['Kira'])).toBe('Kira');
    expect(listar(['Kira', 'Ícaro'])).toBe('Kira e Ícaro');
  });
});
