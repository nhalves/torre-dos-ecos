import type { ModoCompra } from '../game/types';
import { useJogo } from '../store/jogo';
import { aoAcionar } from './segurar';

export const PROXIMO_MODO: Record<string, ModoCompra> = { '1': 10, '10': 'marco', marco: 'max', max: 1 };
const NOME_DO_MODO: Record<string, string> = { '1': '×1', '10': '×10', marco: 'Até ×2', max: 'Máx' };

/** O seletor em um botão só, que passa para a próxima quantidade: na luta e na Vila não cabem os quatro. */
export function BotaoModo() {
  const modo = useJogo((s) => s.modoCompra);
  const setModo = useJogo((s) => s.setModoCompra);
  return (
    <button className="ficha" data-dica="Quantos níveis cada toque no rosto de um herói compra" aria-label={`Quantidade por compra: ${modo === 'max' ? 'máximo' : modo === 'marco' ? 'até dobrar' : modo}`} {...aoAcionar(() => setModo(PROXIMO_MODO[String(modo)]))}>
      {NOME_DO_MODO[String(modo)]}
    </button>
  );
}

const MODOS: { modo: ModoCompra; rotulo: string }[] = [
  { modo: 1, rotulo: '×1' },
  { modo: 10, rotulo: '×10' },
  { modo: 'marco', rotulo: 'Até ×2' },
  { modo: 'max', rotulo: '×Máx' },
];

export function SeletorCompra() {
  const modo = useJogo((s) => s.modoCompra);
  const setModo = useJogo((s) => s.setModoCompra);
  return (
    <div className="seletor" role="group" aria-label="Quantidade de compra">
      {MODOS.map((m) => (
        <button key={m.rotulo} className={modo === m.modo ? 'ativo' : ''} aria-pressed={modo === m.modo} aria-label={m.modo === 'marco' ? 'Até dobrar' : undefined} onPointerDown={() => setModo(m.modo)} onClick={() => setModo(m.modo)}>
          {m.rotulo}
        </button>
      ))}
    </div>
  );
}
