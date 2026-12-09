import { useEffect, useRef } from 'react';

// Pilha de painéis abertos: o botão voltar do Android (popstate) fecha o painel do topo.
interface Entrada {
  id: number;
  fechar: () => void;
}

const pilha: Entrada[] = [];
let proximoId = 1;
let ignorar = 0;
let ouvindo = false;

function aoVoltar() {
  if (ignorar > 0) {
    ignorar--;
    return;
  }
  const topo = pilha.pop();
  topo?.fechar();
}

function registrar(fechar: () => void): number {
  if (!ouvindo) {
    window.addEventListener('popstate', aoVoltar);
    ouvindo = true;
  }
  const id = proximoId++;
  pilha.push({ id, fechar });
  history.pushState({ painel: id }, '');
  return id;
}

function desregistrar(id: number) {
  const i = pilha.findIndex((e) => e.id === id);
  if (i < 0) return; // já foi fechado pelo botão voltar
  pilha.splice(i, 1);
  ignorar++;
  history.back();
}

/** Enquanto `aberto`, o botão voltar do aparelho chama `fechar` em vez de sair do jogo. */
export function useVoltarFecha(aberto: boolean, fechar: () => void): void {
  const ref = useRef(fechar);
  ref.current = fechar;
  useEffect(() => {
    if (!aberto) return;
    const id = registrar(() => ref.current());
    return () => desregistrar(id);
  }, [aberto]);
}
