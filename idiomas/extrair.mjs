// Lista os textos do jogo e confere as traduções. Uso: node idiomas/extrair.mjs [idioma]
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { marcar, SEM_TEXTO } from './marcar.mjs';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
export function textosDoJogo() {
  const r = new Map();
  for (const f of readdirSync(join(RAIZ, 'src'), { recursive: true, encoding: 'utf8' }).map((x) => `src/${x}`).sort()) {
    if (!/\.tsx?$/.test(f) || SEM_TEXTO.test(f)) continue;
    for (const [chave, v] of marcar(readFileSync(join(RAIZ, f), 'utf8'), f).textos) if (!r.has(chave)) r.set(chave, { ...v, arquivo: f });
  }
  return r;
}
export const ler = (nome) => JSON.parse(readFileSync(join(RAIZ, 'idiomas', `${nome}.json`), 'utf8'));

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const fora = new Set(ler('nao-traduzir'));
  const todos = [...textosDoJogo()].filter(([k]) => !fora.has(k));
  const id = process.argv[2];
  const falta = id ? todos.filter(([k]) => !(k in ler(id))) : todos;
  for (const [k, v] of falta) console.log(`${v.arquivo}\t${v.certeza ? '' : '?'}\t${JSON.stringify(k)}`);
  console.error(`${falta.length} de ${todos.length}`);
}
