import type { RARIDADES } from './config';

export type HeroiId = 'bruna' | 'ravi' | 'lucia' | 'tome' | 'kira' | 'icaro';
export type ConstrucaoId = 'fogueira' | 'horta' | 'mina' | 'ferraria' | 'mercado' | 'biblioteca';
export type NoEcoId =
  | 'ganancia' | 'furia' | 'heranca' | 'salto'
  | 'pulso' | 'embalo' | 'ouvido' | 'notaCheia'
  | 'paciencia' | 'sonho' | 'maoFirme' | 'ronda'
  | 'sorte' | 'bagagem' | 'passoLeve' | 'caravana';
export type DuetoId = 'avancar' | 'roda' | 'vidro' | 'missa' | 'oferenda' | 'porta';
export type DesafioId = 'tres' | 'silencio' | 'pressa' | 'maos' | 'longe' | 'primeira';
export type EstiloId = 'compasso' | 'solo' | 'coro' | 'feira';
export type RefraoId =
  | 'doisTempos' | 'folegoPreso' | 'bis' | 'contratempo' | 'ultimaNota' | 'palmas'
  | 'ecoNoPalco' | 'duetoAberto' | 'passaVez' | 'abertura' | 'semEnsaio' | 'palcoAceso'
  | 'maosTrocadas' | 'unissono' | 'semPausa' | 'semPlateia' | 'cerco' | 'ecoFiel'
  | 'chuva' | 'doisDegraus' | 'caixinha' | 'pechincha' | 'moedaNoAnel' | 'precoAlto';
export type ReliquiaId =
  | 'vela' | 'rolha' | 'caderneta' | 'brasa' | 'vagalume' | 'ampulheta' | 'concha' | 'sapato'
  | 'baqueta' | 'pedra' | 'fivela' | 'no' | 'dado' | 'apito'
  | 'caco' | 'palheta' | 'terco' | 'talabarte' | 'luva' | 'bocal'
  | 'porquinho' | 'musica' | 'mala' | 'gude';
/** O que cada torre da semana tem de diferente: um aperto e uma ajuda. */
export type CondicaoId = 'pressa' | 'bravos' | 'couro' | 'trio' | 'folego' | 'feira' | 'garganta' | 'ouvido' | 'degraus' | 'ensaiado';
export type DestinoId = 'rio' | 'estrada' | 'vilas';
export type Raridade = (typeof RARIDADES)[number];
export type Slot = 'arma' | 'armadura' | 'amuleto';
/** O que o golpe anunciado de um chefe faz se ninguém interromper. */
export type GolpeId = 'engolir' | 'escudo' | 'cura' | 'silencio' | GolpeDeGuardiao;
/** Os que só os guardiões dos instrumentos têm. */
export type GolpeDeGuardiao = 'marcha' | 'cortar' | 'vidro' | 'acorde' | 'noite' | 'furto';
export type TipoPorta = 'briga' | 'fartura' | 'ritmo' | 'sossego';
export type PortaId = 'sinos' | 'rivais' | 'selada' | 'torta' | 'cofre' | 'pedagio' | 'escura' | 'espelhos' | 'tambores' | 'semeco' | 'sonolenta' | 'poco';
/** O jeito próprio de um monstro do começo da torre. */
export type ManiaId = 'fujao' | 'casca' | 'ouvido' | 'alarme';
/** Como o toque caiu em relação ao anel do compasso. */
export type Ritmo = 'normal' | 'perfeito' | 'cedo';
export type Efeitos = 'auto' | 'completo' | 'leve';
export type Notacao = 'sufixos' | 'cientifica';
/** 'marco' compra de uma vez o que falta para dobrar. */
export type ModoCompra = 1 | 10 | 'marco' | 'max';

export interface Item {
  id: string;
  nome: string;
  slot: Slot;
  raridade: Raridade;
  andar: number;
  melhoria: number;
  novo: boolean;
}

export interface HeroiEstado {
  nivel: number; // 0 = não recrutado
  equip: Record<Slot, Item | null>;
  gravados: Record<Slot, TimbreId | ''>; // timbre gravado: fica com o herói quando a peça muda
}

export type TimbreId = 'repique' | 'marcato' | 'dedilhado' | 'abafador' | 'folego' | 'compasso' | 'troco' | 'gorjeta' | 'canto';

/** Trio de relíquias com nome e um bônus só dele. */
export type AcordeId = 'vigilia' | 'festaMuda' | 'ronda' | 'revide' | 'quermesse' | 'contradanca' | 'serenata' | 'peNaEstrada';

export type TipoMissao =
  | 'derrotarMonstros'
  | 'derrotarChefes'
  | 'alcancarAndar'
  | 'comprarConstrucao'
  | 'subirNiveis'
  | 'ganharOuro'
  | 'tocar';

export interface Missao {
  id: string;
  tipo: TipoMissao;
  alvo: number; // quantidade a progredir (ou andar absoluto para alcancarAndar)
  inicio: number; // valor da estatística quando a missão começou
  construcao?: ConstrucaoId;
  recompensa: { tipo: 'ouro' | 'fragmentos'; valor: number };
}

export interface Estatisticas {
  monstrosDerrotados: number;
  chefesDerrotados: number;
  chefesFalhados: number;
  ouroTotal: number; // ouro ganho na vida toda
  ouroNaRun: number;
  toques: number;
  prestigios: number;
  ecosTotais: number;
  itensObtidos: number;
  lendariosObtidos: number;
  tempoJogadoS: number;
  andarMaxHistorico: number;
  niveisComprados: number;
  construcoesCompradas: Record<ConstrucaoId, number>;
  missoesConcluidas: number;
  melhoriasFeitas: number;
  perfeitos: number; // toques no compasso
  decor: number; // chefes do teatro vencidos sem errar nenhuma resposta
  melhorSequencia: number;
  golpesInterrompidos: number;
  habilidadesUsadas: number;
  melodias: number; // melodias completas no Céu Partido
  expedicoes: number; // viagens completas
  camaras: number; // câmaras vencidas
  comprasMercador: number; // negócios fechados com a mercadora
  inicioRun: number; // timestamp do início da run atual
}

export interface Configuracoes {
  vibracao: boolean;
  numerosFlutuantes: boolean;
  notacao: Notacao;
  confirmarPrestigio: boolean;
  volumeMusica: number; // 0 a 1
  volumeEfeitos: number; // 0 a 1
  habilidadesAuto: boolean;
  voltarSozinho: boolean; // o grupo desafia de novo o chefe que resistiu
  efeitos: Efeitos; // quantidade de partículas e animações
  desmontarAuto: DesmontarAuto;
  equiparSozinho: boolean; // o grupo veste a peça melhor assim que ela aparece
  gastarSozinho: boolean; // o grupo faz as melhores compras (abre no primeiro Sino)
  licoes: boolean; // as lições da primeira subida
}

/** Até que raridade as peças que não melhoram ninguém viram fragmentos sozinhas. */
export type DesmontarAuto = 'nao' | 'comum' | 'incomum';

export interface Expedicao {
  destino: DestinoId;
  heroi: HeroiId;
  resta: number; // segundos (0 = já voltou, esperando ser recebido)
}

/** Como o grupo estava quando o Sino tocou pela última vez. */
export interface EcoAnterior {
  dps: number;
  andar: number;
  herois: HeroiId[];
}

/** Cartas que valem até o próximo Sino. */
export interface Refroes {
  meus: RefraoId[]; // escolhidos nesta subida, na ordem
  oferta: RefraoId[]; // três cartas esperando a escolha (vazia = nenhuma)
  trocou: boolean; // a troca das três cartas, uma por subida
  recorde: number; // recorde no começo da subida: decide em que andares as cartas chegam
  estreia: boolean; // primeira subida da vida
  sozinho: EstiloId | ''; // o jogo escolhe sozinho, preferindo este estilo
  // contadores desta subida
  andares: number; // vencidos desde a última derrota para um chefe
  solos: number; // habilidades usadas
  unissono: number; // segundos até o próximo ataque em conjunto
  // para sempre
  conhecidos: RefraoId[];
  despertos: EstiloId[];
}

/** Objetos que mudam uma regra do jogo enquanto o grupo os carrega. Ficam para sempre. */
export interface Reliquias {
  achadas: ReliquiaId[]; // na ordem em que apareceram
  novas: ReliquiaId[]; // ainda não olhadas na estante
  usando: ReliquiaId[]; // no máximo três
  azar: Record<string, number>; // tentativas sem achar nada, por lugar
  feitos: Partial<Record<ReliquiaId, number>>; // quanto da proeza de cada uma já foi cumprido
  despertas: ReliquiaId[];
  acordes: AcordeId[]; // já descobertos
  // desta subida
  chefes: number[]; // andares de chefe que já contaram como tentativa
  toques: number; // Baqueta lascada
  porquinho: number; // ouro guardado
  coro: number; // segundos guardados pelo Terço
  musica: number; // segundos até a Caixa de música tocar
  feridaAndar: number; // chefe que a Concha não deixou se curar (0 = nenhum)
  ferida: number; // fração da vida que ele já perdeu
}

/** Um trecho de 25 andares depois do 300. */
export interface Trecho {
  porta: PortaId | ''; // '' = a pessoa já estava lá em cima quando as encruzilhadas chegaram ao jogo
  premio: boolean; // falso quando o grupo repetiu a porta sem perguntar
}

export interface Portas {
  // desta subida
  caminho: Trecho[];
  oferta: PortaId[]; // as duas da encruzilhada em que o grupo está (vazia = nenhuma)
  espera: number; // segundos até o grupo entrar sozinho
  refroes: number; // a mais, ganhos na Sala sem eco
  dobro: boolean; // o Realejo dobrou o próximo prêmio
  // para sempre
  sozinho: TipoPorta | ''; // o tipo que o grupo prefere sem a pessoa
  direto: boolean; // entra na hora, sem esperar
  ultima: PortaId | '';
  conhecidas: PortaId[];
}

/** O instrumento definitivo de cada herói. */
export interface Instrumentos {
  niveis: Record<HeroiId, number>; // 0 = ainda com o guardião
  orgao: number; // segundos que o Órgão guardou para o próximo chefe
}

export type FraseId = 'marcha' | 'passo' | 'assobio' | 'janela' | 'meianota' | 'vidrofino' | 'amem' | 'oracao' | 'troco' | 'trinco' | 'alvorada' | 'reunir'
  | 'procissao' | 'nave' | 'rufo' | 'bumbo' | 'degrau' | 'retreta' | 'roda' | 'moda' | 'bolso' | 'fundos' | 'corrente' | 'tinido';

/** Um compasso da pauta: uma frase ou uma pausa. */
export type Casa = FraseId | '';

export type CidadeId = 'falatorio' | 'vidraca' | 'contramao' | 'trespassos' | 'virafolha' | 'outramargem';
export type MoradorId = 'padeira' | 'carteiro' | 'vizinha' | 'relojoeiro' | 'menino' | 'moca' | 'coro' | 'sapateiro' | 'vendedora' | 'cachorro';

/** O que fica das viagens pela estrada. */
export interface Estrada {
  noites: Record<CidadeId, number>; // noites vencidas em cada cidade, de 0 a 3
  musicas: Record<CidadeId, Casa[]>; // a última música tocada lá
  trios: Record<CidadeId, HeroiId[]>;
  mostra: CidadeId | ''; // a última cidade vencida: é a música dela que vai no código de amigo
  resposta: boolean; // Outra Margem já respondeu com a música dela
  naPraca: 'nossa' | 'delas'; // qual das duas toca na Vila
  fora: HeroiId[]; // quem está tocando em outra cidade agora: não vai para o save
}

/** Uma noite em andamento. Não vai para o save. */
export interface Noite {
  cidade: CidadeId;
  qual: number; // 0, 1 ou 2
  trio: HeroiId[];
  escrita: Casa[]; // como a pessoa escreveu
  tocando: Casa[]; // como a cidade lê, com todas as páginas
  fase: 'toca' | 'oferta' | 'ganhou' | 'perdeu';
  rua: number;
  aplauso: number; // em compassos de força 1
  resta: number; // compassos até a rua dormir
  posicao: number;
  voltas: number;
  ajudas: MoradorId[];
  oferta: MoradorId[];
  palma: number; // o que a palma deu neste compasso (0 = ninguém bateu)
  palmaVem: number; // a do próximo, de quem bateu um pouco antes da virada
  palmas: number;
  compassos: number; // quantos já tocou nesta rua
  amigo: { id: string; nome: string; meta: number } | null; // uma noite só na praça, contra a música de outra pessoa
}

/** A música que alguém tocou em outra cidade, do jeito que veio no código. */
export interface NoiteDeAmigo {
  cidade: CidadeId;
  trio: HeroiId[];
  musica: Casa[];
}

/** A música que a pessoa escreve para a luta. */
export interface Musica {
  frases: Record<FraseId, number>; // afinação (0 = ainda não sabe)
  pautas: Casa[][]; // as três guardadas
  ativa: number; // qual delas toca
  sozinha: boolean; // o grupo escreve a própria pauta
  tocando: Casa[]; // a desta volta: mudanças entram na próxima (vazia = a música não começou)
  posicao: number; // em compassos, de 0 a 8
  voltas: number; // seguidas com a mesma música
  concertos: number[]; // andares com a plateia já conquistada alguma vez
  direto: boolean; // a subida começa perto do recorde
  daCidade: Casa[]; // a música que a praça adotou no concerto da cidade (vazia = ainda não)
}

/** O que um chefe do teatro pergunta: acertar o anel, ficar quieto , usar a habilidade de quem ele chama ou repetir umas notas. */
export type PerguntaId = 'replica' | 'psiu' | 'deixa' | 'canto';

export interface Teatro {
  pergunta: PerguntaId | ''; // a que está no ar
  heroi: HeroiId | ''; // quem O Ponto chamou
  canto: number[]; // sinos que o Galo cantou, em ordem
  feito: number; // acertos, notas ou segundos de silêncio
  tempo: number; // segundos desde que ela começou
  folga: number; // segundos em que um erro ainda não conta
  errou: boolean;
  respondidas: number;
  limpas: number; // respondidas pelo jogador, sem erro
  tropecos: number; // derrotas seguidas no mesmo andar
  tropecoAndar: number;
  embaloAte: number; // último andar com metade dos monstros
}

export interface Combate {
  hp: number;
  hpMax: number;
  chefeTempoRestante: number | null; // null = não é chefe
  espera: number; // tempo até o próximo monstro aparecer
  autoSubir: boolean;
  voltaDano: number; // dano/s com que o grupo volta sozinho ao chefe que resistiu (0 = não está esperando)
  voltaEm: number; // segundos até tentar de novo mesmo sem chegar lá
  // compasso
  sequencia: number; // acertos seguidos
  sequenciaTempo: number; // segundos até a sequência se perder
  quieto: number; // segundos sem toque no inimigo (Ronda)
  // habilidades em andamento, em segundos (0 = nada)
  rufar: number;
  certeira: number;
  estilhaco: number;
  dedoLeve: number; // multiplicador de ouro do próximo monstro (0 = nada)
  dedoLeveResta: number; // inimigos que ele ainda alcança
  // duetos
  deixas: Record<HeroiId, number>; // segundos que o parceiro ainda tem para responder
  roda: number; // segundos de dano aumentado (Roda de viola)
  oferenda: number; // inimigos que ainda dão ouro a mais
  dourado: boolean; // este monstro paga mais (Feira)
  // golpe do chefe
  golpeEm: number; // segundos até o próximo anúncio
  aviso: number; // segundos que restam para interromper (0 = nada anunciado)
  escudo: number;
  feitico: number; // segundos do golpe próprio de um guardião de instrumento
  rachaduras: number; // que a Harmônica já abriu neste chefe
  atordoado: number;
  golpesDados: number; // quantos golpes este chefe já anunciou
  barulho: boolean; // alguém tocou durante um golpe que pedia silêncio
  reflexos: Record<HeroiId, number>; // segundos até o reflexo repetir a habilidade (0 = nada)
  // regras das regiões
  copiando: HeroiId | ''; // habilidade que o inimigo está copiando (usa o mesmo aviso)
  sumirEm: number;
  sumido: number;
  exposto: number;
  calor: number;
  acordado: number; // segundos até quem levou o susto cochilar de novo (0 = cochilando)
  melodia: number[]; // sinos a tocar, em ordem
  melodiaFeitas: number;
  melodiaEspera: number;
  tempo: number; // segundos no ciclo em que o tempo corre e se arrasta
  mare: number; // segundos no ciclo da maré
  // relíquias
  luta: number; // segundos contra este inimigo
  provocado: number; // golpes interrompidos deste chefe com o Apito
  velaAcesa: boolean; // o relógio já zerou uma vez
  areia: number; // segundos que o relógio do chefe já ficou parado (Ampulheta)
  sobra: number; // dano que passou da vida do último inimigo
  teatro: Teatro;
  // manias
  mania: ManiaId | ''; // a deste inimigo, mesmo depois de respondida
  maniaResta: number; // segundos do prazo dela (0 = já não vale)
  maniaTotal: number;
  maniaBem: boolean; // até aqui a pessoa respondeu direito
  maniaEm: number; // inimigos até a próxima
}

/** golpe = defenda no anel; pausa = nada acontece; finta = golpe falso, não toque. */
export type MarcaCamara = 'golpe' | 'pausa' | 'finta';

/** Luta em andamento em uma câmara. Nunca vai para o save: fechar o jogo no meio só devolve o grupo à torre. */
export interface LutaCamara {
  porta: Slot;
  nivel: number;
  partes: number; // pedaços de vida que o guardião ainda tem
  folego: number; // golpes que o grupo ainda aguenta
  guarda: boolean; // uma habilidade cobre o próximo golpe
  sequencia: MarcaCamara[]; // vazia = o guardião está respirando
  respostas: boolean[]; // como terminou cada batida já passada (true = sem dano)
  posicao: number; // batida que está para fechar (negativa = ainda anunciando)
  respiro: number; // batidas até a próxima sequência
  respondida: boolean; // a batida atual já foi defendida (ou enganou)
  limpa: boolean; // nenhum golpe entrou nesta sequência
  torre: Combate; // a luta da torre, parada
  recargas: Record<HeroiId, number>;
}

export interface Camaras {
  chaves: number;
  niveis: Record<Slot, number>; // maior nível vencido em cada porta
  semLendario: number; // vitórias seguidas sem Lendário
  luta: LutaCamara | null;
}

/** O que a mercadora tem na banca. Cada oferta vale uma vez por visita. */
export interface VisitaMercador {
  peca: Item;
  pecaVendida: boolean;
  trocaFeita: boolean;
  chaveVendida: boolean;
  reserva: Item | null; // a peça a mais, só para a sócia (Kira Negociante)
  reservaVendida: boolean;
  reliquiaVendida: boolean;
  vista: boolean; // a pessoa já abriu a banca
  trocas: number; // quantas vezes a pessoa pediu para ver outra peça
}

/** Os dois caminhos de cada herói. */
export type ClasseId = 'capita' | 'sentinela' | 'solista' | 'batedor' | 'vidreira' | 'arcanista' | 'mestre' | 'capelao' | 'gatuna' | 'negociante' | 'arauto' | 'estandarte';

export interface Classes {
  caminho: Record<HeroiId, ClasseId | ''>; // '' = ainda não promovido
  trocou: Record<HeroiId, boolean>; // já trocou de caminho nesta subida
}

export interface Mercador {
  volta: number; // segundos até a próxima visita
  visitas: number;
  visita: VisitaMercador | null;
  encomenda: Slot | ''; // o tipo que ela procura para a próxima visita
  chamadas: number; // pagas desde a última visita normal
}

/** O que o Bronze compra. */
export type MetalId = 'refrao' | 'dueto' | 'solos' | 'liga';

/** Segundo recomeço: o Sino derretido e fundido de novo. */
export interface Metal {
  bronze: number; // na mão
  total: number; // já ganho, gasto ou não: aumenta os Ecos
  refundicoes: number;
  recorde: number; // andar mais alto desde a última fundição
  compras: Record<MetalId, number>;
}

/** Resultado em uma torre da semana. */
export interface SemanaJogada {
  semana: number;
  melhor: number; // andar (0 = ainda não tentou)
  metas: number; // já pagas
  tentativas: number;
}

/** Quem mandou um código: o eco dessa pessoa pode subir junto. */
export interface Amigo {
  id: string;
  nome: string;
  andar: number; // recorde quando mandou o código
  herois: HeroiId[];
  classes: (ClasseId | '')[]; // na ordem de `herois`
  semana: number; // semana do resultado abaixo
  melhor: number;
  passou: boolean; // o recorde dela já ficou para trás
  musica: Casa[]; // a pauta que veio no código (vazia = não veio)
  noite: NoiteDeAmigo | null;
  superou: boolean; // a noite acima já foi vencida por quem joga
}

export interface Praca {
  id: string; // sorteado no primeiro código, só para reconhecer quem manda de novo
  nome: string;
  amigos: Amigo[];
  junto: string; // id de quem sobe junto ('' = ninguém)
  semana: SemanaJogada;
  historico: SemanaJogada[]; // da mais nova para a mais antiga
}

/** Subida curta com grupo emprestado. É um estado à parte e nunca vai para o save. */
export interface Tentativa {
  semana: number;
  resta: number; // segundos
  forca: number; // o que falta ao grupo emprestado para a luta começar justa
  condicoes: CondicaoId[];
  de: number; // andar em que começou
}

/** O andamento da proeza do andar. */
export interface Proeza {
  andar: number;
  feito: number;
  falhou: boolean;
}

export type ToadaId = 'valsa' | 'frevo' | 'maracatu' | 'ciranda' | 'baiao' | 'choro';

/** O ritmo de cada subida, escolhido depois do Sino. */
export interface Toadas {
  atual: ToadaId | ''; // vazio: ninguém escolheu, e a subida é a de sempre
  mesa: ToadaId[]; // as três oferecidas
  ultima: ToadaId | ''; // a da subida anterior não volta à mesa
  sozinho: boolean; // o grupo escolhe
  conta: number; // monstros vencidos no Baião
  dominio: Record<ToadaId, number>;
}

/** Tocar uma frase junto com um herói. */
export interface Canja {
  espera: number; // segundos de luta até o próximo convite
  convite: number; // segundos que a nota ainda fica na tela; 0 = não há convite
  heroi: HeroiId | ''; // quem convida
  embalo: number; // segundos do dano a mais
  forca: number; // o dano a mais
  niveis: Record<HeroiId, number>;
  tocadas: number;
}

export interface GameState {
  ouro: number;
  ecos: number; // ecos na mão; os gastos estão na partitura
  andarAtual: number;
  andarMax: number; // maior andar alcançado nesta run
  monstrosNoAndar: number;
  herois: Record<HeroiId, HeroiEstado>;
  recargas: Record<HeroiId, number>; // segundos até a habilidade voltar
  construcoes: Record<ConstrucaoId, number>;
  inventario: Item[];
  fragmentos: number;
  timbres: Record<TimbreId, number>; // cópias guardadas de cada um
  arvoreEcos: Record<NoEcoId, number>;
  partituraRefeita: boolean; // a troca grátis desta subida já foi usada
  conquistas: string[];
  missoes: Missao[];
  memorias: string[]; // fragmentos de história achados
  cenas: string[]; // encontros com a Regente já vistos
  falasDoSino: string[]; // o que ela já disse ao tocar o Sino
  vozes: number; // quantas vozes a Regente já devolveu, na ordem de VOZES
  desafio: DesafioId | ''; // regra que vale nesta subida
  desafiosFeitos: Record<DesafioId, number>; // metas cumpridas em cada um
  expedicoes: Expedicao[];
  duetos: DuetoId[]; // escolhidos, do mais antigo ao mais novo
  duetosTocados: Record<DuetoId, number>;
  historias: string[]; // o que o grupo já contou nas voltas
  lembrancas: string[]; // o que os heróis acharam fora da torre
  ecoAnterior: EcoAnterior;
  camaras: Camaras;
  mercador: Mercador;
  classes: Classes;
  refroes: Refroes;
  alemDoRecordeS: number; // tempo de luta desde que esta subida passou do recorde
  acertosNaSubida: number; // no anel, para o bônus de Ecos
  metal: Metal;
  reliquias: Reliquias;
  portas: Portas;
  instrumentos: Instrumentos;
  musica: Musica;
  estrada: Estrada;
  reflexos: HeroiId[]; // os do Avesso que já andam com o grupo, na ordem em que vieram
  praca: Praca;
  proeza: Proeza;
  proezasFeitas: number[]; // andares
  manias: Record<ManiaId, number>; // quantas vezes cada uma já apareceu
  toada: Toadas;
  canja: Canja;
  tentativa: Tentativa | null;
  estatisticas: Estatisticas;
  configuracoes: Configuracoes;
  combate: Combate;
  proximoId: number;
  ultimoSave: number;
  ultimoBackup: number; // quando o save foi copiado para fora do navegador (0 = nunca)
  conviteInstalar: boolean; // o convite para instalar já apareceu
  versaoSave: number;
}

export type EventoJogo =
  | { tipo: 'abate'; chefe: boolean; ouro: number }
  | { tipo: 'recrutou'; id: HeroiId }
  | { tipo: 'drop'; item: Item; desmontadoAuto: boolean }
  | { tipo: 'chefeFalhou'; andar: number }
  | { tipo: 'habilidade'; id: HeroiId; dano: number; reflexo?: boolean }
  | { tipo: 'dueto'; id: DuetoId; dano: number; afinou: boolean }
  | { tipo: 'golpeAnunciado' }
  | { tipo: 'golpeInterrompido'; porque?: 'quieto' | 'silencio' } // ninguém fez barulho, ou O Silêncio segurou
  | { tipo: 'golpeAcertou'; golpe: GolpeId }
  | { tipo: 'novoAndar'; andar: number }
  | { tipo: 'sumiu' }
  | { tipo: 'reapareceu' }
  | { tipo: 'tempoMudou'; corre: boolean }
  | { tipo: 'mareMudou'; cheia: boolean }
  | { tipo: 'nota'; sino: number; certa: boolean }
  | { tipo: 'melodia'; dano: number }
  | { tipo: 'notaCheia'; dano: number }
  | { tipo: 'memoria'; id: string; regiao: number; completou: boolean }
  | { tipo: 'cena'; id: string }
  | { tipo: 'voz'; id: HeroiId }
  | { tipo: 'desafio'; id: DesafioId; meta: number }
  | { tipo: 'ecoPartiu' }
  | { tipo: 'chave' }
  | { tipo: 'camarasAbertas' }
  | { tipo: 'sequenciaAnunciada' }
  | { tipo: 'defesa' }
  | { tipo: 'sequenciaDefendida' }
  | { tipo: 'golpeCamara'; folego: number }
  | { tipo: 'camaraVencida'; porta: Slot; nivel: number; item: Item; fragmentos: number; novoNivel: boolean; lutou: boolean }
  | { tipo: 'camaraPerdida'; porta: Slot; nivel: number; motivo: 'folego' | 'tempo'; restava: number }
  | { tipo: 'expedicaoVoltou'; heroi: HeroiId; destino: DestinoId }
  | { tipo: 'expedicaoRecebida'; heroi: HeroiId; destino: DestinoId; fragmentos: number; lembranca: string | null; chave: boolean }
  | { tipo: 'refundiu'; bronze: number }
  | { tipo: 'classe'; id: ClasseId }
  | { tipo: 'refraoChegou'; sozinho: boolean }
  | { tipo: 'refrao'; id: RefraoId }
  | { tipo: 'despertou'; id: EstiloId }
  | { tipo: 'golpeDeRefrao'; id: RefraoId | EstiloId | ReliquiaId | ToadaId | AcordeId; dano: number }
  | { tipo: 'reliquia'; id: ReliquiaId } // o efeito dela acabou de acontecer
  | { tipo: 'podeDespertar'; id: ReliquiaId } // a proeza dela se completou
  | { tipo: 'reliquiaDespertou'; id: ReliquiaId }
  | { tipo: 'acorde'; id: AcordeId } // descoberto agora
  | { tipo: 'timbre'; id: TimbreId; heroi?: HeroiId } // o efeito dele acabou de acontecer
  | { tipo: 'porquinho'; ouro: number }
  | { tipo: 'reliquiaAchada'; id: ReliquiaId }
  | { tipo: 'improviso'; par: [HeroiId, HeroiId]; dano: number }
  | { tipo: 'moedaNoAnel'; ouro: number }
  | { tipo: 'mercadorChegou' }
  | { tipo: 'mercadorVendeu' }
  | { tipo: 'fundiu'; item: Item }
  | { tipo: 'tentativaAcabou' }
  | { tipo: 'passouAmigo'; nome: string; andar: number }
  | { tipo: 'encruzilhada' }
  | { tipo: 'porta'; id: PortaId; repetida: boolean }
  | { tipo: 'premioDaPorta'; porta: PortaId; valor: number; dobrado: boolean }
  | { tipo: 'instrumento'; id: HeroiId; nivel: number }
  | { tipo: 'reflexo'; id: HeroiId }
  | { tipo: 'compasso'; casa: number } // a música passou para este compasso
  | { tipo: 'concerto'; andar: number; novas: FraseId[]; afinou: FraseId[] }
  | { tipo: 'segundaFrase'; id: FraseId }
  | { tipo: 'entradaDireta'; andar: number; bis: number }
  | { tipo: 'boaHoraDoSino'; cheio: boolean }
  | { tipo: 'pergunta'; id: PerguntaId }
  | { tipo: 'resposta'; sozinho: boolean; limpa: boolean }
  | { tipo: 'respostaErrada' }
  | { tipo: 'notaDoCanto'; sino: number }
  | { tipo: 'acordou' }
  | { tipo: 'janela'; total: number }
  | { tipo: 'deCor' }
  | { tipo: 'rachadura'; dano: number }
  | { tipo: 'espelho'; dano: number }
  | { tipo: 'furto'; ouro: number }
  | { tipo: 'mania'; id: ManiaId; fim: 'comecou' | 'bem' | 'mal' }
  | { tipo: 'proeza'; andar: number; ouro: number }
  | { tipo: 'proezaPerdida' }
  | { tipo: 'toadaChegou' }
  | { tipo: 'toada'; id: ToadaId; sozinho: boolean }
  | { tipo: 'dominio'; id: ToadaId; nivel: number }
  | { tipo: 'canjaChegou'; id: HeroiId }
  | { tipo: 'canja'; id: HeroiId; estrelas: number; ouro: number; forca: number; segundos: number; nivel: number; subiu: boolean }
  | { tipo: 'conquista'; id: string }
  | { tipo: 'missao'; missao: Missao };
