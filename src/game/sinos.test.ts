import { describe, expect, it } from 'vitest';
import { ABERTURA_TEXTOS } from './data/abertura';
import { SINO_ANTES, SINO_DEPOIS_DELA, SINO_FALAS } from './data/sinos';
import { NOTICIAS } from './data/viagens';
import { finalVisto } from './desafios';
import { proximaDaViagem, proximaLembranca } from './expedicoes';
import { criarEstadoInicial } from './estado';
import { prestigiar } from './prestigio';
import { VERSAO_SAVE } from './config';
import { desserializar, serializar } from './save';
import { falaDoSino } from './sinos';

const T0 = 1_700_000_000_000;
/** Já tocou o Sino algumas vezes, numa subida comum: nenhuma ocasião especial cabe. */
const comum = () => {
  const s = criarEstadoInicial(T0);
  s.estatisticas.prestigios = 3;
  s.estatisticas.inicioRun = T0;
  s.andarMax = s.andarAtual = 60;
  s.estatisticas.andarMaxHistorico = 90;
  s.ecoAnterior.andar = 80;
  return s;
};

describe('falas do Sino', () => {
  it('cada fala tem um id só', () => {
    expect(new Set(SINO_FALAS.map((f) => f.id)).size).toBe(SINO_FALAS.length);
  });

  it('o primeiro toque tem a fala dele, e o toque guarda o que foi dito', () => {
    const s = comum();
    s.estatisticas.prestigios = 0;
    expect(falaDoSino(s, T0).id).toBe('primeira');
    const r = prestigiar(s, T0);
    expect(r.falasDoSino).toEqual(['primeira']);
    expect(prestigiar({ ...r, andarMax: 60, andarAtual: 60 }, T0).falasDoSino).toHaveLength(2);
  });

  it('numa subida comum as falas da fase vêm em ordem e só depois se repetem', () => {
    const s = comum();
    for (const f of SINO_ANTES) {
      expect(falaDoSino(s, T0).id).toBe(f.id);
      s.falasDoSino.push(f.id);
    }
    expect(SINO_ANTES.map((f) => f.id)).toContain(falaDoSino(s, T0).id);
  });

  it('a história muda o que ela diz', () => {
    const s = comum();
    s.cenas.push('verdade');
    expect(falaDoSino(s, T0).id).toBe(SINO_DEPOIS_DELA[0].id);
    s.vozes = 6;
    expect(falaDoSino(s, T0).id).toBe('final1');
    s.cenas.push('minuto');
    expect(falaDoSino(s, T0).id).toBe('minuto1');
  });

  it('subida longa e subida curta são notadas uma vez', () => {
    const s = comum();
    s.andarMax = 40;
    expect(falaDoSino(s, T0).id).toBe('curta');
    s.falasDoSino.push('curta');
    expect(falaDoSino(s, T0 + 13 * 3_600_000).id).toBe('longa');
    s.falasDoSino.push('longa');
    expect(falaDoSino(s, T0 + 13 * 3_600_000).id).toBe('antes1');
  });
});

describe('abertura e save', () => {
  it('jogo novo ainda não viu a abertura, e quem já jogava não é interrompido por ela', () => {
    const novo = criarEstadoInicial(T0);
    expect(novo.cenas).not.toContain('abertura');
    const velho = JSON.parse(serializar(comum()));
    velho.versaoSave = 20;
    delete velho.falasDoSino;
    const r = desserializar(JSON.stringify(velho), T0);
    expect(r.ok && r.estado).toMatchObject({ versaoSave: VERSAO_SAVE, cenas: ['abertura'], falasDoSino: [], andarMax: 60 });
  });

  it('nenhum quadro passa do que cabe na tela pequena', () => {
    for (const t of Object.values(ABERTURA_TEXTOS)) expect(t.length).toBeLessThan(170);
  });
});

describe('notícias de casa', () => {
  it('chegam uma por herói, só depois do final, e não mexem no bônus das lembranças', () => {
    const s = comum();
    s.lembrancas = ['bruna1', 'bruna2'];
    expect(proximaDaViagem(s, 'bruna')).toBeNull();
    s.vozes = 6;
    expect(finalVisto(s)).toBe(true);
    const n = proximaDaViagem(s, 'bruna');
    expect(NOTICIAS).toContain(n);
    s.lembrancas.push(n!.id);
    expect(proximaDaViagem(s, 'bruna')).toBeNull();
    expect(proximaLembranca(s, 'bruna')).toBeNull();
    expect(NOTICIAS).toHaveLength(6);
  });
});
