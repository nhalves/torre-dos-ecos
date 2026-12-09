# Torre dos Ecos — instruções do projeto

Jogo idle/incremental web. As regras do jogo estão em `docs/GDD.md` (fonte da verdade). O plano de construção está em `docs/PLANO.md`.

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
- `src/components/` e `src/screens/` — interface
- Testes ao lado dos arquivos de `src/game` (`*.test.ts`)

## Regras de código
- Toda regra de jogo fica em `src/game` como função pura e testável. Componentes só exibem e disparam ações.
- Todas as constantes de balanceamento vêm de `src/game/config.ts`.
- Fórmulas nunca podem retornar NaN, Infinity ou negativo — proteger e testar.
- Interface 100% em português do Brasil.
- Mobile-first (360–430 px), tela vertical, alvos de toque ≥ 48 px, usar `onPointerDown` para ações rápidas, nada dependente de hover. Respeitar `env(safe-area-inset-*)`.
- O loop usa `requestAnimationFrame` com delta real; a interface atualiza no máximo ~10x por segundo.
- Save no `localStorage` com `versaoSave` e migração; save corrompido nunca trava o jogo.

## Fluxo de trabalho
- Seguir as fases de `docs/PLANO.md` em ordem, uma por vez.
- Ao terminar cada fase: rodar `npm run build` e `npm test`, corrigir erros, fazer um commit (`fase N: descrição`) e marcar a fase como concluída no PLANO.md.
- Antes de começar uma fase, reler as seções do GDD que ela cita.
- Se uma regra do GDD estiver ambígua, escolher a opção mais simples, seguir em frente e anotar a decisão em `docs/DECISOES.md`.

## Comandos
- `npm run dev` — servidor local (usar `--host` para abrir no celular na mesma rede Wi-Fi)
- `npm run build` — build de produção
- `npm test` — testes
