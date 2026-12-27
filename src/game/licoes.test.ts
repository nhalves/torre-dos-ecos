import { describe, expect, it } from 'vitest';
import { NOS_ECO } from './data/arvore';
import { criarEstadoInicial } from './estado';
import { equiparMelhores } from './equipar';
import { comecando, LICOES, licaoAtual, licoesLigadas, luzDaLicao, temPecaMelhor } from './licoes';
import { comprarNo, podeComprarNo } from './partitura';
import { desserializar, serializar } from './save';
import type { GameState, Item } from './types';

const base = (mudar: (s: GameState) => void = () => {}): GameState => {
  const s = criarEstadoInicial(0);
  s.estatisticas.toques = 10;
  s.estatisticas.niveisComprados = 5;
  s.estatisticas.perfeitos = 5;
  s.estatisticas.chefesDerrotados = 1;
  s.estatisticas.habilidadesUsadas = 1;
  s.ouro = 0;
  mudar(s);
  return s;
};
const espada: Item = { id: 'i1', nome: 'Espada de Ferro', slot: 'arma', raridade: 'comum', andar: 10, melhoria: 0, novo: true };

describe('lições da primeira subida', () => {
  it('os avisos comuns esperam até o andar 10, e só na primeira subida', () => {
    expect(comecando(base((s) => { s.andarMax = 9; }))).toBe(true);
    expect(comecando(base((s) => { s.andarMax = 10; }))).toBe(false);
    expect(comecando(base((s) => { s.andarMax = 3; s.estatisticas.prestigios = 1; }))).toBe(false);
  });

  it('começa pelo toque e passa para a primeira compra', () => {
    const s = criarEstadoInicial(0);
    expect(licaoAtual(s)).toBe('toque');
    s.estatisticas.toques = 3;
    s.ouro = 20;
    expect(licaoAtual(s)).toBe('nivel');
    expect(luzDaLicao(s)).toBe('melhor');
  });

  it('chama Ravi quando o ouro dá', () => {
    expect(licaoAtual(base((s) => { s.ouro = 250; }))).toBe('ravi');
    expect(licaoAtual(base((s) => { s.ouro = 249; }))).toBeNull();
  });

  it('oferece a peça até a pessoa vestir, e o botão resolve', () => {
    const s = base((e) => { e.inventario.push(espada); });
    expect(licaoAtual(s)).toBe('peca');
    const vestido = equiparMelhores(s);
    expect(temPecaMelhor(vestido)).toBe(false);
    expect(licaoAtual(vestido)).toBeNull();
    vestido.inventario.push({ ...espada, id: 'i2', raridade: 'raro' });
    expect(licaoAtual(vestido)).toBe('pecaMelhor');
    vestido.inventario = [{ ...espada, id: 'i3' }];
    expect(licaoAtual(vestido)).toBeNull(); // igual não é melhor
  });

  it('depois de perder, mostra o que ficou parado, uma coisa por vez', () => {
    const s = base((e) => {
      e.andarAtual = 19;
      e.andarMax = 19;
      e.monstrosNoAndar = 999;
      e.combate.autoSubir = false;
      e.combate.voltaDano = 1e9;
      e.estatisticas.chefesFalhados = 1;
      e.inventario.push(espada);
      e.herois.bruna.nivel = 20;
    });
    expect(licaoAtual(s)).toBe('perdeuPeca');
    const vestido = equiparMelhores(s);
    expect(licaoAtual(vestido)).toBe('perdeuRefrao');
    vestido.refroes.meus = ['contratempo'];
    vestido.estatisticas.habilidadesUsadas = 0;
    expect(licaoAtual(vestido)).toBe('perdeuHabilidade');
    vestido.estatisticas.habilidadesUsadas = 1;
    expect(licaoAtual(vestido)).toBe('perdeuNivel');
    vestido.estatisticas.chefesFalhados = 3;
    expect(String(licaoAtual(vestido))).not.toMatch(/perdeu/);
  });

  it('some com o golpe chegando, depois do primeiro Sino e para quem já sabe jogar', () => {
    expect(licaoAtual(base((s) => { s.ouro = 250; s.combate.aviso = 1; }))).toBeNull();
    expect(licoesLigadas(base((s) => { s.estatisticas.prestigios = 1; }))).toBe(false);
    expect(licoesLigadas(base((s) => { s.configuracoes.licoes = false; }))).toBe(false);
  });

  it('chama para o Sino no andar 30', () => {
    expect(licaoAtual(base((s) => { s.andarMax = 30; s.andarAtual = 30; s.refroes.meus = ['contratempo', 'cerco']; }))).toBe('sino');
  });

  it('explica a Vila depois da primeira Fogueira e sai quando ela cresce', () => {
    const s = base((e) => { e.construcoes.fogueira = 1; });
    expect(licaoAtual(s)).toBe('vila');
    s.construcoes.horta = 2;
    expect(licaoAtual(s)).toBeNull();
  });

  it('depois do primeiro Sino, ensina a gastar os Ecos até a primeira nota', () => {
    const s = base((e) => { e.estatisticas.prestigios = 1; e.ecos = 50; });
    expect(licaoAtual(s)).toBe('partitura');
    expect(luzDaLicao(s)).toBe('partitura');
    const escrita = comprarNo(s, NOS_ECO.find((n) => podeComprarNo(s, n.id))!.id);
    expect(licaoAtual(escrita)).toBeNull();
    expect(licaoAtual({ ...s, configuracoes: { ...s.configuracoes, licoes: false } })).toBeNull();
    expect(licaoAtual({ ...s, estatisticas: { ...s.estatisticas, prestigios: 2 } })).toBeNull();
    expect(licaoAtual({ ...s, ecos: 0 })).toBeNull();
  });

  it('um save sem o campo novo volta com as lições ligadas', () => {
    const cru = JSON.parse(serializar(base())) as { configuracoes: { licoes?: boolean } };
    delete cru.configuracoes.licoes;
    const r = desserializar(JSON.stringify(cru), 0);
    expect(r.ok && r.estado.configuracoes.licoes).toBe(true);
  });

  it('cada frase cabe em uma ou duas linhas no celular', () => {
    for (const l of Object.values(LICOES)) expect(l.texto.length).toBeLessThanOrEqual(70);
  });
});
