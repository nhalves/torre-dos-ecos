import { describe, expect, it } from 'vitest';
import { iniciarInimigo, tocarInimigo, usarHabilidade } from './combate';
import { ANDARES_DA_ESTREIA, PERGUNTA_ERRO_S, PERGUNTA_VIDA, PSIU_S } from './config';
import { equiparMelhores } from './equipar';
import { criarEstadoInicial } from './estado';
import { IDS_HEROIS } from './data/herois';
import { CENAS_DO_TEATRO, TEATRO } from './data/teatro';
import { gerarItem } from './itens';
import { CENA_POR_ID } from './memorias';
import { chefeDoAndar, hpInimigo } from './monstros';
import { monstrosPorAndar } from './refroes';
import { regrasDeAgora } from './regras';
import { desserializar, serializar } from './save';
import { figuraDoAndar, perguntaAgora, perguntasDoAndar, prazoDaPergunta } from './teatro';
import { tick } from './tick';
import type { GameState } from './types';

const meio = () => 0.5;

/** Um grupo forte diante de um chefe novo. */
function diante(andar: number, forca = 700): GameState {
  const s = criarEstadoInicial(0);
  for (const id of IDS_HEROIS) s.herois[id].nivel = forca;
  s.ecos = 1e6;
  s.andarAtual = s.andarMax = s.estatisticas.andarMaxHistorico = andar;
  s.configuracoes.habilidadesAuto = false;
  // sem encruzilhada no caminho
  s.portas.caminho = Array.from({ length: 60 }, () => ({ porta: '' as const, premio: false }));
  iniciarInimigo(s, meio);
  // vida que o grupo tira em um instante: o que segura a luta são as perguntas
  s.combate.hp = s.combate.hpMax = 1;
  return s;
}

/** Anda até a próxima pergunta. */
function ate(s: GameState, limite = 60): GameState {
  for (let i = 0; i < limite * 10 && perguntaAgora(s) === ''; i++) s = tick(s, 0.1, meio).estado;
  return s;
}

describe('quem guarda os andares', () => {
  it('os três se revezam e deixam os múltiplos de 50 para os guardiões', () => {
    const nomes = [410, 420, 430, 440, 460].map((a) => figuraDoAndar(a)?.pergunta);
    expect(nomes).toEqual(['replica', 'psiu', 'deixa', 'replica', 'psiu']);
    for (const a of [400, 450, 600, 1300]) expect(figuraDoAndar(a)).toBeNull();
    expect(chefeDoAndar(410).nome).toBe(TEATRO[0].chefe.nome);
  });

  it('antes disso cada ator se apresenta sozinho, com uma pergunta só', () => {
    expect(ANDARES_DA_ESTREIA.map((a) => figuraDoAndar(a)?.pergunta)).toEqual(['replica', 'psiu', 'deixa']);
    for (const a of ANDARES_DA_ESTREIA) expect(perguntasDoAndar(a)).toHaveLength(1);
    for (const a of [230, 250, 280, 400]) expect(figuraDoAndar(a)).toBeNull();
    const s = ate(diante(240));
    expect(perguntaAgora(s)).toBe('replica');
    expect(s.combate.hp / s.combate.hpMax).toBeCloseTo(1 / 2);
  });

  it('mais acima são mais perguntas, e misturadas', () => {
    expect(perguntasDoAndar(410)).toEqual(['replica', 'replica']);
    expect(new Set(perguntasDoAndar(810)).size).toBe(3);
    expect(perguntasDoAndar(1110)).toHaveLength(4);
    expect(perguntasDoAndar(415)).toEqual([]);
  });
});

describe('as perguntas', () => {
  it('a vida para na parte e o chefe não cai sem resposta', () => {
    const s = ate(diante(410));
    expect(perguntaAgora(s)).toBe('replica');
    expect(s.combate.hp / s.combate.hpMax).toBeCloseTo(2 / 3);
    expect(regrasDeAgora(s)).toEqual([]);
  });

  it('atordoar o chefe sem parar não impede a pergunta', () => {
    let s = diante(410);
    for (let i = 0; i < 100 && perguntaAgora(s) === ''; i++) {
      s.combate.atordoado = 4;
      s = tick(s, 0.1, meio).estado;
    }
    expect(perguntaAgora(s)).toBe('replica');
    expect(s.combate.atordoado).toBe(0);
  });

  it('a carta Cerco não congela a luta quando a pergunta segura a vida acima da metade', () => {
    let s = diante(810);
    s.refroes.meus = ['cerco'];
    s = ate(s, 10);
    expect(perguntaAgora(s)).not.toBe('');
    for (let i = 0; i < 1200 && s.andarAtual === 810; i++) s = tick(s, 0.1, meio).estado;
    expect(s.andarAtual).toBe(811);
  });

  it('três acertos no anel respondem; tudo certo dá o embalo até o próximo chefe', () => {
    let s = diante(410);
    const antes = monstrosPorAndar(s);
    for (let p = 0; p < 2; p++) {
      s = ate(s);
      for (let i = 0; i < 3; i++) s = tocarInimigo(s, meio, 'perfeito').estado;
      if (p === 0) expect(s.combate.teatro).toMatchObject({ respondidas: 1, limpas: 1 });
    }
    for (let i = 0; i < 50 && s.andarAtual === 410; i++) s = tick(s, 0.1, meio).estado;
    expect(s.andarAtual).toBe(411);
    expect(s.estatisticas.decor).toBe(1);
    expect(monstrosPorAndar(s)).toBe(antes / 2);
    expect(monstrosPorAndar({ ...s, andarAtual: 420 })).toBe(antes);
  });

  it('o Lanterninha aceita o silêncio e pune o barulho', () => {
    let s = ate(diante(420));
    s = tick(s, 1, meio).estado;
    const relogio = s.combate.chefeTempoRestante!;
    const r = tocarInimigo(s, meio);
    expect(r.eventos).toContainEqual({ tipo: 'respostaErrada' });
    expect(r.dano).toBe(0);
    expect(r.estado.combate.chefeTempoRestante).toBeCloseTo(relogio - PERGUNTA_ERRO_S);
    // um segundo toque colado no primeiro não pune de novo
    expect(tocarInimigo(r.estado, meio).eventos).not.toContainEqual({ tipo: 'respostaErrada' });
    s = tick(r.estado, PSIU_S + 0.8, meio).estado;
    expect(s.combate.teatro).toMatchObject({ respondidas: 1, limpas: 0 });
  });

  it('O Ponto chama alguém, e só a habilidade dele responde de cor', () => {
    const s = ate(diante(430));
    const { heroi } = s.combate.teatro;
    expect(heroi).not.toBe('');
    if (heroi === '') return;
    expect(s.recargas[heroi]).toBe(0);
    const certa = usarHabilidade(s, heroi, meio);
    expect(certa.eventos).toContainEqual({ tipo: 'resposta', sozinho: false, limpa: true });
    const outro = IDS_HEROIS.find((id) => id !== heroi && id !== 'kira')!;
    const errada = usarHabilidade(tick({ ...s, recargas: { ...s.recargas, [outro]: 0 } }, 1, meio).estado, outro, meio);
    expect(errada.eventos).toContainEqual({ tipo: 'respostaErrada' });
  });

  it('sem ninguém que saiba uma habilidade, O Ponto vira réplica', () => {
    const s = diante(430);
    for (const id of IDS_HEROIS) s.herois[id].nivel = 0;
    s.herois.bruna.nivel = 5;
    expect(perguntaAgora(ate(s, 200))).toMatch(/replica|^$/);
  });

  it('com as mãos longe da tela o grupo responde sozinho e passa', () => {
    let s = diante(440);
    s = tick(s, 25, meio).estado;
    expect(s.estatisticas.andarMaxHistorico).toBeGreaterThan(440);
    expect(s.estatisticas.decor).toBe(0);
  });

  it('cada derrota encurta a espera e tira a vida a mais', () => {
    let s = diante(410);
    s.combate.chefeTempoRestante = 0.5;
    s = tick(ate(s), 1, meio).estado;
    expect(s.combate.teatro.tropecos).toBe(1);
    s.andarAtual = 410;
    iniciarInimigo(s, meio);
    expect(prazoDaPergunta(s)).toBeLessThan(prazoDaPergunta(diante(410)));
    expect(s.combate.hpMax / hpInimigo(410)).toBeLessThan(PERGUNTA_VIDA);
    s.combate.teatro.tropecos = 9;
    iniciarInimigo(s, meio);
    expect(s.combate.hpMax).toBeCloseTo(hpInimigo(410));
  });

  it('chefe que já caiu não pergunta', () => {
    const s = diante(410);
    s.estatisticas.andarMaxHistorico = 700;
    expect(tick(s, 3, meio).estado.andarAtual).toBeGreaterThan(410);
  });
});

describe('o resto da 5.3', () => {
  it('save antigo abre sem pergunta, e uma pergunta quebrada some', () => {
    const s = ate(diante(430));
    const ida = desserializar(serializar(s));
    expect(ida.ok && ida.estado.combate.teatro).toEqual(s.combate.teatro);
    const dados = JSON.parse(serializar(s));
    dados.combate.teatro.heroi = 'ninguem';
    const ruim = desserializar(JSON.stringify(dados));
    expect(ruim.ok && ruim.estado.combate.teatro.pergunta).toBe('');
    delete dados.combate.teatro;
    dados.versaoSave = 26;
    const velho = desserializar(JSON.stringify(dados));
    expect(velho.ok && velho.estado.combate.teatro.embaloAte).toBe(0);
  });

  it('as conversas têm ids próprios, estão em ordem e só acontecem em chefes do teatro', () => {
    CENAS_DO_TEATRO.forEach((c, i) => {
      expect(CENA_POR_ID[c.id]).toBe(c);
      expect(figuraDoAndar(c.andar)).not.toBeNull();
      if (i > 0) expect(c.andar).toBeGreaterThan(CENAS_DO_TEATRO[i - 1].andar);
    });
  });

  it('uma Lendária nova herda o que foi gasto na Épica e ninguém perde fragmentos', () => {
    const s = criarEstadoInicial(0);
    s.herois.bruna.nivel = 10;
    s.herois.bruna.equip.arma = { ...gerarItem(s, 600, true, meio, 'epico', 'arma'), melhoria: 30 };
    s.inventario = [gerarItem(s, 600, true, meio, 'lendario', 'arma')];
    const r = equiparMelhores(s);
    expect(r.herois.bruna.equip.arma).toMatchObject({ raridade: 'lendario' });
    expect(r.herois.bruna.equip.arma!.melhoria).toBeGreaterThan(5);
    expect(r.inventario[0]).toMatchObject({ raridade: 'epico', melhoria: 0 });
    expect(r.fragmentos).toBeGreaterThanOrEqual(0);
    expect(equiparMelhores(r)).toBe(r);
  });
});
