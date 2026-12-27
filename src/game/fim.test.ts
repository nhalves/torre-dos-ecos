import { describe, expect, it } from 'vitest';
import { iniciarInimigo } from './combate';
import { DANO_MAXIMO, FATOR_CUSTO_HEROI, OURO_FOLGA_CASAS, OURO_FOLGA_PASSO } from './config';
import { custoN, maxCompravel } from './custos';
import { BADALADAS, CENA_DA_FESTA, festejar } from './data/festa';
import { IDS_HEROIS } from './data/herois';
import { CENAS_DA_MANHA } from './data/manha';
import { criarEstadoInicial } from './estado';
import { comFolga, valorComFolga } from './folga';
import { calcularDPS } from './herois';
import { ouroInimigo } from './monstros';
import { desserializar, serializar } from './save';
import { tick } from './tick';

const meio = () => 0.5;

describe('a folga do ouro', () => {
  it('não muda nada abaixo de 1e250 e depois anda quatro vezes mais devagar', () => {
    expect(valorComFolga(3e40, 7)).toBe(3e40 * 7);
    expect(comFolga(OURO_FOLGA_CASAS)).toBe(OURO_FOLGA_CASAS);
    expect(comFolga(OURO_FOLGA_CASAS + 40)).toBe(OURO_FOLGA_CASAS + 40 / OURO_FOLGA_PASSO);
    // as partes juntas não cabem em um número, e mesmo assim o ouro existe
    expect(Math.log10(valorComFolga(1e300, 1e90))).toBeCloseTo(285);
  });

  it('o preço sobe sem salto e "máximo" compra tudo o que cabe', () => {
    const f = FATOR_CUSTO_HEROI;
    const vira = Math.ceil(OURO_FOLGA_CASAS / Math.log10(f));
    let antes = custoN(1, f, vira - 6, 1);
    for (let n = vira - 5; n < vira + 6; n++) {
      const agora = custoN(1, f, n, 1);
      expect(agora).toBeGreaterThan(antes);
      expect(agora / antes).toBeLessThan(f * 1.001);
      antes = agora;
    }
    for (const de of [0, vira - 40, vira, vira + 500]) {
      const ouro = custoN(1, f, de, 1) * 1e6;
      const n = maxCompravel(1, f, de, ouro);
      expect(custoN(1, f, de, n)).toBeLessThanOrEqual(ouro);
      expect(custoN(1, f, de, n + 1)).toBeGreaterThan(ouro);
      let soma = 0;
      for (let i = 0; i < 30; i++) soma += custoN(1, f, de + i, 1);
      expect(custoN(1, f, de, 30) / soma).toBeCloseTo(1, 6);
    }
  });

  it('o ouro guardado em um save antigo encolhe igual', () => {
    const dados = { ...JSON.parse(JSON.stringify(criarEstadoInicial(0))), versaoSave: 36, ouro: 1e300 };
    dados.estatisticas.ouroTotal = 1e290;
    dados.estatisticas.ouroNaRun = 500;
    dados.reliquias.porquinho = 1e254;
    const r = desserializar(JSON.stringify(dados), 0);
    if (!r.ok) throw new Error(r.motivo);
    expect(Math.log10(r.estado.ouro)).toBeCloseTo(262.5);
    expect(Math.log10(r.estado.estatisticas.ouroTotal)).toBeCloseTo(260);
    expect(r.estado.estatisticas.ouroNaRun).toBe(500);
    expect(Math.log10(r.estado.reliquias.porquinho)).toBeCloseTo(251);
    // e quem já está na versão nova não encolhe de novo
    const de = desserializar(serializar(r.estado), 0);
    expect(de.ok && de.estado.ouro).toBe(r.estado.ouro);
  });
});

describe('muito acima do fim', () => {
  it('um grupo forte demais para caber em um número continua vencendo', () => {
    let s = criarEstadoInicial(0);
    for (const id of IDS_HEROIS) s.herois[id].nivel = 40_000;
    s.ecos = 1e12;
    s.andarAtual = s.andarMax = s.estatisticas.andarMaxHistorico = 2561;
    s.portas.caminho = Array.from({ length: 200 }, () => ({ porta: '' as const, premio: false }));
    iniciarInimigo(s, meio);
    expect(calcularDPS(s)).toBe(DANO_MAXIMO);
    expect(ouroInimigo(s, 2561)).toBeGreaterThan(0);
    for (let i = 0; i < 600; i++) s = tick(s, 0.1, meio).estado;
    expect(s.andarAtual).toBeGreaterThan(2561);
  });
});

describe('a festa', () => {
  it('fecha a história na meia-noite, com doze pessoas diferentes na corda', () => {
    expect(CENAS_DA_MANHA.at(-1)?.id).toBe(CENA_DA_FESTA);
    expect(CENAS_DA_MANHA.every((c, i) => i === 0 || c.andar > CENAS_DA_MANHA[i - 1].andar)).toBe(true);
    expect(new Set(BADALADAS.map((b) => b.quem)).size).toBe(12);
    const s = criarEstadoInicial(0);
    for (const b of BADALADAS) expect(b.valor(s, 'sufixos')).not.toMatch(/NaN|undefined|∞/);
  });

  it('só acontece depois da conversa, e uma vez', () => {
    const s = criarEstadoInicial(0);
    expect(festejar(s)).toBe(s);
    const pronta = { ...s, cenas: [CENA_DA_FESTA] };
    const depois = festejar(pronta);
    expect(depois.cenas).toContain('festa');
    expect(festejar(depois)).toBe(depois);
  });
});
