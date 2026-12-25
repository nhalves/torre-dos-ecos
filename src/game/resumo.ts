// O resumo que a pessoa copia para contar como foi o teste. Sem nome, sem código de save.
import { idiomaAtual, nomeDoJogo } from '../idioma';
import { recordeDe } from './agora';
import type { GameState } from './types';

export interface Aparelho {
  largura: number;
  altura: number;
  navegador: string;
}

/** Nome e versão do navegador e do sistema, sem o resto da identificação do aparelho. */
export function navegadorCurto(ua: string): string {
  const nav = /(Edg|OPR|SamsungBrowser|Firefox|FxiOS|CriOS|Chrome|Version)\/(\d+)/.exec(ua);
  const nome: Record<string, string> = { Edg: 'Edge', OPR: 'Opera', SamsungBrowser: 'Samsung', FxiOS: 'Firefox', CriOS: 'Chrome', Version: 'Safari' };
  const todos = ['Edg', 'OPR', 'SamsungBrowser'].map((n) => new RegExp(`(${n})\\/(\\d+)`).exec(ua)).find(Boolean) ?? nav;
  const sistema = [/Android \d+/, /iPhone OS \d+/, /iPad/, /Windows/, /Mac OS X/, /CrOS/, /Linux/].map((r) => r.exec(ua)?.[0]).find(Boolean) ?? '?';
  return `${todos ? `${nome[todos[1]] ?? todos[1]} ${todos[2]}` : '?'}, ${sistema}`;
}

/** Em inglês de propósito: quem lê os testes recebe de todo lado. */
export function resumoDoTeste(s: GameState, versao: string, a: Aparelho): string {
  const min = Math.round(Math.max(0, s.estatisticas.tempoJogadoS) / 60);
  return [
    `${nomeDoJogo()} ${versao} (${idiomaAtual()})`,
    `Floor ${s.andarAtual}, best ${recordeDe(s)}, Bells ${s.estatisticas.prestigios}`,
    `Played ${Math.floor(min / 60)}h${String(min % 60).padStart(2, '0')}, taps ${s.estatisticas.toques}, bosses lost ${s.estatisticas.chefesFalhados}`,
    `${a.largura}x${a.altura}, ${navegadorCurto(a.navegador)}`,
  ].join('\n');
}
