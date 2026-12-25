import { atualizarJogo, versaoNovaPronta } from '../pwa';
import { useJogo } from './jogo';
import { useNoite } from './noite';

/** A versão nova entra quando a pessoa sai da aba, e nunca no meio de uma câmara, da torre da semana, de uma noite ou de uma conversa. */
export function atualizarSemAtrapalhar(): void {
  const { estado, guardado, leitura, painel } = useJogo.getState();
  if (!versaoNovaPronta() || guardado || estado.camaras.luta || leitura || painel || useNoite.getState().noite) return;
  void atualizarJogo();
}
