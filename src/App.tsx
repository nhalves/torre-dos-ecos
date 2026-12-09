import { AnimacaoPrestigio } from './components/AnimacaoPrestigio';
import { BarraAbas } from './components/BarraAbas';
import { BemVindo } from './components/BemVindo';
import { Topo } from './components/Topo';
import { Toasts } from './components/Toasts';
import { TelaAcampamento } from './screens/TelaAcampamento';
import { TelaHerois } from './screens/TelaHerois';
import { TelaMais } from './screens/TelaMais';
import { TelaMochila } from './screens/TelaMochila';
import { TelaTorre } from './screens/TelaTorre';
import { useJogo } from './store/jogo';
import { useLoop } from './store/useLoop';

export default function App() {
  useLoop();
  const aba = useJogo((s) => s.aba);
  return (
    <div className="app">
      <Topo />
      <main className="conteudo">
        {aba === 'torre' && <TelaTorre />}
        {aba === 'herois' && <TelaHerois />}
        {aba === 'acampamento' && <TelaAcampamento />}
        {aba === 'mochila' && <TelaMochila />}
        {aba === 'mais' && <TelaMais />}
      </main>
      <BarraAbas />
      <Toasts />
      <BemVindo />
      <AnimacaoPrestigio />
    </div>
  );
}
