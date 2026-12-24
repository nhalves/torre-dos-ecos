import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { iniciarPwa } from './pwa';
import '@fontsource/grenze-gotisch/latin-600.css';
import '@fontsource/alegreya-sans/latin-500.css';
import '@fontsource/alegreya-sans/latin-700.css';
import '@fontsource/alegreya-sans/latin-800.css';
import { iniciarConvites } from './praca/mandar';
import { iniciarSom } from './audio/som';
import './styles.css';
import './cena/cena.css';
import './cena/teatro.css';
import './cena/manha.css';
import './screens/telas.css';
import './screens/reliquias.css';
import './screens/praca.css';
import './screens/minuto.css';
import './screens/abertura.css';

iniciarPwa();
iniciarSom();
iniciarConvites();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
