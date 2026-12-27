// Acha os textos em português no código e, na hora de montar o jogo, troca cada um por uma consulta ao idioma.
// O código continua escrito em português: a frase em português é a própria chave da tradução.
import { parse } from '@babel/parser';
import traverseMod from '@babel/traverse';
import MagicString from 'magic-string';

const traverse = traverseMod.default ?? traverseMod;

/** Atributos que nunca são texto para ler. */
const ATRIBUTOS_FORA = /^(className|classe|style|key|id|d|viewBox|transform|points|fill|stroke|src|href|type|role|nome|icone|rel|target|accept|pointerEvents|preserveAspectRatio|data-(?!dica).*|aria-(hidden|modal|live|labelledby|controls|describedby|pressed|checked))$/;
/** Listas cujo texto vai para o save: ficam em português e são traduzidas ao mostrar. */
const SEMPRE_PORTUGUES = new Set(['BASES_ITEM', 'SUFIXOS_ITEM']);
const PULAR = new Set(['FIGURAS', 'PADRAO', 'ICONES', 'VOADORES']);
/** Tags que ficam dentro da frase, como <strong>. */
const NA_FRASE = new Set(['strong', 'em', 'b', 'i', 'span', 'small', 'kbd']);

const LETRA = /\p{L}/u;
const frase = (s) => {
  const t = s.trim();
  if (!LETRA.test(t) || t.startsWith('<')) return false;
  if (/[À-ÿ]/.test(t)) return true;
  if (/^[A-Z][a-z]+(-[A-Z][a-z]+)*(\{\d+\})?[.!?…:]?$/.test(t)) return true; // Palavra
  if (!/\s/.test(t) && !/\s/.test(s)) return false;
  return !/(px|\d(ms|s|deg)\b.*(ease|linear)|rgba?\(|translate|scale\(|rotate\(|cubic-|var\(--|gradient|hidden|no-|sans-serif|\bAudio|pointer:|-width|-height|orientation:)/.test(t);
};

const limparJsx = (bruto) => {
  // o mesmo que o React faz com quebras de linha dentro do JSX
  const linhas = bruto.split(/\r\n|\n|\r/);
  let ultima = 0;
  linhas.forEach((l, i) => { if (/[^ \t]/.test(l)) ultima = i; });
  let r = '';
  linhas.forEach((l, i) => {
    let t = l.replace(/\t/g, ' ');
    if (i !== 0) t = t.replace(/^ +/, '');
    if (i !== linhas.length - 1) t = t.replace(/ +$/, '');
    if (t) { if (i !== ultima) t += ' '; r += t; }
  });
  return r;
};

const nomeTag = (el) => (el.openingElement.name.type === 'JSXIdentifier' ? el.openingElement.name.name : '');

/**
 * Lê um arquivo e devolve os textos achados. Com `conhecidos`, devolve também o código com as consultas no lugar.
 * @param {string} codigo @param {string} arquivo @param {Set<string>} [conhecidos] @param {string} [modulo]
 */
export function marcar(codigo, arquivo, conhecidos, modulo) {
  const ast = parse(codigo, { sourceType: 'module', plugins: arquivo.endsWith('x') ? ['typescript', 'jsx'] : ['typescript'] });
  const textos = new Map();
  /** Trocas a fazer. Uma pode estar dentro da outra, então cada uma escreve o próprio miolo com `pedaco`. */
  const trocas = [];
  const trocar = (ini, fim, escrever) => trocas.push({ ini, fim, escrever });
  /** O código entre dois pontos, já com as trocas que estão ali dentro. */
  const pedaco = (ini, fim) => {
    let texto = '';
    let onde = ini;
    for (const t of trocas) {
      if (t.ini < onde || t.fim > fim) continue;
      texto += codigo.slice(onde, t.ini) + t.escrever();
      onde = t.fim;
    }
    return texto + codigo.slice(onde, fim);
  };
  const achar = (chave, tipo, certeza = true) => {
    if (!textos.has(chave)) textos.set(chave, { tipo, certeza });
    return !!conhecidos?.has(chave);
  };
  const feitos = new WeakSet();

  /** Junta texto, valores e tags de uma frase do JSX em uma chave só: "Seu recorde é <0>{1}</0>". */
  const juntar = (filhos) => {
    let chave = '';
    let n = 0;
    const pecas = [];
    const andar = (lista) => {
      for (const f of lista) {
        if (f.type === 'JSXText') {
          chave += limparJsx(f.value);
          feitos.add(f);
        } else if (f.type === 'JSXExpressionContainer') {
          if (f.expression.type === 'JSXEmptyExpression') continue;
          if (f.expression.type === 'StringLiteral' && !LETRA.test(f.expression.value)) {
            chave += f.expression.value;
            feitos.add(f.expression);
            continue;
          }
          chave += `{${n++}}`;
          pecas.push(() => pedaco(f.expression.start, f.expression.end));
        } else if (f.closingElement && NA_FRASE.has(nomeTag(f)) && f.children.length > 0) {
          const k = n++;
          chave += `<${k}>`;
          pecas.push(() => `(__c) => ${pedaco(f.openingElement.start, f.openingElement.end)}{__c}</${nomeTag(f)}>`);
          andar(f.children);
          chave += `</${k}>`;
        } else {
          chave += `{${n++}}`;
          pecas.push(() => pedaco(f.start, f.end));
        }
      }
    };
    andar(filhos);
    return { chave, pecas };
  };

  const temTexto = (f) => f.type === 'JSXText' && LETRA.test(f.value);
  const cabeNaFrase = (f) =>
    f.type === 'JSXText' || f.type === 'JSXExpressionContainer' ||
    (f.type === 'JSXElement' && (f.openingElement.selfClosing || (NA_FRASE.has(nomeTag(f)) && f.children.every(cabeNaFrase))));
  /** Um valor que devolve um bloco inteiro ({aberto && <div>…}) não faz parte da frase. */
  const bloco = (f) => {
    if (f.type === 'JSXElement') return nomeTag(f) === 'br';
    if (f.type !== 'JSXExpressionContainer') return false;
    const e = f.expression;
    return e.type === 'LogicalExpression' && /JSX/.test(e.right.type) && !(e.right.type === 'JSXElement' && NA_FRASE.has(nomeTag(e.right)));
  };

  const familia = (path) => {
    const filhos = path.node.children;
    let grupo = [];
    const fechar = () => {
      let g = grupo;
      grupo = [];
      // espaço e ícone nas pontas ficam fora da frase
      const ponta = (f) => (f.type === 'JSXText' && limparJsx(f.value).trim() === '') || (f.type === 'JSXElement' && f.openingElement.selfClosing) || (f.type === 'JSXExpressionContainer' && (f.expression.type === 'JSXEmptyExpression' || (f.expression.type === 'StringLiteral' && f.expression.value.trim() === '')));
      while (g.length && ponta(g[0])) g = g.slice(1);
      while (g.length && ponta(g.at(-1))) g = g.slice(0, -1);
      if (!g.some(temTexto) || g.some((f) => feitos.has(f))) return;
      const { chave, pecas } = juntar(g);
      const [, antes, meio, depois] = /^(\s*)([\s\S]*?)(\s*)$/.exec(chave);
      if (!achar(meio, 'jsx')) return;
      const lados = (t) => (t ? `{${JSON.stringify(t)}}` : '');
      trocar(g[0].start, g.at(-1).end, () => `${lados(antes)}{__r(${JSON.stringify(meio)}, [${pecas.map((p) => p()).join(', ')}])}${lados(depois)}`);
    };
    for (const f of filhos) (cabeNaFrase(f) && !bloco(f) ? grupo.push(f) : fechar());
    fechar();
  };

  const fora = (path) =>
    path.findParent((p) => {
      if (p.isJSXAttribute()) return ATRIBUTOS_FORA.test(typeof p.node.name.name === 'string' ? p.node.name.name : '');
      if (p.isVariableDeclarator()) return PULAR.has(p.node.id.name);
      if (p.isTSType() || p.isImportDeclaration() || p.isExportDeclaration() && p.node.source) return true;
      return false;
    }) !== null;
  const portugues = (path) => path.findParent((p) => p.isVariableDeclarator() && SEMPRE_PORTUGUES.has(p.node.id.name)) !== null;
  /** 'dia' em `${n === 1 ? 'dia' : 'dias'}`: palavra solta que vai para a tela. */
  const palavraNaTela = (path) => {
    if (path.key === 0 && path.parentPath.isCallExpression() && path.parentPath.node.callee.name === 'flutuar') return true;
    let p = path;
    while (p.parentPath.isConditionalExpression() || p.parentPath.isLogicalExpression()) {
      if (p.key === 'test' || (p.parentPath.isLogicalExpression() && p.key === 'left' && p.parentPath.node.operator === '&&')) return false;
      p = p.parentPath;
    }
    return p.parentPath.isTemplateLiteral() || (p.parentPath.isJSXExpressionContainer() && !p.parentPath.parentPath.isJSXAttribute());
  };

  traverse(ast, {
    JSXElement: familia,
    JSXFragment: familia,
    TemplateLiteral(path) {
      if (path.parentPath.isTaggedTemplateExpression() || path.parentPath.isTSLiteralType() || fora(path)) return;
      const { quasis, expressions } = path.node;
      const chave = quasis.map((q, i) => q.value.cooked + (i < expressions.length ? `{${i}}` : '')).join('');
      const fixo = quasis.map((q) => q.value.cooked).join(' ');
      if (!LETRA.test(fixo) || !frase(chave.replace(/\{\d+\}/g, '7'))) return;
      if (!achar(chave, 'molde')) return;
      trocar(path.node.start, path.node.end, () => `__t(${JSON.stringify(chave)}, [${expressions.map((e) => pedaco(e.start, e.end)).join(', ')}])`);
    },
    StringLiteral(path) {
      const { node, parentPath: pai } = path;
      if (feitos.has(node) || fora(path)) return;
      if (pai.isBinaryExpression() && pai.node.operator !== '+') return;
      if (pai.isSwitchCase() || pai.isTSLiteralType() || pai.isTSEnumMember() || (pai.isMemberExpression() && path.key === 'property')) return;
      if ((pai.isObjectProperty() || pai.isObjectMethod()) && path.key === 'key') return;
      const junta = path.key === 0 && pai.isCallExpression() && pai.node.callee.property?.name === 'join' && LETRA.test(node.value) && /^\s|\s$/.test(node.value);
      const solta = !frase(node.value) && LETRA.test(node.value) && palavraNaTela(path);
      if (!frase(node.value) && !junta && !solta) return;
      if (!achar(node.value, 'texto', !solta) || portugues(path)) return;
      const chamada = `__t(${JSON.stringify(node.value)})`;
      trocar(node.start, node.end, () => (pai.isJSXAttribute() ? `{${chamada}}` : chamada));
    },
  });

  // a de fora vem antes da de dentro
  trocas.sort((a, b) => a.ini - b.ini || b.fim - a.fim);
  const ms = new MagicString(codigo);
  let feito = 0;
  for (const t of trocas) {
    if (t.ini < feito) continue;
    ms.overwrite(t.ini, t.fim, t.escrever());
    feito = t.fim;
  }
  const mudou = trocas.length > 0;
  if (mudou && modulo) ms.prepend(`import { ${arquivo.endsWith('x') ? 't as __t, r as __r' : 't as __t'} } from ${JSON.stringify(modulo)};\n`);
  return { textos, mudou, codigo: mudou ? ms.toString() : codigo, mapa: () => ms.generateMap({ hires: 'boundary', source: arquivo }) };
}

/** Arquivos que não têm texto para quem joga. */
export const SEM_TEXTO = /(\.test\.tsx?|\.d\.ts|src\/(idioma[^/]*|inicio[^/]*)\.tsx?|simulacao\.ts|game\/resumo\.ts|game\/dev\.ts|PainelDev\.tsx|data\/icones\.ts)$/;
