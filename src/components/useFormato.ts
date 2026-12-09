import { formatarNumero } from '../game/format';
import { useEstado } from '../store/jogo';

/** Retorna um formatador que respeita a notação escolhida nas configurações. */
export function useFormato(): (n: number) => string {
  const notacao = useEstado((s) => s.configuracoes.notacao);
  return (n: number) => formatarNumero(n, notacao);
}
