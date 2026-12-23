import { useEffect } from 'react';
import { ABAS } from './components/BarraAbas';
import { IDS_HEROIS } from './game/data/herois';
import { useJogo } from './store/jogo';

/** Lista mostrada em Configurações. */
export const ATALHOS: [string, string][] = [
  ['Espaço', 'Atacar'],
  ['1 a 6', 'Subir nível do herói'],
  ['B', 'Comprar o melhor agora'],
  ['H, V, M, S', 'Heróis, Vila, Mochila, Sino'],
  ['A', 'Abrir o mapa'],
  ['D', 'Abrir o diário'],
  ['Esc', 'Fechar painel'],
];

export function useAtalhos(): void {
  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('.modal-fundo')) return;
      const alvo = e.target as HTMLElement;
      if (alvo.matches('textarea, input:not([type=range])')) return;
      if (e.key === 'Escape') {
        // fecha o painel de cima
        const botoes = document.querySelectorAll<HTMLButtonElement>('.painel-fechar');
        botoes[botoes.length - 1]?.click();
        return;
      }
      if (document.querySelector('.painel')) return;
      const jogo = useJogo.getState();
      if (e.code === 'Space') {
        // com um botão em foco, espaço aciona o botão
        if (alvo !== document.body || e.repeat) return;
        e.preventDefault();
        document.getElementById('alvo-monstro')?.dispatchEvent(new CustomEvent('atacar'));
        return;
      }
      const tecla = e.key.toUpperCase();
      const heroi = IDS_HEROIS[Number(tecla) - 1];
      const aba = ABAS.find((a) => a.tecla === tecla);
      if (heroi) {
        // só até o próximo a recrutar, como na tela
        const i = IDS_HEROIS.indexOf(heroi);
        if (i === 0 || jogo.estado.herois[IDS_HEROIS[i - 1]].nivel > 0 || jogo.estado.herois[heroi].nivel > 0) jogo.comprarHeroi(heroi);
      } else if (aba) jogo.setAba(aba.id);
      else if (tecla === 'B') jogo.comprarMelhor();
      else if (tecla === 'A') jogo.abrirPainel('mapa');
      else if (tecla === 'D') jogo.abrirPainel('diario');
    };
    window.addEventListener('keydown', aoTeclar);
    return () => window.removeEventListener('keydown', aoTeclar);
  }, []);
}
