// Idioma do jogo. O código fica em português; `idiomas/marcar.mjs` troca cada texto por `t(...)` na hora de montar.
// Quem importa este arquivo não pode vir antes do dicionário: por isso a entrada é `inicio.ts`.
export type Idioma = 'pt' | 'en' | 'es';

/** `jogo` é o nome do jogo em cada língua. */
export const IDIOMAS: { id: Idioma; nome: string; local: string; jogo: string }[] = [
  { id: 'pt', nome: 'Português', local: 'pt-BR', jogo: 'Torre dos Ecos' },
  { id: 'en', nome: 'English', local: 'en-US', jogo: 'Belfry of Echoes' },
  { id: 'es', nome: 'Español', local: 'es-419', jogo: 'Torre de los Ecos' },
];

const CHAVE = 'torre-dos-ecos:idioma';
let atual: Idioma = 'pt';
let dicionario: Record<string, string> = {};

const valido = (x: string | null | undefined): Idioma | null => IDIOMAS.find((i) => i.id === x)?.id ?? null;

/** Link com ?lang=, escolha guardada, quem já jogava (português) ou a língua do aparelho, nesta ordem. */
export function decidirIdioma(link: string | null, guardado: string | null, jaJogava: boolean, aparelho: readonly string[]): Idioma {
  const escolhido = valido(link) ?? valido(guardado);
  if (escolhido) return escolhido;
  if (jaJogava) return 'pt';
  for (const l of aparelho) {
    const id = valido(l.slice(0, 2).toLowerCase());
    if (id) return id;
  }
  return aparelho.length > 0 ? 'en' : 'pt';
}

/** O idioma desta visita. `perguntar` diz que ninguém escolheu ainda e não há jogo salvo: `id` é só a sugestão. */
export function idiomaDoAparelho(chaveDoSave: string): { id: Idioma; perguntar: boolean } {
  let guardado: string | null = null;
  let jaJogava = false;
  try {
    guardado = localStorage.getItem(CHAVE);
    jaJogava = localStorage.getItem(chaveDoSave) !== null;
  } catch {
    // sem armazenamento, vale a língua do aparelho
  }
  const id = decidirIdioma(new URLSearchParams(location.search).get('lang'), guardado, jaJogava, navigator.languages ?? []);
  if (valido(guardado)) return { id, perguntar: false };
  if (jaJogava) guardar(id);
  return { id, perguntar: !jaJogava };
}

function guardar(id: Idioma): void {
  try {
    localStorage.setItem(CHAVE, id);
  } catch {
    // sem armazenamento, a escolha vale só para esta visita
  }
}

/** Guarda a escolha da pessoa e tira o ?lang= do link, que valeria mais que ela. */
export function guardarIdioma(id: Idioma): void {
  guardar(id);
  const url = new URL(location.href);
  if (!url.searchParams.has('lang')) return;
  url.searchParams.delete('lang');
  history.replaceState(history.state, '', url);
}

export function usarIdioma(id: Idioma, textos: Record<string, string>): void {
  atual = id;
  dicionario = textos;
  if (typeof document !== 'undefined') vestirPagina();
}

/** O nome na aba do navegador e o do app instalado também seguem o idioma. */
function vestirPagina(): void {
  document.documentElement.lang = localDoIdioma();
  document.title = nomeDoJogo();
  const manifesto = document.querySelector<HTMLLinkElement>('link[rel=manifest]');
  if (manifesto && atual !== 'pt') manifesto.href = manifesto.href.replace(/[^/]*$/, `${atual}.webmanifest`);
}

export const idiomaAtual = (): Idioma => atual;
export const nomeDoJogo = (): string => IDIOMAS.find((i) => i.id === atual)!.jogo;
export const localDoIdioma = (): string => IDIOMAS.find((i) => i.id === atual)!.local;

/** Guarda a escolha e abre o jogo de novo: os textos são lidos uma vez só, na entrada. */
export function trocarIdioma(id: Idioma): void {
  if (id === atual) return;
  guardarIdioma(id);
  location.reload();
}

/** Texto no idioma atual, com os valores no lugar de {0}, {1}… Sem tradução, fica o português. */
export function t(chave: string, valores?: readonly unknown[]): string {
  const texto = dicionario[chave] ?? chave;
  return valores ? texto.replace(/\{(\d+)\}/g, (_, n) => String(valores[Number(n)])) : texto;
}

/** A frase no idioma atual, para quem monta com elementos no meio. */
export const fraseCrua = (chave: string): string => dicionario[chave] ?? chave;

/** Junta nomes com "e". Em espanhol, "y" vira "e" antes do som de i: Bruna e Ícaro. */
export function listar(nomes: readonly string[]): string {
  return nomes.reduce((texto, nome) => (texto === '' ? nome : `${texto}${atual === 'es' && /^[ií]/i.test(nome) ? ' e ' : fraseCrua(' e ')}${nome}`), '');
}
