import { useLayoutEffect } from 'react';
import { Cena } from './cena/Cena';
import { PalcoDaCanja } from './cena/Canja';
import { FaixaPauta } from './cena/FaixaPauta';
import { Habilidades } from './cena/Habilidades';
import { usePaisagemBaixa, useTelaEnorme, useTelaLarga } from './cena/hooks';
import { PainelCamara } from './cena/Camara';
import { PainelLuta } from './cena/PainelLuta';
import { AnimacaoFundicao } from './screens/Fundicao';
import { AnimacaoPrestigio } from './components/AnimacaoPrestigio';
import { BarraAbas } from './components/BarraAbas';
import { BemVindo } from './components/BemVindo';
import { ConviteInstalar } from './components/ConviteInstalar';
import { Historia } from './components/Historia';
import { Parado, SemGravar } from './components/Parado';
import { Topo } from './components/Topo';
import { Toasts } from './components/Toasts';
import { useTelaAcesa } from './components/tela';
import { Agora, ProximaAbertura } from './screens/mais/Agora';
import { Mapa } from './screens/mais/Mapa';
import { Paineis } from './screens/mais/Paineis';
import { Missoes } from './screens/mais/PainelDiario';
import { EntradaCamaras, ResultadoCamara } from './screens/Camaras';
import { EntradaPraca, FimDaSemana } from './screens/Praca';
import { NoiteNaCidade } from './screens/Noite';
import { camarasAbertas } from './game/camaras';
import { comecando, luzDaLicao } from './game/licoes';
import { TelaHerois } from './screens/TelaHerois';
import { TelaMochila } from './screens/TelaMochila';
import { TelaSino } from './screens/TelaSino';
import { TelaVila } from './screens/TelaVila';
import { useEstado, useJogo } from './store/jogo';
import { Dicas } from './components/Dicas';
import { useNoite } from './store/noite';
import { usePreferencias } from './store/preferencias';
import { useLoop } from './store/useLoop';
import { useAtalhos } from './useAtalhos';

/** Onde a pessoa parou de rolar em cada aba. */
const rolagem = new Map<string, number>();

export default function App() {
  useLoop();
  useAtalhos();
  useTelaAcesa();
  const textoGrande = usePreferencias((p) => p.textoGrande);
  useLayoutEffect(() => {
    document.documentElement.classList.toggle('texto-grande', textoGrande);
  }, [textoGrande]);
  const larga = useTelaLarga();
  const enorme = useTelaEnorme();
  const baixa = usePaisagemBaixa();
  const abaEscolhida = useJogo((s) => s.aba);
  const abrirPainel = useJogo((s) => s.abrirPainel);
  // na tela larga a luta fica sempre à vista, então a aba Torre não existe
  const naCamara = useJogo((s) => s.estado.camaras.luta !== null);
  // a torre segue por trás, sem interromper quem está tocando em outra cidade
  const tocando = useNoite((s) => s.noite !== null);
  const naSemana = useJogo((s) => s.guardado !== null);
  // a terceira coluna espera a pessoa aprender a primeira tela
  const comColuna = useEstado((s) => !comecando(s)) && enorme && !naSemana;
  const comCamaras = useEstado(camarasAbertas);
  // no celular a câmara ocupa a tela toda
  const aba = larga ? (abaEscolhida === 'torre' ? 'herois' : abaEscolhida) : naCamara ? 'torre' : abaEscolhida;
  const luta = larga || aba === 'torre';
  const luz = useJogo((s) => luzDaLicao(s.estado));
  return (
    <div data-luz={luz} data-tela={aba} className={`app ${larga ? 'larga' : ''} ${comColuna ? 'enorme' : ''}`}>
      {comColuna && (
        <aside className="coluna">
          <Agora maximo={2} />
          <ProximaAbertura />
          <h2 className="titulo-tela">Missões</h2>
          <Missoes />
          <div className="linha-entre">
            <h2 className="titulo-tela">A torre</h2>
            <button className="botao botao-sec" onClick={() => abrirPainel('mapa')}>
              Abrir mapa
            </button>
          </div>
          {comCamaras && <EntradaCamaras />}
          <EntradaPraca classe="coluna-praca" />
          <div className="coluna-mapa">
            <Mapa resumo />
          </div>
        </aside>
      )}
      {luta && (
        <section className="luta" aria-label="Luta">
          <Cena />
          <FaixaPauta />
          {!baixa && <Habilidades />}
          {naCamara ? <PainelCamara /> : <PainelLuta />}
        </section>
      )}
      <Topo sobreposto={!larga && aba === 'torre'} />
      {aba !== 'torre' && (
        <main key={aba} className="conteudo" ref={(el) => void (el && (el.scrollTop = rolagem.get(aba) ?? 0))} onScroll={(e) => rolagem.set(aba, e.currentTarget.scrollTop)}>
          {aba === 'herois' && <TelaHerois />}
          {aba === 'vila' && <TelaVila />}
          {aba === 'mochila' && <TelaMochila />}
          {aba === 'sino' && <TelaSino />}
        </main>
      )}
      {(larga || !naCamara) && <BarraAbas aba={aba} semTorre={larga} />}
      <Paineis />
      <ResultadoCamara />
      <FimDaSemana />
      {tocando ? (
        <NoiteNaCidade />
      ) : (
        <>
          <Toasts />
          <ConviteInstalar />
          <Historia />
          <BemVindo />
        </>
      )}
      <PalcoDaCanja />
      <AnimacaoPrestigio />
      <AnimacaoFundicao />
      <Dicas />
      <SemGravar />
      <Parado />
    </div>
  );
}
