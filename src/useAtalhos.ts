import { useEffect } from 'react';
import { ABAS } from './components/BarraAbas';
import { PROXIMO_MODO } from './components/SeletorCompra';
import { IDS_HEROIS } from './game/data/herois';
import type { HeroiId } from './game/types';
import { naEncruzilhada, portasAbertas } from './game/portas';
import { pautaAberta } from './game/pauta';
import { refroesConhecidos } from './game/refroes';
import { reliquiasAbertas } from './game/reliquias';
import { pracaAberta } from './screens/Praca';
import { estradaAberta } from './game/estrada';
import { parado } from './store/guarda';
import { useJogo } from './store/jogo';
import { useNoite } from './store/noite';
import { useCanja } from './store/canja';
import { toadasAbertas } from './game/toadas';

export const TECLAS_HABILIDADE: Record<HeroiId, string> = { bruna: 'Q', ravi: 'W', lucia: 'E', tome: 'Z', kira: 'X', icaro: 'C' };

export const TECLAS_SINO = ['J', 'K', 'L'];

/** Lista mostrada em Configurações. */
export const ATALHOS: [string, string][] = [
  ['Espaço', 'Atacar'],
  ['Q, W, E, Z, X, C', 'Habilidades'],
  ['J, K, L', 'Sinos do Céu Partido'],
  ['1 a 6', 'Subir nível do herói'],
  ['B', 'Comprar o melhor agora'],
  ['U', 'Mudar a quantidade por compra'],
  ['H, V, M, S', 'Heróis, Vila, Mochila, Sino'],
  ['A', 'Abrir o mapa'],
  ['P', 'Abrir as câmaras'],
  ['N', 'Negociar com a mercadora'],
  ['R', 'Abrir as cartas'],
  ['T', 'Abrir sua música'],
  ['Y', 'Abrir as toadas'],
  ['0', 'Dar canja'],
  ['9', 'Abrir a bancada'],
  ['J, K, L, na canja', 'Tocar as cordas'],
  ['O', 'Abrir as encruzilhadas'],
  ['Setas ← e →', 'Escolher a porta da encruzilhada'],
  ['G', 'Abrir a estante de relíquias'],
  ['F', 'Ir à praça'],
  ['I', 'Abrir a estrada'],
  ['Espaço, na cidade', 'Bater palma'],
  ['D', 'Abrir o diário'],
  ['Esc', 'Voltar ou fechar a janela'],
];

export function useAtalhos(): void {
  useEffect(() => {
    // espaço aciona um botão só para quem chegou nele pelo teclado
    let peloTeclado = false;
    const aoTocar = () => {
      peloTeclado = false;
    };
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Tab') peloTeclado = true;
      if (e.key === 'Escape' && useJogo.getState().leitura) {
        useJogo.getState().fecharLeitura();
        return;
      }
      if (useNoite.getState().noite || useCanja.getState().sessao || parado()) return;
      if (e.key === 'Escape' && useJogo.getState().ganhosOffline) {
        useJogo.getState().coletarOffline();
        return;
      }
      if (useJogo.getState().leitura || document.querySelector('.modal-fundo')) return;
      const alvo = e.target as HTMLElement;
      if (alvo.matches('textarea, input:not([type=range])')) return;
      if (e.key === 'Escape') {
        // no painel de cima: volta ao anterior ou, se não houver, fecha
        const paineis = document.querySelectorAll('.painel');
        const topo = paineis[paineis.length - 1];
        (topo?.querySelector<HTMLButtonElement>('.painel-voltar') ?? topo?.querySelector<HTMLButtonElement>('.painel-topo > .painel-fechar'))?.click();
        return;
      }
      if (document.querySelector('.painel')) return;
      const jogo = useJogo.getState();
      if (e.code === 'Space') {
        if (peloTeclado && alvo !== document.body) return;
        e.preventDefault();
        if (e.repeat) return;
        document.getElementById('alvo-monstro')?.dispatchEvent(new CustomEvent('atacar'));
        return;
      }
      const tecla = e.key.toUpperCase();
      const heroi = IDS_HEROIS[Number(tecla) - 1];
      const habilidade = IDS_HEROIS.find((id) => TECLAS_HABILIDADE[id] === tecla);
      // com a música aberta, T é dela: no computador a luta já está sempre à vista
      const aba = ABAS.find((a) => a.tecla === tecla && !(a.id === 'torre' && pautaAberta(jogo.estado)));
      const sino = TECLAS_SINO.indexOf(tecla);
      if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && naEncruzilhada(jogo.estado)) {
        if (!e.repeat) jogo.atravessar(jogo.estado.portas.oferta[e.key === 'ArrowLeft' ? 0 : 1]);
      } else if (tecla === 'O') {
        if (portasAbertas(jogo.estado)) jogo.abrirPainel('encruzilhadas');
      } else if (sino >= 0) {
        if (!e.repeat) jogo.tocarSino(sino);
      } else if (habilidade) {
        if (!e.repeat) jogo.usarHabilidade(habilidade);
      } else if (heroi) {
        // só até o próximo a recrutar, como na tela
        const i = IDS_HEROIS.indexOf(heroi);
        if (i === 0 || jogo.estado.herois[IDS_HEROIS[i - 1]].nivel > 0 || jogo.estado.herois[heroi].nivel > 0) jogo.comprarHeroi(heroi);
      } else if (aba) jogo.setAba(aba.id);
      else if (tecla === 'B') jogo.comprarMelhor();
      else if (tecla === 'U') jogo.setModoCompra(PROXIMO_MODO[String(jogo.modoCompra)]);
      else if (tecla === 'A') jogo.abrirPainel('mapa');
      else if (tecla === 'P') {
        if (!jogo.estado.camaras.luta) jogo.abrirPainel('camaras');
      } else if (tecla === 'N') jogo.abrirMercador();
      else if (tecla === 'R') {
        if (refroesConhecidos(jogo.estado)) jogo.abrirPainel('refroes');
      } else if (tecla === 'T') {
        if (pautaAberta(jogo.estado)) jogo.abrirPainel('pauta');
      } else if (tecla === 'G') {
        if (reliquiasAbertas(jogo.estado)) jogo.olharReliquia(null);
      } else if (tecla === 'F') {
        if (pracaAberta(jogo.estado)) jogo.abrirPraca();
      } else if (tecla === 'I') {
        if (estradaAberta(jogo.estado)) jogo.abrirPainel('estrada');
      } else if (tecla === 'Y') {
        if (toadasAbertas(jogo.estado)) jogo.abrirPainel('toadas');
      } else if (tecla === '9') jogo.abrirBancada();
      else if (tecla === '0') useCanja.getState().comecar();
      else if (tecla === 'D') jogo.abrirPainel('diario');
    };
    window.addEventListener('keydown', aoTeclar);
    window.addEventListener('pointerdown', aoTocar, true);
    return () => {
      window.removeEventListener('keydown', aoTeclar);
      window.removeEventListener('pointerdown', aoTocar, true);
    };
  }, []);
}
