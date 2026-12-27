# Regras do jogo — Torre dos Ecos (GDD)

> Fonte da verdade das regras do jogo, conferida com a versão 8.3. Em caso de dúvida, este documento manda. Os números ficam em [`src/game/config.ts`](../src/game/config.ts).
>
> Quer só jogar? O [guia do jogador](GUIA.md) explica tudo sem fórmulas. **Este documento conta o final da história.**

**Seções:** [Visão geral](#1-visão-geral) · [Loop](#2-loop-principal) · [Moedas](#3-moedas) · [Heróis](#4-heróis-6) · [Toque](#5-toque-ataque-manual) · [Andares](#6-andares-e-monstros) · [Vila](#7-vila-geração-passiva-de-ouro) · [Equipamentos](#8-equipamentos) · [Offline](#9-ganhos-offline) · [Prestígio](#10-prestígio-eco) · [Missões](#11-missões-e-conquistas) · [Números](#12-números-grandes) · [Telas](#13-telas-barra-inferior-com-5-abas) · [Visual](#14-estilo-visual)

## 1. Visão geral
- **Gênero:** idle / incremental com combate automático.
- **Plataforma:** jogo web (navegador), mobile-first em tela vertical, instalável como PWA; também jogável no PC.
- **Idiomas da interface:** português do Brasil, inglês e espanhol da América Latina. Jogo novo pergunta a língua antes da história, com a do link ou a do aparelho em destaque, ou o inglês se ela não existir no jogo. Quem já tem progresso ou já escolheu não vê a pergunta. A troca fica nas Configurações. O nome do jogo muda com a língua: Torre dos Ecos, Belfry of Echoes e Torre de los Ecos. Os nomes Bruna, Ravi, Lúcia, Tomé, Kira, Ícaro e Quitéria não mudam.
- **Offline:** o jogo instalado roda inteiro sem internet; no navegador, com a arte das regiões já vistas. Sem login, sem servidor, sem anúncios.
- **Sessão típica:** abrir, coletar ganhos offline, gastar ouro em melhorias, subir alguns andares, fechar.

## 2. Loop principal
1. Heróis atacam o monstro do andar atual automaticamente.
2. Monstro derrotado → ganha **Ouro** (e às vezes um **Equipamento**).
3. A cada 10 monstros derrotados no andar → sobe 1 andar (monstros mais fortes, mais ouro).
4. A cada 10 andares tem um **Chefe** com tempo limite de 30 s. Se falhar, volta 1 andar e fica "farmando" até ficar forte.
5. Ouro compra: níveis dos heróis, construções da Vila, recrutamento de novos heróis.
6. Quando travar, faz **Prestígio (Eco)**: reseta andar, ouro, heróis e construções; ganha **Ecos** permanentes.

## 3. Moedas
| Moeda | Como ganha | Reseta no prestígio? | Uso |
|---|---|---|---|
| Ouro | Monstros, Vila e missões | Sim | Níveis, construções, recrutar, chave da mercadora |
| Ecos | Prestígio | Não | Partitura do Sino (bônus permanentes) |
| Fragmentos | Desmontar equipamento, expedições, câmaras e missões | Não | Melhorar equipamento, promover heróis, fundir peças, e quase tudo na mercadora: peças, relíquias, chave, trazer agora e ver outra peça |
| Bronze | Refundir o Sino | Não | Melhorias que nenhum recomeço apaga |
| Chaves | Chefe vencido pela primeira vez, viagem às Vilas mudas e mercadora | Não | Câmaras de equipamento |

## 4. Heróis (6)
| Herói | Função | Dano base | Custo de recrutar | Habilidade passiva |
|---|---|---|---|---|
| Bruna, a Guerreira | Dano | 5 | Inicial (grátis) | — |
| Ravi, o Arqueiro | Dano | 22 | 250 | +5% chance de crítico do grupo |
| Lúcia, a Maga | Dano | 110 | 4.000 | Dano em chefes +25% |
| Tomé, o Clérigo | Suporte | 40 | 50.000 | Dano do grupo +15% |
| Kira, a Ladina | Dano | 900 | 600.000 | Ouro por monstro +20% |
| Ícaro, o Paladino | Dano | 6.500 | 8.000.000 | Tempo de chefe +5 s |

- **Custo do próximo nível:** `custoBase × 1,07^nível` (custoBase = custo de recrutar; Bruna = 10).
- **Dano do herói:** `danoBase × nível × multiplicadores`.
- **Marcos:** nos níveis 25, 50, 100 e, daí em diante, a cada 25 níveis o dano do herói **dobra** (×2 cada marco).
- **Melhor compra:** compara o próximo nível de cada herói e a próxima unidade de cada construção pelo tempo que levam para se pagar; o dano pesa 50% a mais. Quando o ouro já paga o caminho até o próximo marco de um herói ou de uma construção, esse caminho também entra na comparação.
- **O que ela mostra:** o dano por segundo que o herói soma ou o ouro por segundo que a construção rende, com o nome da Vila.
- **Primeiros andares:** na primeira subida, até o andar 10 (`ANDAR_DOS_AVISOS`), missão, conquista e a proeza do andar não avisam na luta; rendem igual e acendem o Diário. Toda memória abre na hora em que é recolhida.
- **Gastar ouro sozinho:** abre no primeiro Sino e começa desligado. Uma vez por segundo de jogo, faz até 10 compras da Melhor compra. Com muito ouro, cada uma leva vários níveis, até 10% do que há no bolso. Recruta heróis também, e vale na torre da semana. Não age com o jogo fechado.
- **Dano total do grupo (DPS):** soma de todos os heróis × bônus globais.

## 5. Toque (ataque manual)
- Tocar no monstro causa `1 + 5% do DPS do grupo` de dano. O crítico causa ×3.
- Mostrar número de dano flutuando e um leve tremor no monstro.

### 5.1 Compasso
- Um anel se fecha sobre o inimigo a cada meio compasso da música. Aparece quando o inimigo aguenta 1,2 s ou mais, e sempre em chefes.
- Tocar até 0,14 s antes ou depois do fechamento vale 6 toques e soma sequência: +5% por acerto seguido, até o dobro. Cada anel aceita uma tentativa; tocar cedo demais (até 0,45 s antes) gasta o anel e zera a sequência. Fora disso, o toque vale o normal.
- A sequência se perde depois de 5 s sem acerto.

### 5.2 Habilidades (aprendidas no nível 10 de cada herói)
| Herói | Habilidade | Efeito | Recarga |
|---|---|---|---|
| Bruna | Rufar | Grupo ataca 2× mais rápido por 8 s | 60 s |
| Ravi | Nota certeira | 5 s de golpes críticos | 60 s |
| Lúcia | Estilhaço | Alvo recebe +50% de dano por 10 s | 45 s |
| Tomé | Coro | +8 s no relógio do chefe | 90 s |
| Kira | Dedo leve | Próximo monstro dá 10× o ouro | 90 s |
| Ícaro | Alvorada | Golpe de 30 s de dano | 120 s |

No automático o grupo usa sozinho com 70% da força e, contra chefes, guarda uma para interromper o golpe.

### 5.2.1 Duetos
Abrem no recorde 26 (uma vaga) e 60 (duas). Quem já tocou um dueto fica com a primeira vaga, mesmo abaixo do 26. Usar as habilidades dos dois heróis do par em até 8 s soma um golpe. Cada herói toca em um dueto só.

| Dueto | Par | Efeito |
|---|---|---|
| Toque de avançar | Bruna e Ícaro | Golpe de 40 s de dano |
| Roda de viola | Bruna e Ravi | +50% de dano por 10 s |
| Chuva de vidro | Ravi e Lúcia | Atordoa por 15 s (+50% de dano) |
| Missa de cristal | Lúcia e Tomé | +15 s no relógio do chefe; fora de chefe, golpe de 15 s |
| Oferenda | Tomé e Kira | Próximos 12 inimigos dão 2× o ouro |
| Pela porta da frente | Kira e Ícaro | Golpe de 20 s; recargas dos outros caem pela metade |

A afinação sobe com 10, 40, 120 e 300 vezes tocado: +15% de efeito por nível.

### 5.3 Golpes dos chefes
- Aos 6 s, e depois a cada 10 s, o chefe anuncia um golpe por 3 s. Um acerto no compasso ou qualquer habilidade interrompe e atordoa o chefe por 3 s (+50% de dano).
- Sem reação: engolir (−3 s no relógio), escudo (metade do dano por 4 s), cura (6% da vida) ou silêncio (+8 s em todas as recargas).

## 6. Andares e monstros
- **HP do monstro no andar n:** `10 × 1,55^(n−1)` (arredondado), até o andar 30; depois `× 1,35` por andar.
- **Ouro por monstro:** `HP / 15` (mínimo 1).
- **Chefe:** HP ×10, ouro ×5, tempo limite 30 s, aparece nos andares múltiplos de 10.
- Monstros normais não têm tempo limite.
- Andar de chefe tem só o chefe. Entre um inimigo e outro há 0,25 s de pausa, e 1,6 s depois de um chefe que resistiu 3 s ou mais, para o golpe final aparecer.

| Região | Andares | Monstros | Chefes (golpe) |
|---|---|---|---|
| Porão Úmido | 1–10 | Rato de Despensa, Aranha Bordadeira, Morcego Rouco, Lesma sem Pressa, Barata de Casaca | Rei Sapo (engolir) |
| Salões Esquecidos | 11–25 | Porteiro de Ossos, Fantasma sem Par, Garçom Esquecido, Ossos de Valsa, Tecelã de Véus | Conde Esquecido (escudo), Senhor dos Ossos (cura) |
| Biblioteca Viva | 26–50 | Livro Mordedor, Coruja da Multa, Traça de Rodapé, Pena Teimosa, Pergaminho Fofoqueiro | Arquivista Exausto (silêncio), Dragão de Papel (escudo) |
| Forja Rubra | 51–100 | Brasa Acordada, Salamandra de Fole, Ferreiro sem Folga, Golem de Escória, Pedra que Chia | Mestre da Forja (cura), Serpente do Fole (engolir) |
| Céu Partido | 101–150 | Faísca sem Fio, Redemoinho Tonto, Grifo de Cata-vento, Olho de Fechadura, Trovão Mudo | Anjo de Para-raios (silêncio), Eco sem Dono (engolir), A Regente (todos) |

| Relojoaria Parada | 151–200 | Cuco Atrasado, Soldado de Corda, Pêndulo Torto, Roda Dentada, Ampulheta Rachada | Relojoeiro Parado (engolir), Carrilhão Cego (silêncio) |
| Mar de Dentro | 201–300 | Água-viva Surda, Caranguejo de Âncora, Peixe-lanterna, Concha que Escuta, Arraia de Vidro | Faroleiro Afogado (escudo), Baleia sem Canto (cura) |
| O Avesso | 301–1300 | Cara de Costura, Sombra sem Dono, Novelo Aflito, Espelho Torto, Eco Mudo | Costureira do Avesso (escudo), O Silêncio (silêncio) |
| O Dia Seguinte | 1301 em diante | Despertador sem Dó, Gato de Telhado, Vassoura Cantora, Pantufa Fugida, Travesseiro Brigão | Galo Atrasado (silêncio), Dona Chaleira (cura), Vizinha do Corredor (escudo), Carteiro Adiantado (engolir) |

A Regente é a chefe dos andares 150, 200, 250 e 300. O Avesso muda de lugar a cada 50 andares: ele mesmo (301 a 350) e depois o avesso do Porão, dos Salões, da Biblioteca, da Forja, do Céu, da Relojoaria e do Mar. O fundo é o da região, espelhado e com o claro virado escuro, e metade dos monstros vem dela; vida, regras e chefes não mudam. Depois do avesso do Mar a lista recomeça no 701, e o nome ganha a volta (2ª volta, 3ª volta). O Dia Seguinte mostra a hora: 5 h no 1301 e mais uma a cada cem andares. O céu acompanha: manhã até as 10 h, dia até as 14 h, tarde até as 17 h, pôr do sol às 18 h e 19 h, noite das 20 h às 4 h.

### 6.1 Regra de cada região
- **Porão Úmido:** nenhuma.
- **Salões Esquecidos:** o inimigo some por 1,5 s e volta recebendo o dobro de dano por 3 s.
- **Biblioteca Viva:** o inimigo copia a última habilidade usada; em 3 s ela se volta contra o grupo, a menos que seja interrompida.
- **Forja Rubra:** o calor sobe com a luta, até -40% de dano. Acertar o compasso e usar habilidades esfria.
- **Céu Partido:** tocar três sinos na ordem de 4 notas vale 6 s de dano do grupo.
- **Relojoaria Parada:** o tempo alterna a cada 9 s. Quando corre, a música acelera e o grupo causa +50% de dano. Quando se arrasta, o relógio do chefe anda pela metade.
- **Mar de Dentro:** a maré vira a cada 10 s. Na cheia, Ravi, Lúcia e Ícaro causam o dobro; na vazante, Bruna, Tomé e Kira. A habilidade usada por quem está na vez é 50% mais forte.
- **O Avesso:** duas das regras acima ao mesmo tempo. O par muda a cada 10 andares, em uma volta de seis pares.
- **O Dia Seguinte:** o inimigo cochila e recebe o dobro de dano do grupo. Um toque fora do anel acorda ele por 4 s; acerto no anel e habilidade não acordam. A regra para enquanto o chefe pergunta.

### 6.1.1 Monstros com manias
Do andar 3 ao 50, um monstro normal em cada cinco tem uma mania: um sinal no corpo, uma etiqueta com o que fazer e um prazo. Nas duas primeiras vezes de cada uma, uma frase explica.

| Mania | A partir do andar | O que faz | Resposta |
|---|---|---|---|
| Fujão | 3 | Foge com o ouro em 75% do tempo que o grupo levaria sozinho (de 2 a 10 s). Fugir não conta como vencido | Derrubar antes: ouro ×4 |
| Casca dura | 6 | O grupo causa 40% do dano por até 6 s | Acerto no anel ou habilidade quebra e atordoa |
| Ouvido fino | 13 | Cada toque fora do anel cura 4% da vida, por 10 s | Tocar só no anel, ou esperar |
| Alarme | 22, com alguma habilidade aprendida | Cura 40% da vida no fim do prazo (de 2 a 6 s) | Uma habilidade cala e atordoa; derrubar antes também vale |

- Resposta certa paga ouro ×2, fora o Fujão. Errar não tira nada além do que a mania faz.
- Uma mania nova para a pessoa vem primeiro; depois elas se alternam.
- Não aparecem em chefes, na torre da semana, nos desafios da praça nem em monstro que cairia em menos de 2 s. Enquanto a mania vale, a regra da região espera.

### 6.1.2 Proezas
Vinte desafios opcionais, nos andares 8, 10, 15, 20 e daí a cada cinco até o 100. Nos terminados em 0 é contra o chefe; nos outros, conta no andar inteiro.
- Só valem em andar que a pessoa nunca passou. Perder do chefe e tentar de novo recomeça a proeza.
- Prêmio: o ouro de 12 monstros do andar e **+1% de dano para sempre**, somado entre as proezas. Não fazer não custa nada.
- Pedidos: acertos ou sequência no anel, vencer com tempo de sobra, sem levar golpe, interromper golpes, usar habilidades, vencer um monstro com mania. A lista está em [`proezas.ts`](../src/game/data/proezas.ts).
- O pedido fica embaixo do número do andar, no lugar do nome da região. O Diário mostra o total e a próxima.

### 6.2 Memórias e a Regente
- 4 memórias por região, em andares fixos. Região completa, bônus permanente: +10% de dano, +2 s contra chefes, habilidades 10% mais rápidas, +15% de ouro, +10% de Ecos, golpes no anel 25% mais fortes, duetos 25% mais fortes, +2 de Bronze ao refundir e entrada direta 50 andares mais perto do recorde.
- A Regente conversa com o grupo depois de alguns chefes (a partir do 10) e é a chefe do andar 150 e de cada 50 depois dele.

### 6.2.1 Abertura e falas do Sino
- **Abertura:** três quadros antes da primeira luta de um jogo novo (a festa, a rachadura, a porta da torre). O primeiro toque do jogo é no Sino. Dá para pular, a luta espera, e ela fica no Diário, em Memórias. Quem já jogava não é interrompido.
- **Falas do Sino:** a cada toque a Regente diz uma frase. São 31: 12 de ocasião (primeiro toque, décimo, subida curta, longa, desafio, refundição...), ditas uma vez cada, e as da fase da história (antes de conhecê-la 5, depois 5, depois do final 5, depois do minuto 4), em ordem e depois em repetição. Uma ocasião nova passa na frente.
- Uma fala nova segura a cena por 6,2 s, e uma repetida por 4,2 s. Tocar na tela segue antes, a partir de 1,3 s. O Diário guarda as que já foram ditas.

### 6.3 As seis vozes e o final
- Cada vitória sobre a Regente (andares 150, 200, 250 e 300) devolve uma voz, na ordem Bruna, Ravi, Lúcia, Tomé, Ícaro, Kira. Cada andar dela vale uma vez por subida. Cada voz dá +10% de dano, para sempre.
- A sexta voz abre o final, em cinco quadros. Dá para rever no Diário. O jogo continua depois.

### 6.4 Desafios da praça
Abrem com o final. Começar um toca o Sino. O eco da subida anterior não entra, e a meta cumprida vale na hora.

| Desafio | Regra | Metas (andar) | Prêmio por meta |
|---|---|---|---|
| Três vozes | Só Bruna, Ravi e Lúcia | 220, 250, 280 | +10% de dano |
| Sem solos | Sem habilidades nem duetos | 230, 260, 290 | habilidades 5% mais rápidas |
| Dobrado | Metade do tempo nos chefes | 230, 260, 290 | +1 s contra chefes |
| Mãos vazias | Equipamentos não valem | 210, 240, 270 | equipamentos 10% mais fortes |
| Longe de casa | A vila não constrói | 230, 260, 290 | +10% de ouro |
| Primeira vez | Ecos não multiplicam nada | 80, 150, 220 | +5% de Ecos |

### 6.5 Refrões
- Seis escolhas por subida (sete, com a melhoria de Bronze), cada uma entre três cartas de pelo menos dois estilos. Valem até o próximo Sino. A luta não para: a oferta espera na mesa.
- **Quando chegam:** na primeira vez, nos andares 18, 30, 35, 40, 45 e 50. Nas subidas seguintes, a 10%, 20%, 35%, 50%, 65% e 80% do recorde (contado como 40 no mínimo).
- Trocar as três cartas: uma vez por subida. Estilo já começado sai mais.
- Três do mesmo estilo despertam o efeito maior dele.
- Escolha automática: a pessoa marca um estilo, e uma carta dele vem sempre que ainda houver.
- Sem eco da subida anterior, o Eco fiel não sai. No desafio do silêncio, não saem as cartas de habilidade.

| Estilo | Para quem | Com três, desperta |
|---|---|---|
| Compasso | toca no anel | Regência: a cada 5 acertos seguidos, 15 s de dano de uma vez |
| Solo | usa habilidades | Noite de gala: a cada 5 habilidades, 15 s de dano de uma vez |
| Coro | deixa o grupo lutar | Coro inteiro: o relógio dos chefes corre pela metade |
| Feira | quer ouro | Dia de festa: 60% dos monstros aparecem dourados e pagam 12 vezes mais |

As 24 cartas, com o efeito de cada uma, estão em [`src/game/data/refroes.ts`](../src/game/data/refroes.ts).

### 6.5.1 Toadas
Abrem com o primeiro Sino. Em cada subida, três das seis vão à mesa, nunca a da subida anterior, e a pessoa fica com uma até o próximo Sino. Quem não escolhe sobe como antes. Com **O grupo escolhe sozinho**, vai a que ele menos domina.

| Toada | Dá | Cobra |
|---|---|---|
| Valsa | O anel fecha a cada tempo. A cada 3 acertos seguidos, golpe de 1,6 s de dano do grupo | −10% de dano |
| Frevo | +50% de dano em monstros comuns | Relógio dos chefes 6 s menor |
| Maracatu | Cada habilidade atordoa por 1,5 s e dá um golpe de 6 s de dano | Habilidades 25% mais lentas para voltar |
| Ciranda | +35% de dano depois de 5 s sem toque no monstro | Toques com metade do dano |
| Baião | O quinto monstro de cada cinco vem dourado | −10% de dano |
| Choro | Canjas duas vezes mais frequentes e com o dobro do prêmio | Nada, para quem toca as canjas |

- **Música:** a toada troca a batida, o andamento e, na Valsa, o tamanho do compasso. A escala e os acordes continuam os da região. Com a sua música tocando, a batida entra por cima da pauta.
- **Domínio:** tocar o Sino em 80% do recorde ou mais (e no andar 30 ou mais) dá uma marca na toada da subida. Até 5 por toada, cada uma vale +2% de dano para sempre, 60% no total.
- Não valem em desafio, câmara, torre da semana nem com o jogo fechado. As marcas valem sempre, menos na torre da semana.

### 6.5.2 Canjas
Abrem no recorde 12. A primeira vem depois de 20 s de luta, e as outras a cada 210 s, fora dos chefes. O convite fica 14 s na tela; deixar passar não custa nada.

- A luta para enquanto a pessoa toca uma frase de 48 passos em três cordas, no compasso da trilha. A frase fica mais cheia conforme a afinidade com o herói.
- Nota a até 0,085 s vale inteira; a até 0,18 s, 70%. Toque fora de nota tira um quarto de nota.
- **Prêmio, na proporção da frase:** ouro de até 15 monstros do andar e até +50% de dano por 30 s.
- **Estrelas** com 40%, 70% e 90% da frase. Com duas ou mais, sobe a afinidade com o herói: até 3 por herói, +1% de dano para sempre cada, 18% no total.
- Convida quem tem menos afinidade. Não há canja em câmara, encruzilhada ou torre da semana.

### 6.6 Volta ao chefe
Quando um chefe resiste, o grupo desce um andar e junta ouro. Ele tenta de novo sozinho quando o dano/s passa de `dano/s da derrota ÷ fração da vida tirada × 1,1`, ou depois de 120 s. Mudar de andar, parar a subida ou desligar a opção cancela.

### 6.7 Encruzilhadas
- Do andar 301 em diante, a torre se divide em trechos de 25 andares. Ao chegar a cada um pela primeira vez na subida, a luta para e o grupo escolhe uma de duas portas, sempre de tipos diferentes e nunca a do trecho anterior.
- Sem escolha em 20 s, o grupo entra na do tipo preferido, ou na da esquerda. O tipo preferido, quando marcado, aparece sempre em uma das duas. Dá para entrar sem esperar.
- A regra vale no trecho inteiro. O prêmio sai uma vez, no primeiro andar depois dele.
- Trechos que terminam antes de 85% do recorde repetem a última porta, sem parar e sem prêmio.
- Não há portas na torre da semana, e a regra não vale dentro das câmaras. O Sino apaga o caminho; a coleção fica.
- O baú vale 60 monstros do andar da saída.

| Tipo | Porta | Regra | Prêmio na saída |
|---|---|---|---|
| Briga | Corredor dos sinos | Chefe a cada 5 andares | 1.500 fragmentos |
| Briga | Ala dos rivais | Chefes atacam em metade do tempo e misturam um segundo golpe | 1 chave |
| Briga | Porta selada | Chefes dão 40% menos tempo | Peça Épica ou Lendária (35%), com 25% de chance de relíquia |
| Fartura | Escada torta | O dobro de monstros, ouro ×8 | Baú de ouro |
| Fartura | Sala do cofre | Chefes com o dobro da vida e ouro ×60 | Baú de ouro |
| Fartura | Ponte do pedágio | Leva 50% do ouro na entrada; heróis 70% mais baratos | Baú de ouro |
| Ritmo | Galeria escura | O anel só aparece no fim; acertos ×3; a sequência não cai com o tempo | 1.000 fragmentos |
| Ritmo | Sala dos espelhos | Grupo -25%; cada acerto repete 2 s do dano dele | 1.000 fragmentos |
| Ritmo | Salão dos tambores | Recarga pela metade; cada habilidade tira 1 s do relógio do chefe | 1.000 fragmentos |
| Sossego | Sala sem eco | Sem habilidades | 1 refrão a mais (até 3 por subida) |
| Sossego | Ala dos sonolentos | Toques não ferem; grupo +80% | 600 fragmentos |
| Sossego | Poço das vozes | Sem as regras do Avesso; chefes +10 s; monstros pagam metade | 600 fragmentos |

### 6.8 Guardiões e instrumentos
- Do andar 350 em diante, um guardião a cada 50 andares. Depois do sexto, a volta recomeça no 650.
- A primeira vitória dá o instrumento ao herói; cada outra vitória, uma por andar e por subida, afina um ponto, até 5. O instrumento não se perde em nenhum recomeço.
- A Regente aparece no 150, 200, 250 e 300. Quem ainda não juntou as seis vozes a reencontra na próxima subida.

| Andar | Guardião | Golpe | Instrumento | Efeito |
|---|---|---|---|---|
| 350 | Tambor-Mor | Relógio em dobro por 6 s | Bruna, Caixa de guerra | Rufar +0,8 por ponto; volta na hora se um chefe cai com ele tocando |
| 400 | O Luthier | Zera a sequência e as habilidades ativas | Ravi, Harpa inteira | Acerto no anel adianta as habilidades em 0,4 s + 0,2 s por ponto; crítico da Nota certeira +0,5 por ponto |
| 450 | Dama de Vidro | Por 4 s o dano contínuo do grupo não fere | Lúcia, Harmônica de vidro | No Estilhaço, a vida do chefe racha a 2/3 e a 1/3: cada vez, 6% + 3% por ponto e 4 s atordoado |
| 500 | Organista Surdo | Recupera 1,5% da vida por segundo, por 8 s | Tomé, Órgão de tubos | O tempo que sobra em um chefe passa para o próximo, até 6 s + 4 s por ponto |
| 550 | Galo de Bronze | Por 8 s, grupo -40% e anel escondido | Ícaro, Trombeta da alvorada | Alvorada +80% por ponto; meia recarga se derrubar um chefe |
| 600 | Macaco de Corda | Leva 15% do ouro | Kira, Realejo | Dedo leve +10 por ponto; usado em um chefe, dobra o prêmio da porta |

### 6.9 Reflexos e o minuto de silêncio
- Só para quem já viu o final da Regente: antes dele, esses andares têm os chefes comuns do Avesso. Os dados estão em [`reflexos.ts`](../src/game/data/reflexos.ts) e [`minuto.ts`](../src/game/data/minuto.ts).
- **Conversas no Avesso:** seis, em ordem, uma por chefe vencido, a partir dos andares 310, 330, 370, 410, 460 e 480.
- **Reflexos:** chefes dos andares 320 (Bruna), 340 (Ravi), 360 (Lúcia), 380 (Tomé), 420 (Ícaro) e 440 (Kira). Cada um alterna um golpe comum e um que **pede silêncio**, a começar por este.
- **Golpe que pede silêncio:** toque, acerto no anel ou habilidade usada por quem joga fazem o golpe sair na hora. Os primeiros 0,7 s perdoam, para quem já estava tocando. Sem barulho, ele falha e o chefe fica atordoado como em qualquer interrupção. As habilidades automáticas e o grupo esperam sozinhos.
- **Reflexo vencido:** permanente. 5 s depois de cada habilidade do herói, repete com 40% da força. A repetição não começa dueto, não conta como solo, não é copiada e não gasta relógio.
- **O minuto:** com as seis conversas e os seis reflexos, 60 s sem tocar em nada. Um barulho pausa a contagem por 2,2 s, sem zerar. Prêmio permanente: o primeiro golpe de cada chefe falha sozinho, e +4 h no limite de ganhos com o jogo fechado.

### 6.9.1 O pessoal do teatro
- **Quando:** chefes do andar 510 ao 1300, menos os múltiplos de 50, e só os que nunca foram vencidos. Fora de câmaras, desafios e torre da semana. Regras em [`teatro.ts`](../src/game/teatro.ts), textos em [`data/teatro.ts`](../src/game/data/teatro.ts).
- **Quem:** em rodízio, Dona Réplica (acertar o anel 3 vezes), O Lanterninha (3 s sem tocar em nada) e O Ponto (usar a habilidade do herói chamado, que recarrega na hora).
- **Quantas perguntas:** 2, todas da figura; 3 a partir do andar 800 e 4 a partir do 1100, misturadas. A vida do chefe é 3 vezes a de um comum e para em cada marca até a resposta.
- **Erro:** custa 2 s do relógio. **Sem resposta:** o grupo responde sozinho em 9 s. Cada derrota no mesmo andar tira 2 s dessa espera (mínimo 3 s) e 0,7 da vida extra.
- **De cor:** todas respondidas sem erro e sem ajuda. Metade dos monstros até o próximo chefe.
- **Conversas:** doze, em ordem, entre os andares 510 e 1160, só ao vencer um chefe novo.

### 6.9.2 A vizinhança do Dia Seguinte
- **Quando:** chefes acima do andar 1300, com as mesmas condições e contas do pessoal do teatro e sempre 4 perguntas misturadas. Textos em [`data/manha.ts`](../src/game/data/manha.ts).
- **Quem:** em rodízio, Galo Atrasado (canto), Dona Chaleira (anel), Vizinha do Corredor (silêncio) e Carteiro Adiantado (herói chamado).
- **Canto:** 3 notas, 4 a partir do andar 1500 e 5 a partir do 1800, 0,6 s cada. A pessoa repete nos três sinos. Durante o canto o relógio do chefe para e tocar não conta. Errar custa 2 s e ele canta de novo. O prazo é o comum mais o tempo do canto.
- **Janelas:** cada chefe acima do 1300 vencido pela primeira vez multiplica o dano por 1,35, para sempre. A conta sai do recorde, sem campo no save. Não vale na torre da semana. Regras em [`manha.ts`](../src/game/manha.ts).
- **Conversas:** dez, em ordem, entre os andares 1310 e 1660, antes das do teatro que ainda faltarem.

### 6.10 A pauta e os concertos
- **Abre** com os seis instrumentos recuperados (andar 600). Não toca nas câmaras nem na torre da semana. Regras em [`pauta.ts`](../src/game/pauta.ts), frases em [`frases.ts`](../src/game/data/frases.ts), plateias em [`plateias.ts`](../src/game/data/plateias.ts).
- **Pauta:** 8 compassos de 3 s, 25% mais rápidos contra chefes. Cada um tem uma frase ou uma pausa. São 3 pautas guardadas, ou a que o grupo escreve sozinho, que é o padrão. Uma mudança vale a partir da volta seguinte.
- **Pausa:** dobra a frase seguinte. **Repetição:** a frase que aparece mais de uma vez vale metade. **Afinação:** cada ponto soma 25% da força, até 5. Quem está em viagem não toca.

| Herói | Frase | De onde vem | Efeito sem afinação | Onde rende |
|---|---|---|---|---|
| Tomé | Amém curto | Vem com a pauta | O relógio do chefe anda na metade da velocidade. O grupo causa +200% de dano. | Com 2 pausas na pauta, o relógio para de vez. |
| Tomé | Oração baixa | A madrugada | +400% de dano para cada pausa da pauta. | Quanto mais silêncio em volta, melhor. Vale até quatro pausas. |
| Tomé | Procissão | A cidade | +130% de dano para cada compasso desde a última frase de Tomé, contando o dela. | Quando é a única dele na pauta, conta a volta inteira: oito. |
| Tomé | Nave vazia | Andar 1150 | +550% de dano do grupo. | Com uma pausa antes e outra depois, dobra mais uma vez. |
| Bruna | Marcha torta | Vem com a pauta | +700% de dano do grupo. | Depois de uma pausa vale o triplo, e não o dobro. |
| Bruna | Passo dobrado | As crianças | +250% de dano para cada compasso seguido sem pausa até ela, contando o dela. | No fim de uma sequência longa. Conta até 6 compassos, e uma pausa zera a conta. |
| Bruna | Rufo | A companhia de Bruna | +200% de dano do grupo. A frase seguinte soa 60% mais forte. | Antes da frase mais forte, quando não sobra lugar para uma pausa. |
| Bruna | Bumbo da frente | A companhia de Bruna | +600% de dano do grupo. | No primeiro compasso, ele dobra. |
| Ícaro | Alvorada baixa | Vem com a pauta | As habilidades recarregam 2,5 vezes mais depressa. O grupo causa +200% de dano. | No último compasso, a pressa das habilidades dobra. |
| Ícaro | Toque de reunir | Os sineiros | +160% de dano para cada herói diferente na pauta. | Com os seis na música, em qualquer compasso. |
| Ícaro | Degrau | A cidade | +600% de dano do grupo. | Dobra entre um instrumento mais grave, antes, e um mais agudo, depois. |
| Ícaro | Retreta | Andar 1050 | +140% de dano para cada compasso já tocado na volta, contando o dela. | Quanto mais perto do último compasso, melhor. |
| Ravi | Assobio longo | Vem com a pauta | +600% de dano do grupo. | Dobra com outra frase de Ravi do lado oposto, quatro compassos depois. |
| Ravi | Refrão da janela | A madrugada | +300% de dano, e mais +120% a cada volta da mesma música, até 5 voltas. | Em uma pauta que você não pretende mudar. |
| Ravi | Cantiga de roda | Andar 1000 | +600% de dano do grupo. | Dobra se o primeiro e o último compasso forem do mesmo herói. |
| Ravi | Moda a dois | Os vizinhos de baixo | +550% de dano do grupo. | Dobra ao lado de uma frase de Lúcia, antes ou depois. |
| Kira | Troco errado | Vem com a pauta | Cada monstro paga 2 vezes o ouro. O grupo leva metade do dano a mais da frase anterior. | Logo depois da frase mais forte da pauta. |
| Kira | Dedo no trinco | As crianças | +800% de dano. Um golpe que o chefe anunciar enquanto ela soa é cortado na hora. | Contra quem bate muito. Não faz barulho nem quando o golpe pede silêncio. |
| Kira | Bolso fundo | Andar 1100 | Cada monstro paga +50% de ouro neste compasso e nos dois seguintes. O grupo causa +200% de dano. | Perto do Troco errado: os dois somam. |
| Kira | Porta dos fundos | Andar 950 | +600% de dano do grupo. | Logo depois de uma pausa: a frase que vier em seguida também ganha a força dela. |
| Lúcia | Meia nota | Vem com a pauta | O relógio do chefe anda 2 vezes mais devagar. O grupo causa +200% de dano. | No último compasso, ela continua soando no primeiro da volta seguinte. |
| Lúcia | Vidro fino | Os sineiros | +300% de dano neste compasso e nos dois seguintes. | Antes de uma pausa: a nota continua soando dentro dela. |
| Lúcia | Água corrente | Os vizinhos de baixo | +500% de dano do grupo. | Dobra em uma pauta sem nenhuma pausa. |
| Lúcia | Tinido | Andar 1200 | +500% de dano do grupo. Com ela na pauta, frase repetida perde menos força: fica com 70%, e não com a metade. | Em uma pauta que repete as suas favoritas. |

- **Concertos:** a cada 50 andares, do 650 em diante. A barra é de aplauso. Fora do pedido, ela cresce 8 vezes mais devagar.

| Andar | Plateia | Pedido | Ensina |
|---|---|---|---|
| 650 | A madrugada | Duas pausas ou mais, e nenhum tambor no último compasso | Oração baixa, Refrão da janela |
| 700 | As crianças | Nenhuma frase repetida e no máximo uma pausa | Passo dobrado, Dedo no trinco |
| 750 | Os sineiros | Três heróis seguidos, do grave ao agudo (Tomé, Bruna, Ícaro, Ravi, Kira, Lúcia) | Toque de reunir, Vidro fino |
| 800 | A companhia de Bruna | Três tambores ou mais, nunca dois seguidos | Rufo, Bumbo da frente |
| 850 | Os vizinhos de baixo | Sem trombeta e sem órgão | Moda a dois, Água corrente |
| 900 | A cidade | Os seis heróis na mesma música, e uma pausa | Procissão, Degrau |

- **Uma frase por vez:** a primeira vitória ensina a primeira frase da linha. A segunda chega no primeiro chefe vencido a partir do 670, 720, 770, 820, 880 e 920, na ordem das plateias, com o grupo na frente da subida (`ANDARES_SEGUNDA_FRASE`).
- **Duplas:** do 950 em diante, duas plateias por concerto, com o primeiro pedido de cada uma. São 13, e depois recomeçam. 950: a madrugada e os vizinhos; 1000: as crianças e os sineiros; 1050: a madrugada e a companhia; 1100: os sineiros e a cidade; 1150: a companhia e os vizinhos; 1200: a madrugada e as crianças; 1250: os sineiros e os vizinhos; 1300: a madrugada e a cidade; 1350: a companhia e as crianças; 1400: a madrugada e os sineiros; 1450: as crianças e os vizinhos; 1500: a companhia e os sineiros; 1550: as crianças e a cidade.
- **O final da turnê:** na primeira vitória do 900 a praça toca a pauta que venceu. Ela passa a tocar na Vila fora dos chefes, e cada bis afina duas frases em vez de uma. Vencer a cidade de novo troca a música.
- Vencer de novo afina um ponto da frase mais desafinada da pauta. **Adaptar** muda o mínimo da pauta para atender o pedido, e dá para desfazer.
- **Conversas:** sete, em ordem, a partir dos andares 610, 650, 700, 750, 800, 850 e 900, depois das do Avesso.

### 6.11 A estrada
- Abre com a final da turnê vencida e recorde 900. Cada cidade abre no seu recorde: Falatório 900, Vidraça 1000, Contramão 1100, Três Passos 1200, Vira-Folha 1250 e Outra Margem 1400. Uma cidade com noite vencida fica aberta em qualquer recorde.
- A pessoa escolhe **três heróis** e escreve a música só com as frases deles: oito compassos, 16 em Vira-Folha e quatro em Outra Margem. Os três não lutam na torre até a noite acabar; ela continua por trás.
- **O que viaja:** as frases, todas no nível 1. Nível, ouro, equipamento e afinação ficam. Cada herói promovido dá +10% de aplauso, e cada relíquia em uso, +3%.
- **Como cada cidade escuta:**

| Cidade | Regra | Costume (primeira noite vencida) |
|---|---|---|
| Falatório | A frase depois de uma pausa vale metade, em vez do dobro | 8 monstros por andar |
| Vidraça | Tomé, Bruna e Ícaro a 40% | Interromper golpe pula para o compasso mais forte da pauta |
| Contramão | Lida ao contrário; primeira metade a 50%, segunda a 150% | Entrada direta 100 andares mais perto |
| Três Passos | Compassos 1, 4 e 7 a 200%; os outros a 25% | Na torre, os compassos 1, 4 e 7 a 150% |
| Vira-Folha | Duas folhas de oito compassos que se revezam. A frase que está nas duas soa a 25% | No concerto, se a pauta ativa não atende o pedido e outra guardada atende, o grupo toca a outra |
| Outra Margem | A pessoa escreve os quatro primeiros compassos; os quatro últimos são a resposta da rua, diferente em cada uma. A frase com a resposta de altura contrária quatro compassos depois soa a 150%; com a de altura igual, a 40% | Na torre, cada pausa da pauta dá +100% de dano |

- **Noite:** cinco ruas de 48 compassos (a praça, 56), a 2,4 s cada. A barra enche com o aplauso de cada compasso. As ruas pedem 0,85, 1, 1,2, 1,4 e 1,65 vezes a medida da cidade, e as três noites, 0,46, 0,84 e 1,08. As quatro primeiras ruas preferem um herói (+50% nas frases dele).
- **Palma:** até 0,16 s da virada do compasso, +15% no compasso que começa; até 0,07 s, +25%. Uma por compasso.
- **Moradores:** depois de cada rua, três de dez oferecem ajuda, e uma fica até o fim da noite.
- **Perder** não tira nada: a mesma rua recomeça com as mesmas ajudas. Sair da cidade recomeça a noite.
- **Prêmio:** cada noite nova multiplica a força do grupo por 4, para sempre. Vencer de novo não paga outra vez.
- **Conversas:** a carta, uma por cidade na primeira noite vencida, e a da volta.
- **Final:** depois da primeira noite em Outra Margem, a cidade toca oito compassos dela e o grupo só escuta. A Vila passa a ter duas músicas, e a pessoa escolhe qual toca.
- **Noite de um amigo:** o código leva a cidade da última noite vencida, o trio e a música. Quem recebe, se já abriu essa cidade, toca só na praça dela, sem classes nem relíquias. A meta é o aplauso que a música do amigo junta ali sem palmas. Vencer fica marcado e não dá força.

## 7. Vila (geração passiva de ouro)
| Construção | Ouro/s base | Custo base |
|---|---|---|
| Fogueira | 0,5 | 15 |
| Horta | 4 | 120 |
| Mina | 30 | 1.500 |
| Ferraria | 220 | 20.000 |
| Mercado | 1.600 | 300.000 |
| Biblioteca | 12.000 | 5.000.000 |

- **Custo da próxima unidade:** `custoBase × 1,15^quantidade`.
- **Produção:** `ouroBase × quantidade × multiplicadores`.
- Marcos de quantidade 25, 50, 100 e, daí em diante, a cada 50: produção daquela construção ×2.
- Cada construção também ajuda o grupo. O bônus vem na primeira unidade e cresce em cada marco: Fogueira +10% de ouro fora, Horta viagens 10% mais rápidas, Mina +10% de fragmentos, Ferraria equipamentos 10% mais fortes, Mercado +10% de ouro por monstro, Biblioteca habilidades 5% mais rápidas.
- Opções de compra: ×1, ×10, Até ×2 (o que falta para o próximo marco que dobra) e ×Máx. O jogo lembra a última escolha em cada aparelho.
- Um toque compra uma vez; segurar o botão continua comprando até soltar. Em lista que rola, o toque só vale ao soltar o dedo, para rolar sem comprar.

## 8. Equipamentos
- Slots por herói: **Arma** (bônus de dano do herói), **Armadura** (metade do bônus da arma, também em dano do herói), **Amuleto** (metade do bônus da arma, em ouro por monstro do grupo).
- Chance de drop: 3% por monstro normal, 100% por chefe.
- Raridades e bônus de dano: Comum +10%, Incomum +25%, Raro +60%, Épico +150%, Lendário +400%.
- Chances (normal / chefe): Comum 60/30, Incomum 28/35, Raro 10/22, Épico 2/11, Lendário 0/2 (%).
- Item tem nível = andar onde caiu; bônus escala `× (1 + andar/100)`.
- Inventário máximo 40 itens. Com a mochila cheia, peças até Raro viram fragmentos na hora; Épico e Lendário entram no lugar da peça mais fraca. Desmontar dá Fragmentos (Comum 1, Incomum 3, Raro 10, Épico 40, Lendário 200), `× (1 + andar/100)`.
- Melhorar item com Fragmentos: +10% do bônus por nível de melhoria, até +50. Custo: `fragmentos da raridade × 2 × (melhoria atual + 1)`. Desmontar devolve metade do que foi gasto em melhorias. Ao equipar uma peça melhor no mesmo espaço, tudo o que foi gasto na antiga passa para a nova, e a sobra volta em fragmentos.
- **Equipamento NÃO reseta no prestígio.**

### 8.0 Bancada
Abre no recorde 45, na Mochila. Cinco peças paradas da mesma raridade viram uma da raridade seguinte, do nível do recorde e do tipo escolhido. Sem escolha, sai o tipo em que o grupo está mais fraco.

- **Custo em fragmentos por andar do recorde:** Comum e Incomum nada, Raro 2, Épico 10.
- **Parada** é a peça da mochila sem melhorias que não está entre as seis melhores do tipo dela, pela força de agora nem pela força sem melhorias.
- **Fundir tudo** vai da raridade mais baixa à mais alta, e o que nasce pode entrar na fusão seguinte.

**Timbres.** Abrem no recorde 58, na segunda aba da Bancada. Toda peça Épica ou Lendária traz um dos três timbres do tipo dela, que sai do número da peça e nunca muda.

| Peça | Timbre | Efeito, do grau 1 ao 5 |
|---|---|---|
| Arma | Repique | A habilidade deste herói tem 8% a 25% de chance de voltar pronta na hora. |
| Arma | Marcato | Este herói bate 40% a 130% mais forte em chefes. |
| Arma | Dedilhado | Cada toque seu soma 2% a 7% do dano por segundo deste herói. |
| Armadura | Abafador | Golpe de chefe que passa tem 5% a 13% de chance de não fazer nada. Soma com o dos outros heróis. |
| Armadura | Fôlego longo | O relógio dos chefes começa com 1 a 3 s a mais. |
| Armadura | Pé no compasso | A habilidade deste herói volta 6% a 15% mais cedo. |
| Amuleto | Troco | Cada chefe vencido deixa 1 a 3,5 fragmentos, e mais conforme o andar. |
| Amuleto | Gorjeta | Chefes pagam 20% a 60% mais ouro. |
| Amuleto | Canto cheio | A habilidade deste herói é 10% a 35% mais forte. |

- **Cópias:** desmontar, fundir ou trocar com a mercadora guarda o timbre. A Épica vale 1 cópia e a Lendária, 5. Os graus pedem 1, 10, 40, 120 e 300 cópias.
- **Gravar** custa 8 fragmentos por andar do recorde e vale por cima do timbre da peça. Fica com o herói, naquele espaço, mas só soa com uma peça Épica ou Lendária vestida.
- Abafador, Fôlego longo, Troco e Gorjeta somam entre os heróis; a soma do Abafador para em 80%.
- Calam na torre da semana e no desafio Mãos nuas.

### 8.1 Câmaras de equipamento
Abrem no recorde 50, pelo mapa da torre. Três portas: armas (O Amolador), armaduras (A Couraça Oca) e amuletos (O Penhorista). O nível N tem a força do chefe do andar 50 + 10 × (N − 1) e dá uma peça 10 andares acima disso, com fragmentos.

O guardião mostra uma sequência de 3 a 5 marcas. Tocar quando o anel fecha defende o golpe, e qualquer habilidade cobre o próximo. Sequência toda defendida abre a guarda (+50% de dano por 5 s) e devolve 1 de fôlego. Sem fôlego ou sem tempo, a luta acaba e a chave fica.

Raridade: 50% Raro, 35% Épico, 15% Lendário; a quinta vitória sem Lendário garante um.

### 8.2 Mercadora
Quitéria visita a Vila a partir do recorde 70 e volta a cada 4 a 8 horas. Cada visita traz três ofertas, uma vez cada: uma peça Épica ou Lendária por fragmentos, três Épicas da mochila por uma peça do tipo escolhido (25% de Lendária) e uma chave das câmaras, por cerca de 10 minutos de ouro ou em fragmentos.

- **A peça à vista sempre melhora alguém do grupo,** contando as melhorias que passam da antiga para ela. A **encomenda** diz o tipo da próxima e vale até a pessoa mudar.
- **Trazer agora:** 5 fragmentos por andar do recorde. Troca a banca inteira e custa o dobro a cada vez, até a visita normal, que continua marcada. A banca paga fica pelo menos 1 hora.
- **Ver outra peça:** 2 fragmentos por andar do recorde, e o dobro a cada troca na mesma visita.
- **Chave em fragmentos:** 6 por andar do recorde, e nunca menos de 1,5 vez o que a melhor câmara devolve em fragmentos.

### 8.3 Classes
Cada herói é promovido uma vez, para sempre, com uma lembrança dele, recorde no andar 90 e 2.500 fragmentos. Segue um de dois caminhos e pode trocar de graça uma vez por subida. A roupa muda em todas as telas.

| Herói | Para quem toca | Para quem deixa lutando |
|---|---|---|
| Bruna | Capitã: Rufar ×3, e cada acerto o estica em 1 s | Sentinela: Rufar sozinho por 16 s em todo chefe |
| Ravi | Solista: na Nota certeira, acertos em dobro que a esticam em 1 s | Batedor: crítico do grupo de 5% para 20% |
| Lúcia | Vidreira: Estilhaço em dobro, que passa inteiro para o próximo | Arcanista: contra chefes, de 25% para 60% |
| Tomé | Mestre de coro: o Coro atordoa o chefe por 12 s | Capelão: dano do grupo de 15% para 45% |
| Kira | Gatuna: Dedo leve em chefe rouba uma peça | Negociante: ouro de 20% para 50% e uma peça reservada pela Quitéria |
| Ícaro | Arauto: Alvorada ×3 se usada no compasso | Estandarte: relógio do chefe de 5 s para 15 s |

### 8.4 Relíquias
São 24, abertas a partir do recorde 40. O grupo leva três por vez e troca de graça, menos em luta de chefe ou câmara. Nenhum recomeço apaga a coleção.

- **Chance por tentativa**, que soma a cada vez sem achar: chefes de 30% (Porão e Salões) a 5% (Mar de Dentro e Avesso), câmaras 12%, viagens 8%, 25% e 45%. A primeira de todas é certa. Cada chefe conta uma vez por subida.
- **Quitéria** traz uma por visita. Custa 2.000 fragmentos, e mais 2.000 a cada uma já comprada.

| Relíquia | De onde vem | Efeito |
|---|---|---|
| Toco de vela | Chefe do Porão Úmido | Na primeira vez que o relógio do chefe zera, a luta continua por mais 10 s e todas as habilidades voltam prontas. |
| Rolha de cera | Chefe dos Salões Esquecidos | Ninguém usa habilidades. Em troca, o grupo bate 6 vezes mais forte. |
| Caderneta de rondas | Chefes da Biblioteca Viva | Cada inimigo vencido adianta todas as habilidades em 1,5 s. |
| Brasa teimosa | Chefes da Forja Rubra | O grupo bate 6% mais forte a cada segundo contra o mesmo inimigo, até 200%. |
| Vaga-lume no pote | Chefes do Céu Partido | Um em cada 12 monstros aparece dourado e paga 12 vezes mais. Depois de um dourado, metade das vezes vem outro. |
| Ampulheta deitada | Chefes da Relojoaria Parada | Enquanto o chefe está atordoado, o relógio dele para, até 15 s por luta. E interromper um golpe atordoa por mais tempo. |
| Concha que lembra | Chefes do Mar de Dentro | Perder para um chefe não é do zero: 50% do estrago continua nele na próxima tentativa. |
| Sapato do avesso | Chefes do Avesso | Até a metade do seu recorde, cada andar pede só 2 monstros. |
| Baqueta lascada | Câmara das armas | A cada 8 toques comuns, um vale como acerto no anel. |
| Pedra de amolar | Câmara das armas | Chefes deixam sempre uma peça Épica ou melhor. Monstros comuns não deixam mais nada. |
| Fivela polida | Câmara das armaduras | Um golpe interrompido volta contra quem o deu: 12 s de dano do grupo de uma vez. |
| Nó cego | Câmara das armaduras | A sequência de acertos não acaba com o tempo. Só errar o anel a desfaz. |
| Dado viciado | Câmara dos amuletos | O crítico sai metade das vezes, mas vale 6 vezes o dano em vez de 3. |
| Apito de briga | Câmara dos amuletos | O chefe tenta golpes bem mais vezes. Cada um que você interrompe deixa o grupo 30% mais forte até o fim da luta, até 210%. |
| Caco de copo | Viagem ao Rio parado | Com o Estilhaço de Lúcia no alvo, cada habilidade de outro herói causa mais 10 s de dano. |
| Palheta de osso | Viagem ao Rio parado | Em luta de chefe, a Nota certeira de Ravi não acaba. Ela só para quando o chefe cai. |
| Terço de sineiro | Viagem à Estrada dos sineiros | O Coro de Tomé pode ser usado fora de chefes. Os segundos ficam guardados para o próximo que resistir, até 24 s. |
| Talabarte dos quarenta | Viagem à Estrada dos sineiros | Enquanto o Rufar de Bruna toca, as habilidades dos outros heróis voltam três vezes mais rápido. |
| Luva sem par | Viagem às Vilas mudas | O Dedo leve de Kira vale para os próximos 10 inimigos, em vez de um. |
| Bocal amassado | Viagem às Vilas mudas | Nos últimos 10 s do relógio do chefe, a Alvorada de Ícaro vale 4 vezes mais. No automático, ele espera por esse momento. |
| Porquinho de barro | Banca da Quitéria | Metade do ouro dos monstros fica guardada. Cada chefe vencido quebra o porquinho e devolve 8 vezes o que havia nele. |
| Caixa de música | Banca da Quitéria | A cada 20 s de luta, toca sozinha a habilidade de um herói, sem gastar a espera dela. |
| Mala vazia | Banca da Quitéria | Cada herói em viagem deixa o grupo 40% mais forte. |
| Bola de gude | Banca da Quitéria | O dano que sobra de um golpe passa para o próximo inimigo e pode derrubar vários em fila. Em chefes, tira até 25% da vida. |

**Despertar.** Cada relíquia tem uma proeza, que só conta com o grupo levando e fora da torre da semana. Cumprida, ela desperta por 2.000 fragmentos vezes (1 + quantas já despertaram). Proezas e relíquias despertas não se perdem no Sino.

| Relíquia | Proeza | Desperta |
|---|---|---|
| Toco de vela | Vença 5 chefes depois que o relógio zerou. | Nesse tempo extra, o grupo bate 2 vezes mais forte. |
| Rolha de cera | Vença 30 chefes levando a rolha. | O grupo bate 8 vezes mais forte, em vez de 6. |
| Caderneta de rondas | Vença 1.500 inimigos levando a caderneta. | Cada inimigo adianta 2,5 s, em vez de 1,5 s. |
| Brasa teimosa | Vença 10 inimigos com a brasa no máximo. | O grupo já entra na luta com 100% a mais de dano. |
| Vaga-lume no pote | Vença 100 monstros dourados levando o pote. | Depois de um dourado vem outro em 70% das vezes, em vez de metade. |
| Ampulheta deitada | Pare o relógio dos chefes por 120 s, somando as lutas. | O relógio pode parar até 25 s por luta, em vez de 15 s. |
| Concha que lembra | Vença 5 chefes que já tinham vencido o grupo. | 75% do estrago continua no chefe, em vez de 50%. |
| Sapato do avesso | Passe 200 andares com o sapato valendo. | Vale até 75% do seu recorde, em vez da metade. |
| Baqueta lascada | Faça a baqueta acertar o anel 100 vezes. | O acerto vem a cada 5 toques, em vez de 8. |
| Pedra de amolar | Vença 40 chefes levando a pedra. | As peças dos chefes nascem na força do seu recorde, em qualquer andar. |
| Fivela polida | Interrompa 30 golpes levando a fivela. | O golpe devolvido vale 20 s de dano, em vez de 12 s. |
| Nó cego | Acerte o anel 300 vezes levando o nó. | Errar o anel tira só metade da sequência. |
| Dado viciado | Acerte 200 críticos com toques comuns. | O crítico vale 8 vezes o dano, em vez de 6. |
| Apito de briga | Interrompa 7 golpes na mesma luta, em 5 lutas. | A força chega a 300%, em vez de 210%. |
| Caco de copo | Use 60 habilidades de outros heróis com o Estilhaço no alvo. | Cada uma causa mais 16 s de dano, em vez de 10 s. |
| Palheta de osso | Vença 20 chefes com a Nota certeira tocando. | Ravi já entra em luta de chefe com a Nota certeira tocando. |
| Terço de sineiro | Guarde 200 s de Coro, somando as subidas. | Guarda até 40 s, em vez de 24 s. |
| Talabarte dos quarenta | Use 60 habilidades de outros heróis durante o Rufar. | As habilidades voltam 4 vezes mais rápido, em vez de 3. |
| Luva sem par | Vença 100 inimigos com o Dedo leve valendo. | O Dedo leve vale para 25 inimigos, em vez de 10. |
| Bocal amassado | Toque a Alvorada 10 vezes no fim do relógio do chefe. | Nessa hora a Alvorada vale 6 vezes mais, em vez de 4. |
| Porquinho de barro | Quebre o porquinho em 20 chefes. | Cada chefe que o quebra também deixa fragmentos, e mais conforme o andar. |
| Caixa de música | Deixe a caixa tocar 100 vezes. | Ela toca a cada 14 s, em vez de 20 s. |
| Mala vazia | Receba 8 viagens completas levando a mala. | Cada herói em viagem vale 60%, em vez de 40%. |
| Bola de gude | Derrube 100 inimigos só com o dano que sobrou. | Em chefes, tira até 40% da vida, em vez de 25%. |

**Estante viva.** Cada relíquia desperta que não está na mochila dá +5% de dano ao grupo.

**Acordes.** Oito trios, cada relíquia em um só. O bônus vale enquanto o grupo leva as três; o nome e o efeito aparecem na primeira vez, e até lá a estante mostra uma pista. Na torre da semana nenhum soa.

| Acorde | Trio | Efeito |
|---|---|---|
| Vigília | Toco de vela, Brasa teimosa, Ampulheta deitada | O relógio dos chefes começa com 10 s a mais. |
| Revide | Apito de briga, Fivela polida, Concha que lembra | Cada golpe de chefe interrompido tira 4% da vida dele. |
| Última ronda | Caderneta de rondas, Terço de sineiro, Talabarte dos quarenta | As habilidades voltam 25% mais cedo. |
| Contradança | Baqueta lascada, Nó cego, Dado viciado | Acertar o anel causa 50% mais dano. |
| Serenata | Palheta de osso, Caco de copo, Bocal amassado | Cada habilidade usada soma 5 s de dano do grupo. |
| Festa muda | Rolha de cera, Caixa de música, Bola de gude | A Caixa de música toca duas habilidades de cada vez. |
| Quermesse | Vaga-lume no pote, Porquinho de barro, Luva sem par | Monstros comuns pagam 2 vezes mais ouro. |
| Pé na estrada | Sapato do avesso, Mala vazia, Pedra de amolar | Abaixo do seu recorde, o grupo bate 3 vezes mais forte. |

### 8.5 Praça
Abre com recorde no **andar 80**. Quem recebe um código antes disso já vê a parte dos amigos.

**Torre da semana.** Vira na segunda-feira, à meia-noite de Brasília. O número da semana sorteia tudo, então dois aparelhos na mesma semana recebem a mesma torre:
- Região, da Biblioteca Viva ao Dia Seguinte, que entra a partir da semana de 28/12/2026. Cada bloco de sete semanas passa uma vez por todas, e nunca a mesma por duas seguidas. As semanas anteriores mantêm o sorteio antigo, de seis.
- No Dia Seguinte, cada chefe faz uma pergunta, a da figura dele. Responder de primeira dá o embalo de sempre: metade dos monstros até o próximo chefe. A vida é a de um chefe comum.
- Os heróis emprestados, cada um com uma classe, três relíquias, até dois duetos e as cartas de refrão.
- Um aperto: chefes com metade do tempo, chefes 1,5 vez mais rápidos, monstros com o dobro da vida, só três heróis ou habilidades 50% mais lentas.
- Uma ajuda: 20% de monstros dourados, habilidades duas vezes mais rápidas, acertos no anel duas vezes mais fortes, 6 monstros por andar ou dois refrões do mesmo estilo já no começo.

| Regra | Valor |
|---|---|
| Duração | 10 minutos. O relógio para com um painel aberto ou o jogo em segundo plano |
| Tentativas | Sem limite. Vale o andar mais alto, mesmo saindo no meio |
| Metas | 12, 20 e 30 andares acima do começo. Vezes 0,8 com vida em dobro ou trio, e vezes 0,65 na Biblioteca |
| Prêmios, uma vez por semana | 3 viagens de fragmentos, 2 chaves, 1 peça Lendária |
| Refrões | 1, 5, 9, 14, 20 e 27 andares acima do começo |

Nada do grupo de verdade entra na tentativa, e nada dela sai além do melhor andar e dos prêmios. Enquanto isso, o grupo de verdade rende como no jogo fechado. Perder uma semana não tira nada.

**Eco de um amigo.** O código leva nome (até 14 letras), recorde, heróis, classes e o resultado da semana. Cabem 20 amigos, e um sobe junto: **+15% de dano** até o andar aonde ele chegou, fora de desafio, câmara e torre da semana.

**Cartão da subida.** Imagem de 1080 × 1350 com o andar, o grupo, os refrões e as relíquias.

## 9. Ganhos offline
- Vale o tempo com o jogo fechado ou com a aba escondida. Só uma aba joga por vez: a última aberta.
- Ao abrir o jogo, calcular tempo fora (máx **8 horas**, ampliável até 24 com a nota Paciência, e mais 4 depois do minuto de silêncio).
- Ganha: ouro da Vila × tempo + ouro de combate estimado (monstros que o grupo derrotaria no andar em que parou) × 50% + ouro dos andares subidos na ausência (10.1).
- Até 10 minutos fora: o ouro entra sozinho, com um aviso.
- Depois disso, a janela "Enquanto você esteve fora" mostra o ouro, quem voltou de viagem e de uma a três histórias do grupo. Um toque recebe tudo; outro botão também manda os viajantes de novo.
- As histórias já contadas ficam no Diário, em "Em volta da fogueira".

## 10. Prestígio (Eco)
- Liberado ao alcançar o **andar 30**.
- **Ecos ganhos:** `piso( ((andarMáx − 20) / 5) ^ 1,5 )`, mais os bônus de Ecos das memórias do Céu Partido e do desafio Primeira vez. Exemplos: andar 30 dá 2, andar 50 dá 14, andar 100 dá 64.
- Cada Eco já ganho, gasto ou não, multiplica **dano e ouro por 1,05**, um sobre o outro. Acima de 100 Ecos o efeito cresce com a raiz da quantidade.
- Reseta: ouro, andar, heróis (volta só Bruna nível 1), Vila. Quem está em expedição segue viagem e entra quando voltar; quem já tinha chegado é recebido. Com Bruna fora, o primeiro herói da fila que ficou também começa no nível 1.
- Mantém: domínio das toadas, afinidade das canjas, Ecos, partitura, equipamentos, fragmentos, chaves e níveis das câmaras, memórias, lembranças, relíquias, vozes, classes, duetos e afinação, missões, conquistas, estatísticas e a visita da mercadora.
- **Partitura do Sino:** Ecos compram notas em quatro caminhos. O custo dobra a cada nível, a partir do custo base.

| Caminho | Notas (custo base, máximo) | Solo (12 Ecos) |
|---|---|---|
| Voz da torre | Fúria +25% de dano (1, sem limite) · Ganância +25% de ouro (1, sem limite) · Herança começa com 1.000 × 10^nível (1, sem limite) · Salto começa no andar 5 × nível (1, 10) | não tem |
| Compasso | Pulso +2 toques por acerto (1, 5) · Embalo +10 no teto da sequência (2, 3) · Ouvido +0,02 s de margem (2, 3) | Nota cheia: a cada 10 acertos seguidos, 8 s de dano |
| Vigília | Paciência +4 h fora (1, 4) · Sonho +10 pontos no ouro da luta fora (1, 5) · Mão firme +10 pontos na força do Auto (2, 3) | Ronda: +50% de dano após 15 s sem tocar no inimigo, e fora do jogo |
| Estrada | Sorte +1% de item (1, 5) · Bagagem +20% de fragmentos (1, 5) · Passo leve viagens 15% mais rápidas (2, 3) | Caravana: quem viaja continua lutando e dá +15% de dano cada um |

- O solo abre com 5 níveis no caminho, e só um soa por vez (dois, com a melhoria de Bronze). Refazer a partitura devolve todos os Ecos, uma vez por subida.

- **Anel:** cada acerto no anel durante a subida soma aos Ecos dela, até +15% com 200 acertos. A conta recomeça a cada badalada.
- **Espera:** depois da boa hora, os Ecos da subida são multiplicados por `1 + 3 × horas de luta`, até ×5 (80 minutos). Fica em ×1 na primeira subida, na primeira depois de refundir e nos desafios. Só o tempo de luta conta, como na boa hora.
- **Boa hora:** o jogo recomenda o toque 10 minutos de luta depois de a subida passar do recorde que valia quando ela começou. Se esse recorde é menor que 30 (primeira subida, ou a primeira depois de refundir), a boa hora é o próprio andar 30. Um aviso aparece nessa hora e outro quando a espera enche, a aba Sino acende e o Diário conta o toque. Em desafio não há aviso.

### 10.1 Eco da subida anterior
Ao tocar o Sino, o jogo guarda a força do grupo, quem lutava e o andar alcançado. Na subida seguinte esse grupo luta junto até 90% daquele andar e vai cansando nos últimos 30% do caminho. O eco usa a força do fim da subida e é trocado a cada badalada.

**Subida na ausência.** Depois do primeiro Sino, em uma ausência de 10 minutos ou mais, o grupo segue o eco e sobe 120 andares por hora, até 80% do andar em que a subida anterior terminou, e nunca para num chefe. Ganha o ouro do trecho, os refrões dele, as afinações dos instrumentos e os bis. Enquanto a Regente ainda tem vozes, não passa do andar 149. Não vale em desafio, com a luta parada, nem na primeira subida depois de refundir.

### 10.1.1 Entrada direta
Com recorde acima de 225, a confirmação do Sino oferece começar na metade do recorde ou 250 andares antes dele, o que for mais alto (150 com o costume de Contramão; um andar antes, se cair em chefe). O grupo recebe o ouro do trecho pulado, os refrões dele, as afinações dos instrumentos e os bis dos concertos. Enquanto a Regente ainda tem vozes, a entrada não passa do andar 149. Vem desligada e não vale em desafios.

### 10.2 Expedições
- Abrem no andar 32, na Vila. Quem já mandou alguém continua com elas. Três destinos: Rio parado (1 h), Estrada dos sineiros (4 h) e Vilas mudas (8 h), um herói em cada. Sempre fica alguém lutando.
- Quem viaja não causa dano. O tempo passa com o jogo fechado, sem o limite dos ganhos offline.
- Trazem fragmentos (crescem com o recorde) e talvez uma lembrança (15%, 50% e 100%). Cada herói tem duas; com as duas causa +25% de dano, para sempre, e passa a trazer 50% mais fragmentos.
- Depois do final, quem já tem as duas lembranças ainda traz uma notícia de casa, uma por herói. Não dá bônus nem conta para a promoção.
- Quem volta espera para ser recebido, sem prazo. Chamado antes da hora, traz só a parte dos fragmentos que já juntou.

### 10.3 Refundir o Sino
- Abre depois do final, para quem chegou ao **andar 250** desde a última fundição.
- **Bronze ganho:** `piso( (andar − 200) / 10 )`, mais 2 com as memórias do Avesso. Andar 250 dá 5, andar 300 dá 10.
- Além do que o Sino já recomeça, zera: todos os Ecos, a partitura e o eco da subida anterior. A subida seguinte começa no andar 1.
- Mantém todo o resto: classes, equipamentos, fragmentos, chaves e câmaras, memórias, lembranças, relíquias, vozes, desafios, cancioneiro, duetos e conquistas.
- Cada Bronze já ganho, gasto ou não, dá **+5% de Ecos** em toda badalada.

| Melhoria | Custo em Bronze | Efeito |
|---|---|---|
| Sétimo refrão | 3 | Mais uma escolha por subida, a 70% do recorde |
| Terceiro dueto | 5 | Três duetos por vez |
| Dois solos | 7 | Dois solos da partitura ao mesmo tempo |
| Liga forte | 2, e +1 a cada nível | +20% de dano por nível, sem limite |

## 11. Missões e conquistas
- **Agora:** o Diário abre com o que espera pela pessoa (refrão, viajante, mercadora, promoção, dueto, peça melhor, relíquia, Ecos, Bronze, 3 chaves ou mais, pauta fora do pedido a 25 andares do concerto, a boa hora do Sino). O número no botão conta só esses. O Sino com o grupo travado, a fornalha e a torre da semana entram como sugestão, sem contar. Embaixo, a próxima novidade por recorde.
- **Missões:** lista de 3 metas ativas de progresso (ex.: "Derrote 200 monstros", "Compre 10 Minas"). Concluiu → recompensa em ouro ou fragmentos → nova missão sorteada, sempre escalando com o progresso.
- **Conquistas:** marcos permanentes, cada uma dá **+1% de dano** global. Ex.: alcançar andar 10/50/100/200, derrotar 1.000/10.000 monstros, primeiro Lendário, primeiro prestígio, 10 prestígios, 1 milhão / 1 bilhão de ouro total, todos os heróis recrutados. São 80 ao todo, em [`conquistas.ts`](../src/game/data/conquistas.ts).

## 12. Números grandes
- Formatação: até 999.999 normal com separador de milhar; depois sufixos K, M, B, T, Qa, Qi, Sx, Sp, Oc, No, Dc; depois notação científica (1,23e45).
- Usar `number` do JavaScript (vai até ~1e308). O ouro para em 1e300, para nunca virar infinito.

## 13. Telas (barra inferior com 5 abas)
1. **Torre** — a luta: monstro, barra de HP, andar, timer do chefe, heróis e melhor compra. As habilidades ficam em fila acima dos retratos; no celular deitado, dos lados do monstro. O nome do andar abre o **mapa**, e o botão com a nota abre os **refrões**. Depois do andar 600, a faixa acima das habilidades mostra a música e abre a **pauta**.
2. **Heróis** — uma linha por herói (×1/×10/Até ×2/×Máx); tocar no herói abre a ficha, com dano, história, classe e equipamento. Os duetos ficam no topo.
3. **Vila** — as construções no desenho; mudam de tamanho com 25 e 50 unidades. Também as expedições, a mercadora e a **praça** e a **estrada**.
4. **Mochila** — itens com filtro, "Equipar melhores", melhorar e desmontar. **Equipar sozinho** (começa desligado) faz o mesmo que "Equipar melhores" uma vez por segundo e nunca desmonta; uma troca feita à mão que ele desfaria o desliga. Não vale na torre da semana, onde o grupo é emprestado. No topo, a estante de **relíquias**.
5. **Sino** — a partitura, com os bônus permanentes, e o prestígio. Depois do final, também os desafios da praça e a fundição.

Puxar um painel para baixo fecha, cada aba volta ao ponto em que estava e tocar na aba aberta sobe ao começo. Texto maior, tela acesa e a quantidade por compra são do aparelho (`torre-dos-ecos:aparelho`), e não vão no save.

No topo ficam o **Diário** (missões, conquistas, números) e as **Configurações**. Em tela larga a luta fica sempre à vista; a partir de 1360 px há uma terceira coluna com missões e mapa.

## 14. Estilo visual
- Gravura noturna iluminada pelo som: silhuetas escuras com contorno de luz, um cenário por região, tudo desenhado para o jogo (sem emojis e sem imagens de terceiros).
- Cores: fundo #0a1a1d, painéis #10272a e #1a3639, texto #f3ead7, eco #9ff0c8, perigo #ff7a5c. O latão #e0b25c é reservado para ouro e para o que dá para comprar agora.
- Títulos em Grenze Gotisch, interface em Alegreya Sans (as duas embutidas no jogo).
- Botões grandes (mínimo 48 px de altura), fonte legível, nada que dependa de hover.
