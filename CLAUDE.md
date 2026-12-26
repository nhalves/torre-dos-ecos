# Torre dos Ecos — instruções do projeto

Jogo idle/incremental web. As regras do jogo estão em `docs/GDD.md` (fonte da verdade). `docs/ARQUITETURA.md` explica o código, o save, a arte e a publicação. As etapas já construídas estão em `docs/PLANO.md`.

## Stack
- Vite + React 18 + TypeScript (strict)
- Zustand para o estado
- CSS Modules ou CSS simples (sem framework de UI pesado)
- vite-plugin-pwa para funcionar offline e ser instalável
- Vitest para testes da lógica
- Sem backend, sem login, sem anúncios, sem chamadas de rede em tempo de jogo

## Estrutura
- `src/game/` — lógica pura: tipos, `config.ts` (todas as constantes), fórmulas, `tick`, save/load, migrações. **Nenhum import de React aqui.**
- `src/game/data/` — heróis, construções, conquistas, nomes de itens
- `src/store/` — store Zustand que chama a lógica de `src/game`
- `src/cena/` — a luta: cenário, anel, habilidades, partículas
- `src/components/` e `src/screens/` — interface
- `src/audio/` — trilha e efeitos sintetizados, relógio do compasso
- `src/assets/arte/` — imagens geradas por `scripts/gerar-arte.cjs`; não editar à mão
- `docs/GUIA.md`, `CHANGELOG.md` e `README.md` — documentação de quem joga e visita, cada um com a versão `.en.md` e `.es.md` ao lado; as três línguas mudam juntas, com os nomes de `idiomas/en.json` e `idiomas/es.json`
- Testes ao lado dos arquivos de `src/game` (`*.test.ts`)

## Regras de código
- Toda regra de jogo fica em `src/game` como função pura e testável. Componentes só exibem e disparam ações.
- Todas as constantes de balanceamento vêm de `src/game/config.ts`.
- Fórmulas nunca podem retornar NaN, Infinity ou negativo — proteger e testar.
- O texto do jogo se escreve em português do Brasil, no próprio código, e sai em português, inglês e espanhol. Texto novo ou mudado precisa das traduções em `idiomas/en.json` e `idiomas/es.json`: `node idiomas/extrair.mjs en` mostra o que falta, e os testes recusam a falta. Como funciona: `docs/ARQUITETURA.md`, seção Idiomas.
- Mobile-first (360–430 px), tela vertical, alvos de toque ≥ 48 px, usar `onPointerDown` para ações rápidas, nada dependente de hover. Respeitar `env(safe-area-inset-*)`.
- O loop usa `requestAnimationFrame` com delta real; a interface atualiza no máximo ~10x por segundo.
- Save no `localStorage` com `versaoSave` e migração; save corrompido nunca trava o jogo.

## Fluxo de trabalho
- As fases e versões de `docs/PLANO.md` até a 8.2 estão concluídas. Uma versão nova entra lá como mais uma linha.
- Ao terminar cada versão: rodar `npm run build` e `npm test`, corrigir erros, fazer um commit (`Versão X.Y: descrição`), marcar no PLANO.md e atualizar `VERSAO_JOGO`, `CHANGELOG.md`, `docs/GDD.md` e `docs/GUIA.md`, com o CHANGELOG e o guia também em inglês e espanhol.
- Antes de começar, reler as seções do GDD que a mudança toca.
- Push na `main` publica o jogo.
- Se uma regra do GDD estiver ambígua, escolher a opção mais simples, seguir em frente e anotar a decisão em `docs/DECISOES.md`.

## Comandos
- `npm run dev` — servidor local (usar `--host` para abrir no celular na mesma rede Wi-Fi)
- `npm run build` — build de produção
- `npm test` — testes
