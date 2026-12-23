import { useEffect } from 'react';
import { Cena } from './cena/Cena';
import { useTelaLarga } from './cena/hooks';
import { PainelLuta } from './cena/PainelLuta';
import { AnimacaoPrestigio } from './components/AnimacaoPrestigio';
import { BarraAbas } from './components/BarraAbas';
import { BemVindo } from './components/BemVindo';
import { Topo } from './components/Topo';
import { Toasts } from './components/Toasts';
import { TelaAcampamento } from './screens/TelaAcampamento';
import { TelaHerois } from './screens/TelaHerois';
import { TelaMais } from './screens/TelaMais';
import { TelaMochila } from './screens/TelaMochila';
import { useJogo } from './store/jogo';
import { useLoop } from './store/useLoop';

/** Barra de espaço ataca de qualquer lugar em que a luta esteja à vista. */
function useAtalhos() {
  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.repeat || e.target !== document.body) return;
      e.preventDefault();
      document.getElementById('alvo-monstro')?.dispatchEvent(new CustomEvent('atacar'));
    };
    window.addEventListener('keydown', aoTeclar);
    return () => window.removeEventListener('keydown', aoTeclar);
  }, []);
}

export default function App() {
  useLoop();
  useAtalhos();
  const larga = useTelaLarga();
  const abaEscolhida = useJogo((s) => s.aba);
  // na tela larga a luta fica sempre à esquerda, então a aba Torre não existe
  const aba = larga && abaEscolhida === 'torre' ? 'herois' : abaEscolhida;
  const luta = larga || aba === 'torre';
  return (
    <div className={`app ${larga ? 'larga' : ''}`}>
      {luta && (
        <section className="luta" aria-label="Luta">
          <Cena />
          <PainelLuta />
        </section>
      )}
      <Topo sobreposto={!larga && aba === 'torre'} />
      {aba !== 'torre' && (
        <main className="conteudo">
          {aba === 'herois' && <TelaHerois />}
          {aba === 'acampamento' && <TelaAcampamento />}
          {aba === 'mochila' && <TelaMochila />}
          {aba === 'mais' && <TelaMais />}
        </main>
      )}
      <BarraAbas aba={aba} semTorre={larga} />
      <Toasts />
      <BemVindo />
      <AnimacaoPrestigio />
    </div>
  );
}
