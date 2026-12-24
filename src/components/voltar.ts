import { useEffect, useRef } from 'react';

// Pilha de painéis abertos: o botão voltar do Android (popstate) fecha o painel do topo.
interface Entrada {
  id: number;
  fechar: () => void;
}

const pilha: Entrada[] = [];
let proximoId = 1;
let ignorar = 0; // voltas pedidas pelo próprio jogo, ainda a caminho
let sobrando = 0; // entradas no histórico cujo painel já fechou
let esperando = 0; // painéis abertos durante uma volta: entram no histórico quando ela termina
let ouvindo = false;

function aoVoltar() {
  if (ignorar > 0) {
    ignorar--;
    for (; ignorar === 0 && esperando > 0; esperando--) history.pushState({ painel: true }, '');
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
  // um painel que abre no lugar de outro aproveita a entrada dele: voltar e avançar ao mesmo tempo tiraria a pessoa do jogo
  if (sobrando > 0) sobrando--;
  else if (ignorar > 0) esperando++;
  else history.pushState({ painel: true }, '');
  return id;
}

function desregistrar(id: number) {
  const i = pilha.findIndex((e) => e.id === id);
  if (i < 0) return; // já foi fechado pelo botão voltar
  pilha.splice(i, 1);
  if (esperando > 0) {
    esperando--;
    return;
  }
  sobrando++;
  setTimeout(() => {
    if (sobrando === 0) return;
    ignorar++;
    history.go(-sobrando);
    sobrando = 0;
  });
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
