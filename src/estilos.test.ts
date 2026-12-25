import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/** Repetições antigas e de propósito: um arquivo completa o outro. */
const COMBINADAS = ['.topo', '.botao-compra', '.painel', '.conversa-regente'];

describe('estilos', () => {
  // na 6.0 os prédios da rua usaram o mesmo nome das construções da Vila e pintaram a Vila inteira
  it('uma classe nova não usa o nome de outra tela', () => {
    const onde = new Map<string, Set<string>>();
    for (const f of readdirSync('src', { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.css'))) {
      const css = readFileSync(join('src', f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
      for (const [, grupo] of css.matchAll(/(?:^|\})\s*([^{}@]+)\{/g))
        for (const seletor of grupo.split(',').map((x) => x.trim()))
          if (/^\.[a-z][\w-]*$/.test(seletor)) onde.set(seletor, (onde.get(seletor) ?? new Set()).add(f));
    }
    expect(onde.size).toBeGreaterThan(100);
    expect([...onde].filter(([s, fs]) => fs.size > 1 && !COMBINADAS.includes(s)).map(([s]) => s)).toEqual([]);
  });
});
