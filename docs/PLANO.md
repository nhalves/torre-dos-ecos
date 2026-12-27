# Plano de construção — Torre dos Ecos

As etapas em que o jogo foi construído, da primeira fase até a versão atual. Todas estão concluídas. Cada linha descreve o que foi feito na época; as regras de hoje estão no [GDD](GDD.md) e o resumo para quem joga, nas [novidades](../CHANGELOG.md).

Marcar cada etapa com [x] ao concluir (build + testes passando + commit).

## Primeira versão

- [x] **Fase 1 — Base técnica.** Projeto Vite + React + TS + Zustand + Vitest. Tipos do `GameState` com todos os campos previstos (ouro, ecos, andarAtual, andarMax, monstrosNoAndar, herois, construcoes, inventario, fragmentos, arvoreEcos, conquistas, missoes, estatisticas, configuracoes, ultimoSave, versaoSave). Loop com rAF + delta real (passos de no máx. 1 s). Save no localStorage a cada 10 s, no `visibilitychange` e no `pagehide`. `formatarNumero` (GDD §12). Layout: topo fixo (Ouro, Ecos, ouro/s), conteúdo rolável, barra inferior com 5 abas (GDD §13). Tema escuro (GDD §14).
- [x] **Fase 2 — Economia e Acampamento** (GDD §7). 6 construções, custo geométrico, compra ×1/×10/×Máx com soma fechada, marcos 25/50/100, `calcularOuroPorSegundo` único com ponto para multiplicadores globais. Construções "???" até ter 50% do custo. Começa com 15 de ouro.
- [x] **Fase 3 — Heróis e combate** (GDD §4, §5, §6). 6 heróis com passivas, níveis com marcos, `calcularDPS` único. Monstros, 10 por andar, chefe a cada 10 andares com timer de 30 s; falhou → volta 1 andar e fica farmando, botão "Desafiar chefe", alternar auto-subir. Toque no monstro com número flutuante. Telas Torre e Heróis.
- [x] **Fase 4 — Equipamentos** (GDD §8). Drops com raridade, inventário de 40, equipar/comparar, desmontar em fragmentos, melhorar até +10, desmontar todos os Comuns, aviso de Épico/Lendário. Integrar no DPS e no ouro.
- [x] **Fase 5 — Ganhos offline** (GDD §9). Limite 8 h (+ árvore), sem subir andar nem gerar itens, proteção contra relógio voltando, janela "Bem-vindo de volta", também ao voltar de outra aba após 60 s.
- [x] **Fase 6 — Prestígio** (GDD §10). Libera no andar 30, fórmula de Ecos, +5% por Eco não gasto, o que reseta e o que fica, árvore com 6 nós, animação de transição.
- [x] **Fase 7 — Missões e conquistas** (GDD §11). 3 missões que escalam com o progresso, 20+ conquistas com +1% de dano cada, avisos e bolinha na aba Mais.
- [x] **Fase 8 — PWA e polimento.** Manifest + service worker (funciona sem internet), ícones gerados em SVG, botão "Instalar" (beforeinstallprompt) com instruções de fallback, vibração opcional, botão voltar do Android fecha painéis (history.pushState), Configurações (vibração, números flutuantes, notação, confirmar prestígio), exportar/importar save em Base64, apagar progresso com dupla confirmação, tela de Estatísticas.
- [x] **Fase 9 — Balanceamento e dev.** Painel dev escondido (7 toques na versão): ouro, andar, ecos, gerar item, simular offline, velocidade ×10/×100. Simulação headless em teste que estima tempo até andar 10/30/50 na 1ª e 2ª run; meta: andar 30 em 45–60 min na 1ª run e ~20 min na 2ª. Ajustar `config.ts` e registrar em DECISOES.md.
- [x] **Fase 10 — Publicação.** Workflow do GitHub Actions que publica no GitHub Pages a cada push na `main` (configurar `base` do Vite com o nome do repositório). README curto em português explicando como jogar e instalar no celular.

## Versão 2 — a torre ganha vida

- [x] **Etapa 1 — Nova luta.** Cenário, monstros próprios do Porão Úmido, Rei Sapo e os seis heróis em cena; ícones próprios no lugar de emojis; um aviso discreto por vez; "melhor compra"; primeiros sons e música que cresce com o grupo; volume e modo leve; save versão 2 com cópia do save antigo; tela larga com a luta sempre à vista. As regiões 2 a 5 usam "ecos sem forma" provisórios.
- [x] **Etapa 2 — Interface inteira.** Heróis em linhas com ficha e equipamento, Mochila com filtros e "Equipar melhores", Vila desenhada que cresce, Sino com aba própria, mapa da torre, Diário (missões, conquistas, números), três colunas no computador e atalhos de teclado.
- [x] **Etapa 3 — Jogar com as mãos.** Toque no compasso da música, uma habilidade por herói (com modo automático), chefes com golpe anunciado que dá para interromper e ritmo refeito depois do andar 30.
- [x] **Etapa 4 — O mundo.** 20 monstros e 8 chefes próprios, luz e clima por região, uma regra por região, 20 memórias com bônus permanente, a história da Regente em 7 conversas (chefe a partir do andar 150) e trilha própria em cada região.
- [x] **Etapa 5 — Longo prazo.** O grupo da última subida volta como eco e luta junto até perto de onde parou; expedições de 1, 4 e 8 horas com fragmentos e 12 lembranças dos heróis.
- [x] **2.1 — Consertos e Sino justo.** Efeito real das compras do Sino, telas de notebook e celular, mochila que não perde Épico nem Lendário, cópia do save em arquivo, convite para instalar e acessibilidade dos painéis.
- [x] **2.2 — Partitura do Sino e Vila útil.** Quatro caminhos de bônus com solos, Eco gasto que continua valendo, refazer uma vez por subida e construções que ajudam o grupo.
- [x] **2.3 — Duetos.** Seis pares de heróis com golpe combinado, escolha na aba Heróis e afinação permanente.
- [x] **2.4 — O final da Regente.** Seis vozes devolvidas, cena final e seis desafios da praça com prêmios permanentes.
- [x] **2.5 — A volta ao jogo.** Histórias do grupo durante a ausência e viajantes recebidos num toque só.
- [x] **2.6 — Câmaras de equipamento.** Três portas com guardião próprio, níveis, chaves e peça garantida; nível já vencido entrega a peça na hora.
- [x] **2.7 — Mercadora.** Quitéria visita a Vila a cada 4 a 8 horas com três ofertas: uma peça à vista, a troca de três Épicas e uma chave das câmaras.
- [x] **2.8 — Classes.** Cada herói é promovido uma vez e segue um de dois caminhos, um para quem toca e outro para quem deixa o grupo lutar, com roupa própria.
- [x] **3.0 — Refrões e luta com impacto.** Seis escolhas por subida, entre 24 cartas de quatro estilos, mudam as regras até o próximo Sino. Na luta, os heróis avançam com a arma na mão, o monstro sente cada golpe e as habilidades saíram de cima da cena.
- [x] **3.1 — Além do Céu.** Três regiões até o andar 300 e além, cada uma com regra, música, monstros, chefes e memórias, e a refundição do Sino, um segundo recomeço que troca os Ecos por Bronze.
- [x] **3.2 — Relíquias.** 24 objetos com história, que mudam uma regra do jogo. O grupo leva três por vez, e a coleção sobrevive a todo recomeço.
- [x] **3.3 — Praça viva.** Torre da semana igual para todo mundo, eco de um amigo por código e cartão da subida. Sem servidor e sem conta.
- [x] **3.4 — O que fazer agora.** O grupo volta sozinho ao chefe que resistiu, e o Diário reúne o que espera pela pessoa e a próxima novidade.
- [x] **3.5 — Encruzilhadas e instrumentos.** Depois do andar 300, duas portas a cada 25 andares mudam a regra do trecho, e seis chefes novos guardam os instrumentos definitivos dos heróis.
- [x] **3.6 — O minuto.** Segundo ato da história depois do final da Regente: seis conversas no Avesso, os reflexos dos heróis como chefes, golpes que só falham no silêncio e um final novo.
- [x] **3.7 — A noite em que o Sino rachou.** Abertura em três quadros, 31 falas da Regente no Sino, o mundo depois do final, nomes próprios e novidades do começo mais espaçadas.
- [x] **4.0 — Uma que ela não conheça.** A pessoa escreve a música da luta: pauta de oito compassos, 12 frases, três concertos com plateia e pedido, e entrada direta na metade do recorde.
- [x] **4.1 — A praça sabe de cor.** Mais 12 frases, concertos do 800 ao 900, plateias em dupla com dois pedidos dali em diante, o final na praça e a música no código de amigo.
- [x] **5.0 — A estrada.** Três cidades que escutam a música cada uma de um jeito, noites de cinco ruas com palmas e moradores, força e costumes para a torre, e a subida destravada depois do andar 1300.
- [x] **5.1 — Outra Margem.** As três últimas cidades, com pauta de duas folhas e ruas que respondem, o final em que o grupo escuta, a música que volta para a Vila e a noite contra a música de um amigo.
- [x] **5.2 — A hora do Sino.** O jogo avisa quando vale recomeçar, a entrada direta abre no recorde 300 e as peças melhoram até +30.
- [x] **5.3 — O pessoal do teatro.** Chefes depois do andar 500 que param a luta e fazem perguntas, 12 conversas e melhorias que passam para a peça nova.
- [x] **5.4 — Quem espera também sobe.** Depois da boa hora, os Ecos da subida rendem até 5 vezes mais, para quem não toca o Sino toda hora.
- [x] **6.0 — O Dia Seguinte.** Região nova depois do andar 1300, com monstros que cochilam, quatro chefes, uma pergunta de memória com os sinos, janelas que abrem para sempre e dez conversas.
- [x] **6.1 — A manhã na praça.** A torre da semana passa também pelo Dia Seguinte, com uma pergunta por chefe, e a praça mostra a região da próxima segunda.
- [x] **6.2 — Um começo com mais calma.** O primeiro Sino chega em uns 18 minutos, cada novidade abre longe da outra e a tela mostra uma coisa por vez.
- [x] **6.3 — Viagem sem pressa.** As expedições continuam depois do Sino, um botão na luta leva ao que acabou de abrir, e a promoção abre no andar 90.
- [x] **6.4 — No meio da subida.** Promoção com uma lembrança, entrada direta a partir do recorde 226 e as regiões na lista de próximas novidades.
- [x] **6.5 — O outro lado da torre.** O Avesso muda de lugar a cada 50 andares, do avesso do Porão ao avesso do Mar, com cenário, moradores e nome próprios.
- [x] **6.6 — Mais uma antes de ir.** As plateias ensinam uma frase no concerto e outra uns 20 andares depois, a carta da estrada vira botão na luta, e os sinos soltos não cobrem mais o placar.
- [x] **6.7 — O dia inteiro.** O céu do Dia Seguinte muda com a hora, três conquistas marcam o dia até a meia-noite, e Outra Margem escreve no 1400. Fecha a revisão do jogo do primeiro andar ao último.
- [x] **6.8 — Em três línguas.** Inglês e espanhol completos, escolha nas Configurações e na abertura, e um teste que recusa texto sem tradução.
- [x] **6.9 — Aprender jogando.** Dez lições dentro da luta até o primeiro Sino, com o botão da vez aceso, a peça que se veste na hora e o que fazer depois de perder.
- [x] **6.9.1 — Porta trancada.** Revisão de segurança: limites no save importado, volta ao progresso de antes, página que só carrega do próprio endereço, publicação com menos permissões. Inglês e espanhol relidos.
- [x] **7.0 — Portas abertas.** Consertos de quatro revisões antes de chamar gente para testar: progresso protegido com duas abas, aba escondida e atualização, tela de erro, primeira visita leve, som sem estouro, atalhos, celular deitado, resumo do teste e README em inglês.
- [x] **7.0.1 — Mesma língua na volta.** O idioma da primeira visita fica guardado, e o jogo ganha um pacote para o itch.io.
- [x] **7.1 — Em que língua?** Jogo novo pergunta o idioma em uma tela própria, antes da história.
- [x] **7.2 — Um nome em cada língua.** Belfry of Echoes em inglês e Torre de los Ecos em espanhol, na tela, na aba, no cartão, no convite e no app instalado.
- [x] **7.3 — Cada um com sua mania.** Quatro tipos de monstro que pedem outra resposta, do andar 3 ao 50, e vinte proezas opcionais até o 100.
- [x] **7.4 — Mãos livres.** Gastar ouro sozinho como prêmio do primeiro Sino, equipar sozinho na Mochila, os dois desligados no começo, e a Melhor compra que enxerga o marco dos heróis.
- [x] **7.4.1 — Rede de segurança.** Cópias dos últimos dias com volta por um toque, save sumido que se recupera e espaço cheio que não perde progresso.
- [x] **7.5 — Na palma da mão.** Segurar para comprar, quantidade Até ×2, painéis que fecham puxando, texto maior, tela acesa e tela cheia.
- [x] **7.6 — Sobe enquanto você descansa.** O grupo sobe com o eco durante a ausência, acertos no anel que rendem Ecos e peças até +50.
- [x] **7.7 — No tom.** Efeitos no tom da música, ritmo que cresce com a sequência, ajuste para fone sem fio, anel que não engasga e Mochila mais leve.
- [x] **7.8 — Para não perder o fio.** Lista de palavras, resumo da história, lições até a primeira nota da partitura e textos relidos nas três línguas.
- [x] **8.0 — Cada subida, um ritmo.** Seis ritmos que mudam a música e uma regra da subida, domínio permanente, e canjas para tocar junto com um herói.
- [x] **8.1 — Nada se perde.** Bancada que funde cinco peças paradas em uma melhor, desmontar que vale pelo andar, e a Quitéria por encomenda, chamada na hora por fragmentos.
- [x] **8.2 — Cada peça tem um som.** Nove timbres nas peças Épicas e Lendárias, relíquias que despertam depois de uma proeza, e oito acordes de três relíquias.
- [x] **8.3 — Sem adivinhação.** Volume nas telas que cobrem a engrenagem, compra que diz o que rende, primeira memória, canja e refrões explicados, e menos avisos no começo.
- [x] **9.0 — A torre de novo.** O jogo inteiro revisto: quatro sistemas a menos, chefes que seguram a subida, Sino que diz o ganho, Vila de poucos níveis, cartas mais fortes e uma explicação para tudo na tela.
- [x] **9.1 — Tudo no lugar.** Botões com uma cor para cada moeda, volta entre janelas, configurações em quatro abas e cópia do progresso com prévia.
- [x] **9.2 — Escolha o seu jeito.** Quatro cartas do mesmo estilo mudam a subida, relíquia vale carta, cada estilo tem uma tarefa que rende Ecos, e o teatro, os instrumentos e a sua música chegam horas antes.
- [x] **9.2.1 — Conserto.** A carta Cerco congelava a luta contra chefes que perguntam.
- [x] **9.3 — Até a meia-noite.** O Dia Seguinte ganha dez conversas e um final de verdade no andar 2250, o ouro não para mais no 1700 e a luta não trava lá em cima.
