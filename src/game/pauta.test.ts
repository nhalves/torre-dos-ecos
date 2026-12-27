import { describe, expect, it } from 'vitest';
import { altura, MELODIAS } from '../audio/pauta';
import { passoCombate, desafiarChefe, iniciarInimigo } from './combate';
import { COMPASSO_S, CONCERTO_VIDA, FRASE_MARCHA, PAUTA_COMPASSOS, VERSAO_SAVE } from './config';
import { afazeres } from './agora';
import { CENAS_DO_TEATRO } from './data/teatro';
import { CENAS_DO_AVESSO, CENAS_DOS_CONCERTOS } from './data/minuto';
import { FRASES } from './data/frases';
import { CENAS } from './data/regente';
import { IDS_HEROIS } from './data/herois';
import { FRASES_DAS_DUPLAS, PLATEIAS, plateiasJuntas } from './data/plateias';
import { entrarDireto, ouroDoTrecho } from './entrada';
import { criarEstadoInicial } from './estado';
import { dpsEfetivo } from './habilidades';
import { CENA_POR_ID, proximaCena } from './memorias';
import { chefeDoAndar, hpInimigo } from './monstros';
import { VOZES } from './data/regente';
import { abrirPauta, adaptarPauta, andarDaEntrada, andarDaFrase, andarMusica, atende, compassoDaVez, concertoAtual, efeitoDoCompasso, escolherPauta, escreverPauta, ganharSegundaFrase, musicaAgora, pautaAberta, pautaDoGrupo, plateiaDoAndar, valorDaPauta, type Pauta } from './pauta';
import { prestigiar } from './prestigio';
import { desserializar, serializar } from './save';
import { tick } from './tick';
import type { Casa, EventoJogo, FraseId, GameState } from './types';

const UM = Object.fromEntries(FRASES.map((f) => [f.id, 1])) as Record<FraseId, number>;
const meio = () => 0.5;

function comPauta(andar = 415, todas = true): GameState {
  const s = criarEstadoInicial(0);
  for (const id of IDS_HEROIS) {
    s.herois[id].nivel = 4000;
    s.instrumentos.niveis[id] = 1;
  }
  s.andarAtual = s.andarMax = s.estatisticas.andarMaxHistorico = andar;
  s.portas.caminho = Array.from({ length: 40 }, () => ({ porta: '' as const, premio: false }));
  abrirPauta(s);
  if (todas) s.musica.frases = { ...UM };
  iniciarInimigo(s, meio);
  return s;
}

const p = (texto: string): Casa[] => texto.split(' ').map((c) => (c === '-' ? '' : (c as FraseId)));
const dano = (pauta: Pauta, i: number, voltas = 0) => efeitoDoCompasso(pauta, i, UM, voltas).dano;

describe('o que cada compasso faz', () => {
  it('a pausa dobra a frase seguinte, e triplica a Marcha torta', () => {
    expect(dano(p('assobio troco - trinco amem amem amem amem'), 3)).toBe(2 * dano(p('assobio troco amem trinco amem amem amem amem'), 3));
    expect(dano(p('- marcha amem amem amem amem amem amem'), 1)).toBe(3 * FRASE_MARCHA);
  });
  it('repetir uma frase divide a força dela', () => {
    expect(dano(p('amem marcha amem marcha amem amem amem amem'), 1)).toBe(FRASE_MARCHA / 2);
  });
  it('o Passo dobrado cresce com a sequência e zera na pausa', () => {
    const longa = p('- amem marcha assobio passo troco trinco janela');
    const curta = p('amem marcha - assobio passo troco trinco janela');
    expect(dano(longa, 4)).toBe(2 * dano(curta, 4));
  });
  it('o Assobio longo dobra com a resposta do outro lado', () => {
    const responde = p('amem assobio amem amem amem janela amem amem');
    const longe = p('amem assobio amem amem janela amem amem amem');
    expect(dano(responde, 1)).toBe(2 * dano(longe, 1));
  });
  it('o Vidro fino soa dentro da pausa seguinte', () => {
    const pauta = p('amem vidrofino - - amem amem amem amem');
    expect(dano(pauta, 2)).toBe(dano(pauta, 1));
    expect(dano(pauta, 3)).toBe(dano(pauta, 1));
  });
  it('o Amém curto só para o relógio com duas pausas, e só um deles', () => {
    expect(efeitoDoCompasso(p('amem - marcha - passo troco trinco janela'), 0, UM, 0).relogio).toBe(0);
    expect(efeitoDoCompasso(p('amem - marcha troco passo troco trinco janela'), 0, UM, 0).relogio).toBe(0.5);
    expect(efeitoDoCompasso(p('amem - marcha - amem troco trinco janela'), 0, UM, 0).relogio).toBe(0.5);
  });
  it('a Meia nota do último compasso atravessa a virada', () => {
    const pauta = p('marcha amem troco passo janela trinco reunir meianota');
    expect(efeitoDoCompasso(pauta, 0, UM, 0).relogio).toBe(0.5);
    expect(efeitoDoCompasso(pauta, 7, UM, 0).relogio).toBe(0.5);
  });
  it('o Refrão da janela cresce até cinco voltas', () => {
    const pauta = p('amem janela amem amem amem amem amem amem');
    expect(dano(pauta, 1, 3)).toBeGreaterThan(dano(pauta, 1, 0));
    expect(dano(pauta, 1, 50)).toBe(dano(pauta, 1, 5));
  });
  it('dois Trocos seguidos não copiam um ao outro sem fim', () => {
    const e = efeitoDoCompasso(Array<Casa>(PAUTA_COMPASSOS).fill('troco'), 3, UM, 0);
    expect(e.dano).toBe(0);
    expect(Number.isFinite(e.ouro)).toBe(true);
  });
  it('afinar deixa a frase mais forte', () => {
    expect(efeitoDoCompasso(p('amem marcha amem amem amem amem amem amem'), 1, { ...UM, marcha: 5 }, 0).dano).toBe(FRASE_MARCHA * 2);
  });
});

describe('as pautas possíveis', () => {
  /** Sobe a partir de uma pauta sorteada até nenhuma troca de um compasso melhorar. */
  function subir(rng: () => number): { pauta: Casa[]; valor: number } {
    const opcoes: Casa[] = ['', ...FRASES.map((f) => f.id)];
    let pauta = Array.from({ length: PAUTA_COMPASSOS }, () => opcoes[Math.floor(rng() * opcoes.length)]);
    let valor = valorDaPauta(pauta, UM, 5);
    for (let mudou = true; mudou; ) {
      mudou = false;
      for (let i = 0; i < pauta.length; i++)
        for (const o of opcoes) {
          const outra = pauta.map((c, j) => (j === i ? o : c));
          const v = valorDaPauta(outra, UM, 5);
          if (v > valor + 1e-9) [pauta, valor, mudou] = [outra, v, true];
        }
    }
    return { pauta, valor };
  }
  let x = 7;
  const rng = () => (x = (x * 16807) % 2147483647) / 2147483647;
  const boas = Array.from({ length: 80 }, () => subir(rng));
  const teto = Math.max(...boas.map((b) => b.valor));

  it('nenhuma frase está em todas as que chegam perto do teto', () => {
    const topo = boas.filter((b) => b.valor > teto * 0.85);
    expect(topo.length).toBeGreaterThan(5);
    for (const f of FRASES) expect(topo.every((b) => b.pauta.includes(f.id)), f.nome).toBe(false);
  });
  it('a do grupo vale entre metade e nove décimos da melhor', () => {
    const v = valorDaPauta(pautaDoGrupo(comPauta(), null), UM, 5);
    expect(v / teto).toBeGreaterThan(0.5);
    expect(v / teto).toBeLessThan(0.9);
  });
});

describe('a música na luta', () => {
  it('abre com o sexto instrumento, com seis frases e uma pauta pronta', () => {
    const s = comPauta(415, false);
    expect(FRASES.filter((f) => s.musica.frases[f.id] > 0).map((f) => f.heroi).sort()).toEqual([...IDS_HEROIS].sort());
    const falta = criarEstadoInicial(0);
    expect(pautaAberta(falta)).toBe(false);
    expect(abrirPauta(falta)).toBe(false);
  });
  it('anda um compasso a cada três segundos e dá a volta', () => {
    const s = comPauta();
    const eventos: EventoJogo[] = [];
    andarMusica(s, COMPASSO_S * 2.5, eventos);
    expect(compassoDaVez(s)).toBe(2);
    andarMusica(s, COMPASSO_S * 6, eventos);
    expect(compassoDaVez(s)).toBe(0);
    expect(s.musica.voltas).toBe(1);
  });
  it('uma pauta nova só entra na volta seguinte', () => {
    let s = comPauta();
    andarMusica(s, 1, []);
    const nova = p('- marcha - janela - oracao - vidrofino');
    s = escreverPauta(s, 1, nova);
    expect(s.musica.tocando).not.toEqual(nova);
    andarMusica(s, COMPASSO_S * 8, []);
    expect(s.musica.tocando).toEqual(nova);
    expect(s.musica.voltas).toBe(0);
  });
  it('não aceita frase que o grupo não sabe', () => {
    const s = comPauta(415, false);
    expect(escreverPauta(s, 0, p('- passo - - - - - -'))).toBe(s);
  });
  it('o passo da simulação não muda o resultado', () => {
    const luta = (dt: number) => {
      const s = comPauta();
      const vida = dpsEfetivo(s) * 1e4;
      s.combate.hp = s.combate.hpMax = vida;
      for (let i = 0; i < Math.round(24 / dt); i++) passoCombate(s, dt, meio, []);
      return vida - s.combate.hp;
    };
    expect(luta(0.1) / luta(1)).toBeCloseTo(1, 6);
  });
  it('fica de fora nas câmaras e na torre da semana', () => {
    const s = comPauta();
    andarMusica(s, 1, []);
    s.tentativa = { semana: 1, resta: 400, forca: 1, condicoes: [], de: 1 };
    expect(musicaAgora(s).dano).toBe(0);
  });
  it('quem viaja não toca, e o lugar dele não vira pausa', () => {
    const fora = efeitoDoCompasso(p('amem marcha troco amem amem amem amem amem'), 2, UM, 0, (id) => id === 'bruna');
    expect(fora.dano).toBe(0);
    expect(fora.ouro).toBe(2);
  });
  it('o Dedo no trinco corta até o golpe que pede silêncio', () => {
    const s = comPauta(415);
    iniciarInimigo(s, meio);
    s.combate.hp = s.combate.hpMax = 1e299;
    s.musica = { ...s.musica, sozinha: false, pautas: [p('trinco trinco trinco trinco trinco trinco trinco trinco'), ...s.musica.pautas.slice(1)], tocando: [] };
    s.combate.chefeTempoRestante = 60;
    s.combate.golpeEm = 0.5;
    const eventos: EventoJogo[] = [];
    for (let i = 0; i < 10; i++) passoCombate(s, 0.2, meio, eventos);
    expect(eventos.some((e) => e.tipo === 'golpeAnunciado')).toBe(true);
    expect(eventos.some((e) => e.tipo === 'golpeInterrompido')).toBe(true);
    expect(eventos.some((e) => e.tipo === 'golpeAcertou')).toBe(false);
  });
});

describe('concertos', () => {
  it('uma plateia a cada cinquenta andares, a partir do 450, e depois da cidade elas vêm juntas', () => {
    expect([400, 450, 460, 500, 550, 600, 650, 700, 750].map((a) => plateiaDoAndar(a)?.id ?? null)).toEqual([null, 'madrugada', null, 'criancas', 'sineiros', 'companhia', 'vizinhos', 'cidade', 'madrugada+vizinhos']);
    expect(chefeDoAndar(450, true, true).nome).toBe('A madrugada');
    expect(chefeDoAndar(450).nome).not.toBe('A Regente');
  });
  it('a pauta do grupo atende todas as plateias, com seis frases ou com doze', () => {
    for (const todas of [false, true]) {
      const s = comPauta(415, todas);
      for (const plateia of PLATEIAS) {
        if (plateia.id === 'criancas' && !todas) s.musica.frases.oracao = s.musica.frases.janela = 1; // a madrugada já ensinou as dela
        expect(atende(plateia, pautaDoGrupo(s, plateia)), plateia.nome).toBe(true);
      }
    }
  });
  it('adaptar atende o pedido e mexe no mínimo', () => {
    const s = comPauta();
    const pauta = p('marcha assobio vidrofino reunir trinco janela troco passo');
    for (const plateia of PLATEIAS) {
      const nova = adaptarPauta(s, pauta, plateia);
      expect(atende(plateia, nova), plateia.nome).toBe(true);
      expect(nova.filter((c, i) => c !== pauta[i]).length).toBeLessThanOrEqual(3);
    }
  });
  it('o aplauso custa oito vezes mais, e o pedido atendido devolve as oito', () => {
    const s = comPauta(450);
    s.combate.chefeTempoRestante = null;
    iniciarInimigo(s, meio);
    expect(concertoAtual(s)?.id).toBe('madrugada');
    expect(s.combate.hpMax).toBe(hpInimigo(450) * CONCERTO_VIDA);
    s.musica.tocando = p('- amem marcha alvorada - assobio reunir meianota');
    const atendido = dpsEfetivo(s);
    s.musica.tocando = p('- amem marcha alvorada troco assobio reunir meianota');
    expect(atendido / dpsEfetivo(s)).toBeCloseTo(CONCERTO_VIDA, 6);
  });
  it('a primeira vitória ensina uma frase; as outras afinam uma; cada andar vale uma vez por subida', () => {
    let s = comPauta(450, false);
    const vencer = () => {
      s.combate.espera = 0;
      s.combate.hp = 1;
      const r = tick(s, 0.1, meio);
      s = r.estado;
      return r.eventos.find((e) => e.tipo === 'concerto');
    };
    expect(vencer()).toMatchObject({ andar: 450, novas: ['oracao'], afinou: [] });
    expect(s.andarMax).toBe(451);
    s.andarAtual = 450;
    iniciarInimigo(s, meio);
    expect(vencer()).toBeUndefined();
    s.andarAtual = s.andarMax = 450;
    iniciarInimigo(s, meio);
    const bis = vencer();
    expect(bis).toMatchObject({ novas: [] });
    expect(Object.values(s.musica.frases).reduce((a, b) => a + b, 0)).toBe(8);
  });
  it('a segunda frase chega num chefe mais acima, uma vez só, e só para quem ganhou o concerto', () => {
    const vencer = (de: GameState, andar: number) => {
      const s = structuredClone(de);
      s.andarAtual = s.andarMax = andar;
      const eventos: EventoJogo[] = [];
      ganharSegundaFrase(s, andar, eventos);
      return { s, eventos };
    };
    const sem = comPauta(450, false);
    expect(vencer(sem, 470).eventos).toEqual([]);
    const s = structuredClone(sem);
    s.musica.frases.oracao = 1;
    expect(vencer(s, 460).eventos).toEqual([]);
    const r = vencer(s, 470);
    expect(r.eventos).toEqual([{ tipo: 'segundaFrase', id: 'janela' }]);
    expect(r.s.musica.frases.janela).toBe(1);
    expect(vencer(r.s, 470).eventos).toEqual([]);
    // quem passou direto pelo 470 aprende no chefe seguinte, mas nunca no meio de um concerto
    expect(vencer(s, 490).eventos).toHaveLength(1);
    expect(vencer(s, 500).eventos).toEqual([]);
    // as duas ficam antes do concerto seguinte, longe das conversas do teatro
    PLATEIAS.forEach((p, i) => {
      expect(andarDaFrase(p.ensina[0])).toBe(450 + i * 50);
      expect(andarDaFrase(p.ensina[1])).toBeLessThan(500 + i * 50);
      expect(CENAS_DO_TEATRO.map((c) => c.andar)).not.toContain(andarDaFrase(p.ensina[1]));
    });
  });
  it('mudar a pauta chama o grupo de volta ao concerto', () => {
    const s = comPauta(449);
    s.combate.voltaDano = 1e9;
    s.combate.voltaEm = 100;
    expect(escolherPauta(s, 1).combate.voltaEm).toBeLessThan(20);
    expect(desafiarChefe(s).combate.voltaDano).toBe(0);
  });
});

describe('as frases da 4.1', () => {
  it('Procissão conta desde a última frase de Tomé', () => {
    const sozinha = dano(p('marcha troco procissao marcha passo troco trinco janela'), 2);
    expect(sozinha).toBeCloseTo(2 * dano(p('marcha troco procissao marcha passo troco amem janela'), 2), 6);
  });
  it('Nave vazia dobra de novo com silêncio dos dois lados', () => {
    expect(dano(p('marcha - nave - passo troco trinco janela'), 2)).toBe(2 * dano(p('marcha - nave troco passo troco trinco janela'), 2));
  });
  it('Rufo fortalece só a seguinte', () => {
    const [com, sem] = ['rufo', 'amem'].map((x) => p(`marcha ${x} trinco moda passo troco amem janela`));
    expect(dano(com, 2) / dano(sem, 2)).toBeCloseTo(1.6, 6);
    expect(dano(com, 3)).toBe(dano(sem, 3));
  });
  it('Bumbo da frente, Retreta e Cantiga de roda dependem do lugar', () => {
    expect(dano(p('bumbo amem marcha amem marcha amem marcha amem'), 0)).toBe(2 * dano(p('amem bumbo marcha amem marcha amem marcha amem'), 1));
    expect(dano(p('amem marcha amem marcha amem marcha amem retreta'), 7)).toBeCloseTo(8 * dano(p('retreta marcha amem marcha amem marcha amem amem'), 0), 6);
    expect(dano(p('marcha amem roda amem amem amem amem passo'), 2)).toBe(2 * dano(p('marcha amem roda amem amem amem amem troco'), 2));
  });
  it('Degrau quer grave antes e agudo depois; Moda quer Lúcia ao lado; Água corrente não aceita pausa', () => {
    expect(dano(p('amem marcha degrau troco amem amem amem amem'), 2)).toBe(2 * dano(p('amem troco degrau marcha amem amem amem amem'), 2));
    expect(dano(p('amem moda meianota amem amem amem amem amem'), 1)).toBe(2 * dano(p('amem moda amem meianota amem amem amem amem'), 1));
    expect(dano(p('amem amem corrente amem amem amem amem amem'), 2)).toBe(2 * dano(p('amem amem corrente amem amem amem amem -'), 2));
  });
  it('Porta dos fundos leva a pausa para a frase seguinte', () => {
    expect(dano(p('amem - fundos trinco amem amem amem amem'), 3)).toBe(2 * dano(p('amem amem fundos trinco amem amem amem amem'), 3));
  });
  it('Bolso fundo paga por três compassos e soma com o Troco', () => {
    const e = [0, 1, 2, 3].map((i) => efeitoDoCompasso(p('bolso amem troco amem amem amem amem amem'), i, UM, 0).ouro);
    expect(e).toEqual([1.5, 1.5, 2.5, 1]);
  });
  it('Tinido deixa a repetição mais barata', () => {
    expect(dano(p('marcha amem marcha tinido amem troco amem troco'), 0) / dano(p('marcha amem marcha vidrofino amem troco amem troco'), 0)).toBeCloseTo(0.7 / 0.5, 6);
  });
});

describe('as duplas de plateias', () => {
  const duplas = Array.from({ length: 13 }, (_, i) => plateiasJuntas(i));
  it('cada noite traz dois pedidos diferentes e nenhuma plateia vem duas vezes seguidas', () => {
    expect(new Set(duplas.map((d) => d.id)).size).toBe(13);
    duplas.forEach((d, i) => {
      expect(d.pedidos).toHaveLength(2);
      const seguinte = duplas[(i + 1) % duplas.length].id.split('+');
      if (i < 12) expect(d.id.split('+').some((x) => seguinte.includes(x)), `${d.id} e depois ${seguinte.join('+')}`).toBe(false);
    });
  });
  it('o grupo sozinho e o Adaptar agradam todas, com o que se sabe naquela altura', () => {
    duplas.forEach((d, i) => {
      const s = comPauta(415);
      for (const f of FRASES_DAS_DUPLAS.slice(Math.min(i, 6))) s.musica.frases[f] = 0;
      expect(atende(d, pautaDoGrupo(s, d)), d.id).toBe(true);
      for (const de of ['marcha marcha marcha marcha marcha marcha marcha marcha', '- - - - - - - -', 'amem oracao alvorada reunir amem oracao alvorada reunir', 'meianota troco assobio alvorada marcha amem - troco']) {
        expect(atende(d, adaptarPauta(s, p(de), d)), `${d.id} de ${de}`).toBe(true);
      }
    });
  });
  it('as seis primeiras ensinam uma frase nova, e com isso ninguém fica sem aprender nada', () => {
    const ensinadas = [...PLATEIAS.flatMap((x) => x.ensina), ...duplas.flatMap((x) => x.ensina), ...FRASES.filter((f) => f.primeira).map((f) => f.id)];
    expect([...ensinadas].sort()).toEqual(FRASES.map((f) => f.id).sort());
  });
});

describe('a cidade', () => {
  it('fica com a música que ouviu, e daí em diante o bis afina duas', () => {
    let s = comPauta(700);
    s.musica.frases.procissao = s.musica.frases.degrau = 0;
    const vencer = (andar: number) => {
      s.andarAtual = s.andarMax = andar;
      iniciarInimigo(s, meio);
      s.combate.espera = 0;
      s.combate.hp = 1;
      const r = tick(s, 0.1, meio);
      s = r.estado;
      return r.eventos.find((e) => e.tipo === 'concerto');
    };
    expect(vencer(700)).toMatchObject({ novas: ['procissao'] });
    s.musica.frases.degrau = 1;
    expect(s.musica.daCidade).toHaveLength(8);
    expect(vencer(450)).toMatchObject({ novas: [], afinou: [expect.any(String), expect.any(String)] });
  });
});

describe('as melodias', () => {
  it('cabem no compasso e começam os tempos fortes em nota do acorde', () => {
    for (const f of FRASES) {
      for (const [passo, grau, dur] of MELODIAS[f.id]) {
        expect(passo + dur, f.nome).toBeLessThanOrEqual(16);
        if (f.heroi !== 'bruna' && passo === 8) expect([0, 1, 2, 4, 7, 9, 11], f.nome).toContain(grau);
        if (f.heroi !== 'bruna' && passo === 0) expect([0, 2, 4, 7, 9], f.nome).toContain(grau);
      }
    }
  });
  it('ficam todas na mesma escala, em qualquer compasso', () => {
    const escala = new Set([0, 2, 3, 5, 7, 9, 10]);
    for (const f of FRASES) for (const [, grau] of MELODIAS[f.id]) for (let c = 0; c < 8; c++) expect(escala.has((((altura(c, grau) - 50) % 12) + 12) % 12)).toBe(true);
  });
});

describe('entrada direta', () => {
  const comVozes = (andar: number): GameState => ({ ...comPauta(andar), vozes: VOZES.length });
  it('abre com recorde acima de 225 e leva para perto dele, nunca em um chefe', () => {
    expect(andarDaEntrada(comVozes(225))).toBeNull();
    expect(andarDaEntrada(comVozes(226))).toBe(113);
    expect(andarDaEntrada(comVozes(420))).toBe(210 - 1);
    expect(andarDaEntrada(comVozes(660))).toBe(410 - 1);
    expect(andarDaEntrada(comVozes(655))).toBe(405);
    expect(andarDaEntrada(comVozes(1303))).toBe(1053);
  });
  it('não espera os instrumentos, e não pula a Regente de quem ainda busca as vozes', () => {
    const s = comVozes(420);
    s.instrumentos.niveis.kira = 0;
    expect(andarDaEntrada(s)).toBe(209);
    s.vozes = 5;
    expect(andarDaEntrada(s)).toBe(149);
  });
  it('a subida começa lá com ouro, refrões e o prêmio de Ecos de sempre', () => {
    const s = comVozes(655);
    const normal = prestigiar(s, 0, [], meio);
    s.musica.direto = true;
    const eventos: EventoJogo[] = [];
    const direto = prestigiar(s, 0, eventos, meio);
    expect(normal.andarAtual).toBeLessThan(50);
    expect(direto.andarAtual).toBe(405);
    expect(direto.andarMax).toBe(405);
    expect(direto.ecos).toBe(normal.ecos);
    expect(direto.ouro).toBeGreaterThan(ouroDoTrecho(normal, 405) * 0.99);
    expect(eventos).toContainEqual(expect.objectContaining({ tipo: 'entradaDireta', andar: 405 }));
    expect(tick(direto, 0.1, meio).estado.refroes.oferta.length).toBe(3);
  });
  it('não vale em desafio', () => {
    const s = comVozes(655);
    s.musica.direto = true;
    s.desafio = 'tres';
    const antes = s.andarAtual;
    entrarDireto(s, []);
    expect(s.andarAtual).toBe(antes);
  });
});

describe('o save da pauta', () => {
  it('vai e volta', () => {
    const s = escreverPauta(comPauta(), 2, p('- marcha - janela - oracao - vidrofino'));
    s.musica.concertos = [450];
    const r = desserializar(serializar(s), 0);
    expect(r.ok && r.estado.musica).toEqual(s.musica);
  });
  it('um save da 3.7 com os seis instrumentos encontra a pauta aberta', () => {
    const velho = JSON.parse(serializar(comPauta())) as Record<string, unknown>;
    delete velho.musica;
    velho.versaoSave = 21;
    const r = desserializar(JSON.stringify(velho), 0);
    expect(r.ok && r.estado.versaoSave).toBe(VERSAO_SAVE);
    expect(r.ok && r.estado.musica.frases.marcha).toBe(1);
    expect(r.ok && r.estado.musica.pautas[0]).toContain('marcha');
  });
  it('conserta o que veio torto', () => {
    const s = JSON.parse(serializar(comPauta())) as { musica: Record<string, unknown> };
    s.musica = { ...s.musica, pautas: [['marcha'], 'x'], ativa: 9, posicao: 99, tocando: ['nada'], frases: { marcha: 40 } };
    const r = desserializar(JSON.stringify(s), 0);
    expect(r.ok && r.estado.musica.pautas.every((x) => x.length === PAUTA_COMPASSOS)).toBe(true);
    expect(r.ok && r.estado.musica).toMatchObject({ ativa: 2, posicao: 0, tocando: [] });
    expect(r.ok && r.estado.musica.frases.marcha).toBe(5);
  });
});


describe('adaptar', () => {
  it('muda só o que o pedido exige', () => {
    const s = comPauta();
    const mudou = (de: Casa[], i: number) => adaptarPauta(s, de, PLATEIAS[i]).filter((c, j) => c !== de[j]).length;
    expect(mudou(p('marcha amem marcha alvorada passo assobio troco meianota'), 0)).toBe(2);
    expect(mudou(p('marcha amem marcha alvorada passo assobio troco meianota'), 1)).toBe(1);
    expect(mudou(p('meianota troco assobio alvorada marcha amem meianota troco'), 2)).toBeLessThanOrEqual(2);
  });
  it('sempre agrada, de qualquer pauta e com qualquer repertório', () => {
    for (const todas of [true, false]) {
      const s = comPauta(415, todas);
      const casas: Casa[] = ['', ...FRASES.filter((f) => s.musica.frases[f.id] > 0).map((f) => f.id)];
      for (let n = 0; n < 60; n++) {
        const de = Array.from({ length: 8 }, (_, i) => casas[(n * 7 + i * (n % 5) + i * i) % casas.length]);
        for (const pl of PLATEIAS) if (todas || pl.id !== 'criancas') expect(atende(pl, adaptarPauta(s, de, pl))).toBe(true);
      }
    }
  });
});

describe('a história e os recados', () => {
  it('as conversas dos concertos esperam os seis instrumentos e as do Avesso', () => {
    const s = comPauta(450);
    s.cenas = [...CENAS.map((c) => c.id), 'final', ...CENAS_DO_TEATRO.map((c) => c.id)];
    s.vozes = 6;
    expect(proximaCena(s, 450)?.id).toBe(CENAS_DO_AVESSO[0].id);
    s.cenas.push(...CENAS_DO_AVESSO.map((c) => c.id));
    s.instrumentos.niveis.kira = 0;
    expect(proximaCena(s, 450)).toBeNull();
    s.instrumentos.niveis.kira = 1;
    expect(proximaCena(s, 400)).toBeNull();
    for (const c of CENAS_DOS_CONCERTOS) {
      expect(proximaCena(s, 700)?.id).toBe(c.id);
      expect(CENA_POR_ID[c.id]).toBe(c);
      s.cenas.push(c.id);
    }
    expect(proximaCena(s, 999)).toBeNull();
  });
  it('o Diário lembra do pedido só quando o concerto está perto e a pauta é da pessoa', () => {
    const avisa = (x: GameState) => afazeres(x, 0).some((a) => a.id === 'concerto');
    const ruim = p('marcha marcha marcha marcha marcha marcha marcha marcha');
    expect(avisa(comPauta(440))).toBe(false);
    const s = escreverPauta(comPauta(440), 0, ruim);
    expect(avisa(s)).toBe(true);
    expect(avisa(escreverPauta(comPauta(405), 0, ruim))).toBe(false);
    expect(avisa(escreverPauta(s, 0, adaptarPauta(s, ruim, PLATEIAS[0])))).toBe(false);
  });
});
