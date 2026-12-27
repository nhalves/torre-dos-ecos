import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { TelaDeErro } from './components/TelaDeErro';
import { iniciarPwa } from './pwa';
import '@fontsource/grenze-gotisch/latin-600.css';
import '@fontsource/alegreya-sans/latin-500.css';
import '@fontsource/alegreya-sans/latin-700.css';
import '@fontsource/alegreya-sans/latin-800.css';
import { iniciarConvites } from './praca/mandar';
import { iniciarSom } from './audio/som';
import { tomarVez } from './store/guarda';
import './styles.css';
import './cena/cena.css';
import './cena/teatro.css';
import './cena/manha.css';
import './screens/telas.css';
import './screens/reliquias.css';
import './screens/praca.css';
import './screens/minuto.css';
import './screens/festa.css';
import './screens/abertura.css';

tomarVez();
iniciarPwa();
if (import.meta.env.VITE_ITCH === '1') document.documentElement.dataset.itch = '';
iniciarSom();
iniciarConvites();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <TelaDeErro>
      <App />
    </TelaDeErro>
  </StrictMode>,
);
