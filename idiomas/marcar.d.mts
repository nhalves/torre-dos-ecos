export const SEM_TEXTO: RegExp;
export function marcar(codigo: string, arquivo: string, conhecidos?: Set<string>, modulo?: string): { textos: Map<string, { tipo: string; certeza: boolean }>; mudou: boolean; codigo: string; mapa: () => object };
