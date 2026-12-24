import { describe, expect, it } from 'vitest';
import { amigoJunto, chamarAmigo, codigoDoGrupo, conferirAmigos, lerCodigo, limparNome, multAmigo, placarDaSemana, receberAmigo, tirarAmigo } from './amigos';
import { AMIGO_BONUS, AMIGOS_MAX, NOME_MAX } from './config';
import { CIDADES } from './data/cidades';
import { FRASES } from './data/frases';
import { IDS_HEROIS } from './data/herois';
import { criarEstadoInicial } from './estado';
import { musicaDoTrio } from './estrada';
import { abrirPauta, escreverPauta } from './pauta';
import { desserializar, serializar } from './save';
import type { EventoJogo, GameState } from './types';

function pessoa(id: string, nome: string, recorde: number): GameState {
  const s = criarEstadoInicial(0);
  s.praca.id = id;
  s.praca.nome = nome;
  s.andarAtual = s.andarMax = s.estatisticas.andarMaxHistorico = recorde;
  s.herois.lucia.nivel = 10;
  s.herois.icaro.nivel = 10;
  return s;
}
const bia = pessoa('a1b2c3', 'Bia', 187);

describe('código de amigo', () => {
  it('vai e volta com nome, andar, grupo e semana', () => {
    const s = structuredClone(bia);
    s.praca.nome = 'João 🎵';
    s.praca.semana = { semana: 2970, melhor: 70, metas: 1, tentativas: 2 };
    expect(lerCodigo(codigoDoGrupo(s, 2970))).toMatchObject({ id: 'a1b2c3', nome: 'João 🎵', andar: 187, semana: 2970, melhor: 70, herois: expect.arrayContaining(['lucia', 'icaro']) });
  });

  it('é achado no meio de uma mensagem ou de um link', () => {
    const c = codigoDoGrupo(bia, 2970);
    expect(lerCodigo(`Olha meu eco:\nhttps://exemplo.com/#${c}\nabraço`)?.nome).toBe('Bia');
  });

  it('leva a música de quem já escreve, e o código antigo, sem ela, continua valendo', () => {
    const s = structuredClone(bia);
    for (const id of IDS_HEROIS) s.instrumentos.niveis[id] = 1;
    abrirPauta(s);
    for (const f of FRASES) s.musica.frases[f.id] = 1;
    const pautas = [FRASES.slice(0, 8), FRASES.slice(8, 16), FRASES.slice(16, 24)].map((l) => l.map((f) => f.id));
    for (const pauta of pautas) {
      const lido = lerCodigo(codigoDoGrupo(escreverPauta(s, 0, pauta), 2970));
      expect(lido).toMatchObject({ nome: 'Bia', andar: 187, musica: pauta });
      const { estado } = receberAmigo(criarEstadoInicial(0), codigoDoGrupo(escreverPauta(s, 0, pauta), 2970));
      const volta = desserializar(serializar(estado), 0);
      expect(volta.ok && volta.estado.praca.amigos[0].musica).toEqual(pauta);
    }
    // gerado pela versão 4.0
    expect(lerCodigo('ECO-AaGywwC7BEALmgAAQmlhOxw')).toMatchObject({ nome: 'Bia', andar: 187, musica: [] });
  });

  it('leva a última noite na estrada, e a mesma música vencida continua vencida', () => {
    const s = structuredClone(bia);
    for (const id of IDS_HEROIS) s.instrumentos.niveis[id] = 1;
    abrirPauta(s);
    for (const f of FRASES) s.musica.frases[f.id] = 1;
    for (const { id } of CIDADES) {
      s.estrada.noites[id] = 1;
      s.estrada.mostra = id;
      s.estrada.trios[id] = ['kira', 'tome', 'lucia'];
      s.estrada.musicas[id] = musicaDoTrio(s, id, ['kira', 'tome', 'lucia']);
      const codigo = codigoDoGrupo(s, 2970);
      const lido = lerCodigo(codigo)!;
      expect(lido.nome).toBe('Bia');
      expect(lido.noite).toMatchObject({ cidade: id, musica: s.estrada.musicas[id] });
      expect([...lido.noite!.trio].sort()).toEqual(['kira', 'lucia', 'tome']);
      const recebeu = receberAmigo(criarEstadoInicial(0), codigo).estado;
      expect(recebeu.praca.amigos[0].superou).toBe(false);
      recebeu.praca.amigos[0].superou = true;
      const volta = desserializar(serializar(recebeu), 0);
      expect(volta.ok && volta.estado.praca.amigos).toEqual(recebeu.praca.amigos);
      expect(receberAmigo(recebeu, codigo).estado.praca.amigos[0].superou).toBe(true);
      // outra música, outro desafio
      s.estrada.musicas[id] = s.estrada.musicas[id].map((c, i) => (i === 0 ? (c === 'troco' ? '' : 'troco') : c));
      expect(receberAmigo(recebeu, codigoDoGrupo(s, 2970)).estado.praca.amigos[0].superou).toBe(false);
    }
  });

  it('recusa código cortado, mexido ou inventado', () => {
    const c = codigoDoGrupo(bia, 2970);
    const trocado = c.slice(0, 12) + (c[12] === 'A' ? 'B' : 'A') + c.slice(13);
    for (const x of [c.slice(0, -3), trocado, 'ECO-aaaaaaaaaaaaaaaaaaaaaaaa', '', 'oi']) expect(lerCodigo(x)).toBeNull();
  });

  it('limpa nomes sem partir um emoji', () => {
    expect(limparNome('  a\u202Eb\n  c ')).toBe('ab c');
    expect([...limparNome('🎵'.repeat(40))]).toHaveLength(NOME_MAX);
  });
});

describe('amigos na praça', () => {
  const eu = pessoa('ffffff', 'Eu', 100);

  it('o primeiro sobe junto, o mesmo código atualiza e o próprio é recusado', () => {
    const um = receberAmigo(eu, codigoDoGrupo(bia, 1));
    expect(um.resultado).toBe('novo');
    expect(um.estado.praca.junto).toBe('a1b2c3');
    const dois = receberAmigo(um.estado, codigoDoGrupo(pessoa('a1b2c3', 'Bia', 200), 1));
    expect(dois.resultado).toBe('atualizado');
    expect(dois.estado.praca.amigos.map((a) => a.andar)).toEqual([200]);
    expect(receberAmigo(eu, codigoDoGrupo(eu, 1)).resultado).toBe('voce');
  });

  it('respeita o tamanho da praça', () => {
    let s = eu;
    for (let i = 0; i <= AMIGOS_MAX; i++) {
      const r = receberAmigo(s, codigoDoGrupo(pessoa((i + 1).toString(16).padStart(6, '0'), `P${i}`, 50), 1));
      expect(r.resultado).toBe(i < AMIGOS_MAX ? 'novo' : 'cheio');
      s = r.estado;
    }
  });

  it('ajuda até o andar do amigo, e nunca em desafio', () => {
    const s = receberAmigo(eu, codigoDoGrupo(bia, 1)).estado;
    expect(multAmigo(s)).toBe(1 + AMIGO_BONUS);
    expect(amigoJunto({ ...s, andarAtual: 187 })?.nome).toBe('Bia');
    expect(multAmigo({ ...s, andarAtual: 188 })).toBe(1);
    expect(multAmigo({ ...s, desafio: 'longe' })).toBe(1);
    expect(multAmigo(chamarAmigo(s, 'a1b2c3'))).toBe(1);
    expect(tirarAmigo(s, 'a1b2c3').praca).toMatchObject({ amigos: [], junto: '' });
  });

  it('avisa uma vez quando você passa um amigo', () => {
    const s = receberAmigo(eu, codigoDoGrupo(bia, 1)).estado;
    const eventos: EventoJogo[] = [];
    s.andarMax = 187;
    conferirAmigos(s, eventos);
    expect(eventos).toHaveLength(0);
    s.andarMax = 188;
    conferirAmigos(s, eventos);
    conferirAmigos(s, eventos);
    expect(eventos).toEqual([{ tipo: 'passouAmigo', nome: 'Bia', andar: 187 }]);
  });

  it('o placar só mostra quem jogou esta semana', () => {
    const b = structuredClone(bia);
    b.praca.semana = { semana: 9, melhor: 70, metas: 1, tentativas: 1 };
    let s = receberAmigo(eu, codigoDoGrupo(b, 9)).estado;
    s = receberAmigo(s, codigoDoGrupo(pessoa('000001', 'Caio', 50), 9)).estado;
    s.praca.semana = { semana: 9, melhor: 65, metas: 0, tentativas: 1 };
    expect(placarDaSemana(s, 9).map((l) => l.nome)).toEqual(['Bia', 'Eu']);
    expect(placarDaSemana(s, 10)).toEqual([]);
  });
});
