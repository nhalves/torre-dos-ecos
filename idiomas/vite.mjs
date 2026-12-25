// Liga as traduções na montagem do jogo.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { marcar, SEM_TEXTO } from './marcar.mjs';

const caminho = (x) => fileURLToPath(new URL(x, import.meta.url));

export function idiomas() {
  const conhecidos = new Set(Object.keys(JSON.parse(readFileSync(caminho('./en.json'), 'utf8'))));
  const raiz = caminho('../src/').replaceAll('\\', '/');
  return {
    name: 'idiomas',
    enforce: 'pre',
    transformIndexHtml: { order: 'pre', handler: (html) => (process.env.VITE_ARQUIVO_UNICO === '1' ? html.replace('/src/inicio.ts', '/src/inicio-unico.ts') : html) },
    transform(codigo, id) {
      const arquivo = id.split('?')[0].replaceAll('\\', '/');
      if (!arquivo.startsWith(raiz) || !/\.tsx?$/.test(arquivo) || SEM_TEXTO.test(arquivo)) return null;
      const r = marcar(codigo, arquivo, conhecidos, arquivo.endsWith('x') ? `${raiz}idioma-jsx.tsx` : `${raiz}idioma.ts`);
      return r.mudou ? { code: r.codigo, map: r.mapa() } : null;
    },
  };
}
