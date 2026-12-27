// Todas as constantes de balanceamento do jogo (GDD = docs/GDD.md).
// Altere aqui para ajustar o ritmo do jogo.

export const VERSAO_SAVE = 37;
export const CHAVE_SAVE = 'torre-dos-ecos-save';
export const CHAVE_SAVE_CORROMPIDO = 'torre-dos-ecos-save-corrompido';
export const CHAVE_SAVE_RESERVA = 'torre-dos-ecos-save-reserva'; // cópia recente, usada se o save principal estragar
export const CHAVE_SAVE_ANTIGO = 'torre-dos-ecos-save-antes-da-v'; // + versão nova: cópia intacta antes de converter
export const CHAVE_SAVE_ANTES_DE_IMPORTAR = 'torre-dos-ecos-save-antes-de-importar'; // o progresso que um código colado substituiu
export const INTERVALO_RESERVA_MS = 5 * 60_000;
export const CHAVE_SAVE_DIA = 'torre-dos-ecos-save-dia-'; // + aaaa-mm-dd: como o jogo estava no começo daquele dia
export const COPIAS_DE_DIA = 3;
export const COPIAS_DE_VERSAO = 2; // cópias de antes de converter que ficam guardadas

// ---- Loop / save ----
export const PASSO_MAX_TICK_S = 1; // passo máximo de simulação
export const INTERVALO_UI_MS = 100; // interface atualiza no máx. ~10x/s
export const INTERVALO_SAVE_MS = 10_000;

// ---- Economia inicial ----
export const OURO_INICIAL = 15;

// ---- Acampamento (GDD §7) ----
export const EXPOENTE_CUSTO_VILA = 0.25; // o nível n custa custoBase × 10^(n·(n+1)·isto): os primeiros vêm logo, os últimos são o prêmio de uma subida inteira
export const NIVEL_VILA_MAX = 60;
export const FOGUEIRA_MONSTROS_S = 0.05; // por nível: que parte de um monstro do andar mais alto ela rende por segundo
export const FOGUEIRA_MINIMO = 0.5; // ouro por segundo por nível, nos primeiros andares
export const BONUS_VILA = { horta: 0.25, mina: 0.25, ferraria: 0.25, mercado: 0.25, biblioteca: 0.1 }; // por nível
export const FRACAO_REVELAR_CONSTRUCAO = 0.5; // "???" até ter 50% do custo

// ---- Heróis (GDD §4) ----
export const FATOR_CUSTO_HEROI = 1.07;
// 25, 50 e, do 100 em diante, a cada 25 níveis
export const MARCOS_HEROI = [25, 50, ...Array.from({ length: 420 }, (_, i) => 100 + i * 25)];
export const MULT_MARCO_HEROI = 2;
export const CUSTO_BASE_BRUNA = 10;
export const CHANCE_CRITICO_BASE = 0;
export const MULT_CRITICO = 3;
export const PASSIVA_RAVI_CRITICO = 0.05;
export const PASSIVA_LUCIA_CHEFE = 0.25;
export const PASSIVA_TOME_DANO = 0.15;
export const PASSIVA_KIRA_OURO = 0.2;
export const PASSIVA_ICARO_TEMPO_CHEFE = 5;

// Classes dos heróis
export const ANDAR_PROMOCAO = 90; // recorde
export const FRAGMENTOS_PROMOCAO = 2500;
export const LEMBRANCAS_PROMOCAO = 1; // das duas do herói
export const ANDAR_MOSTRAR_CLASSES = 50; // recorde que revela os dois caminhos na ficha
export const CAPITA_POR_ACERTO_S = 1; // no Rufar
export const CAPITA_RUFAR = 3; // no lugar do ×2
export const SENTINELA_RUFAR_S = 16;
export const SOLISTA_POR_ACERTO_S = 1; // na Nota certeira
export const SOLISTA_ACERTO = 2; // dano dos acertos enquanto ela dura
export const BATEDOR_CRITICO = 0.2;
export const VIDREIRA_ESTILHACO = 2; // no lugar do ×1,5
export const ARCANISTA_CHEFE = 0.6;
export const MESTRE_ATORDOA_S = 12;
export const CAPELAO_DANO = 0.45;
export const NEGOCIANTE_OURO = 0.5;
export const ARAUTO_MULT = 3;
export const ESTANDARTE_TEMPO_CHEFE = 15;

// ---- Toque (GDD §5) ----
export const DANO_TOQUE_BASE = 1;
export const DANO_TOQUE_FRACAO_DPS = 0.05;

// ---- Compasso ----
export const JANELA_PERFEITO_S = 0.14; // para cada lado do fechamento do anel
export const JANELA_CEDO_S = 0.45; // tocar antes disso não conta como tentativa
export const MULT_PERFEITO = 6; // um acerto vale 6 toques
export const BONUS_SEQUENCIA = 0.05; // por acerto seguido
export const SEQUENCIA_MAX = 20;
export const TEMPO_SEQUENCIA_S = 5;
export const COMPASSO_TEMPO_MINIMO_S = 1.2; // monstro que cai antes disso não mostra o anel

// ---- Habilidades ----
export const NIVEL_HABILIDADE = 10;
export const FORCA_AUTOMATICA = 0.7;
export const MULT_RUFAR = 2;
export const MULT_ESTILHACO = 1.5;
export const MULT_DEDO_LEVE = 10;
export const SEGUNDOS_ALVORADA = 30;
export const SEGUNDOS_CORO = 8;
export const AUTO_TEMPO_MONSTRO_S = 3; // no automático, só gasta em monstro que aguenta mais que isso

// ---- Duetos ----
export const ANDARES_DUETO = [26, 60]; // recorde que abre cada vaga
export const DEIXA_S = 8; // tempo para o parceiro responder
export const AFINACAO_VEZES = [10, 40, 120, 300]; // vezes tocadas para cada nível
export const BONUS_AFINACAO = 0.15;
export const SEGUNDOS_AVANCAR = 40;
export const SEGUNDOS_RODA = 10;
export const MULT_RODA = 1.5;
export const SEGUNDOS_VIDRO = 15;
export const SEGUNDOS_MISSA = 15;
export const MONSTROS_OFERENDA = 12;
export const MULT_OFERENDA = 2;
export const SEGUNDOS_PORTA = 20;
export const RECARGA_PORTA = 0.5;

// ---- Refrões ----
export const REFROES_POR_SUBIDA = 4;
export const ANDARES_REFRAO_ESTREIA = [18, 28, 38, 50]; // na primeira subida da vida
export const FRACAO_QUINTO_REFRAO = 0.65;
export const FRACOES_REFRAO = [0.1, 0.3, 0.5, 0.75]; // do recorde com que a subida começou
export const RECORDE_MINIMO_REFRAO = 50; // recorde baixo não faz os refrões chegarem todos juntos
export const REFROES_PARA_DESPERTAR = 2;
// a tarefa de cada estilo desperto rende Ecos a mais no Sino, conforme as cartas dele
export const TAREFA_ECOS_POR_CARTA = 0.15;
export const TAREFA_META = { compasso: 200, solo: 150, coro: 600, feira: 150 }; // acertos no anel, habilidades, segundos sem tocar, dourados
export const SOSSEGO_ESPERA_S = 5; // sem tocar, para começar a contar a do Coro
export const REFROES_PARA_DOMINAR = 4; // a subida inteira em um estilo só: o efeito que muda a luta contra os chefes
export const PESO_ESTILO_COMECADO = 2; // chance maior de vir um estilo que a pessoa já escolheu nesta subida
// Compasso
export const REFRAO_DOBRO_BATIDAS = 3;
export const REFRAO_FOLEGO_ESPERA_S = 15;
export const REFRAO_FOLEGO_S = 20;
export const REFRAO_BIS_ACERTOS = 20;
export const REFRAO_CONTRATEMPO_S = 1.5;
export const REFRAO_ULTIMA = 0.25;
export const REFRAO_ULTIMA_CHEFE = 0.15;
export const REFRAO_PALMAS = 0.03;
export const REFRAO_REGENCIA_A_CADA = 5;
export const REFRAO_REGENCIA_S = 15;
export const REFRAO_MAESTRO_S = 1.2; // cada acerto devolve isto ao relógio do chefe
export const REFRAO_MAESTRO_ATE_S = 120; // só nos primeiros segundos da luta: sem isto um chefe chegava a durar seis minutos
// Solo
export const REFRAO_ECO_FORCA = 0.5;
export const REFRAO_IMPROVISO_S = 15;
export const REFRAO_PASSA_VEZ_S = 3;
export const REFRAO_ENSAIO_MANUAL = 1.4;
export const REFRAO_PALCO_MULT = 2;
export const REFRAO_FINAL_A_CADA = 5;
export const REFRAO_FINAL_S = 40;
export const REFRAO_TURNE_DANO = 0.2; // por habilidade usada na luta contra o chefe
export const REFRAO_TURNE_MAX = 4;
// Coro
export const REFRAO_UNISSONO_A_CADA_S = 10;
export const REFRAO_UNISSONO_S = 12;
export const REFRAO_SUBIDA_POR_ANDAR = 0.04;
export const REFRAO_SUBIDA_MAX = 2;
export const REFRAO_PLATEIA_MULT = 2;
export const REFRAO_CERCO_MULT = 2.5;
export const REFRAO_RELOGIO = 0.5; // velocidade do relógio dos chefes com o Coro desperto
export const REFRAO_VOZES_POR_S = 0.05; // na luta contra o chefe
export const REFRAO_VOZES_MAX = 4;
// Feira
export const REFRAO_DOURADO_CHANCE = 1 / 6;
export const REFRAO_DOURADO_CHEIO = 0.6;
export const REFRAO_DOURADO_OURO = 6;
export const REFRAO_MONSTROS_POR_ANDAR = 8;
export const REFRAO_CAIXINHA_OURO = 20;
export const REFRAO_PECHINCHA = 0.5; // fração do preço que sobra
export const REFRAO_PRECO_VIDA = 1.5;
export const REFRAO_PRECO_OURO = 5;
export const REFRAO_LEILAO_MULT = 2; // por chefe vencido na subida
export const REFRAO_LEILAO_MAX = 2; // vezes que dobra

// ---- Relíquias ----
export const ANDAR_RELIQUIAS = 40; // recorde a partir do qual os chefes deixam relíquias; a primeira é certa
export const RELIQUIAS_NA_MOCHILA = 3;
// a chance soma este tanto a cada tentativa sem achar, então uma hora vem
export const CHANCE_RELIQUIA_CHEFE = [0.3, 0.3, 0.12, 0.08, 0.08, 0.08, 0.05, 0.05]; // por região: onde há menos chefes, a chance é maior
export const CHANCE_RELIQUIA_CAMARA = 0.12;
export const CHANCE_RELIQUIA_VIAGEM = { rio: 0.08, estrada: 0.25, vilas: 0.45 };
export const PRECO_RELIQUIA = 2000; // em fragmentos; cada uma já comprada soma outro tanto
export const RELIQUIA_VELA_S = 10;
export const RELIQUIA_ROLHA_MULT = 8;
export const RELIQUIA_CADERNETA_S = 2.5;
export const RELIQUIA_BRASA_POR_S = 0.06;
export const RELIQUIA_BRASA_MAX = 2; // +200%
export const RELIQUIA_VAGALUME_CHANCE = 1 / 12;
export const RELIQUIA_VAGALUME_SEGUIDO = 0.7;
export const RELIQUIA_AMPULHETA_MULT = 1.5; // tempo atordoado de quem teve o golpe interrompido
export const RELIQUIA_AMPULHETA_S = 25; // que o relógio pode ficar parado em uma luta: sem teto, com o Coro ela não acabaria nunca
export const RELIQUIA_CONCHA = 0.75; // parte do estrago que sobra para a próxima tentativa
export const RELIQUIA_SAPATO_ALCANCE = 0.75; // do recorde
export const RELIQUIA_SAPATO_MONSTROS = 2;
export const RELIQUIA_BAQUETA_TOQUES = 5;
export const RELIQUIA_FIVELA_S = 20;
export const RELIQUIA_DADO_MULT = 8; // no lugar do ×3
export const RELIQUIA_DADO_CHANCE = 0.5;
export const RELIQUIA_APITO_GOLPE = 0.4; // fração do intervalo entre golpes
export const RELIQUIA_APITO_DANO = 0.3;
export const RELIQUIA_APITO_MAX = 10;
export const RELIQUIA_CACO_S = 16;
export const RELIQUIA_TERCO_MAX_S = 40;
export const RELIQUIA_TALABARTE_MULT = 4;
export const RELIQUIA_LUVA_INIMIGOS = 25;
export const RELIQUIA_BOCAL_S = 10;
export const RELIQUIA_BOCAL_MULT = 6;
export const RELIQUIA_PORQUINHO_PARTE = 0.5;
export const RELIQUIA_PORQUINHO_MULT = 8;
export const RELIQUIA_MUSICA_A_CADA_S = 14;
export const RELIQUIA_MALA_DANO = 0.6;
export const RELIQUIA_GUDE_CHEFE = 0.4; // da vida
export const RELIQUIA_GUDE_INIMIGOS = 10;
export const RELIQUIA_VELA_DANO = 2; // no tempo extra
export const RELIQUIA_BRASA_INICIO = 1; // já entra na luta com +100%
export const RELIQUIA_PORQUINHO_FRAGMENTOS = 4; // por chefe, e mais conforme o andar

// ---- Golpes dos chefes ----
export const PRIMEIRO_GOLPE_S = 6;
export const INTERVALO_GOLPE_S = 10;
export const AVISO_GOLPE_S = 3;
export const ATORDOADO_S = 3;
export const MULT_ATORDOADO = 1.5;
export const ENGOLIR_S = 3;
export const ESCUDO_S = 4;
export const MULT_ESCUDO = 0.5;
export const CURA_FRACAO = 0.06;
export const SILENCIO_S = 8;

// ---- Regra de cada região ----
// Salões Esquecidos: o inimigo some, e volta desprevenido
export const PRIMEIRO_SUMICO_S = 3;
export const INTERVALO_SUMIR_S = 4;
export const SUMIDO_S = 1.5;
export const EXPOSTO_S = 3;
export const MULT_EXPOSTO = 2;
// Forja Rubra: o calor vai de 0 a 5 e cada ponto tira dano do grupo
export const CALOR_POR_S = 0.25;
export const CALOR_MAX = 5;
export const CALOR_PENALIDADE = 0.08;
export const ALIVIO_CALOR_PERFEITO = 1;
export const ALIVIO_CALOR_HABILIDADE = 2;
// Céu Partido: tocar os sinos na ordem
export const SINOS_MELODIA = 3;
export const MELODIA_NOTAS = 4;
export const SEGUNDOS_MELODIA = 6;
export const MELODIA_ESPERA_S = 4;
// Relojoaria Parada: o tempo corre e se arrasta, e o anel vai junto
export const TEMPO_FASE_S = 9;
export const TEMPO_CORRE_DANO = 1.5;
export const TEMPO_ARRASTA_RELOGIO = 0.5; // velocidade do relógio dos chefes
export const TEMPO_ANDAMENTO = { corre: 1.3, arrasta: 0.72 }; // da música e do anel
// Mar de Dentro: a maré decide quem bate mais
export const MARE_FASE_S = 10;
export const MARE_DANO = 2;
export const MARE_HABILIDADE = 1.5;
// O Avesso: a cada tantos andares, outro par de regras
export const ANDARES_POR_PAR = 10;

// ---- Manias: monstros do começo que pedem um jeito diferente de lutar ----
export const MANIA_ATE = 50; // último andar delas: dali em diante as regras das regiões bastam
export const MANIA_A_CADA = 5; // uma a cada tantos monstros
export const MANIA_LUTA_MINIMA_S = 2; // monstro que cai antes disso não mostra mania
export const MANIA_MIN_S = 2; // o menor prazo
export const MANIA_OURO = 2; // para quem responde direito
export const FUJAO_OURO = 4;
export const FUJAO_FRACAO = 0.75; // do tempo que o grupo levaria sozinho: sem ajuda, ele escapa
export const FUJAO_MAX_S = 10;
export const CASCA_DANO = 0.4;
export const CASCA_S = 6; // depois disto ela cai sozinha
export const OUVIDO_CURA = 0.04; // da vida, por toque fora do anel
export const OUVIDO_S = 10; // depois disto ele se cansa de escutar
export const ALARME_FRACAO = 0.6;
export const ALARME_MAX_S = 6;
export const ALARME_CURA = 0.4; // da vida

// ---- Proezas ----
export const BONUS_PROEZA = 0.01; // de dano, para sempre
export const PROEZA_MONSTROS = 12; // o ouro na hora vale tantos monstros do andar

// ---- Memórias (bônus de região completa) ----
export const MEMORIA_BONUS_DANO = 0.1; // Porão
export const MEMORIA_BONUS_TEMPO_CHEFE = 2; // Salões
export const MEMORIA_BONUS_RECARGA = 0.1; // Biblioteca
export const MEMORIA_BONUS_OURO = 0.15; // Forja
export const MEMORIA_BONUS_ECOS = 0.1; // Céu
export const MEMORIA_BONUS_ACERTO = 0.25; // Relojoaria: golpes no anel
export const MEMORIA_BONUS_DUETO = 0.25; // Mar
export const MEMORIA_BONUS_BRONZE = 2; // Avesso: a mais em cada refundição

// ---- Eco da subida anterior ----
export const ECO_ALCANCE = 0.9; // luta junto até 90% do andar em que a última subida terminou
export const ECO_CANSACO = 0.3; // nos últimos 30% desse caminho a força vai caindo

// ---- Expedições ----
export const VOLTA_CHEFE_S = 120; // o grupo tenta de novo o chefe que resistiu depois disto
export const VOLTA_FOLGA = 1.1; // ou antes, com este tanto a mais do que a conta diz que basta
export const VOLTA_PISO = 0.05; // fração mínima da vida que a conta considera tirada
export const EXPEDICAO_ANDAR = 32; // andar que libera: depois do primeiro Sino, para ninguém viajar na hora em que o grupo mais precisa de gente
export const EXPEDICAO_BONUS_COMPLETO = 0.5; // mais fragmentos quando não há lembrança a achar
export const BONUS_LEMBRANCAS = 0.25; // dano do herói com todas as lembranças

// ---- Regente ----
export const ANDAR_REGENTE = 150;
export const INTERVALO_REGENTE = 50;
export const BONUS_POR_VOZ = 0.1; // dano do grupo por voz devolvida

// ---- Encruzilhadas ----
export const ANDAR_PORTAS = 300; // vencer o chefe daqui leva à primeira
export const ANDARES_POR_PORTA = 25;
export const PORTA_ESPERA_S = 20; // sem escolha, o grupo entra sozinho
export const PORTA_ALCANCE = 0.85; // antes desta parte do recorde o grupo repete a última porta sem perguntar
export const PORTA_REFROES_MAX = 3; // refrões a mais por subida
export const PORTA_BAU = 60; // o baú de ouro vale tantos monstros do andar da saída
export const PORTA_CHANCE_LENDARIO = 0.35; // peça da Porta selada; se não vier, é Épica
export const PORTA_CHANCE_RELIQUIA = 0.25;
export const PORTA_SINOS_INTERVALO = 5;
export const PORTA_RIVAIS_PRESSA = 0.5; // fração do intervalo entre golpes
export const PORTA_SELADA_TEMPO = 0.6;
export const PORTA_TORTA_OURO = 8;
export const PORTA_COFRE_VIDA = 2;
export const PORTA_COFRE_OURO = 60;
export const PORTA_PEDAGIO_CUSTO = 0.5;
export const PORTA_PEDAGIO_PRECO = 0.3;
export const PORTA_ESCURA_ACERTO = 3;
export const PORTA_ESPELHO_DANO = 0.75;
export const PORTA_ESPELHO_S = 2;
export const PORTA_TAMBOR_RECARGA = 0.5;
// chefes do teatro
// O Dia Seguinte, acima do 1300
export const ANDAR_MANHA = 1300; // o último antes dela
export const HORA_DA_MANHA = 5; // a torre amanhece às cinco
export const ANDARES_POR_HORA = 100; // até o café
export const ANDAR_DO_CAFE = 1700; // depois dele o dia passa mais depressa, e a meia-noite cai no 2226
export const ANDARES_POR_HORA_DO_DIA = 35;
export const SONO_MULT = 2; // dano do grupo em quem está cochilando
export const ACORDADO_S = 4; // quanto dura o susto de um toque fora do anel
export const JANELA_DANO = 1.35; // cada chefe novo de lá abre uma janela, e cada janela vale mais ou menos um andar
export const CANTO_NOTAS = [{ de: 0, notas: 3 }, { de: 1500, notas: 4 }, { de: 1800, notas: 5 }]; // tamanho do canto do Galo
export const CANTO_NOTA_S = 0.6; // quanto cada nota fica à mostra
export const MEMORIA_BONUS_ENTRADA = 50; // Dia Seguinte: a entrada direta começa mais perto do recorde
export const ANDARES_DA_ESTREIA = [240, 270, 290]; // os três atores se apresentam, um por vez, com uma pergunta só
export const ANDAR_TEATRO = 410; // daqui em diante o teatro toma conta dos chefes
export const ANDAR_CENA_SEM_FINAL = 300; // até aqui as conversas do teatro não esperam o final da Regente
export const PERGUNTAS_POR_ANDAR = [{ de: 0, quantas: 1 }, { de: ANDAR_TEATRO, quantas: 2 }, { de: 800, quantas: 3 }, { de: 1100, quantas: 4 }];
export const PERGUNTA_VIDA = 3; // o chefe aguenta mais, para a luta ter meio entre uma pergunta e outra
export const PERGUNTA_VIDA_ESTREIA = 1.5; // na apresentação dos atores, com uma pergunta só
export const TROPECO_VIDA = 0.7; // o que ele perde dessa vida a cada derrota no mesmo andar
export const PERGUNTA_ENTRADA_S = 1.8; // o nome dele aparece antes da primeira pergunta
export const PERGUNTA_PRAZO_S = 9; // depois disto o grupo responde sozinho, e a resposta não conta como de cor
export const PERGUNTA_PRAZO_MINIMO_S = 3;
export const TROPECO_ALIVIO_S = 2; // menos espera a cada derrota no mesmo andar
export const PERGUNTA_FOLGA_S = 0.7; // quem já estava tocando não é punido
export const PERGUNTA_ERRO_S = 2; // do relógio
export const REPLICA_ACERTOS = 3;
export const REPLICA_TOQUE = 0.2; // toque fora do anel também responde, bem mais devagar
export const PSIU_S = 3;
export const EMBALO_MONSTROS = 0.5;
export const PORTA_TAMBOR_RELOGIO_S = 1;
export const PORTA_SONO_MULT = 1.8;
export const PORTA_POCO_TEMPO = 10;
export const PORTA_POCO_OURO = 0.5;

// ---- Instrumentos ----
export const ANDARES_INSTRUMENTOS = [230, 260, 280, 310, 330, 350]; // um guardião em cada; com o sexto instrumento a pauta abre
export const ANDAR_FIM_DAS_VOZES = 350; // daqui em diante a Regente não tem mais voz para devolver
export const INSTRUMENTO_MAX = 5; // afinação
export const CAIXA_RUFAR = 0.8; // por nível, somado ao ×2
export const HARPA_ADIANTA_S = 0.4;
export const HARPA_ADIANTA_NIVEL_S = 0.2;
export const HARPA_CRITICO = 0.5; // por nível, na Nota certeira
export const HARMONICA_ATORDOA_S = 4;
export const HARMONICA_VIDA = 0.06; // da vida, em cada rachadura
export const HARMONICA_VIDA_NIVEL = 0.03;
export const ORGAO_MAX_S = 6;
export const ORGAO_MAX_NIVEL_S = 4;
export const TROMBETA_DANO = 0.8; // por nível
export const REALEJO_OURO = 10; // por nível, somado ao ×10
// ---- Reflexos e o minuto de silêncio ----
export const REFLEXO_ESPERA_S = 5; // depois da habilidade do herói
/** No primeiro encontro o reflexo já chega pedindo silêncio, para um grupo forte não vencer sem ver o golpe. */
export const REFLEXO_PRIMEIRO_GOLPE_S = 1.5;
export const REFLEXO_FORCA = 0.4;
export const QUIETO_FOLGA_S = 0.7; // no começo do aviso, um toque já a caminho não conta como barulho
export const MINUTO_S = 60;
export const MINUTO_HORAS = 4; // a mais de ganhos com o jogo fechado, depois do segundo final
// golpes que só os guardiões dos instrumentos têm
export const FEITICO_S = { marcha: 6, vidro: 4, acorde: 8, noite: 8 };
export const MARCHA_RELOGIO = 2;
export const ACORDE_CURA_S = 0.015; // da vida, por segundo
export const NOITE_DANO = 0.6;
export const FURTO_OURO = 0.15;

// ---- A pauta e os concertos ----
export const PAUTA_COMPASSOS = 8;
export const PAUTAS_GUARDADAS = 3;
export const COMPASSO_S = 3; // segundos de cada compasso
export const COMPASSO_PRESSA_CHEFE = 1.25; // contra um chefe a música corre
export const PAUSA_DOBRA = 2; // força da frase que vem depois de uma pausa
export const PAUSA_MARCHA = 3; // a Marcha torta gosta ainda mais dela
export const FRASE_REPETIDA = 0.5; // força de cada frase que aparece mais de uma vez
export const FRASE_NIVEL_MAX = 5;
export const FRASE_POR_NIVEL = 0.25; // força a mais em cada afinação
// dano somado ao ×1 do grupo enquanto a frase soa, com força 1
export const FRASE_MARCHA = 7;
export const FRASE_PASSO = 2.5; // por compasso seguido sem pausa, contando o dela
export const PASSO_MAX = 6;
export const FRASE_ASSOBIO = 6;
export const FRASE_JANELA = 3;
export const FRASE_JANELA_VOLTA = 1.2; // a cada volta da música sem mudar nada
export const JANELA_VOLTAS_MAX = 5;
export const FRASE_VIDRO = 3; // neste compasso e nos dois seguintes
export const FRASE_ORACAO = 4; // por pausa na pauta
export const FRASE_TRINCO = 8;
export const FRASE_REUNIR = 1.6; // por herói diferente na pauta
export const FRASE_LEVE = 2; // as frases que servem para outra coisa
export const FRASE_TROCO_COPIA = 0.5; // do dano da frase anterior
export const AMEM_PAUSAS = 2; // com elas o relógio para de vez
export const FRASE_ALVORADA_RECARGA = 1.5; // velocidade a mais das recargas
export const FRASE_PROCISSAO = 1.3; // por compasso desde a última frase de Tomé
export const FRASE_NAVE = 5.5; // dobra com pausa dos dois lados
export const FRASE_RUFO = 0.6; // força a mais da frase seguinte
export const FRASE_BUMBO = 6; // dobra no primeiro compasso
export const FRASE_DEGRAU = 6; // dobra entre um grave e um agudo
export const FRASE_RETRETA = 1.4; // por compasso já tocado na volta, contando o dela
export const FRASE_RODA = 6; // dobra se a pauta começa e acaba no mesmo herói
export const FRASE_MODA = 5.5; // dobra ao lado de Lúcia
export const FRASE_BOLSO = 0.5; // ouro a mais, neste compasso e nos dois seguintes
export const FRASE_FUNDOS = 6; // e a pausa de antes vale também para a frase seguinte
export const FRASE_CORRENTE = 5; // dobra numa pauta sem pausa
export const FRASE_TINIDO = 5;
export const FRASE_REPETIDA_TINIDO = 0.7; // com o Tinido na pauta, repetir custa menos
export const ANDAR_CONCERTOS = 450;
/** Cada uma das seis primeiras plateias ensina uma frase no concerto e a outra no primeiro chefe a partir destes andares. */
export const ANDARES_SEGUNDA_FRASE = [470, 520, 570, 620, 680, 720];
export const BIS_DEPOIS_DA_PRACA = 2; // frases afinadas em cada bis
export const CONCERTO_VIDA = 8; // sem atender o pedido, o aplauso custa tudo isto
export const ANDAR_ENTRADA_DIRETA = 225; // recorde que libera
export const FRACAO_ENTRADA_DIRETA = 0.5; // do recorde, ou
export const ENTRADA_ATRAS_DO_RECORDE = 250; // andares antes dele, o que for mais alto
export const OURO_MAXIMO = 1e300;
// acima de 1e250, cada quatro casas a mais viram uma, no que se ganha e no que se gasta: assim o ouro não bate no teto
export const DANO_MAXIMO = 1e302; // passa da vida de qualquer inimigo e ainda cabe em um número depois dos bônus da luta
export const OURO_FOLGA_CASAS = 250;
export const OURO_FOLGA_PASSO = 4;

// ---- A estrada ----
export const ANDARES_ESTRADA = [700, 800, 900, 1000, 1050, 1200]; // recorde que abre cada parada
export const NOITES_POR_CIDADE = 3;
export const TRIO = 3;
export const RUAS_POR_NOITE = 5; // a última é a praça
export const COMPASSO_CIDADE_S = 2.4;
export const RUA_COMPASSOS = 48; // seis voltas até a rua dormir
export const PRACA_COMPASSOS = 56; // na praça, sete
/** Força média por compasso que cada noite pede, em relação à da cidade. */
export const NOITE_PEDE = [0.46, 0.84, 1.08];
/** Cada rua pede um pouco mais que a anterior. */
export const RUA_PEDE = [0.85, 1, 1.2, 1.4, 1.65];
export const RUA_FAVORITO = 1.5; // força das frases do herói preferido da rua
export const CIDADE_CLASSE = 0.1; // por herói promovido no trio
export const CIDADE_RELIQUIA = 0.03; // por relíquia na mochila
export const PALMA_BOA = 0.15;
export const PALMA_PERFEITA = 0.25;
export const PALMA_JANELA_S = 0.16; // para mais ou para menos da virada do compasso
export const PALMA_JANELA_PERFEITA_S = 0.07;
export const OFERTA_MORADORES = 3;
export const GRUPO_MUDANCAS = 2; // quantos compassos o grupo ajusta sozinho para a cidade
export const FALATORIO_PAUSA = 0.5;
export const VIDRACA_GRAVES = 0.4;
export const CONTRAMAO_COMECO = 0.5;
export const CONTRAMAO_FIM = 1.5;
export const TRES_FORTE = 2; // Três Passos: o primeiro de cada três compassos
export const TRES_FRACO = 0.25;
export const VIRA_REPETIDA = 0.25; // Vira-Folha: frase que está nas duas páginas
export const OUTRA_COMPASSOS = 4; // Outra Margem: os que a pessoa escreve
export const OUTRA_CONTRASTE = 1.5; // grave respondido por agudo, ou o contrário
export const OUTRA_IGUAL = 0.4;
export const MORADOR_PADEIRA = 2;
export const MORADOR_CARTEIRO = 0.12;
export const MORADOR_VIZINHA = 2;
export const MORADOR_RELOJOEIRO = 8;
export const MORADOR_ALTURA = 0.4;
export const MORADOR_CORO = 0.05;
export const MORADOR_CACHORRO = 2;
export const PREMIO_NOITE = 4; // força do grupo na torre, por noite vencida
export const PREMIO_FALATORIO_MONSTROS = 8;
export const PREMIO_CONTRAMAO_ANDARES = 100;
export const PREMIO_TRES_PASSOS = 0.5;
export const PREMIO_OUTRA_MARGEM = 1;

// ---- Desafios da praça ----
export const DESAFIO_PARTES = [0.8, 0.87, 0.94]; // do recorde, para as três metas
export const TEMPO_DESAFIO_PRESSA = 0.5; // fração do relógio dos chefes
// o que cada meta cumprida dá, para sempre
export const PREMIO_TRES = 0.1; // dano
export const PREMIO_SILENCIO = 0.05; // recargas
export const PREMIO_PRESSA = 1; // segundos contra chefes
export const PREMIO_MAOS = 0.1; // força dos equipamentos
export const PREMIO_LONGE = 0.1; // ouro
export const PREMIO_PRIMEIRA = 0.05; // Ecos

// ---- Andares e monstros (GDD §6) ----
export const HP_BASE_MONSTRO = 10;
export const FATOR_HP_ANDAR = 1.6;
export const ANDAR_TROCA_FATOR_HP = 30; // daqui para cima a vida cresce mais devagar
export const FATOR_HP_ANDAR_TARDIO = 1.35;
export const DIVISOR_OURO_MONSTRO = 15;
export const MONSTROS_POR_ANDAR = 10;
export const INTERVALO_CHEFE = 10;
export const MULT_HP_CHEFE = 10; // até o andar 30
export const MULT_HP_CHEFE_MAX = 40; // e cresce até isto no andar 60: o chefe é a parede da subida
export const ANDAR_CHEFE_CHEIO = 60;
export const MULT_OURO_CHEFE = 5;
export const TEMPO_CHEFE_S = 30;
export const TEMPO_ENTRE_MONSTROS_S = 0.25; // pausa entre um monstro e o próximo
export const TEMPO_APOS_CHEFE_S = 1.6; // o golpe final do chefe tem tempo de aparecer
export const CHEFE_DE_VERDADE_S = 3; // chefe que cai antes disso não segura a subida
export const MAX_ABATES_POR_PASSO = 50;

// ---- Equipamentos (GDD §8) ----
export const CHANCE_DROP_NORMAL = 0.03;
export const CHANCE_DROP_CHEFE = 1;
export const INVENTARIO_MAX = 40;

// Gastar ouro sozinho: compras por segundo, e que parte do ouro cada uma pode levar
export const GASTAR_COMPRAS_POR_VEZ = 10;
export const GASTAR_FRACAO = 0.1;
export const RARIDADES = ['comum', 'incomum', 'raro', 'epico', 'lendario'] as const;
export const BONUS_RARIDADE: Record<(typeof RARIDADES)[number], number> = {
  comum: 0.1,
  incomum: 0.25,
  raro: 0.6,
  epico: 1.5,
  lendario: 4,
};
export const CHANCES_RARIDADE_NORMAL: Record<(typeof RARIDADES)[number], number> = {
  comum: 60,
  incomum: 28,
  raro: 10,
  epico: 2,
  lendario: 0,
};
export const CHANCES_RARIDADE_CHEFE: Record<(typeof RARIDADES)[number], number> = {
  comum: 30,
  incomum: 35,
  raro: 22,
  epico: 11,
  lendario: 2,
};
export const FRAGMENTOS_DESMONTAR: Record<(typeof RARIDADES)[number], number> = {
  comum: 1,
  incomum: 3,
  raro: 10,
  epico: 40,
  lendario: 200,
};
export const DIVISOR_ANDAR_ITEM = 100; // bônus × (1 + andar/100)
export const BONUS_POR_MELHORIA = 0.1;
export const MELHORIA_MAX = 200;
export const FATOR_CUSTO_MELHORIA = 2; // custo = fragmentosRaridade × 2 × (melhoria+1)
export const FRACAO_ARMADURA = 0.5;
export const FRACAO_AMULETO = 0.5;

// ---- Câmaras de equipamento ----
export const ANDAR_CAMARAS = 50; // recorde que abre as portas; também é a força do nível 1
export const ANDARES_CAMARA_POR_NIVEL = 10;
export const VANTAGEM_PECA_CAMARA = 10; // a peça vale mais andares que o guardião
export const CHAVES_INICIAIS = 5; // teto para quem já tinha passado dos chefes
export const MULT_HP_CAMARA = 20; // sobre a vida de um monstro comum do andar equivalente
export const CAMARA_TEMPO_EXTRA_S = 60; // somado ao relógio dos chefes
export const CAMARA_PARTES = 5; // a vida cai uma parte por sequência, no máximo: ninguém pula a luta por ser forte
export const CAMARA_FOLEGO = 6; // golpes que o grupo aguenta; uma sequência defendida inteira devolve um
export const RESPIRO_CAMARA = 3; // batidas livres entre uma sequência e outra
export const ANUNCIO_SEQUENCIA = 2; // batidas para ler a sequência antes do primeiro golpe
export const ATORDOADO_CAMARA_S = 5; // depois de uma sequência toda defendida
export const JANELA_DEFESA_S = 0.2; // defender é um pouco mais fácil que acertar o compasso
export const ENTRADA_CAMARA_S = 0.3;
export const CAMARA_GARANTIA = 5; // a quinta vitória sem Lendário entrega um
export const CAMARA_FRAGMENTOS = 4;
export const CHANCES_RARIDADE_CAMARA: Record<(typeof RARIDADES)[number], number> = { comum: 0, incomum: 0, raro: 50, epico: 35, lendario: 15 };

// ---- Mercadora ----
export const ANDAR_MERCADOR = 70; // recorde que a traz pela primeira vez
export const MERCADOR_VOLTA_MIN_H = 4;
export const MERCADOR_VOLTA_MAX_H = 8;
export const CHANCE_LENDARIA_MERCADOR = 0.3; // da peça à vista; o resto é Épica
export const PRECO_PECA_MERCADOR = { epico: { minimo: 800, porAndar: 8 }, lendario: { minimo: 3000, porAndar: 30 } }; // em fragmentos
export const MARGEM_PECA_MERCADOR = 1.5; // piso do preço sobre o que a peça devolve desmontada
export const EPICAS_NA_TROCA = 3;
export const CHANCE_LENDARIA_TROCA = 0.25;
export const SEGUNDOS_PRECO_CHAVE = 600; // do ouro que o grupo ganha no momento
export const TENTATIVAS_PECA_UTIL = 12; // sorteios antes de escolher a dedo uma peça que melhore alguém
export const CHAMADA_POR_ANDAR = 5; // fragmentos por andar do recorde para ela vir na hora; dobra a cada chamada até a visita normal
export const TROCA_PECA_POR_ANDAR = 2; // fragmentos por andar para ver outra peça; dobra a cada troca na mesma visita
export const DOBRAS_MAX = 40; // teto das duas contas acima
export const VOLTA_DEPOIS_DE_CHAMAR_S = 3600; // a banca paga nunca some em menos que isto
export const CHAVE_POR_ANDAR = 6; // piso da chave em fragmentos, por andar do recorde
export const MARGEM_CHAVE = 1.5; // sobre os fragmentos que a melhor câmara devolve: comprar chave para juntar fragmentos dá prejuízo

// ---- Bancada ----
export const ANDAR_BANCADA = 45;
export const FUSAO_SOZINHA_PARTE = 0.05; // dos fragmentos: o grupo só funde sozinho o que custa troco
export const PECAS_NA_FUSAO = 5;
export const FUSAO_POR_ANDAR = { comum: 0, incomum: 0, raro: 2, epico: 10 }; // fragmentos por andar do recorde, conforme a raridade que entra
export const FUSOES_POR_VEZ_MAX = 2000; // trava do Fundir tudo

// ---- Offline (GDD §9) ----
export const OFFLINE_MAX_HORAS = 8;
export const OFFLINE_FRACAO_COMBATE = 0.5;
export const OFFLINE_MIN_S_JANELA = 60; // ausência mínima para contar como volta
export const VOLTA_COM_JANELA_S = 10 * 60; // antes disso, o ouro entra sozinho com um aviso
export const AUSENCIA_ALCANCE = 0.8; // fora do jogo, o grupo sobe com o eco até esta parte do andar em que a última subida terminou
export const AUSENCIA_ANDARES_POR_HORA = 120;

// ---- Prestígio (GDD §10) ----
export const ANDAR_PRESTIGIO = 30;
export const QUEDAS_PARA_O_SINO = 2; // derrotas seguidas para o mesmo chefe, acima do recorde, que já pedem o toque
export const SINO_BOA_HORA_S = 1200; // tempo de luta depois de passar do recorde até o jogo sugerir o toque
export const ESPERA_POR_HORA = 3; // depois da boa hora, cada hora de luta soma isto ao multiplicador de Ecos da subida
export const ESPERA_MAX = 5; // e para aqui, 80 minutos depois
export const PRESTIGIO_ANDAR_DESCONTO = 20;
export const PRESTIGIO_DIVISOR = 5;
export const PRESTIGIO_EXPOENTE = 1.5;
export const PRIMEIRO_SINO_ECOS = 4; // a mais no primeiro toque da vida: recomeçar tem de valer a pena na hora
export const BONUS_POR_ECO = 0.05; // composto: 1,05 ^ Ecos ganhos, gastos ou não
export const ECOS_INTEIROS = 100; // acima disso cada Eco soma menos, senão o jogo dispara
export const MULT_ECOS_MAX = 1e200; // só para o número existir: com 1e60 a subida travava perto do andar 1300
export const BONUS_GANANCIA = 0.25;
export const BONUS_FURIA = 0.25;
export const HORAS_PACIENCIA = 4;
export const OURO_HERANCA_BASE = 1000;
export const ANDARES_SALTO = 5;
export const BONUS_SORTE = 0.01;
export const PULSO_TOQUES = 2; // toques a mais por acerto no compasso
export const EMBALO_ACERTOS = 10; // acertos a mais no teto da sequência
export const JANELA_OUVIDO_S = 0.02;
export const BONUS_SONHO = 0.1; // somado à fração do ouro da luta quando fora
export const BONUS_MAO_FIRME = 0.1; // somado à força das habilidades automáticas
export const BONUS_BAGAGEM = 0.2;
export const BONUS_PASSO_LEVE = 0.15;
// solos: só um por vez, depois de alguns níveis no caminho
export const NIVEIS_PARA_SOLO = 5;
export const NOTA_CHEIA_A_CADA = 10;
export const SEGUNDOS_NOTA_CHEIA = 8;
export const RONDA_ESPERA_S = 15;
export const BONUS_RONDA = 0.5;
export const BONUS_CARAVANA = 0.15; // por herói em viagem

// ---- Refundir o Sino ----
export const ANDAR_REFUNDIR = 250; // nesta volta, e só depois do final da história
export const BRONZE_ANDAR_DESCONTO = 200;
export const BRONZE_DIVISOR = 10; // 1 Bronze a cada 10 andares acima do desconto
export const BONUS_ECOS_BRONZE = 0.05; // Ecos a mais por Bronze já ganho, gasto ou não
export const BONUS_LIGA = 0.2; // dano por nível

// ---- Praça: torre da semana ----
export const SEMANA_ANDAR = 80; // recorde que abre a praça
export const SEMANA_NOVE_REGIOES = 2973; // 28/12/2026: daqui em diante a semana passa também pelo Dia Seguinte
export const SEMANA_TENTATIVA_S = 600;
export const SEMANA_SEGUNDOS_POR_MONSTRO = 0.6; // com que folga o grupo emprestado começa
export const SEMANA_CUSTO_EM_MONSTROS = 12; // níveis emprestados: até o próximo custar o ouro de tantos monstros
export const SEMANA_REFROES = [1, 6, 13, 21]; // andares acima do começo
export const SEMANA_METAS = [12, 20, 30]; // andares acima do começo
export const SEMANA_METAS_APERTO = 0.8; // com Couro grosso ou Só três vozes, que seguram mais o grupo
export const SEMANA_METAS_BIBLIOTECA = 0.65; // onde a vida dos monstros ainda cresce mais rápido
export const SEMANA_VIAGENS = 3; // fragmentos da primeira meta, em viagens às Vilas mudas
export const SEMANA_CHAVES = 2; // segunda meta; a terceira é uma peça Lendária
export const SEMANA_HISTORICO = 12; // semanas guardadas
export const MULT_CHEFES_BRAVOS = 0.5; // do intervalo entre golpes
export const SEMANA_COURO = 2; // vida dos monstros comuns
export const SEMANA_FOLEGO = 1.5; // tempo das habilidades
export const SEMANA_GARGANTA = 0.5; // tempo das habilidades
export const SEMANA_DOURADO = 0.2; // chance de monstro dourado
export const SEMANA_ACERTO = 2; // força do acerto no anel
export const SEMANA_MONSTROS = 6; // por andar

// ---- Praça: eco de amigo ----
export const AMIGO_BONUS = 0.15; // dano, até o andar do amigo
export const AMIGOS_MAX = 20;
export const NOME_MAX = 14;

// ---- Conquistas (GDD §11) ----
export const BONUS_POR_CONQUISTA = 0.01;
export const NUM_MISSOES = 3;

// ---- Toadas: o ritmo de cada subida, depois do primeiro Sino ----
export const TOADAS_NA_MESA = 3;
export const VALSA_A_CADA = 3; // acertos seguidos
export const VALSA_GOLPE_S = 3; // do dano do grupo
export const VALSA_DANO = 0.9;
export const FREVO_DANO = 2; // contra monstros comuns
export const FREVO_RELOGIO_S = 6; // a menos contra o chefe
export const MARACATU_GOLPE_S = 6; // do dano do grupo, em cada habilidade
export const MARACATU_ATORDOA_S = 1.5;
export const MARACATU_RECARGA = 1.25; // tempo das habilidades
export const CIRANDA_ESPERA_S = 5; // sem tocar no monstro
export const CIRANDA_DANO = 1.75;
export const CIRANDA_TOQUE = 0.5;
export const BAIAO_A_CADA = 4; // monstros
export const BAIAO_DANO = 0.9;
export const CHORO_VEZES = 2; // canjas mais frequentes e com prêmio maior

// ---- Canja: tocar uma frase junto com um herói ----
export const ANDAR_DOS_AVISOS = 10; // na primeira subida, até aqui missão, conquista e proeza não avisam na luta
export const ANDAR_CANJA = 12; // recorde que abre
export const CANJA_PRIMEIRA_S = 20; // de luta, até a primeira de todas
export const CANJA_A_CADA_S = 480; // de luta
export const CANJA_CONVITE_S = 14; // quanto a nota fica na tela
export const CANJA_MONSTROS = 40; // ouro da frase perfeita, em monstros do andar
export const CANJA_DANO = 1; // a mais, no grupo, depois da frase perfeita
export const CANJA_DANO_S = 60;
export const CANJA_NIVEL_MAX = 3; // de cada herói
export const CANJA_NIVEL_DANO = 0.01; // do grupo, por nível, para sempre
export const CANJA_ESTRELAS = [0.4, 0.7, 0.9]; // parte da frase para cada estrela
export const CANJA_JANELA_PERFEITA_S = 0.085;
export const CANJA_JANELA_BOA_S = 0.18;
export const CANJA_VALE_BOA = 0.7; // de uma nota perfeita
export const CANJA_NOTA_FORA = 0.25; // perde quem toca onde não há nota
