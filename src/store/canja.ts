import { create } from 'zustand';
import { passosDoAnelAgora, tocarNaCanja } from '../audio/som';
import { agoraS, periodoDoAnel, progressoDoAnel } from '../audio/relogio';
import { escreverFrase, julgarNota, parteDaFrase, type Acerto, type NotaDaCanja } from '../game/canja';
import { CANJA_JANELA_BOA_S } from '../game/config';
import type { EventoJogo, HeroiId } from '../game/types';
import { useJogo } from './jogo';

export interface NotaNoPalco extends NotaDaCanja {
  saiu: Acerto | 'perdida' | null;
}

export type FimDaCanja = Extract<EventoJogo, { tipo: 'canja' }>;

export interface SessaoDeCanja {
  heroi: HeroiId;
  anel: 4 | 8;
  notas: NotaNoPalco[];
  fora: number;
  seguidas: number;
  /** O último toque, para a tela responder. `n` muda a cada um. */
  resposta: { saiu: Acerto | 'fora'; faixa: number; n: number } | null;
  fim: FimDaCanja | null;
}

interface StoreCanja {
  sessao: SessaoDeCanja | null;
  comecar: () => void;
  tocar: (faixa: number, t?: number) => void;
  /** Marca o que passou sem ninguém tocar e fecha a frase no fim. Chamado a cada quadro. */
  andar: () => void;
  sair: () => void;
}

/** Tempo para se achar antes da primeira nota. */
const ENTRADA_S = 2.4;
const RESPIRO_S = 0.5;

// Onde a música está, em anéis desde o começo da frase (negativo na entrada).
// Só a fração vem do relógio: ele muda de âncora quando a trilha acerta o passo.
let posicao = 0;
let fase = 0;

function acompanhar(t: number): number {
  const d = progressoDoAnel(t) - fase;
  return posicao + d - Math.round(d);
}

export const segundosPorPassoAgora = (anel: number): number => periodoDoAnel() / anel;

/** Quantos segundos faltam para cada nota, no instante de agora. */
export function ateANota(s: SessaoDeCanja, passo: number, t = agoraS()): number {
  return (passo - acompanhar(t) * s.anel) * segundosPorPassoAgora(s.anel);
}

export const useCanja = create<StoreCanja>((set, get) => {
  const fechar = () => {
    const { sessao } = get();
    if (!sessao || sessao.fim) return;
    const quantas = (q: Acerto) => sessao.notas.filter((n) => n.saiu === q).length;
    const fim = useJogo.getState().terminarCanja(sessao.heroi, parteDaFrase(sessao.notas.length, quantas('perfeita'), quantas('boa'), sessao.fora));
    set({ sessao: fim ? { ...sessao, fim } : null });
  };
  return {
    sessao: null,
    comecar: () => {
      if (get().sessao) return;
      const heroi = useJogo.getState().aceitarCanja();
      if (!heroi) return;
      const anel = passosDoAnelAgora();
      fase = progressoDoAnel(agoraS());
      posicao = fase - Math.ceil(ENTRADA_S / periodoDoAnel() + fase);
      const frase = escreverFrase(useJogo.getState().estado.canja.niveis[heroi], anel, Math.random);
      set({ sessao: { heroi, anel, notas: frase.map((n) => ({ ...n, saiu: null })), fora: 0, seguidas: 0, resposta: null, fim: null } });
    },
    andar: () => {
      const { sessao } = get();
      if (!sessao || sessao.fim) return;
      const t = agoraS();
      posicao = acompanhar(t);
      fase = progressoDoAnel(t);
      const passou = (n: NotaNoPalco) => n.saiu === null && ateANota(sessao, n.passo, t) < -CANJA_JANELA_BOA_S;
      if (sessao.notas.some(passou)) set({ sessao: { ...sessao, seguidas: 0, notas: sessao.notas.map((n) => (passou(n) ? { ...n, saiu: 'perdida' } : n)) } });
      if (ateANota(sessao, sessao.notas[sessao.notas.length - 1].passo, t) < -RESPIRO_S) fechar();
    },
    tocar: (faixa, t = agoraS()) => {
      const { sessao } = get();
      if (!sessao || sessao.fim) return;
      const i = sessao.notas.findIndex((n) => n.faixa === faixa && n.saiu === null && julgarNota(ateANota(sessao, n.passo, t)) !== null);
      const n = (sessao.resposta?.n ?? 0) + 1;
      if (i < 0) {
        // na entrada a pessoa pode experimentar as cordas à vontade
        const entrada = ateANota(sessao, 0, t) > CANJA_JANELA_BOA_S;
        tocarNaCanja(sessao.heroi, faixa, entrada ? 'boa' : 'fora');
        set({ sessao: { ...sessao, fora: sessao.fora + (entrada ? 0 : 1), seguidas: 0, resposta: { saiu: entrada ? 'boa' : 'fora', faixa, n } } });
        return;
      }
      const saiu = julgarNota(ateANota(sessao, sessao.notas[i].passo, t))!;
      tocarNaCanja(sessao.heroi, faixa, saiu);
      set({ sessao: { ...sessao, seguidas: sessao.seguidas + 1, resposta: { saiu, faixa, n }, notas: sessao.notas.map((x, k) => (k === i ? { ...x, saiu } : x)) } });
    },
    sair: () => {
      if (get().sessao?.fim) set({ sessao: null });
      else {
        fechar();
        set({ sessao: null });
      }
      useJogo.setState({ emCanja: false });
    },
  };
});
