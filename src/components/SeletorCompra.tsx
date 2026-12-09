import type { ModoCompra } from '../game/types';
import { useJogo } from '../store/jogo';

const MODOS: { modo: ModoCompra; rotulo: string }[] = [
  { modo: 1, rotulo: '×1' },
  { modo: 10, rotulo: '×10' },
  { modo: 'max', rotulo: '×Máx' },
];

export function SeletorCompra() {
  const modo = useJogo((s) => s.modoCompra);
  const setModo = useJogo((s) => s.setModoCompra);
  return (
    <div className="seletor" role="group" aria-label="Quantidade de compra">
      {MODOS.map((m) => (
        <button key={m.rotulo} className={modo === m.modo ? 'ativo' : ''} onPointerDown={() => setModo(m.modo)} onClick={() => setModo(m.modo)}>
          {m.rotulo}
        </button>
      ))}
    </div>
  );
}
