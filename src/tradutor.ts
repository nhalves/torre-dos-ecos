// O tradutor do navegador troca os textos da página por elementos dele. O React depois tenta tirar o que
// já não está no lugar, dá erro e a tela some. Aqui essas duas operações passam a aceitar a troca.
const tirar = Node.prototype.removeChild;
const inserir = Node.prototype.insertBefore;

Node.prototype.removeChild = function <T extends Node>(this: Node, filho: T): T {
  return filho.parentNode === this ? (tirar.call(this, filho) as T) : filho;
};

Node.prototype.insertBefore = function <T extends Node>(this: Node, novo: T, antes: Node | null): T {
  return inserir.call(this, novo, antes && antes.parentNode !== this ? null : antes) as T;
};
