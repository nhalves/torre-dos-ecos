import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useAjuda } from '../store/ajuda';
import { useJogo } from '../store/jogo';
import { useVoltarFecha } from './voltar';
import './dicas.css';

/** Quanto o mouse para em cima de algo antes de a explicação aparecer. */
const ESPERA_MS = 350;
const MARGEM = 8;

interface Aberta {
  alvo: HTMLElement;
  texto: string;
}

const comDica = (e: Event): HTMLElement | null => (e.target instanceof Element ? e.target.closest<HTMLElement>('[data-dica]') : null);

/** O ponto de interrogação do topo. No celular é o jeito de perguntar; no computador basta parar o mouse. */
export function BotaoAjuda() {
  const ligada = useAjuda((s) => s.ligada);
  const alternar = useAjuda((s) => s.alternar);
  return (
    <button className={`botao-ajuda ${ligada ? 'ligada' : ''}`} aria-label="O que é isto?" aria-pressed={ligada} data-dica="Toque aqui e depois em qualquer coisa contornada, para saber o que ela faz" onClick={alternar}>
      ?
    </button>
  );
}

/** Explica qualquer elemento com `data-dica`: ao parar o mouse nele ou, no modo de ajuda, ao tocar. */
export function Dicas() {
  const ligada = useAjuda((s) => s.ligada);
  const desligar = useAjuda((s) => s.desligar);
  const [aberta, setAberta] = useState<Aberta | null>(null);
  const caixa = useRef<HTMLDivElement>(null);
  useVoltarFecha(ligada, desligar);
  // outra tela abriu: a pergunta já não é sobre o que está à vista
  const tela = useJogo((s) => `${s.aba} ${s.painel} ${s.leitura?.id ?? ''}`);
  useEffect(() => {
    desligar();
    setAberta(null);
  }, [tela, desligar]);

  useEffect(() => {
    if (ligada) return;
    let relogio = 0;
    let sobre: HTMLElement | null = null;
    const sair = () => {
      window.clearTimeout(relogio);
      sobre = null;
      setAberta(null);
    };
    const entrar = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const alvo = comDica(e);
      if (alvo === sobre) return;
      sair();
      sobre = alvo;
      if (alvo) relogio = window.setTimeout(() => alvo.isConnected && setAberta({ alvo, texto: alvo.dataset.dica ?? '' }), ESPERA_MS);
    };
    document.addEventListener('pointerover', entrar);
    document.addEventListener('pointerdown', sair);
    document.addEventListener('wheel', sair, { passive: true });
    document.documentElement.addEventListener('pointerleave', sair);
    return () => {
      sair();
      document.removeEventListener('pointerover', entrar);
      document.removeEventListener('pointerdown', sair);
      document.removeEventListener('wheel', sair);
      document.documentElement.removeEventListener('pointerleave', sair);
    };
  }, [ligada]);

  useEffect(() => {
    if (!ligada) return;
    document.documentElement.classList.add('ajudando');
    const doBotao = (e: Event) => e.target instanceof Element && e.target.closest('.botao-ajuda') !== null;
    // na captura, antes de o jogo ouvir: aqui o toque pergunta, não usa
    const perguntar = (e: Event) => {
      if (doBotao(e)) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.type !== 'pointerdown') return;
      const alvo = comDica(e);
      if (alvo) setAberta({ alvo, texto: alvo.dataset.dica ?? '' });
      else desligar();
    };
    const eventos = ['pointerdown', 'pointerup', 'mousedown', 'click'];
    for (const nome of eventos) document.addEventListener(nome, perguntar, true);
    return () => {
      document.documentElement.classList.remove('ajudando');
      for (const nome of eventos) document.removeEventListener(nome, perguntar, true);
      setAberta(null);
    };
  }, [ligada, desligar]);

  // em cima do que explica ou, sem espaço, embaixo; sempre dentro da tela
  useLayoutEffect(() => {
    const el = caixa.current;
    if (!aberta || !el) return;
    const a = aberta.alvo.getBoundingClientRect();
    const c = el.getBoundingClientRect();
    const x = Math.min(window.innerWidth - c.width - MARGEM, Math.max(MARGEM, a.left + a.width / 2 - c.width / 2));
    const acima = a.top - c.height - MARGEM;
    const y = acima >= MARGEM ? acima : Math.min(window.innerHeight - c.height - MARGEM, a.bottom + MARGEM);
    el.style.transform = `translate(${x}px, ${y}px)`;
  }, [aberta]);

  return (
    <>
      {ligada && !aberta && (
        <div className="ajuda-faixa" role="status">
          Toque no que quer entender. A luta espera.
        </div>
      )}
      {aberta && (
        <div ref={caixa} className="dica-caixa" role="tooltip">
          {aberta.texto}
        </div>
      )}
    </>
  );
}
