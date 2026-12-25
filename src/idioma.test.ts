import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ler, textosDoJogo } from '../idiomas/extrair.mjs';
import { marcar } from '../idiomas/marcar.mjs';
import { formatarNumero, formatarVezes } from './game/format';
import { BASES_ITEM, nomeDaPeca, SUFIXOS_ITEM } from './game/data/itens';
import { decidirIdioma, guardarIdioma, idiomaDoAparelho, IDIOMAS, usarIdioma } from './idioma';
import { r } from './idioma-jsx';

afterEach(() => usarIdioma('pt', {}));

const traduzidos = IDIOMAS.filter((i) => i.id !== 'pt').map((i) => i.id);
const textos = [...textosDoJogo().keys()].filter((k) => !new Set(ler('nao-traduzir') as unknown as string[]).has(k));
/** {0}, <1> e </1>, em qualquer ordem: a tradução pode mudar a frase, não o que entra nela. */
const marcas = (s: string) => (s.match(/\{\d+\}|<\/?\d+>/g) ?? []).sort().join(' ');

describe('traduções', () => {
  it.each(traduzidos)('%s tem todos os textos do jogo, com os mesmos valores dentro', (id) => {
    const dic = ler(id);
    expect(textos.filter((k) => !(k in dic))).toEqual([]);
    expect(textos.filter((k) => marcas(k) !== marcas(dic[k]))).toEqual([]);
    expect(textos.filter((k) => k.trim() && !dic[k].trim())).toEqual([]);
  });

  it.each(traduzidos)('%s não guarda texto que o jogo não usa mais', (id) => {
    const usados = new Set(textos);
    expect(Object.keys(ler(id)).filter((k) => !usados.has(k))).toEqual([]);
  });

  it('os nomes de peça saem no idioma da tela e continuam em português no save', () => {
    const nome = `${BASES_ITEM.arma[0]} ${SUFIXOS_ITEM.comum[0]}`;
    expect(nomeDaPeca(nome)).toBe(nome);
    for (const id of traduzidos) {
      usarIdioma(id, ler(id));
      for (const b of Object.values(BASES_ITEM).flat()) for (const s of Object.values(SUFIXOS_ITEM).flat()) expect(nomeDaPeca(`${b} ${s}`)).not.toMatch(/undefined|\b(do|da|dos|Simples)\b/);
    }
    usarIdioma('en', ler('en'));
    expect([nomeDaPeca('Espada Rúnico'), nomeDaPeca('Espada do Dragão')]).toEqual(['Sword of Runes', 'Sword of the Dragon']);
  });
});

describe('troca dos textos na montagem', () => {
  const conhecidos = new Set(['Seu recorde é <0>o andar {1}</0> hoje', 'Depois do {0}: {1}', 'O chefe', 'Fechar a janela']);
  const feito = (codigo: string) => marcar(codigo, 'x.tsx', conhecidos, 'm').codigo;

  it('junta a frase inteira e mantém os elementos', () => {
    expect(feito('const a = <p>Seu recorde é <strong className="n">o andar {n}</strong> hoje</p>;')).toContain('{__r("Seu recorde é <0>o andar {1}</0> hoje", [(__c) => <strong className="n">{__c}</strong>, n])}');
  });
  it('troca um texto dentro do outro', () => {
    expect(feito("const a = `Depois do ${x ? 'O chefe' : y}: ${z}`;")).toContain('__t("Depois do {0}: {1}", [x ? __t("O chefe") : y, z])');
  });
  it('troca atributos e deixa em paz o que não conhece', () => {
    expect(feito('const a = <b title="Fechar a janela">Outra coisa aqui</b>;')).toContain('<b title={__t("Fechar a janela")}>Outra coisa aqui</b>');
  });
});

describe('idioma na tela', () => {
  it('monta a frase na ordem do idioma', () => {
    usarIdioma('en', { 'Seu recorde é <0>{1}</0>': '<0>{1}</0> is your best' });
    expect(renderToStaticMarkup(createElement('p', null, r('Seu recorde é <0>{1}</0>', [(c) => createElement('b', null, c), 12])))).toBe('<p><b>12</b> is your best</p>');
  });
  it('números seguem o idioma', () => {
    expect([formatarNumero(1234), formatarVezes(2.4)]).toEqual(['1.234', '×2,4']);
    usarIdioma('en', {});
    expect([formatarNumero(1234), formatarVezes(2.4), formatarVezes(2)]).toEqual(['1,234', '×2.4', '×2']);
  });
  it('escolhe o idioma na ordem certa', () => {
    expect(decidirIdioma('es', 'en', true, ['pt-BR'])).toBe('es');
    expect(decidirIdioma(null, 'en', true, ['pt-BR'])).toBe('en');
    expect(decidirIdioma(null, null, true, ['en-US'])).toBe('pt'); // quem já jogava não muda de língua sozinho
    expect(decidirIdioma(null, null, false, ['es-AR', 'en'])).toBe('es');
    expect(decidirIdioma(null, null, false, ['fr-FR'])).toBe('en');
    expect(decidirIdioma('xx', null, false, ['pt-PT'])).toBe('pt');
  });
  it('o nome do jogo é o mesmo na página e nos textos', () => {
    for (const { id, jogo } of IDIOMAS) if (id !== 'pt') expect(ler(id)['Torre dos Ecos']).toBe(jogo);
  });
  describe('na entrada', () => {
    const guardados = new Map<string, string>();
    const abrir = (link = '') => {
      vi.stubGlobal('localStorage', { getItem: (k: string) => guardados.get(k) ?? null, setItem: (k: string, v: string) => void guardados.set(k, v) });
      vi.stubGlobal('location', { search: link, href: `https://exemplo.test/${link}` });
      vi.stubGlobal('history', { state: null, replaceState: () => {} });
      vi.stubGlobal('navigator', { languages: ['en-US'] });
      return idiomaDoAparelho('save');
    };
    afterEach(() => {
      vi.unstubAllGlobals();
      guardados.clear();
    });
    it('jogo novo pergunta, e pergunta de novo se a pessoa sair sem responder', () => {
      expect(abrir()).toEqual({ id: 'en', perguntar: true });
      expect(abrir('?lang=es')).toEqual({ id: 'es', perguntar: true });
    });
    it('depois da escolha não pergunta mais, com ou sem jogo salvo', () => {
      abrir();
      guardarIdioma('es');
      expect(abrir()).toEqual({ id: 'es', perguntar: false });
      guardados.set('save', '{}');
      expect(abrir()).toEqual({ id: 'es', perguntar: false });
    });
    it('quem já tem jogo salvo nunca vê a pergunta', () => {
      guardados.set('save', '{}');
      expect(abrir()).toEqual({ id: 'pt', perguntar: false });
    });
  });
});
