# Arquitetura

Como o código do Torre dos Ecos está organizado e como mexer nele sem quebrar o progresso de quem joga. As regras do jogo estão em [GDD.md](GDD.md), e o motivo de cada escolha em [DECISOES.md](DECISOES.md).

## Visão geral

O jogo é um site estático. Não há servidor, conta nem chamada de rede durante a partida, só os arquivos do próprio jogo.

| Peça | Uso |
|---|---|
| React 18 e TypeScript (`strict`) | Interface |
| Zustand | Estado e ações |
| Vite e vite-plugin-pwa | Build, instalação e funcionamento sem internet |
| Vitest | Testes das regras |
| Web Audio | Trilha e efeitos, sintetizados na hora |

A ideia central é separar as regras da tela. Tudo que decide alguma coisa no jogo é função pura em `src/game`, sem React. A interface só mostra o estado e dispara ações.

```mermaid
flowchart LR
    Toque[Toque ou tecla] --> Store[src/store]
    Relogio[useLoop, a cada 100 ms] --> Store
    Store --> Regras[src/game]
    Regras -- estado novo --> Store
    Store --> Tela[src/screens, src/cena, src/components]
    Regras -- eventos --> Store
    Store -- eventos --> Efeitos[Som, partículas e avisos]
    Store <--> Save[(localStorage)]
```

## Pastas

| Pasta | O que tem |
|---|---|
| `src/game/` | Regras: combate, economia, save e simulação. **Nunca importa React.** Os testes ficam ao lado (`*.test.ts`) |
| `src/game/config.ts` | Todas as constantes de balanceamento |
| `src/game/data/` | Conteúdo: heróis, classes, monstros, textos da história, conquistas |
| `src/store/` | Store do Zustand, loop, gravação do save e eventos |
| `src/cena/` | A luta: cenário, anel, habilidades, regras das regiões, câmaras e partículas |
| `src/screens/` | Abas e painéis: Heróis, Vila, Mochila, relíquias, Sino, câmaras, mercadora, praça, mapa, Diário, estrada e a noite na cidade |
| `src/praca/` | O que sai da praça: mensagem com o código, link de amigo, datas da semana e desenho do cartão |
| `src/components/` | Peças reaproveitadas: painel, topo, abas, avisos |
| `src/audio/` | Instrumentos, trilha de cada região, batida de cada toada (`batidas.ts`) e o relógio do compasso |
| `src/assets/arte/` | Imagens geradas pelos scripts. Não editar à mão |
| `scripts/` | Geradores de arte, de ícones e da versão em um arquivo só |
| `docs/imagens/` | Capturas usadas na documentação. Não entram no jogo |

## O ciclo do jogo

1. `useLoop` roda em `requestAnimationFrame`, junta o tempo real e chama a simulação a cada 100 ms, no máximo.
2. `tick` recebe o estado e o tempo passado, anda em passos de até 1 s e devolve `{ estado, eventos }`. Ele não altera o estado recebido.
3. A store guarda o estado novo e distribui os eventos: chefe vencido, peça achada, golpe anunciado.
4. Som, partículas e avisos escutam os eventos. As regras não sabem que eles existem.

Ausências de 60 segundos ou mais passam por `calcularGanhosOffline`, em vez de simular segundo por segundo.

O anel do compasso segue `src/audio/relogio.ts`. A trilha acerta esse relógio enquanto toca, e sem som ele continua sozinho no mesmo andamento.

**Som.** `mesa.ts` monta o caminho do som (instrumentos de cada lado, eco, compressor e teto) e aceita um `OfflineAudioContext`, para medir volumes sem tocar. `harmonia.ts` diz o acorde que está soando: em `som.ts`, `vidro`, `marimba` e `viola` passam por ele e caem sempre na escala da região. Música e andamento novos esperam o anel fechar. Com os dois volumes em zero o áudio fica suspenso. O atraso de fone sem fio (`atraso.ts`) fica no `localStorage`, em `torre-dos-ecos:atraso-som`, porque é do aparelho e não do progresso.

**Fluidez.** O anel é uma animação do navegador, e o código só confere a hora dela; escrever o tamanho a cada quadro o fazia engasgar junto com a luta. `clonarEstado` roda dez vezes por segundo e só copia dados simples: nada de `Date`, `Map` ou classe no estado. Lista comprida na tela pede `memo` comparando os campos, porque o estado é refeito a cada passo.

**Abertura.** O `vite.config.ts` avisa na página que o jogo vem a seguir (`adiantarJogo`), e ele baixa enquanto a pessoa escolhe o idioma.

## Torre da semana

Uma tentativa é um `GameState` inteiro e separado, criado por `criarTentativa`. Enquanto ela dura, a store troca `estado` por ele e deixa o jogo de verdade em `guardado`. Assim nenhuma regra precisa saber de onde vieram os heróis, e nada da tentativa vaza para o progresso: `guardarTentativa` leva só o melhor andar e os prêmios das metas.

O que é sorteado na semana sai de `sorteioDe(texto)`, com semente no número da semana. Mudar a ordem de listas usadas nesse sorteio (condições, relíquias, refrões, classes) muda as semanas. Item novo entra no fim da lista.

## A estrada

`src/game/estrada.ts` tem as regras da noite, puras, e `src/game/costumes.ts` o que ela muda na torre. A noite em andamento vive só em `src/store/noite.ts`, com relógio próprio, chamado pelo `useLoop` e antes de cada palma. No save entram as noites vencidas, o último trio e a música de cada cidade.

Para uma cidade nova: acrescente em `data/cidades.ts` (ordem de leitura, regra, ruas e medida), o recorde em `ANDARES_ESTRADA`, a cena em `data/cenas-estrada.ts` e a arte em `scripts/arte-cidades-2.cjs`. O código de amigo guarda a cidade pela ordem de `CIDADES_NO_CODIGO`, em `amigos.ts`: só acrescente no fim.

## Save

Fica no `localStorage`, gravado a cada 10 s, ao trocar de aba e ao fechar. Com a aba escondida nada grava, para a ausência contar inteira. `src/store/guarda.ts` decide quem pode gravar: só a última aba aberta, e nunca por cima de um save de versão mais nova.

| Chave | Conteúdo |
|---|---|
| `torre-dos-ecos-save` | O save atual |
| `torre-dos-ecos-save-reserva` | Cópia recente, usada se o principal estragar |
| `torre-dos-ecos-save-antes-da-vN` | O save intacto, guardado antes de converter para o formato N. Ficam as duas conversões mais novas |
| `torre-dos-ecos-save-dia-AAAA-MM-DD` | Como o jogo estava no começo daquele dia. Ficam os três dias mais novos |
| `torre-dos-ecos-save-corrompido` | Um save que não deu para ler, ou que quebrou a tela |
| `torre-dos-ecos:aba` | Qual aba está com o jogo |
| `torre-dos-ecos:aparelho` | Texto maior, tela acesa e quantidade por compra. É do aparelho e não vai no save |
| `torre-dos-ecos:atraso-som` | O atraso do fone sem fio, medido em Configurações. Também é do aparelho |
| `torre-dos-ecos-save-antes-de-importar` | O progresso que a última troca (importar, voltar a uma cópia ou apagar) substituiu |

Ao abrir, o save passa pelas migrações e é mesclado sobre um estado inicial. Campo que falta ganha o valor padrão, e número inválido é descartado. Um save de versão mais nova que o jogo é recusado, sem ser alterado.

Se o save sumiu ou não abre, o jogo usa a reserva e, sem ela, a cópia do dia mais nova. Se o navegador fica sem espaço, `persistencia.ts` apaga as cópias mais velhas, uma por vez, até o progresso de agora caber.

**Para guardar algo novo no save:**

1. Acrescente o campo em `types.ts` e o valor inicial em `estado.ts`.
2. Some 1 em `VERSAO_SAVE` e crie a entrada correspondente em `MIGRACOES`, no `save.ts`. Se for só campo novo, ela devolve o save como está.
3. Se o campo for lista ou objeto que pode ser nulo, ensine `mesclar` a validar.
4. Escreva um teste que carrega um save da versão anterior.

**Nunca troque um `id`** de herói, nota, classe, dueto, memória, conquista ou desafio. Eles estão gravados no save de quem joga.

## Segurança

O [SECURITY.md](../SECURITY.md) diz o que é falha e como avisar. No código:

- **Todo save é tratado como texto de um desconhecido.** `save.ts` limita andar (`ANDAR_SAVE_MAX`), melhoria, listas e textos. Os limites ficam bem acima do que se alcança jogando: há save de verdade com mais de 800 peças na mochila. Número novo que entre em um laço ou no tamanho de uma lista precisa de limite ali e de um caso em `save-hostil.test.ts`.
- **Para saber se um `id` existe, use `Object.hasOwn`,** nunca `in`: `'constructor' in TABELA` dá verdadeiro.
- **Nada que venha de um save ou código vai para `dangerouslySetInnerHTML`.** Só o `Icone` usa isso, com desenhos fixos do código.
- **Política de conteúdo.** O `vite.config.ts` põe na página publicada uma regra que só deixa carregar arquivos do próprio endereço. Script de fora, medição de uso ou fonte externa são bloqueados até a regra mudar. Ela não vale em `npm run dev` nem na versão em um arquivo só.
- **O `localStorage` é do domínio, não da pasta.** Todo projeto publicado em `nhalves.github.io` lê e apaga o save deste jogo. Não publique ali código em que você não confia.
- **Publicação.** Cada etapa do `pages.yml` tem só a permissão que usa, as ações ficam presas ao código exato e os pacotes instalam sem rodar scripts próprios. O `overrides` do `package.json` troca o `glob`, usado só na montagem, por uma versão sem falhas conhecidas; pode sair quando o `workbox-build` atualizar.

## Rodar e testar

Use o Node.js 22, o mesmo da publicação.

```bash
npm install
npm run dev        # http://localhost:5173/
npm test
npm run build      # confere os tipos e gera dist/
npm run preview    # serve dist/ em http://localhost:4173/torre-dos-ecos/
```

Abrir os arquivos do repositório direto em um servidor comum mostra uma página em branco, porque o navegador não lê TypeScript. Use sempre `npm run dev` ou a versão gerada em `dist/`.

**Ritmo do jogo.** `src/game/simulacao.ts` joga sozinho, sem tela, comprando o que o botão "Melhor compra" sugere. O teste `simulacao.test.ts` falha se a primeira subida sair da meta de 30 a 50 minutos até o andar 30. Rode depois de mexer em `config.ts`.

**Painel dev.** Sete toques no número da versão, no fim da aba Ajuda das Configurações, abrem um painel com ouro, andares, Ecos, itens, velocidade do tempo e simulação de ausência. Ele altera o save de verdade, então baixe uma cópia antes.

## Arte e ícones

Cenários, monstros e heróis são SVG escritos nos scripts e exportados em WebP pelo Chromium do [Playwright](https://playwright.dev/).

| Comando | O que gera |
|---|---|
| `node scripts/gerar-arte.cjs [nome ...]` | Tudo em `src/assets/arte/`, ou só as figuras citadas. Pede o Playwright instalado globalmente |
| `node scripts/gerar-icones.cjs` | Os PNGs de `public/`, a partir dos SVGs. Pede o Playwright acessível ao Node |
| `node scripts/gerar-arquivo-unico.mjs saida.html` | O jogo inteiro em um HTML, para testar por link antes de publicar |
| `node scripts/gerar-itch.mjs saida.zip` | O pacote que se envia à página do itch.io |

Os arquivos `scripts/arte-*.cjs` guardam os desenhos de cada parte e são usados pelo `gerar-arte.cjs`. Para mudar um personagem, edite o desenho e gere de novo.

## Publicação

Cada push na `main` roda [`pages.yml`](../.github/workflows/pages.yml): instala, testa, gera o build e publica `dist/` no GitHub Pages. Se um teste falhar, nada vai ao ar. Um pull request passa pelos mesmos testes em [`conferir.yml`](../.github/workflows/conferir.yml), sem publicar.

Em uma cópia do repositório, ative em **Settings → Pages → Source: GitHub Actions**. O caminho do site vem do nome do repositório, pela variável `BASE_PATH`.

**Atualização de quem já joga.** O service worker novo fica esperando. `src/store/atualizar.ts` troca a versão quando a pessoa esconde a aba e nada está no meio; o botão em Configurações troca na hora. O código, os estilos e as fontes entram no cache da instalação; a arte entra quando aparece (`runtimeCaching` no `vite.config.ts`). Se a página pedir um arquivo que já saiu do servidor, `public/reabrir.js` abre o jogo de novo.

**Imagem do link.** `public/capa.jpg` (1200 × 630) aparece quando o endereço é compartilhado. As etiquetas ficam no `index.html`.

Ao lançar uma versão, atualize também `VERSAO_JOGO` em `src/screens/mais/PainelConfiguracoes.tsx`, o [CHANGELOG](../CHANGELOG.md) e, se alguma regra mudou, o [GDD](GDD.md) e o [guia](GUIA.md). O CHANGELOG, o guia e o README têm versões `.en.md` e `.es.md`, que mudam junto.

## Idiomas

O código fica em português, e a frase em português é a chave da tradução.

- **Dicionários:** `idiomas/en.json` e `idiomas/es.json`, um por idioma. `{0}` é um valor e `<1>…</1>` é um trecho com estilo; a tradução pode mudar a ordem, mas não o conjunto. `idiomas/nao-traduzir.json` lista o que parece texto e não é.
- **Montagem:** `idiomas/vite.mjs` passa cada arquivo por `idiomas/marcar.mjs`, que troca os textos conhecidos por consultas ao dicionário. Nos testes isso fica desligado e tudo sai em português.
- **Entrada:** `src/inicio.ts` escolhe o idioma e carrega o dicionário **antes** do resto do jogo, porque as listas de textos são lidas uma vez só, quando os arquivos abrem. Por isso trocar de idioma recarrega a página. Na versão em um arquivo só, `src/inicio-unico.ts` faz o mesmo com os dicionários embutidos.
- **Escolha:** guardada fora do save, em `torre-dos-ecos:idioma`. `?lang=en` no link vale mais que ela, só naquela visita. Sem escolha guardada e sem save, `src/idioma-escolha.ts` pergunta antes de carregar o jogo, e o link só decide qual língua fica em destaque. Essa tela é feita sem React e tem estilo próprio, porque o resto ainda não baixou.
- **Nome do jogo:** fica em `IDIOMAS` (`src/idioma.ts`) e no dicionário, e um teste confere que são iguais. O app instalado usa `en.webmanifest` ou `es.webmanifest`, gerados em `vite.config.ts`. O endereço, o repositório e as chaves do save não mudam.
- **Save sempre em português:** os nomes das peças são guardados em português e traduzidos ao mostrar, com `nomeDaPeca`. Texto traduzido nunca vai para o save.
- **Números e datas:** `decimal`, `formatarNumero` e `localDoIdioma`, nunca vírgula escrita à mão.
- **Texto novo:** escreva em português, rode `node idiomas/extrair.mjs en` e `es`, e acrescente as traduções. Um idioma novo é um dicionário completo, uma linha em `IDIOMAS` (`src/idioma.ts`) e uma em `inicio.ts` e `idioma-embutido.ts`.

## Convenções

- Texto do jogo, nomes no código e documentos em português do Brasil.
- Fórmulas nunca devolvem `NaN`, infinito ou negativo.
- Celular primeiro, em tela vertical de 360 a 430 px, com alvos de toque de 48 px ou mais e nada que dependa de passar o mouse.
- O dourado é só para ouro e para o que dá para comprar agora.

**itch.io.** O jogo também sai no itch.io, na mesma versão da `main`. Depois de publicar, gere o pacote no mesmo commit, com `node scripts/gerar-itch.mjs saida.zip`, e troque o arquivo na página de lá. Esse pacote usa caminhos relativos e não tem a parte de instalar nem de abrir sem internet, porque o jogo roda dentro da página do itch.io. O progresso de lá é separado do progresso do endereço oficial.
