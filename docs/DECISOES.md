# Decisões de projeto

Por que cada coisa ficou do jeito que está, na ordem em que foi decidida. É um registro histórico: cada seção vale para a versão do título, e uma versão posterior pode ter mudado a regra. Para as regras de hoje, veja o [GDD](GDD.md); para o resumo de cada versão, as [novidades](../CHANGELOG.md).

- **Primeira versão:** [Fase 1](#fase-1--base-técnica) · [2](#fase-2--economia-e-acampamento) · [3](#fase-3--heróis-e-combate) · [4](#fase-4--equipamentos) · [5](#fase-5--ganhos-offline) · [6](#fase-6--prestígio) · [7](#fase-7--missões-e-conquistas) · [8](#fase-8--pwa-e-polimento) · [9](#fase-9--balanceamento-e-dev) · [10](#fase-10--publicação)
- **Versão 2.0:** [Etapa 1](#versão-20-etapa-1--nova-luta) · [2](#versão-20-etapa-2--interface-inteira) · [3](#versão-20-etapa-3--jogar-com-as-mãos) · [4](#versão-20-etapa-4--o-mundo) · [5](#versão-20-etapa-5--longo-prazo)
- **Depois:** [2.1](#versão-21--consertos-e-sino-justo) · [2.2](#versão-22--partitura-do-sino-e-vila-útil) · [2.3](#versão-23--duetos) · [2.4](#versão-24--o-final-da-regente) · [2.5](#versão-25--a-volta-ao-jogo) · [2.6](#versão-26--câmaras-de-equipamento) · [2.7](#versão-27--mercadora) · [2.8](#versão-28--classes-dos-heróis) · [3.0](#versão-30--refrões-e-luta-com-impacto) · [3.1](#versão-31--além-do-céu) · [3.2](#versão-32--relíquias) · [3.3](#versão-33--praça-viva) · [3.4](#versão-34--o-que-fazer-agora) · [3.5](#versão-35--encruzilhadas-e-instrumentos) · [3.6](#versão-36--o-minuto) · [3.7](#versão-37--a-noite-em-que-o-sino-rachou) · [4.0](#versão-40--uma-que-ela-não-conheça) · [4.1](#versão-41--a-praça-sabe-de-cor) · [5.0](#versão-50--a-estrada) · [5.1](#versão-51--outra-margem) · [5.2](#versão-52--a-hora-do-sino) · [5.3](#versão-53--o-pessoal-do-teatro) · [5.4](#versão-54--quem-espera-também-sobe) · [6.0](#versão-60--o-dia-seguinte) · [6.1](#versão-61--a-manhã-na-praça) · [6.2](#versão-62--um-começo-com-mais-calma) · [6.3](#versão-63--viagem-sem-pressa) · [6.4](#versão-64--no-meio-da-subida) · [6.5](#versão-65--o-outro-lado-da-torre) · [6.6](#versão-66--mais-uma-antes-de-ir) · [6.7](#versão-67--o-dia-inteiro) · [6.8](#versão-68--em-três-línguas) · [6.9](#versão-69--aprender-jogando) · [7.0](#versão-70--portas-abertas) · [7.1](#versão-71--em-que-língua) · [7.2](#versão-72--um-nome-em-cada-língua) · [7.3](#versão-73--cada-um-com-sua-mania) · [7.4](#versão-74--mãos-livres) · [7.4.1](#versão-741--rede-de-segurança) · [7.5](#versão-75--na-palma-da-mão) · [7.6](#versão-76--sobe-enquanto-você-descansa) · [7.7](#versão-77--no-tom) · [7.8](#versão-78--para-não-perder-o-fio) · [8.0](#versão-80--cada-subida-um-ritmo) · [8.1](#versão-81--nada-se-perde) · [8.2](#versão-82--cada-peça-tem-um-som) · [8.3](#versão-83--sem-adivinhação)

## Fase 1 — Base técnica
- O loop roda em `requestAnimationFrame`, acumula o delta real e chama `tick` a cada ~100 ms (≤ 10 atualizações de UI por segundo). Dentro do `tick` a simulação anda em passos de no máximo 1 s.
- `tick` é puro: clona o estado (`structuredClone`) e devolve `{ estado, eventos }`. Os eventos (abates, drops, chefe falhou…) viram avisos na interface.
- O save mescla o JSON lido sobre um estado inicial: campos ausentes ganham o valor padrão e números inválidos (NaN, Infinity, negativos) são descartados. Um save que não dá para ler é copiado para `torre-dos-ecos-save-corrompido` e o jogo começa do zero.
- `formatarNumero` trunca em vez de arredondar (999.999.999 vira "999M", nunca "1000M"). Números fracionados menores que 10 mostram uma casa (ex.: "0,5" de ouro/s).
- Itens equipados ficam dentro do herói (`herois[id].equip`), e não no inventário. O limite de 40 vale só para a mochila.

## Fase 2 — Economia e Acampamento
- Só a primeira construção ainda escondida aparece como "???"; as seguintes nem aparecem, para a lista não ficar cheia de mistérios.
- Uma construção revelada continua visível depois (se já foi comprada alguma vez, mesmo após o prestígio).
- O botão ×Máx mostra o preço de 1 unidade (desabilitado) quando não há ouro para nenhuma.
- O modo de compra (×1/×10/×Máx) é compartilhado entre Heróis e Acampamento e não é salvo.
- Multiplicadores globais de ouro (Ecos não gastos e Ganância) valem tanto para o acampamento quanto para os monstros.

## Fase 3 — Heróis e combate
- Andar múltiplo de 10 tem **apenas o chefe** (uma luta). Vencer leva ao próximo andar.
- Entre um monstro e o próximo há uma pausa de 0,25 s (`TEMPO_ENTRE_MONSTROS_S`) e o dano que sobra não passa para o próximo monstro. Sem isso, o ouro/s seria sempre DPS/15 em qualquer andar e não haveria motivo para subir.
- Crítico: chance base 0%, Ravi dá +5%, crítico causa ×3 (`MULT_CRITICO`). No DPS automático o crítico entra como valor esperado; no toque ele é sorteado e aparece em dourado.
- Lúcia (+25% contra chefes) só conta enquanto se luta contra um chefe; o DPS mostrado é o normal.
- Ao falhar o chefe: volta 1 andar, esse andar conta como limpo e o auto-subir é desligado. "Desafiar chefe" religa o auto-subir e vai direto ao chefe.
- As setas ◀ ▶ navegam entre andares já alcançados. Descer desliga o auto-subir para o jogador poder farmar.
- Recrutar compra sempre 1 nível (preço de recrutamento), qualquer que seja o modo ×1/×10/×Máx. A lista mostra os heróis recrutados e só o próximo a recrutar.
- O HP do monstro é limitado a 1e300 para nunca virar Infinity.

## Fase 4 — Equipamentos
- Bônus do item = bônus da raridade × (1 + andar/100) × (1 + 10% × melhoria). Arma soma o valor inteiro ao dano do herói; armadura soma metade ao dano do herói; amuleto soma metade ao ouro por monstro do grupo. Os bônus somam entre si (dano do herói × (1 + arma + armadura/2)).
- Só herói recrutado pode equipar. Amuletos de heróis não recrutados (ex.: depois do prestígio) não contam até o herói ser recrutado de novo; os itens continuam equipados nele.
- Custo de melhoria = fragmentos da raridade × 2 × (melhoria atual + 1). Ex.: Raro +0→+1 custa 20, +9→+10 custa 200.
- Desmontar devolve os fragmentos da raridade **mais metade** dos fragmentos gastos em melhorias, para melhorar não ser um desperdício.
- Mochila cheia (40): o item novo é desmontado na hora e vira fragmentos (com aviso se for Incomum ou melhor).
- Itens equipados não podem ser desmontados direto; é preciso desequipar antes. "Desmontar Comuns" nunca mexe em itens equipados.
- Um item continua marcado como "novo" até o jogador sair da aba Mochila.

## Fase 5 — Ganhos offline
- O tempo fora é medido entre `ultimoSave` e a hora de abrir. Se o relógio do aparelho voltou (agora < ultimoSave), o ganho é zero.
- O combate offline usa o **monstro normal** do andar atual, mesmo em andar de chefe: abates = tempo ÷ (HP/DPS + 0,25 s), e o ouro é 50% do ouro desses monstros. Os abates contam nas estatísticas (e nas missões), mas não geram itens nem sobem andar.
- A janela "Bem-vindo de volta" só aparece com 60 s ou mais de ausência. Ausências menores, ao voltar de outra aba, são simuladas normalmente pelo `tick`.
- A volta de outra aba é detectada pelo `visibilitychange` (relógio real) e também por um salto de 60 s ou mais entre quadros do rAF (celular que dormiu sem avisar).
- Enquanto a janela não é fechada com "Coletar", o save já inclui esses ganhos, para eles nunca se perderem se o jogo for fechado.

## Fase 6 — Prestígio
- O andar usado na fórmula de Ecos é o `andarMax` da run atual.
- Herança nível n começa a run com 1.000 × 10^n de ouro (nível 1 = 10.000). Sem Herança, começa com os 15 de ouro normais.
- Salto: começa no andar 5 × nível. Se esse andar for de chefe (10, 20…), começa um andar antes, para não cair direto num chefe sem heróis.
- Todos os nós da árvore custam 2^nível (1, 2, 4, 8…). Ganância, Fúria e Herança não têm limite de níveis.
- As missões ativas continuam após o prestígio (o progresso delas vem das estatísticas, que não resetam).
- O equipamento continua no herói. Para os heróis voltarem a usá-lo, basta recrutá-los de novo.
- A confirmação do prestígio é um segundo toque no mesmo botão (pode ser desligada nas Configurações). A animação dura 2 s e o estado troca no meio dela.

## Fase 7 — Missões e conquistas
- Missões são concluídas e pagas **automaticamente** (com aviso), sem botão de resgatar, e uma nova é sorteada na hora. As 3 ativas têm tipos diferentes.
- O progresso vem das estatísticas: cada missão guarda o valor da estatística quando começou. "Alcance o andar N" usa o andar máximo da run atual.
- As metas escalam com o maior andar já alcançado (`andarMaxHistorico`). Recompensas: 2/3 das vezes ouro (≈ 60 monstros do andar máximo atual), 1/3 das vezes fragmentos (5 + andar/3).
- 26 conquistas, cada uma com +1% de dano global (somadas: 10 conquistas = +10%).
- A bolinha vermelha na aba Mais aparece quando uma conquista ou missão é concluída e some ao abrir a aba. A aba Mochila ganha bolinha quando há itens novos.
- Conquistas e missões são conferidas no fim de cada `tick` e depois de cada ação do jogador.

## Fase 8 — PWA e polimento
- Os ícones vêm de `public/icon.svg` e `public/icon-maskable.svg`. Os PNGs (192, 512, maskable e apple-touch) são gerados por `node scripts/gerar-icones.cjs` (usa o Chromium do Playwright) e ficam no repositório, porque o Android exige PNG para instalar.
- O service worker (Workbox, `registerType: autoUpdate`) guarda todos os arquivos do build: o jogo abre sem internet depois da primeira visita. Testado com o navegador offline.
- Botão "Instalar o jogo" na aba Mais e nas Configurações. Ele usa o `beforeinstallprompt`; se o navegador não oferecer o evento (iPhone, ou já recusado), mostra instruções para Android, iPhone e PC. Some quando o jogo já roda instalado.
- Botão voltar do Android: cada painel aberto entra numa pilha com `history.pushState`; o voltar fecha só o painel do topo. Fechar pelo ✕ consome a entrada do histórico, para não ficarem "voltas" sobrando. Na janela "Bem-vindo de volta", o voltar equivale a "Coletar".
- Vibração (se o aparelho suportar e estiver ligada): curta no toque, mais longa no crítico, padrão especial ao vencer um chefe ou achar um Lendário.
- Exportar/importar: Base64 do JSON do save (com suporte a acentos). Importar valida o código antes de substituir o progresso.
- Apagar progresso pede duas confirmações seguidas.
- 7 toques no texto da versão (fim das Configurações) abrem o painel dev (fase 9).

## Fase 9 — Balanceamento e dev
- Painel dev: 7 toques no texto da versão (fim das Configurações). Tem ouro, andar, Ecos, fragmentos, gerar item (de chefe ou Lendário), simular 1 h / 10 h offline e velocidade ×1/×10/×100. Com a velocidade alterada, aparece um selo vermelho "⏩ ×N" no topo.
- Simulação headless (`src/game/simulacao.ts`, testada em `simulacao.test.ts`): o bot compra sempre o que tem o melhor "tempo de retorno" (heróis valem mais quando ele está travado num chefe), equipa os melhores itens, desmonta os Comuns, desafia o chefe de novo quando o DPS sobe 60% ou depois de 2 min, e ecoa no andar 35. O resultado é a mediana de 6 simulações (0 e 2 toques/s × 3 sementes), porque os drops variam muito.
- Resultado com os números do GDD: andar 10 em ~3 min, andar 30 em **~53 min** na 1ª run. Na 2ª run o andar 30 levava ~31 min, acima da meta de ~20.
- **Ajuste:** `PRESTIGIO_ANDAR_DESCONTO` passou de 25 para **20**, e a fórmula ficou `piso(((andarMáx − 20) / 5) ^ 1,5)`. O andar 30 agora dá 2 Ecos (antes 1) e o 35 dá 5 (antes 2). Com isso, a 2ª run chega ao andar 30 em **~24 min** (mediana). O resto das constantes do GDD ficou igual.
- **Ponto de atenção (resolvido na 2.0, etapa 3, com marcos sem fim, Ecos compostos e vida crescendo ×1,35 depois do andar 30):** com as regras do GDD existe um muro duro por volta do **andar 40**. O custo de nível cresce ×1,07, o dano do herói cresce só de forma linear depois do último marco (nível 400), e o HP cresce ×1,55 por andar. Para vencer o chefe do andar 40, o Ícaro precisaria do nível ~400, que custa ~4,5e18 de ouro. Os bônus de prestígio (+5% por Eco, Fúria +25% por nível) também crescem de forma linear, então cada nova run avança só uns poucos andares. Na simulação, o bot passa 3 horas preso no andar 40, mesmo na 2ª run. As metas do PLANO (até o andar 30) são cumpridas, mas o jogo de longo prazo (andar 100/200) fica praticamente inalcançável. Sugestões, se quiser ir além: (a) continuar os marcos de herói depois do 400 (ex.: ×2 a cada 25 níveis); (b) fazer o bônus dos Ecos crescer de forma exponencial com o andar (como os "souls" de outros idles); (c) suavizar o HP mais cedo (`ANDAR_TROCA_FATOR_HP` menor que 140). Nenhuma dessas foi aplicada, porque mudam regras do GDD.

## Fase 10 — Publicação
- O workflow `.github/workflows/pages.yml` roda testes e build a cada push na `main` e publica `dist/` no GitHub Pages. O `base` do Vite vem da variável `BASE_PATH=/<nome-do-repositório>/`; sem ela, o padrão é `/torre-dos-ecos/`.
- O GitHub Pages precisa estar ativado no repositório com origem **"GitHub Actions"** (Settings → Pages → Build and deployment → Source).

## Versão 2.0, etapa 1 — nova luta
- O jogo continua em React. A cena é feita de imagens em camadas (`src/cena`), com transformações CSS e um único canvas para partículas. Phaser foi descartado: não há física, e as telas de menu já existem.
- Toda a arte sai de `node scripts/gerar-arte.cjs` (SVG desenhado por código e exportado em WebP para `src/assets/arte`). Para mudar um personagem, edite o script e gere de novo; não edite os WebP.
- O som é sintetizado com Web Audio (`src/audio`), sem arquivos. Cada herói recrutado acrescenta um instrumento. Só liga no primeiro toque, por regra dos navegadores.
- Os sons e a cena escutam `src/store/eventos.ts`; as regras do jogo não sabem que eles existem.
- "Melhor compra" (`src/game/sugestao.ts`) escolhe o menor tempo de retorno; dano vale 1,5× o ouro que rende, e compras abaixo de 2% do ouro contam como 2%, para não sugerir troco.
- Efeitos: "Automático" passa para leve quando o sistema pede menos movimento ou quando o jogo fica abaixo de 36 quadros por segundo por 6 s. Vale só para a sessão.
- Save versão 2: só ganhou opções novas. Antes da conversão, o save antigo é copiado intacto para `torre-dos-ecos-save-antes-da-v2`. Há também uma cópia reserva, no máximo a cada 5 min, usada se o save principal estragar. Um save de versão mais nova é recusado e guardado em `torre-dos-ecos-save-corrompido`.
- `node scripts/gerar-arquivo-unico.mjs <saida.html>` gera o jogo em um HTML só, para testar por link antes de publicar.

## Versão 2.0, etapa 2 — interface inteira
- Nenhuma regra ou número do jogo mudou, e o formato do save é o mesmo (versão 2).
- O dourado só aparece em ouro e no que dá para comprar agora. O verde marca seleção e melhoria.
- Raridade aparece pela cor e pelo número de pontos (1 a 5), para não depender só da cor.
- "Equipar melhores" (`src/game/equipar.ts`) monta o grupo com o que há na mochila e em uso, e mostra o ganho antes de aplicar.
- O nome "Acampamento" virou "Vila" na interface; no código e no save continua `construcoes`/`acampamento`.
- O prestígio aparece para o jogador como "Tocar o Sino".
- Avisos: no topo quando há um painel aberto ou fora da luta, para nunca cobrir botões de compra.
- Atalhos (`src/useAtalhos.ts`): Espaço ataca, 1 a 6 sobem heróis, B compra o melhor, H/V/M/S trocam de aba, A abre o mapa, D o diário, Esc fecha.

## Versão 2.0, etapa 3 — jogar com as mãos
- O anel segue o relógio do áudio (`src/audio/relogio.ts`). Sem som, o mesmo andamento continua sozinho, então o jogo nunca depende de ouvir.
- "Nota certeira" fala em 10 golpes no plano; como o dano do grupo é contínuo, virou 5 s de golpes críticos (um golpe a cada 0,5 s).
- Quem prefere bater sem parar continua com o dano de antes; só não ganha sequência.
- Números novos em `config.ts` (compasso, habilidades, golpes). O ritmo foi medido com `simular` em subidas de 1 h: o andar 30 na primeira subida continua em ~50 min; a Forja (51+) aparece perto da 5ª hora de quem joga ativo e da 6ª de quem só liga o automático (antes o grupo ainda estava no 40 a 50 na 8ª hora).
- O bônus composto dos Ecos disparava depois de ~400 Ecos (andar 840 na 20ª subida), por isso o freio da raiz quadrada acima de 100.
- Save versão 3: só campos novos. A luta em andamento mantém a proporção de vida na curva nova. O save anterior fica copiado em `torre-dos-ecos-save-antes-da-v3`.

## Versão 2.0, etapa 4 — o mundo
- As regras das regiões (`src/game/regras.ts`) só pesam em lutas que duram alguns segundos, como o anel. Quem passa correndo por andares fáceis não é atrapalhado.
- Salões: o inimigo fica 1,5 s fora e volta 3 s recebendo o dobro. Na média o dano não muda; ganha quem guarda a habilidade para a volta.
- Biblioteca: a cópia usa o mesmo aviso de 3 s dos golpes de chefe. Cópia de habilidade de dano cura, de Estilhaço e Dedo leve protege, de Coro tira tempo (ou protege, em monstro comum).
- Céu: a melodia passa de um monstro para o outro, porque lá os comuns caem rápido.
- Memórias ficam em andares fixos (`src/game/data/memorias.ts`) e brilham até serem recolhidas; o mapa e o Diário mostram as que ficaram para trás. Bônus: dano, tempo de chefe, recarga, ouro e Ecos.
- A Regente é o eco da primeira subida do grupo. As conversas vêm sempre em ordem, uma por chefe vencido, também para quem já tinha passado do andar. Falas de herói que não está no grupo são puladas.
- Ritmo conferido com `simular`: primeira subida de 1 h continua no andar 30 e pouco; o andar 150 aparece perto da 16ª subida de 1 h.
- Save versão 4: só campos novos (`memorias`, `cenas`, contadores da luta). Cópia do anterior em `torre-dos-ecos-save-antes-da-v4`.
- Desenhos das regiões 2 a 5 em `scripts/arte-regioes.cjs`, gerados por `scripts/gerar-arte.cjs`.

## Versão 2.0, etapa 5 — longo prazo
- O eco é um dano por segundo guardado, não uma segunda equipe simulada: não usa habilidade nem toque. Assim, não cresce sem controle de uma subida para a outra.
- A 2ª subida chega ao andar 30 em ~3 min no simulador (antes ~20 min, meta da fase 9). É de propósito: refazer o caminho deixou de ser a parte longa. O avanço em 16 subidas de 1 h ficou igual ao da etapa 4. O limite mínimo do teste de balanceamento mudou de 8 para 2 min por isso.
- O Sino chama de volta quem está em viagem, com a parte dos fragmentos já juntada. Quem já tinha voltado entrega tudo, inclusive a lembrança.
- Expedições não têm prazo para receber nem prêmio por dia seguido: quem some por uma semana não perde nada.
- Save versão 5: só campos novos (`expedicoes`, `lembrancas`, `ecoAnterior`). Quem vem da versão 4 só vê o eco depois do próximo Sino. Cópia do anterior em `torre-dos-ecos-save-antes-da-v5`.

## Versão 2.1 — consertos e Sino justo
- Fúria e Ganância acima do nível 2 quase sempre tiravam mais do que davam, porque o Eco gasto deixa de multiplicar. A regra não mudou; a tela mostra o efeito real em dano e ouro, e o destaque (dourado e bolinha) só aparece quando compensa (`valeComprarNo`). Na simulação de 10 subidas de 1 h, quem segue o destaque chega ao andar 130; antes parava perto do 60.
- Mochila cheia: Épico e Lendário entram no lugar da peça mais fraca, ou passam do limite de 40 se só houver peças assim. "Desmontar sozinho" é opcional e poupa o que melhora alguém do grupo.
- Memória solta vai para o Diário com um aviso; só a que completa a região abre na hora.
- Cópia do save em arquivo, com a data da última cópia na confirmação do Sino e nas Configurações. O convite para instalar aparece uma vez, depois do primeiro chefe. No iPhone ele avisa que o jogo instalado tem um progresso separado do Safari.
- Entre 1100 e 1599 px de largura o painel da luta usa duas linhas; a faixa única cortava o preço em 1366 px.
- Save versão 6: só campos novos. Cópia do anterior em `torre-dos-ecos-save-antes-da-v6`.

## Versão 2.2 — Partitura do Sino e Vila útil
- Eco gasto continua multiplicando (`ecosAcumulados`), então comprar nunca enfraquece. O total gasto é calculado pelos níveis, por isso saves antigos recebem de volta o efeito dos Ecos que já tinham usado. As seis notas antigas mantêm id, nível e custo.
- Simulação de 10 subidas de 1 h: sem partitura, andar 140 (parado) e 160 (ativo). Com ela: Vigília 180, Compasso 189, Estrada 160 (sem contar o tempo fora). Os três solos foram medidos para valer perto de +50% de dano.
- A devolução de fragmentos de melhorias não recebe o bônus da Mina, senão melhorar e desmontar daria lucro.
- Horta e Passo leve mudam a velocidade do tempo de viagem, não a duração gravada, para o save continuar igual.
- "Melhor compra" pode sugerir ir direto ao próximo marco de uma construção. A simulação passou a usar essa mesma sugestão; com ela, a 1ª subida leva uns 36 min até o andar 30 (a 2.1, medida do mesmo jeito, 35 min), e a meta do teste virou 30–50 min.
- Save versão 7: só campos novos. Cópia do anterior em `torre-dos-ecos-save-antes-da-v7`.

## Versão 2.3 — Duetos
- Seis pares fixos, cada herói em dois deles. Com duas vagas (recorde 20 e 60) e cada herói tocando em um só, escolher um par sempre tira outro.
- Não há botão novo: o dueto sai ao usar a habilidade do segundo herói em até 8 s. O arco branco no botão mostra o tempo que resta.
- Força medida em 20 min de luta: os golpes somam de 5% a 29% de dano em monstro comum. A Oferenda começou com 15 inimigos a 3× o ouro e passava longe dos outros nas 10 subidas simuladas; ficou em 12 inimigos a 2×.
- Com dueto escolhido, Tomé pode usar o Coro fora de chefe para completar o par.
- No Auto, quem tem o par esperando responde primeiro, com a mesma força reduzida das habilidades automáticas.
- Afinação: 10, 40, 120 e 300 vezes tocado, +15% de efeito em cada nível, para sempre.
- Save versão 8: só campos novos. Cópia do anterior em `torre-dos-ecos-save-antes-da-v8`.

## Versão 2.4 — O final da Regente
- A promessa "devolvo um pouco a cada vez que me alcançarem" virou a regra do final: seis vitórias, seis vozes. Nas simulações o final chega perto de 12 h jogando ativo e 14 h deixando o Auto trabalhar.
- Saves que já tinham vencido a Regente recebem as vozes estimadas pelo recorde, no máximo cinco: o final é para ser visto, não pulado.
- Quem fecha o jogo no meio do final volta para ele ao abrir.
- Metas dos desafios: com 100 a 200 todas caíam em 6 min, porque o grupo de fim de jogo já passa do 230. As atuais levam de 9 a 10 subidas de 1 h nas simulações.
- Um desafio não troca o eco guardado por um mais fraco.
- Botão voltar: fechar um painel e abrir outro no mesmo instante tirava a pessoa do jogo. Agora o novo painel aproveita a entrada do histórico.
- Save versão 9. Cópia do anterior em `torre-dos-ecos-save-antes-da-v9`.

## Versão 2.5 — A volta ao jogo
- A janela de volta só aparece depois de 10 minutos fora. Antes disso o ouro entra sozinho, com um aviso curto.
- São 40 histórias curtas, escolhidas pela região, por quem está na torre, por quem viaja, pelo tempo fora e por já ter visto o final. As novas saem primeiro, e um herói não fala duas vezes na mesma volta.
- Uma história entre 10 min e 2 h, duas até 8 h, três daí em diante. Elas não dão prêmio além da conquista "Boa Companhia" (15 histórias).
- Quem terminou a viagem é recebido no mesmo toque, e dá para mandar todos de volta ao mesmo destino.
- Save versão 10. Cópia do anterior em `torre-dos-ecos-save-antes-da-v10`.

## Versão 2.6 — Câmaras de equipamento
- Equipamento virou modo próprio porque Lendário era o prêmio que mais ajudava e o mais raro (0 a 2 em 10 h simuladas). Com as câmaras saem de 7 a 9 em 12 h, e o ritmo da subida continua no plano (andar 240 a 250 na hora 12).
- A vida do guardião tem 5 partes e cada sequência derruba no máximo uma. Sem isso a luta durava 2 s ou era impossível, porque a vida cresce 20 vezes por nível.
- Seis de fôlego, um de volta a cada sequência toda defendida. Com cinco, quem erra um pouco perdia quase sempre.
- Perder ou sair não gasta a chave. Fechar o jogo no meio devolve a torre como estava e a chave.
- Uma chave por chefe vencido pela primeira vez na vida, e uma na viagem às Vilas mudas. Saves antigos começam com até 5, conforme os chefes já vencidos.
- O jogo sugere o nível que combina com a subida atual. Dá para escolher outro, até o que equivale ao último chefe vencido.
- Nível já vencido entrega a peça na hora por 1 chave: a luta é para avançar, não para repetir.
- A peça da câmara entra mesmo com a mochila cheia.
- Durante um desafio da praça as portas ficam fechadas, para a regra do desafio continuar valendo.
- Save versão 11. Cópia do anterior em `torre-dos-ecos-save-antes-da-v11`.

## Versão 2.7 — Mercadora
- Quitéria aparece no recorde 70, depois das câmaras (50) e da segunda vaga de dueto (60), para chegar uma novidade por vez.
- Ela fica na Vila até a visita seguinte. Não há oferta que some em minutos nem prêmio por entrar todo dia. O tempo passa com o jogo fechado; de uma ausência longa só vale a última visita.
- A peça à vista é Épica (70%) ou Lendária (30%), do andar recorde. O preço cresce com o andar (Lendária a partir de 3.000 fragmentos, Épica a partir de 800) e nunca fica abaixo de 1,5 vez o que ela devolve desmontada: comprar para desmontar sempre dá prejuízo.
- A troca leva as três Épicas mais fracas da mochila. As melhoradas e as equipadas não entram, para ninguém perder investimento sem perceber.
- A chave custa 10 minutos do ouro do momento, calculados no andar mais alto da subida: descer de andar não barateia.
- Simulação de 12 h, duas sementes, com e sem ela: andar 248 e 249 contra 250 e 248. Em 12 h de jogo aberto são só duas ou três visitas.
- A visita continua depois do Sino. Save versão 12, só campos novos. Cópia do anterior em `torre-dos-ecos-save-antes-da-v12`.

## Versão 2.8 — Classes dos heróis
- Promoção pede as duas lembranças do herói, recorde no andar 100 e 2.500 fragmentos. Vale para sempre e passa pelo Sino. O caminho troca de graça uma vez por subida.
- Os dois caminhos aparecem na ficha a partir do recorde 50, com a roupa à vista, para dar um motivo às expedições.
- Classe não é só "mais dano": Ícaro faz de 50 a 80% do dano do grupo, e só ele valeria a promoção.
- Os números do plano somavam 1 ou 2 andares com as seis classes juntas. Ficaram mais fortes: Capitã com Rufar triplo, Sentinela com 16 s, Solista com acertos em dobro, Batedor 20%, Vidreira com Estilhaço em dobro, Mestre de coro 12 s, Capelão 45%, Negociante 50%, Arauto triplo, Estandarte 15 s.
- Força medida em uma luta de chefe do andar 120: os seis caminhos de toque, jogando ativo, multiplicam o dano por 3,2; os seis soltos, por 2,4 em qualquer estilo. Ao longo de 12 h a diferença entre os dois some.
- Simulação de 12 h, duas sementes, uma promoção por hora a partir do andar 100: andar 257 e 248 (toque), 256 e 250 (solto), 248 e 238 sem classes. O final chega na hora 11.
- Rufar, Nota certeira e Estilhaço agora somam tempo se já estiverem valendo. Antes das classes isso nunca acontecia, porque a recarga é maior que a duração.
- Atordoar nunca encurta um atordoamento maior que já está valendo.
- Save versão 13, só campos novos. Cópia do anterior em `torre-dos-ecos-save-antes-da-v13`.

## Versão 3.0 — Refrões e luta com impacto
- A simulação de 24 h da 2.8 mostrou que o andar nunca trava, mas a novidade acaba: a última região chega na hora 5 e o final na 11. Os refrões fazem cada subida ser jogada de um jeito diferente, desde a primeira hora.
- A oferta espera sem parar a luta, e a escolha automática existe para quem joga em segundo plano: em um idle, uma janela que trava o progresso é castigo.
- Os andares das escolhas seguem o recorde, para as seis caberem em qualquer subida. Só a primeira vez tem andares fixos, começando no 18, entre o primeiro chefe e o primeiro dueto.
- **Força medida:** no andar de chefe mais alto que o grupo vence, cada estilo completo soma de 12 a 15 andares jogando ativo. Sem tocar, Compasso não soma nada, de propósito, e os outros somam de 7 a 18. O Solo saiu 20 a 25 andares à frente na primeira conta e foi reduzido.
- Subidas de 8 h chegam ao andar 220 (Compasso e Coro) e 240 (Solo e Feira), contra cerca de 230 sem refrões.
- **Primeira subida:** com 16 sementes, o andar 30 chega em 27,5 min sem refrões e 26,9 com eles. O teste antigo pedia 30 min no mínimo e só passava porque suas três sementes eram lentas. Agora ele usa cinco e aceita a partir de 25 min.
- **Segunda subida:** o andar 30 chega em 2,5 min, contra 2,7 na 2.8, com o eco abrindo caminho. O mínimo do teste caiu de 2 para 1 min, porque Dois degraus corta os monstros pela metade e algumas subidas chegam em 1,1.
- **Luta:** corpo e arma são imagens separadas, geradas do mesmo desenho, só para a cena. O resto do jogo continua com a figura inteira.
- O golpe que se vê não é o que dá dano: as regras seguem contando dano por segundo, e a coreografia (`src/cena/coreografia.ts`) só lê os eventos.
- Com muita luz na tela, as explosões novas encolhem: na filmagem quadro a quadro, a soma delas apagava o monstro.
- No modo leve e em "reduzir movimento" ficam só um passo curto e o disparo.
- O aviso de mochila cheia aparece no máximo uma vez por minuto, porque cobria a luta o tempo todo em andares fáceis.
- Save versão 14, só campos novos. Cópia do anterior em `torre-dos-ecos-save-antes-da-v14`.

## Versão 3.1 — Além do Céu
- A simulação da 2.8 já dizia que a última região chegava na hora 5. O Céu Partido agora termina no andar 150, e três regiões dividem o resto do caminho até o 300. O Avesso segue sem fim, com pares de regras que se repetem a cada 60 andares.
- Quem já estava acima do andar 150 continua no mesmo andar, só que em uma região nova.
- O tempo da Relojoaria mexe no andamento da música de verdade. A troca espera o anel fechar, para nunca mudar um toque no meio.
- **Refundição:** os Ecos não aumentam o Bronze. Só o andar conta, para ninguém precisar tocar o Sino uma última vez antes de refundir.
- **Quanto o Bronze ajuda a voltar:** com +20% de Ecos por Bronze, a primeira volta ao recorde levava 1 a 2 h e a fundição virava rotina. Sem nada, levava 5 a 6 h e parecia castigo. Com +5% fica em 3 a 4 h, depois 2 a 3 h, depois 1,5 a 3 h (três sementes, jogando ativo).
- O plano pedia preços altos para sétimo refrão, terceiro dueto e dois solos. A primeira fundição rende 5 a 11 de Bronze, então dá para levar um ou dois deles, e escolher qual é a graça.
- O Sino da tela fica rachado até a primeira fundição. Depois, aparece o de metal novo.
- Com as duas regras do Avesso, a etiqueta da maré vai para o canto esquerdo, porque a pauta dos sinos ocupa o direito.
- Save versão 15, só campos novos. Cópia do anterior em `torre-dos-ecos-save-antes-da-v15`.

## Versão 3.2 — Relíquias
- Uma relíquia muda uma regra, não só um número. Por isso são três por vez e a troca é livre: a graça é montar o trio para o jeito de jogar do momento. Só trava no meio da luta com chefe ou guardião.
- **De onde vêm:** oito dos chefes, seis das câmaras, seis das viagens e quatro da Quitéria, para cada sistema antigo ganhar um motivo novo. A estante mostra o lugar de cada peça que falta.
- **Sorte com piso:** a chance soma a cada tentativa sem achar, e a primeira relíquia é certa no primeiro chefe a partir do recorde 40. Cada chefe conta uma vez por subida, para ninguém ficar repetindo o mesmo andar.
- As três primeiras achadas já vão com o grupo, para o jogador sentir o efeito na hora. Rolha, Pedra e Apito ficam na estante, porque cobram algo em troca e a escolha tem de ser de quem joga.
- **Força medida** no andar de chefe mais alto que o grupo vence: uma relíquia sozinha soma de 0 a 5 andares, e um trio que combina, de 5 a 10. Fica abaixo de um estilo completo de refrões, que soma de 12 a 15.
- A Ampulheta parava o relógio enquanto o chefe estivesse atordoado e, com o Coro do Tomé, a luta nunca acabava. Agora ela para no máximo 15 s por luta.
- A Rolha saiu 4 a 6 andares atrás na primeira conta, porque tirar as habilidades custa muito. Subiu de 2,5 para 6 vezes o dano.
- No automático, Ícaro guarda a Alvorada para os últimos segundos quando leva o Bocal.
- Só uma descoberta abre na tela por vez. Se outra vier junto, ela aparece como aviso e espera na estante.
- Save versão 16, só campos novos. Cópia do anterior em `torre-dos-ecos-save-antes-da-v16`.

## Versão 3.3 — Praça viva
- **Sem servidor e sem conta.** A torre da semana sai de um sorteio com semente na data, e o eco de um amigo cabe em um código dentro de uma mensagem. O preço é não haver ranking mundial, e o placar só andar quando alguém manda o código de novo.
- **Grupo emprestado, igual para todos.** Se valesse o grupo de cada um, a semana seria só mais uma medida de quem joga há mais tempo.
- **Dez minutos com relógio que para.** Uma janela aberta ou o jogo em segundo plano não gastam a tentativa, porque escolher um refrão é parte do jogo.
- **Sem cobrança:** nada de prêmio diário, sequência de semanas ou aviso toda segunda. Perder uma semana não tira nada, e a bolinha só aparece antes da primeira tentativa.
- **Ritmo medido** em 28 semanas simuladas: quem toca sobe cerca de 30 andares, quem toca pouco 21 e quem só olha 20. Todos chegam à primeira meta, e a terceira pede jogar com atenção. Couro grosso, trio e Biblioteca seguravam mais o grupo, por isso as metas delas são mais baixas.
- **Já ensaiado** começou tomando o lugar das duas primeiras escolhas e quase não ajudava. Agora os dois refrões contam no primeiro andar e as escolhas seguintes chegam cedo.
- **A ajuda do amigo é uma fração do grupo de quem joga,** não a força do amigo. Um código de alguém muito à frente não encurta o jogo de ninguém.
- O código tem soma de verificação só contra cópia cortada. Dá para forjar um, e tudo bem: o máximo que ele dá são 15% de dano.
- Fechar o jogo no meio de uma tentativa guarda o andar e os prêmios já alcançados. A tentativa em si não vai para o save.
- Save versão 17, só campos novos. Cópia do anterior em `torre-dos-ecos-save-antes-da-v17`.

## Versão 3.4 — O que fazer agora
- **O grupo parado para sempre.** Jogando do zero sem apertar Desafiar, o grupo ficava no andar 20 depois de perder do chefe, com dano de sobra. A simulação não mostrava isso porque ela sempre desafiava de novo. Em 4 horas simuladas só gastando ouro, com duas sementes, o grupo passou do andar 20 para o 60.
- A conta usa a fração da vida que o chefe perdeu, para não gastar tentativas sem chance. O prazo de 2 minutos cobre o que a conta não vê, como habilidades e sorte.
- **Uma lista só** no lugar de procurar bolinhas em cinco abas. O número conta o que já é da pessoa e está parado. Sugestões ficam na lista, mas não acendem o número, para o jogo não virar cobrança.
- Save versão 18, só campos novos. Cópia do anterior em `torre-dos-ecos-save-antes-da-v18`.

## Versão 3.5 — Encruzilhadas e instrumentos
- **O que faltava não era força, era novidade.** Em 24 h simuladas, o grupo chega ao andar 300 na hora 11 e ao 600 na hora 24, sem nenhum sistema novo no meio. Agora há uma escolha a cada 25 andares e um chefe com prêmio próprio a cada 50.
- **Uma regra por trecho, não um bônus.** Cada porta dá e cobra. Nas simulações com três sementes, os quatro tipos terminam a subida, em média, a no máximo 10 andares um do outro no jogo ativo, então a escolha é de jeito de jogar.
- **Ninguém fica parado.** A luta espera 20 s e o grupo entra sozinho. Quem estava lendo outra janela volta com os 20 s inteiros.
- **Passar correndo:** com recorde de 510, os primeiros 450 andares passam em 15 minutos. Parar em cada porta ali viraria trabalho, então o grupo repete a última e não ganha prêmio.
- **Força medida:** um instrumento na afinação máxima soma em média de 0 a 10 andares, conforme o herói e a semente, e os seis juntos de 8 a 13. O plano falava em 5 a 10 para cada um, mas cada andar pede 35% mais dano, e isso exigiria multiplicar o dano por mais de quatro com um instrumento só.
- O Órgão guardava tempo só quando o Coro era usado, e quase nunca sobrava nada. Agora guarda o que sobrar de qualquer chefe.
- O instrumento fica nas costas, e não no lugar da arma, para a roupa da classe e o golpe de cada herói continuarem iguais.
- As portas ficam fora da torre da semana, para todo mundo subir a mesma torre.
- A Regente saiu do 350 em diante para dar lugar aos guardiões. As seis vozes continuam possíveis em duas subidas.
- Save versão 19, só campos novos. Cópia do anterior em `torre-dos-ecos-save-antes-da-v19`. Quem já está acima do 300 encontra a primeira porta na próxima encruzilhada.

## Versão 3.6 — O minuto
- **Depois do 300 havia sistema novo, mas não história.** O final da Regente resolvia tudo no andar 300 e o Silêncio, que começou a história, nunca tinha dito por que veio. Agora ele diz.
- **O vilão não é mau, é educado.** Pediram um minuto de silêncio, ninguém avisou que acabou, e ele ficou. Isso explica a cidade muda sem desfazer o que a Regente contou.
- **Ficar parado como jogada.** O resto da luta pede toque. O golpe que pede silêncio inverte o hábito, e o final leva a mesma ideia até o fim: a última coisa que o jogo pede é não jogar por um minuto.
- **O minuto é de verdade.** Encurtar para dez segundos tiraria o sentido. Em troca, um barulho só pausa, a tela não apaga e dá para sair quando quiser.
- **Quem deixa o jogo sozinho não perde nada:** sem toque, o golpe que pede silêncio falha, e as habilidades automáticas esperam por ele.
- **Força medida** em 24 h simuladas com três sementes: o grupo termina no andar 608 a 623, contra 607 a 624 na 3.5. O prêmio dos reflexos é presença e história, não um salto de força. Os seis reflexos e todas as conversas chegam entre a hora 15 e a 20.
- Save versão 20, só campos novos. Cópia do anterior em `torre-dos-ecos-save-antes-da-v20`. Quem já passou do 440 encontra os reflexos na próxima subida, ou volta ao andar deles pelo mapa.
- **Consertos na história, para as duas pontas fecharem:** a primeira subida dos seis foi anos antes da festa, quando a cidade ainda tinha som; o reflexo de Ravi fala de chegar perto, já que responder ao assobio ele já respondeu; o Silêncio só aparece ouvindo a viola depois do minuto; a palavra que Tomé esqueceu é a mesma na viagem e na voz; os soldados de Ícaro já tinham voltado; a coroa conserta o Sino por uma badalada só; e Lúcia só canta nas histórias da fogueira depois de receber a voz.

## Versão 3.7 — A noite em que o Sino rachou
- **O jogo começava sem dizer por quê.** A causa de tudo só aparecia em uma memória do andar 2. Agora são três frases, e a primeira ação do jogo é a mesma que move o resto dele: tocar o Sino.
- **A abertura não aparece para quem já joga.** Interromper alguém no andar 300 para contar o começo seria estranho. A migração marca a cena como vista, e ela fica no Diário.
- **O toque do Sino era o momento mais repetido e o mais mudo.** Uma frase curta por toque dá um motivo a mais para recomeçar. Primeiro vêm as ocasiões, porque mostram que ela viu o que a pessoa fez.
- **O Diário mostra quantas falas já foram ditas, sem total.** Quem passou do final não ouve mais as de antes, então um total nunca fecharia.
- **Ritmo do começo**, medido em quatro partidas simuladas: o andar 20 chega entre 4 e 6 minutos, e o 25 entre 7 e 14. Com expedições no 10, refrão no 18 e dueto no 20, três sistemas caíam nos primeiros seis minutos. Agora ficam em 18, 22 e 26, antes do Sino no 30.
- Os nomes seguem uma regra: o monstro é um som perdido que vestiu o que achou, então tem ofício, mania ou defeito, e não só espécie.
- Save versão 21: campo `falasDoSino` e a cena `abertura`. Cópia do anterior em `torre-dos-ecos-save-antes-da-v21`.

## Versão 4.0 — Uma que ela não conheça
- **O jogo é sobre música e ninguém escrevia nenhuma.** Depois do andar 600 nada novo abria e os números só cresciam. A pauta usa o que a pessoa já juntou, os seis instrumentos, e troca "ter mais" por "arrumar melhor".
- **Oito compassos de 3 s, 25% mais rápidos contra chefes.** A volta inteira cabe em um chefe pelo menos duas vezes, então dá para ver a pauta funcionar.
- **Lugar vale mais que frase.** Cada frase rende em um ponto diferente da pauta, e a pausa dobra a seguinte. As constantes foram acertadas até nenhuma frase aparecer em todas as melhores pautas.
- **O grupo escreve sozinho por padrão.** Quem não quer mexer não perde a subida: a pauta do grupo é simples, correta, e muda para agradar cada plateia.
- **Concerto fora do pedido não é proibido, é 8 vezes mais lento.** Assim a pessoa entende o que aconteceu e conserta na hora, com o Adaptar, em vez de bater em uma parede.
- **Adaptar troca um compasso por vez**, sempre o que mais aproxima do pedido e menos custa em dano, e guarda a pauta de antes para desfazer.
- **A plateia fica no lugar do chefe, mas não apanha.** A barra enche em vez de esvaziar, ela não parte ao meio e o grupo se curva no fim.
- **A faixa da música tem lugar próprio.** Em celular baixo ela substitui os preços embaixo dos retratos, e no celular deitado divide a linha com a Melhor compra, para a luta não perder altura.
- **Entrada direta desligada de início.** Os primeiros andares de uma subida longa são só passagem, mas quem gosta de passar por eles continua passando. O ritmo por hora simulado é o mesmo com e sem ela.
- **Ritmo**, em três partidas simuladas: a pauta abre por volta de 24 h de jogo, o primeiro concerto vem entre 25 e 26 h e as 12 frases até 30 h. O andar por hora segue o da 3.7 (893 e 895 em 34 h, contra 839 a 888).
- Save versão 22: campo `musica`. Cópia do anterior em `torre-dos-ecos-save-antes-da-v22`.

## Versão 4.1 — A praça sabe de cor
- **As frases novas mexem no lugar, e não só no número.** Cada uma pede uma vizinhança diferente. As constantes foram acertadas até pautas com pausa e sem pausa empatarem no topo, sem nenhuma frase presente em todas.
- **O Passo dobrado ganhou teto de seis compassos.** Com o Tinido, uma pauta de sete Passos seria a melhor do jogo.
- **Do 950 em diante, duplas em vez de sorteio.** Cada concerto junta duas plateias conhecidas, com o primeiro pedido de cada uma. A pessoa reconhece quem é e já sabe o que quer. Ficaram de fora só as duas duplas com pedidos que não cabem na mesma pauta.
- **Uma frase por dupla, em seis andares.** Espalhar as últimas seis entre o 950 e o 1200 leva a novidade até perto da hora 45 de jogo.
- **O final usa a pauta que venceu o andar 900.** É a música da pessoa, tocada inteira. Vencer a cidade outra vez troca a música.
- **O prêmio do final é ritmo de afinação.** Com 24 frases há 96 pontos de afinação a ganhar, e um por bis seria pouco.
- **A cena da praça conta pelo relógio, e não pelo som.** Com a música desligada ela anda igual.
- **Código de amigo versão 2:** um byte por compasso logo depois da parte fixa. Quem ainda não escreve continua mandando a versão 1, e as duas são lidas.
- **Ritmo**, em duas partidas simuladas: andar 900 por volta de 34 h, 950 na 36ª, 1000 entre 38 e 39 h e 1200 por volta de 45 h. O andar por hora segue o da 4.0.
- Save versão 23: campos `daCidade`, as 12 frases e a música dos amigos. Cópia do anterior em `torre-dos-ecos-save-antes-da-v23`.

## Versão 5.0 — A estrada
- **O modo novo mede composição, e não números.** Nível, ouro e afinação ficam em casa, então a noite não se vence esperando. Classes e relíquias viajam com pouco peso, para a coleção contar sem decidir.
- **Cada cidade quebra a pauta campeã da torre.** Na torre, o melhor é uma frase forte depois de cada pausa. Só inverter a pauta quase não muda isso; as três regras escolhidas derrubam essa pauta para 48% a 66% do melhor possível na cidade.
- **Dificuldade**, em 30 noites simuladas por caso: com a música que o grupo escreve, a primeira noite se vence em 80% a 97% das vezes, a segunda em até 23% e a última em até 3%. Uma música feita para a cidade vence as duas primeiras sempre e a última em 83% a 97%, sem palma nenhuma. A palma ajuda e nunca é obrigatória.
- **Perder repete a rua, e não a noite.** O erro fica barato e a pessoa muda uma frase por vez.
- **O valor de cada troca é o da música inteira.** O número do compasso sozinho escondia que uma frase também muda as vizinhas.
- **Herói sem nível também viaja.** Logo depois de um recomeço a estrada continua aberta.
- **O limite dos Ecos passou de 1e60 para 1e200.** Era ele que travava a subida perto do 1300, e não a vida dos monstros. Baixar a vida junto fazia o recorde pular mais de 130 andares por hora, então ela ficou como estava. Em duas partidas simuladas a subida segue uns 28 andares por hora até perto do 1650.
- **O ouro para em 1e300.** Sem isso ele viraria infinito perto do andar 1680, e o save abriria sem ouro. Dali em diante a subida desacelera para uns 10 a 20 andares por hora.
- **Entrada direta 250 andares antes do recorde.** Na metade, quem tinha 1300 refazia 650 andares sem novidade.
- **A noite não vai para o save, só o preparo e o resultado.** Fechar o jogo no meio recomeça a noite, e o trio volta sozinho para a torre.
- Save versão 24: campo `estrada`. Cópia do anterior em `torre-dos-ecos-save-antes-da-v24`.

## Versão 5.1 — Outra Margem
- **Cada cidade nova pede um jeito de escrever, e não só outro peso.** Três Passos pede lugar certo, Vira-Folha pede variedade e Outra Margem pede que a pessoa escute antes.
- **Dificuldade**, em 24 a 40 noites simuladas por caso, sem palmas: com a música que o grupo escreve, a primeira noite se vence em 75% a 100% das vezes, a segunda em até 29% e a última em nenhuma. Com uma música feita para a cidade, as duas primeiras ficam em 92% a 100% e a última em 92% a 100%. Em Outra Margem isso conta reescrever entre as ruas.
- **Medida por rua em Outra Margem.** A resposta muda o quanto dá para render, então cada rua tem a sua medida.
- **O final não tem botão para apertar.** A estrada inteira é a pessoa tocando para os outros; no fim ela escuta. Dá para pular, e ouvir de novo depois.
- **A resposta de Outra Margem é cantada.** Usa as mesmas melodias, com vozes no lugar dos instrumentos, para soar como a música da pessoa contada por outra gente.
- **Noite de amigo sem servidor.** O código leva cidade, trio e música, e o aplauso do amigo é calculado no aparelho de quem recebe, com a mesma bagagem para os dois. Não dá força, para ninguém depender de ter amigos no jogo.
- **O mapa aponta a primeira cidade sem noite vencida**, e não a mais nova. Assim o final da estrada fica por último.
- **Ouro acima do limite vale o teto, e não zero.** A conta do ouro por monstro passava do maior número do JavaScript e devolvia 0. Quanto mais Ecos, mais cedo: 1687 com 150 mil, 1250 com 430 mil.
- Save versão 25: em `estrada`, `mostra`, `resposta` e `naPraca`; nos amigos, `noite` e `superou`. Cópia do anterior em `torre-dos-ecos-save-antes-da-v25`.

## Versão 5.2 — A hora do Sino
- **A frequência do Sino decide o ritmo, e o jogo não contava isso a ninguém.** Em 18 h simuladas de jogo ativo, quem segue o aviso chega ao andar 1077 e quem toca a cada hora para no 410. A mesma partida com as regras da 5.1 e os mesmos toques chega ao 968.
- **Dez minutos, e não o melhor número possível.** Com cinco minutos a mesma partida chega ao 1338, mas a pessoa mal vê andar novo antes de recomeçar, e o conteúdo acaba mais cedo.
- **O recorde da conta é o de quando a subida começou**, contado desde a última fundição. Assim a primeira subida e a volta da fornalha recebem o aviso no andar 30, sem regra à parte.
- **Só o tempo de luta conta.** Com o jogo fechado o grupo não sobe, então a ausência não adianta o aviso.
- **A frase "se chegar antes ao andar X, o Sino rende mais" saiu da confirmação.** Ela era verdade em Ecos e mau conselho em ritmo. Continua só nos desafios.
- **A entrada direta não pula a Regente de quem ainda busca as vozes.** Cada voz só volta uma vez por andar dela, por subida.
- **Refundir entre os andares 300 e 600 ficou mais rápido de recuperar.** A entrada direta usa o recorde de sempre: em uma partida simulada que refundiu perto do 416, a volta ao recorde levou cerca de 1h30, contra umas 4 h com as regras da 5.1. Acima do 600 já era assim.
- **Peças até +30 pelo mesmo custo por nível.** Uma peça Lendária do zero ao +30 pede 186 mil fragmentos. O teto antigo deixava milhões parados; o novo quase não muda o ritmo.
- Save versão 26: campo `alemDoRecordeS`. Cópia do anterior em `torre-dos-ecos-save-antes-da-v26`.

## Versão 5.3 — O pessoal do teatro
- **Depois do andar 500 nenhum chefe ameaçava o grupo, e mais vida não resolvia.** Dez vezes mais vida quase não muda o ritmo, porque o dano cresce muito mais rápido. Por isso a vida para em partes e o que passa a contar é a resposta de quem joga.
- **Três perguntas com o que o jogo já ensina:** o anel, o silêncio dos reflexos e as habilidades. Nenhum controle novo.
- **Só chefe nunca vencido pergunta.** Refazer 500 andares respondendo a cada dez seria castigo por tocar o Sino.
- **Sem resposta, o grupo responde sozinho em 9 s.** O prêmio por responder é tempo, não passagem. Em 12 h simuladas a partir do andar 480, o jogo ativo chega ao 1256 a 1259 e o jogo sem toques ao 1255, perto do que era antes (1232 a 1270).
- **O tempo por chefe novo subiu** de 6 ou 7 s para uns 28 s com toques e 41 s sem.
- **Cada derrota no mesmo andar encurta a espera e tira vida extra**, até o chefe ficar como um comum. Na primeira medição alguém podia perder oito vezes no mesmo lugar.
- **O embalo corta monstros, não dá dano.** Dano a mais não se nota nessa altura; andar mais depressa, sim.
- **As regras de região param enquanto o chefe pergunta**, para não pedirem duas coisas ao mesmo tempo.
- **A peça nova herda as melhorias.** Com peças até +30, uma Lendária recém-achada perdia para a Épica melhorada.
- Fora das câmaras, dos desafios e da torre da semana.
- Save versão 27: campo `combate.teatro` e estatística `decor`. Cópia do anterior em `torre-dos-ecos-save-antes-da-v27`.

## Versão 5.4 — Quem espera também sobe
- **O jogo castigava quem joga com calma.** Em 14 h simuladas, tocar na boa hora chegava ao andar 823 e tocar a cada hora, ao 330. Com a espera, o segundo chega ao 773 e o primeiro ao 830. Tocando a cada 2 h, de 190 para 490.
- **Só soma, nunca tira.** A outra ideia medida cortava pela metade os Ecos de quem toca cedo; ela pune quem segue o aviso do próprio jogo.
- **Limite em ×5.** Com ×4 quem toca a cada hora chegava ao 580 em uma partida que dá 770 com ×5; com ×8 não houve ganho claro a mais nesse ritmo.
- **Depois do andar 500 a diferença ainda existe:** em 10 h a partir do 480, 710 tocando a cada hora contra 1201 na boa hora.
- **A primeira subida fica de fora**, para não mudar o começo do jogo.
- Sem campo novo no save: a conta usa `alemDoRecordeS`, da 5.2.

## Versão 6.0 — O Dia Seguinte
- **Depois do 1300 não havia nada novo.** A estrada terminava ali, e o Avesso repetia os mesmos doze lugares para sempre.
- **O assunto é a manhã.** A história inteira se passa em uma noite. O que faltava contar era o dia depois dela.
- **A regra premia a mão leve.** As outras regiões pedem mais toques; esta pede só os certos. Quem não toca recebe o dobro de dano sem fazer nada, e quem acerta o anel também.
- **Uma pergunta nova só, o canto.** Usa os três sinos que o Céu Partido já ensina. As outras três são as do teatro com outra roupa.
- **O relógio para durante o canto**, porque ninguém pode responder enquanto escuta.
- **Janelas de ×1,35, porque um andar pede perto de 35% a mais de dano.** Cada chefe vencido empurra o grupo um andar, o bastante para se notar sem disparar.
- **Sem relíquia nova e fora da torre da semana**, para não mudar os sorteios que todo mundo recebe igual.
- **Defeito achado na simulação, presente desde a 5.3:** chefe atordoado não perguntava. Com um dueto que atordoa e recargas curtas, ele ficava calado até o relógio acabar, em toda tentativa. Um grupo parou horas nos andares 1280 e 1440. Agora a pergunta encerra o atordoamento.
- **Medida, 7 h a partir do recorde 1256 na boa hora do Sino:** do 1300 ao 1700 em umas 2 h 30, e perto do 1900 no fim, com toques; sem toques, um pouco acima do 1850. Uns 27 s por chefe novo com toques e 55 s sem. Uma partida de cada.
- Save versão 28: campos `combate.acordado` e `combate.teatro.canto`. Cópia do anterior em `torre-dos-ecos-save-antes-da-v28`.

## Versão 6.1 — A manhã na praça
- **O sorteio novo só vale a partir da semana 2973 (28/12/2026).** O histórico e os códigos dos amigos guardam só o número da semana, então mudar o sorteio antigo trocaria o nome do que já foi jogado. A semana em andamento também não muda.
- **Estreia na primeira semana**, para a novidade aparecer logo. Depois entra na roda como as outras.
- **Uma pergunta por chefe, só nessa região.** Quatro, como na torre de verdade, tomariam boa parte dos 10 minutos.
- **As janelas não contam**: a tentativa começa igual para todo mundo.
- **Metas iguais às das outras regiões.** Em 8 semanas simuladas por perfil, a subida mediana lá é de 28 a 30 andares, contra 25 a 31 nas regiões da Forja ao Avesso.
- Sem campo novo no save.

## Versão 6.2 — Um começo com mais calma
- **As expedições eram o que atrasava o primeiro Sino.** Abriam no 26, e quem mandava um herói viajar perdia gente entre o 26 e o 30, o trecho mais duro. Abrindo no 32, a primeira subida cai de 24 para 18 minutos e o andar 60 de 62 para 52 (medianas de 6 partidas simuladas de cada, com toques).
- **Dueto do 22 para o 26.** Não muda o tempo de subida e deixa uns 4 minutos entre os refrões, a segunda conversa e ele.
- **Recorde mínimo dos refrões de 40 para 50.** Com 40, quatro refrões chegavam em 2 minutos depois do primeiro Sino. Com 80 ficava bem espaçado, mas o andar 60 atrasava 7 minutos.
- **Avisos esperam a conversa e o nome da região.** Na chegada ao andar 11 apareciam cinco coisas em cinco segundos: conversa, região, regra, conquista e convite para instalar.
- **O convite para instalar foi para o andar 14**, e só entra com a tela livre.
- **A linha das dicas mostra a próxima novidade só até o primeiro Sino.** Depois disso o Diário já faz esse papel, e a linha volta a ser do eco.
- **Conserto da Vila.** Os prédios da rua, da 6.0, usavam a mesma classe de estilo das construções e cobriam a Vila de roxo. Um teste agora recusa nome de classe repetido entre arquivos de estilo.
- Sem campo novo no save. Quem já viajou ou já tocou um dueto continua com o que abriu.

## Versão 6.3 — Viagem sem pressa
- **O Sino e as expedições brigavam.** A boa hora do Sino vem a cada 18 minutos mais ou menos, e a viagem mais curta leva 1 hora. Como a badalada chamava todo mundo de volta, quem jogava sem parar completava zero viagens em 10 horas simuladas, ficava sem lembranças e nunca promovia ninguém.
- **Agora quem está longe continua.** Nas mesmas 10 horas, com 2 partidas: 13 e 15 viagens completas, quatro heróis promovidos, a primeira promoção entre 4 h 20 e 5 h 50, e o recorde vai de 586 e 606 para 629 e 665. Do andar 50 ao 150 o tempo não muda.
- **Alguém sempre começa a subida.** Só Bruna voltava no nível 1; com ela na estrada, o primeiro da fila entra também.
- **Refundir continua chamando todos**, porque zera bem mais que uma subida.
- **O botão "Novo" dura 14 andares** e some com o uso, para não perseguir quem já decidiu não usar. A promoção não tem prazo, porque depende das lembranças. Nada disso vai para o save: sai do que a pessoa já fez.
- **Promoção do 100 para o 90.** Entre a praça, no 80, e o 100 não abria nada, e no 101 chegavam juntas a região nova, uma conversa e a promoção.

## Versão 6.4 — No meio da subida
- **Do 151 ao 300 eram duas horas e meia sem nada novo para usar.** Só regiões, memórias e, para quem já viu o final, refundir. As promoções, abertas no 90, só saíam entre o 295 e o 350, e a entrada direta abria no 301 junto com as encruzilhadas e o Avesso.
- **Promoção com uma lembrança.** Em 6 partidas simuladas, a primeira sai entre o andar 156 e o 243 e a segunda entre o 236 e o 244. A chance de lembrança por viagem fica igual, e a segunda ainda vale 25% de dano.
- **Entrada direta no 225.** O andar 300 chega em 262 minutos em vez de 274 (medianas de 4 e 6 partidas). No 200 ganharia mais 4 minutos, mas abriria junto com o Mar de Dentro.
- **As regiões entram na lista de próximas novidades** do Diário, do 101 ao 201. Sem aviso extra: o nome da região já aparece na chegada.

## Versão 6.5 — O outro lado da torre
- **Do 300 ao 600 o ritmo está bom.** São umas 4 h 35 de jogo com toques (medianas de 6 partidas simuladas), com algo novo a cada 5 a 10 minutos: encruzilhadas, reflexos, instrumentos, conversas e o pessoal do teatro. Nenhum número mudou.
- **O que cansava era o cenário.** O Avesso mostrava a mesma imagem do andar 301 ao 1300. Agora cada 50 andares são o avesso de uma região, e a lista recomeça depois do oitavo lugar.
- **Sem imagem nova.** O fundo é o da região, espelhado e com o claro trocado pelo escuro por filtro de estilo. O chão continua o do Avesso, para o grupo e os textos lerem igual em todos os lugares.
- **Metade dos moradores vem da região.** Só mudam a arte e o nome. Vida, ouro, regras e chefes seguem os do Avesso.
- **O nome do lugar aparece antes das regras.** Na chegada o título é o lugar e as duas regras vão embaixo. Nos outros trechos de dez andares o título continua sendo o par de regras.
- **"Nª volta" agora conta voltas completas**, a cada 400 andares, em vez de a cada 100.
- Sem campo novo no save: o lugar sai do andar.

## Versão 6.6 — Mais uma antes de ir
- **Do 600 ao 1000 são quase 6 horas de jogo com toques** (4 partidas simuladas), uns 50 minutos a cada 50 andares. O ritmo da subida está parelho, mas as coisas de usar chegavam juntas no concerto, e entre o 750 e o 900 só havia conversas no meio.
- **Uma frase no concerto e outra depois.** Agora vem uma frase nova a cada 20 ou 30 andares, uns 20 a 25 minutos. O andar 1000 continua saindo entre 344 e 356 minutos depois do 600 (antes, 341 a 354).
- **880, e não 870, para os vizinhos.** No 870 já há uma conversa do teatro, e duas leituras no mesmo chefe brigam.
- **Sem campo novo no save.** A segunda frase sai do que a pessoa sabe: quem tem a primeira e não tem a segunda aprende no próximo chefe a partir daquele andar.
- **A primeira noite de cada cidade usa o botão "Novo".** Ele some quando o grupo vence uma noite, ou 14 andares depois da carta.
- **A parada perto do 920 ficou como está.** São as três noites de Falatório, com três heróis fora da torre, e a pessoa está jogando a noite nesse tempo.

## Versão 6.7 — O dia inteiro
- **Do 1000 ao 1800 são umas 7 h 25 de jogo com toques** (4 partidas simuladas): 3 horas até o 1300 e 4 h 25 dali ao 1800.
- **Do 1250 ao 1370 chegava coisa demais.** As noites de Vira-Folha, as de Outra Margem e a região nova caíam na mesma subida, com três heróis fora quase o tempo todo. Na partida acompanhada subida a subida, a mais longa cai de 88 para 63 minutos com Outra Margem no 1400, e o andar 1800 chega no mesmo tempo.
- **O relógio andava e o céu não.** A luz só clareava um pouco até as 10 h. Agora cinco momentos do dia, todos por estilo, sem imagem nova.
- **Depois do 1670 não havia mais nada para alcançar.** As conversas acabam ali. As três conquistas dão um destino a quem continua: a meia-noite, no 3201, fecha o dia que começa às 5 h.
- Sem campo novo no save.

## Versão 6.8 — Em três línguas
- **Português, inglês e espanhol primeiro.** O inglês está em quase todo jogo e o espanhol entra no conjunto europeu mais traduzido. Francês, alemão, chinês simplificado e japonês vêm depois do tutorial, que vai mudar textos: cada correção seria refeita em todas as línguas. Chinês e japonês também pedem letras que as fontes do jogo não têm.
- **A frase em português é a chave.** São uns 2.960 textos espalhados pelo código; trocar todos por códigos tornaria o jogo ruim de ler e de escrever. A troca acontece na montagem.
- **Um idioma só aparece completo.** Um teste compara os textos do jogo com cada dicionário, inclusive os valores dentro das frases.
- **Quem já jogava não muda de língua sozinho.** Só jogo novo segue o aparelho.
- **Trocar recarrega a página.** As listas de textos são lidas na abertura; recarregar leva um instante e o progresso é salvo antes.
- **Espanhol da América Latina**, com "tú", e nomes de peça sem adjetivo que mude com o gênero.
- Sem campo novo no save.

## Versão 6.9 — Aprender jogando
- **As lições saem do que a pessoa já fez, sem lista de passos no save.** `src/game/licoes.ts` olha os números do jogo: quem já comprou, vestiu ou acertou sozinho não vê a lição. O único campo novo é a opção de desligar, e o save não muda de versão.
- **A que destrava a luta vem primeiro.** Peça e refrão passam na frente de Ravi, dos níveis e do anel. Com golpe chegando, só a dica de interromper.
- **Vestir na luta.** Nas simulações da 6.7, não equipar custava uns 9 minutos até o andar 30. O botão volta sempre que chega peça melhor, até o primeiro Sino.
- **Depois de perder, um conselho só**, nesta ordem: peça, refrão, habilidade, níveis. O último aparece só nas duas primeiras derrotas, para não virar cobrança.
- **Contorno claro, e não dourado**, no botão da vez: o dourado continua sendo só ouro.
- **O convite de instalar espera o Sino**, ou o andar 45 para quem não toca.

## Versão 7.0 — Portas abertas
- **A última aba aberta manda.** Juntar o progresso de duas abas seria adivinhar. A outra para de rodar e de gravar, e um toque traz o jogo de volta para ela.
- **Com a aba escondida, nada grava.** A hora do último save é o começo da ausência; gravar no fundo mudaria essa hora sem pagar o ouro.
- **A versão nova entra quando a pessoa sai da aba**, se nada estiver no meio. Antes ela recarregava a página durante o jogo e encerrava uma tentativa na torre da semana.
- **A arte não vem toda na primeira visita.** São 10 MB, e muita gente chega por um link no celular. Cada imagem fica guardada quando aparece; quem instala recebe o resto aos poucos, porque o app promete abrir sem internet.
- **Um save de versão mais nova não é tocado.** O jogo para e pede para atualizar, em vez de começar outro por cima.
- **O som perde uns 3 dB** para ganhar um teto. Na medição do andar 308, os picos caíram de 1,72 para 0,97.
- **O resumo do teste é copiado, não enviado.** O jogo continua sem medir ninguém. Ele sai em inglês, porque quem lê recebe de todo lado.
- **Desmontar Raras pergunta; Comuns e Incomuns, não.** A pergunta só vale a pena onde o engano custa caro.
- Sem campo novo no save.

## Versão 7.1 — Em que língua?
- **A pergunta tem tela própria, antes da história.** A escolha pequena no canto da abertura passava batida, então saiu de lá: duas perguntas seguidas confundem.
- **O link com `?lang=` só destaca a língua.** Jogo novo pergunta sempre, para ninguém começar na língua errada.
- **Quem já tem progresso ou já escolheu não vê a tela.** A troca continua nas Configurações.
- **Sem bandeiras.** Cada botão está escrito na própria língua, e uma bandeira não representa quem fala espanhol ou português em vários países.
- Sem campo novo no save.

## Versão 7.2 — Um nome em cada língua
- **Belfry of Echoes, e não Tower of Echoes.** A tradução direta já é o nome de outro jogo no itch.io, e Echo Tower está na Steam. "Belfry" é a torre onde fica o sino, que é o centro desta história. Em uma busca de 25 de dezembro de 2026, nenhum jogo apareceu com esse nome; não é uma pesquisa de marca registrada.
- **Torre de los Ecos em espanhol**, a tradução direta. Também não apareceu outro jogo.
- **Endereço, repositório e save ficam como estão.** Mudar quebraria links e progresso.
- **A imagem do link traz o nome em inglês em destaque e o português embaixo**, porque quem compartilha recebe a mesma página em qualquer língua.
- **Um app já instalado pode continuar com o nome antigo**, porque quem decide isso é o navegador.
- Sem campo novo no save.

## Versão 7.3 — Cada um com sua mania
- **A luta muda, em vez de ganhar outra tela.** O retorno de fora elogiou a jogabilidade e reclamou da repetição. Um menu novo não resolveria; um monstro que pede outra resposta, sim.
- **Um em cada cinco, até o 50.** Menos que isso passa batido, mais que isso cansa. Dali em diante as regras das regiões já variam a luta.
- **Ninguém trava por não responder.** A casca cai, o ouvido se cansa, o fujão só leva o próprio ouro. Quem deixa o jogo sozinho continua subindo.
- **Monstro que cairia em menos de 2 s não mostra mania**, porque não daria tempo de ler. Por isso elas somem quando a pessoa volta forte depois do Sino.
- **A regra da região espera a mania acabar.** Duas ordens ao mesmo tempo confundem.
- **Proeza é opcional e não volta depois que o andar passou.** O +1% é pequeno de propósito, para ninguém se sentir obrigado a refazer.
- **A primeira proeza é no 8, com 2 acertos.** No 5, os monstros caíam antes de o anel fechar, e quase ninguém conseguia nas partidas simuladas.
- **"Não perder nenhum herói" ficou de fora**, porque neste jogo os heróis não caem. Virou "Vença sem levar golpe".
- **Medição, 16 partidas simuladas por perfil, tempo mediano até o andar 30, antes e depois:** jogando com atenção, 17,8 e 16,0 min; com habilidades automáticas, 23,5 e 23,4; sem tocar, 28,9 e 27,6; tocando sem parar, 15,2 e 16,0. O ritmo fica praticamente o mesmo.
- Save na versão 29: proezas feitas, a mania da vez e quantas vezes cada uma apareceu. Quem já passou de um andar não ganha a proeza dele.

## Versão 7.4 — Mãos livres
- **Os dois ajudantes começam desligados.** O risco era o jogo ficar automático demais; quem liga escolheu isso.
- **Gastar ouro é o prêmio do primeiro Sino.** Comprar é parte do que se aprende no começo. Depois do Sino a mesma compra se repete a cada subida, e aí a ajuda vale.
- **Equipar está disponível desde o começo, porque nunca perde nada.** Ele não desmonta; o que sobra vai para a mochila.
- **A escolha da pessoa vence.** Se ela arruma uma peça à mão e o grupo fosse desfazer, o automático se desliga e avisa.
- **O marco do herói só entra na conta quando o ouro já paga.** Contar também o que dava para juntar em 1, 5 ou 30 min não mudou o ritmo (16 partidas de cada).
- **O botão dourado fica quieto com o automático ligado.** Piscar a cada compra cansaria.
- **Medição, 16 partidas simuladas de 6 h por jeito de jogar, andar mediano no fim:** jogando com atenção e comprando a cada 15 s, 326 à mão e 351 com os dois ligados (até o 200, 188 e 171 min). Com o jogo aberto, sem tocar no monstro: 144 olhando a cada 10 min, 320 comprando a cada 15 s e 319 com os dois ligados. Ou seja, o automático rende como quem compra o tempo todo, e tocar ainda leva uns 30 andares mais longe.
- **O começo não muda com o de ouro**, que só abre no Sino. Com a nova Melhor compra, o andar 30 fica perto de antes: de 16,3 para 15,4 min comprando a cada segundo, e de 19,8 para 18,4 a cada 15 s.
- **Um caso ficou um pouco mais lento:** quem dá poucos toques em ×1 ou ×10 depois do andar 200 (recorde de 326 contra 339 em 6 h). Em ×Máx, a conta nova vai mais longe (349 contra 337).
- Save na versão 30: só os dois interruptores.

## Versão 7.4.1 — Rede de segurança
- **A cópia do dia é de como ele começou**, e não de um horário fixo: é o ponto que a pessoa lembra, e não depende de o jogo estar aberto em certa hora.
- **Três dias e duas conversões.** Antes, cada formato novo do save deixava uma cópia para sempre. Com 29 formatos e saves de 0,14 MB, isso chegaria perto do limite de uns 5 MB do navegador, que ainda é dividido com qualquer outro jogo em `nhalves.github.io`.
- **Apagar o progresso agora guarda uma volta.** O texto da última confirmação mudou para dizer isso.
- **Importar, voltar e apagar usam a mesma vaga, "Antes da última troca".** Uma lista só é mais fácil de entender do que um botão para cada caso.
- **Peças com o mesmo número são separadas ao abrir.** Duas iguais seriam desmontadas juntas. Não apareceu em save de verdade, só em save adulterado.
- **Medição:** 20.906 saves adulterados, um campo por vez, sobre 12 saves de base. Nenhum travou o jogo nem gerou número inválido na tela.
- **itch.io na mesma versão da main**, a pedido do Natan. Antes ficava uma versão atrás.
- Sem campo novo no save.

## Versão 7.5 — Na palma da mão
- **Em lista que rola, o toque só vale ao soltar.** Antes a compra saía assim que o dedo encostava, e quem ia rolar gastava ouro. Na luta, onde nada rola, continua na hora.
- **Texto maior, tela acesa e quantidade por compra ficam no aparelho, fora do save.** O tamanho bom no celular não é o bom no computador.
- **O botão sem ouro usa `aria-disabled`,** porque o ouro vai e volta, e o foco do teclado sumia junto.
- Não testado em aparelho real, Safari ou Firefox: só no Chrome, em seis tamanhos de tela.
- Sem campo novo no save.

## Versão 7.6 — Sobe enquanto você descansa
- **A subida na ausência para em 80% do andar da anterior.** Ela poupa o trecho repetido, e os andares novos continuam sendo de quem joga.
- **120 andares por hora, só a partir de 10 minutos.** Sair rapidinho não vale mais do que lutar.
- **Não passa do 149 enquanto a Regente tem vozes,** pelo mesmo motivo da entrada direta: ninguém perde as conversas dela.
- **Acertos no anel somam Ecos, e não dano.** Quem toca ganha algo que fica, sem mudar o tempo de cada luta.
- Uma tentativa inteira da torre da semana conta como ausência, então o grupo de verdade pode subir uns 20 andares enquanto isso.
- Save na versão 31: acertos no anel da subida. O número sobe também porque a versão anterior cortaria as peças acima do +30.

## Versão 7.7 — No tom
- **O anel é movido pelo navegador, e o relógio da música só o corrige.** Antes cada quadro da tela movia o anel, e ele engasgava junto com a luta.
- **O jogo continua em um arquivo de código só.** Partes soltas podem falhar para quem está com a aba aberta durante uma publicação. O ganho veio de baixar mais cedo.
- **O ajuste do fone fica no aparelho,** em `torre-dos-ecos:atraso-som`, porque o atraso é do fone e não do progresso.
- **O estado é copiado à mão, sem `structuredClone`.** Ele só tem textos, números, listas e objetos simples, e isto roda dez vezes por segundo.
- Não testado em aparelho real, fone real ou Safari.
- Sem campo novo no save.

## Versão 7.8 — Para não perder o fio
- **A lista e o resumo só mostram o que a pessoa já encontrou,** para não contar o que vem pela frente.
- **As lições terminam na primeira nota da partitura, e não no Sino.** Quem tocava ficava com Ecos na mão e nenhuma pista de onde gastar.
- **O resumo segue a ordem da história, e não a ordem em que as cenas foram guardadas,** porque saves antigos têm algumas fora de ordem.
- **"Peça", e não "item",** em todo o jogo.
- Sem campo novo no save.

## Versão 8.0 — Cada subida, um ritmo
- **A novidade é a música virar regra.** Um retorno de jogador disse que o jogo prende e depois fica repetitivo, porque a base não muda. A toada muda como se joga cada subida, e a canja quebra a luta com outra coisa para fazer.
- **Toda toada cobra algo,** para a melhor depender de como a pessoa joga: Ciranda é de quem deixa o grupo lutar, Valsa e Choro são de quem toca.
- **A luta para durante a canja.** Perder chefe por aceitar um convite seria castigo por jogar.
- **Ninguém perde por ignorar.** O convite some, a mesa espera, e quem larga o celular no meio volta sozinho para a luta.
- **Nem toada nem canja dão Ecos,** porque os acertos no anel já dão.
- **Medição na 7.6,** 8 partidas simuladas de 5 h por perfil, mediana: tocando e trocando de toada, com canjas, andar 300 em 274 min contra 282 antes, e recorde 323 contra 312. Sem tocar, com Ciranda, 282 contra 270. O primeiro andar 30 fica em 14,5 min contra 16,2.
- Não testado em aparelho real nem ouvido por uma pessoa: a música foi medida só por volume e andamento.
- Save na versão 32: dois campos novos, `toada` e `canja`.

## Versão 8.1 — Nada se perde
- **O problema medido na 8.0:** de umas 5.700 peças que caem em 14 h simuladas, 2% melhoram alguém, e depois do andar 70 nenhuma Comum ou Incomum serve. A peça da Quitéria melhorava alguém em 51 de 89 visitas.
- **Fundir em vez de só desmontar,** porque cinco peças ruins virando uma boa dão um motivo para olhar a mochila.
- **As seis melhores de cada tipo nunca vão para o fogo,** nem as que só passam à frente ao herdar melhorias. Ninguém perde uma peça boa por um toque.
- **Trazer agora dobra de preço até a visita normal,** e não por dia: o jogo não depende do relógio do aparelho. A visita normal continua marcada.
- **A chave em fragmentos custa sempre mais do que a câmara devolve,** senão comprar chaves faria fragmentos sozinho.
- **Ritmo quase igual.** Em 14 h simuladas, 3 partidas por perfil: tocando, recorde de 1.111 a 1.117, contra 1.051 a 1.108 na 8.0; em três sessões por dia, de 1.001 a 1.007, contra 992 a 1.014.
- Save na versão 33: encomenda, chamadas e trocas da mercadora.

## Versão 8.2 — Cada peça tem um som
- **O timbre sai do número da peça,** e não de um sorteio guardado: as peças de saves antigos ganham o seu sem migração, e a mesma peça diz sempre a mesma coisa.
- **Desmontar guarda o timbre,** para nenhuma peça rara ser lixo depois que o grupo já veste melhores.
- **A gravação fica no espaço do herói, não na peça.** Se ficasse na peça, cada troca pediria pagar de novo, e ninguém trocaria.
- **O Abafador é uma chance de o golpe falhar,** com teto de 80%, porque metade dos golpes dos chefes não tem um tamanho para diminuir.
- **Proeza antes do preço no despertar:** só fragmentos fariam da relíquia mais uma compra. A proeza pede que se use a relíquia, até as que ficavam paradas.
- **Estante viva** existe para despertar as 24 valer a pena, e não só as três preferidas.
- **Cada relíquia está em um só acorde,** e o trio é descoberto com uma pista: tentar combinações é parte da brincadeira.
- **Ritmo igual ao da 8.1.** Em 14 h simuladas, 3 partidas por perfil: tocando, recorde de 1.086 a 1.130, contra 1.111 a 1.117; em três sessões por dia, de 1.002 a 1.012, contra 1.001 a 1.007. Cada timbre junta de 54 a 135 cópias, quase sempre grau 3 ou 4, e de 4 a 10 relíquias despertam.
- Não testado em aparelho real, e os sons novos não foram ouvidos por uma pessoa.
- Save na versão 34: timbres, gravações, proezas, relíquias despertas e acordes.

## Versão 8.3 — Sem adivinhação
- **De onde veio:** um playtest de fora pediu volume em qualquer tela, explicação do que as coisas fazem e menos texto no começo.
- **O ganho escrito no botão,** e não em uma dica ao passar o mouse, porque no celular não existe passar o mouse.
- **Missões e conquistas calam só até o andar 10 da primeira subida:** em um teste do zero apareciam 17 avisos em 2 minutos, e passaram a 12.
- **O Minuto não ganhou botão de som:** ali tocar na tela quebra o silêncio.
- Save igual ao da 8.2, na versão 34.
- **8.3.1: toda memória abre no toque,** e não só a primeira e a que completa a região. Mandar a história direto para o Diário escondia o que o pergaminho era. Substitui a regra antiga da memória solta.

## Versão 9.0 — A torre de novo
- **De onde veio:** o mesmo playtest de fora e uma auditoria do jogo inteiro. O jogo explicava demais, tinha sistemas demais e quase nunca barrava ninguém.
- **Saíram timbres, acordes, domínio das toadas e despertar.** Eram coleções dentro de coleções: bônus pequenos que pediam telas próprias. As relíquias ficaram com a força de despertas. O que a pessoa tinha virou fragmentos (50 por cópia de timbre, 2.000 por gravação, o preço pago por relíquia desperta, 1.000 por marca de domínio).
- **Chefe como parede:** na 8.3.1, quem seguia o aviso do Sino perdia 7 de 1.402 chefes em 24 h simuladas. A vida do chefe agora vai de ×10 no andar 30 a ×40 no 60. Simulada com toques, a pessoa perde de 27 a 33 chefes em 8 h.
- **O Sino responde à parede:** duas derrotas para o mesmo chefe, acima do recorde, acendem o Sino, com o ganho escrito. O aviso por tempo passou de 10 para 20 minutos.
- **Vila com expoente quadrático no custo:** os primeiros níveis vêm logo e nenhum se empilha às centenas. Só a Fogueira dá ouro, para cada construção ter um papel.
- **Quem viaja continua lutando:** mandar alguém embora era uma punição por usar o sistema.
- **"Cartas" em vez de "refrões", "velha guarda" em vez de "eco do grupo":** eco já era a moeda, e refrão não dizia o que era. No código e no save os nomes antigos continuam.
- **Explicação por toque e por mouse** (`data-dica`), em vez de mais lições no começo.
- **Metas de desafio em parte do recorde:** andares fixos ficavam triviais ou impossíveis.
- **Medido:** primeira subida até o andar 30 em 7 a 9 minutos com toques e compras em dia, e uns 12 sem cartas nem peças; 8 h seguidas chegam ao andar 540 a 570.
- Save na versão 35.
- Não testado em aparelho real nem com o som ouvido por uma pessoa.
- **Os quatro estilos de carta valem parecido:** em 8 h simuladas (3 partidas de cada), Feira chegava a 651 e os outros a 523 a 560. Dois degraus passou de 5 para 8 monstros por andar, dourados pagam 6 vezes e não 12, Pechincha desconta metade, e Solo e Coro ganharam golpes maiores: agora ficam todos entre 538 e 560.
- **A Fogueira rende a metade:** 0,05 monstro por segundo por nível, para a luta continuar sendo a maior fonte de ouro por mais tempo.
- **9.0.1, tela vazia na troca de versão:** uma página antiga pedia arquivos que já tinham saído do servidor. `public/reabrir.js`, de nome fixo e carregado antes de tudo, abre de novo uma vez; se falhar, larga a cópia guardada e tenta a última. Para quem ainda tem a página antiga, o service worker novo responde ao pedido velho com um recarregar.

## Versão 9.1 — Tudo no lugar
- **De onde veio:** uma auditoria de botões, janelas e configurações, com fotos de todas as telas no celular e no computador.
- **Cor do botão é a moeda.** Dourado estava em botões que não gastavam ouro e perdia o sentido. Tocar o Sino continua dourado, por ser o botão dourado daquela tela.
- **Botão indisponível tem contorno,** porque a cor antiga era a mesma do cartão embaixo dele.
- **Configurações em quatro abas** (Geral, Automático, Progresso, Ajuda), em vez de uma lista com quatro dobras. O desmontar sozinho aparece também ali, além da Mochila.
- **Trazer uma cópia mostra o recorde das duas** antes de trocar. Só o aviso escrito não dizia se a cópia era a certa.
- **Apagar pede uma confirmação, e não três,** porque o progresso de antes fica em Cópias neste aparelho.
- **Voltar entre janelas:** `trilha` no store guarda de onde a janela foi aberta. O X fecha todas, a seta volta uma.
- **Na torre da semana a cópia sai de `guardado`,** o progresso de verdade. Antes saía o grupo emprestado.
- **`.caminho` existe na partitura e na promoção:** o estilo de uma vazava na outra e juntava as notas do Sino.
- Save igual ao da 9.0, na versão 35.

## Versão 9.2 — Escolha o seu jeito
- **De onde veio:** a nota 8,6 da 9.1. As escolhas quase não mudavam até onde se chega, e o teatro e a música só vinham depois de 8 horas.
- **Dano não faz a escolha pesar, Eco faz.** A vida cresce 1,35 por andar, então qualquer multiplicador de dano só soma alguns andares fixos. O recorde de longo prazo muda com o ritmo dos Ecos. Por isso cada estilo ganhou uma tarefa que rende Ecos.
- **15% por carta:** com 25%, 8 horas chegavam ao andar 770 a 920; com 0, ao 490 a 560, igual para todo mundo. O bônus antigo do anel, que servia a um estilo só, saiu.
- **Relíquia só conta com uma carta do estilo na mão,** e no máximo uma por estilo, para a carta continuar sendo a escolha principal.
- **Medido em 8 h simuladas:** sem cartas, andar 467 (antes da mudança de andares); com um estilo cumprido, de 675 a 751 em todos os estilos. Quem escolhe Coro e não para de tocar fica em 530, e deixando o grupo lutar sozinho chega a 704. O Leilão para em 8 vezes: com 16, a Feira passava dos 800.
- **Instrumentos em seis andares fixos** (`ANDARES_INSTRUMENTOS`), sem a volta que recomeçava a cada 300 andares. A Regente não aparece mais depois do 300.
- **Teatro em duas partes:** a apresentação, com uma pergunta e pouca vida a mais, não espera o final da Regente. As outras conversas esperam.
- **Tempo sem tocar inclui o intervalo entre dois inimigos.** Antes, um grupo que derrubava tudo de uma vez quase não contava tempo parado.
- Save na versão 36: os concertos já ouvidos descem 200 andares, junto com as plateias.
- Não testado em aparelho real nem com o som ouvido por uma pessoa.

## Versão 9.3 — Até a meia-noite
- **O fim perdia força por três motivos medidos:** a história acabava no 1662, o ouro batia no teto perto do 1700 e alguns chefes seguravam o grupo por mais de 20 minutos.
- **Folga no ouro, e não outro tipo de número:** trocar `number` por números gigantes mexeria no jogo inteiro. Comprimir ganhos e preços do mesmo jeito acima de 1e250 mantém o ritmo e só muda quem já passou de lá. O save (versão 37) encolhe o ouro guardado pela mesma conta.
- **A festa no 2250:** em 24 horas simuladas a maioria dos estilos chega ao 2250 entre 22 e 24 horas de jogo, e a vida dos monstros para de crescer perto do 2280. O final cai antes disso.
- **O dia acelera depois do 1700:** com uma hora a cada 100 andares a meia-noite ficava no 3201, onde quase ninguém chega. As três conquistas de hora desceram para 1806, 2016 e 2226; quem já tinha continua com elas.
- **Três paradas de luta achadas nas simulações:** a carta Cerco com chefes que perguntam (9.2.1), o dano que passava do maior número possível e virava zero perto do andar 2500, e o Maestro, que esticava um chefe por até seis minutos (agora vale nos dois primeiros).
- **Leilão até 4 vezes:** com 8, a Feira chegava ao 810 e 830 em 8 horas, contra 678 a 714 dos outros estilos.
- Não testado em aparelho real nem com o som ouvido por uma pessoa.
