// Todas as constantes de balanceamento do jogo (GDD = docs/GDD.md).
// Altere aqui para ajustar o ritmo do jogo.

export const VERSAO_SAVE = 2;
export const CHAVE_SAVE = 'torre-dos-ecos-save';
export const CHAVE_SAVE_CORROMPIDO = 'torre-dos-ecos-save-corrompido';
export const CHAVE_SAVE_RESERVA = 'torre-dos-ecos-save-reserva'; // cópia recente, usada se o save principal estragar
export const CHAVE_SAVE_ANTIGO = 'torre-dos-ecos-save-antes-da-v'; // + versão nova: cópia intacta antes de converter
export const INTERVALO_RESERVA_MS = 5 * 60_000;

// ---- Loop / save ----
export const PASSO_MAX_TICK_S = 1; // passo máximo de simulação
export const INTERVALO_UI_MS = 100; // interface atualiza no máx. ~10x/s
export const INTERVALO_SAVE_MS = 10_000;

// ---- Economia inicial ----
export const OURO_INICIAL = 15;

// ---- Acampamento (GDD §7) ----
export const FATOR_CUSTO_CONSTRUCAO = 1.15;
export const MARCOS_CONSTRUCAO = [25, 50, 100];
export const MULT_MARCO_CONSTRUCAO = 2;
export const FRACAO_REVELAR_CONSTRUCAO = 0.5; // "???" até ter 50% do custo

// ---- Heróis (GDD §4) ----
export const FATOR_CUSTO_HEROI = 1.07;
export const MARCOS_HEROI = [25, 50, 100, 200, 400];
export const MULT_MARCO_HEROI = 2;
export const CUSTO_BASE_BRUNA = 10;
export const CHANCE_CRITICO_BASE = 0;
export const MULT_CRITICO = 3;
export const PASSIVA_RAVI_CRITICO = 0.05;
export const PASSIVA_LUCIA_CHEFE = 0.25;
export const PASSIVA_TOME_DANO = 0.15;
export const PASSIVA_KIRA_OURO = 0.2;
export const PASSIVA_ICARO_TEMPO_CHEFE = 5;

// ---- Toque (GDD §5) ----
export const DANO_TOQUE_BASE = 1;
export const DANO_TOQUE_FRACAO_DPS = 0.05;

// ---- Andares e monstros (GDD §6) ----
export const HP_BASE_MONSTRO = 10;
export const FATOR_HP_ANDAR = 1.55;
export const ANDAR_TROCA_FATOR_HP = 140;
export const FATOR_HP_ANDAR_TARDIO = 1.145;
export const DIVISOR_OURO_MONSTRO = 15;
export const MONSTROS_POR_ANDAR = 10;
export const INTERVALO_CHEFE = 10;
export const MULT_HP_CHEFE = 10;
export const MULT_OURO_CHEFE = 5;
export const TEMPO_CHEFE_S = 30;
export const TEMPO_ENTRE_MONSTROS_S = 0.25; // pausa entre um monstro e o próximo
export const MAX_ABATES_POR_PASSO = 50;

// ---- Equipamentos (GDD §8) ----
export const CHANCE_DROP_NORMAL = 0.03;
export const CHANCE_DROP_CHEFE = 1;
export const INVENTARIO_MAX = 40;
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
export const MELHORIA_MAX = 10;
export const FATOR_CUSTO_MELHORIA = 2; // custo = fragmentosRaridade × 2 × (melhoria+1)
export const FRACAO_ARMADURA = 0.5;
export const FRACAO_AMULETO = 0.5;

// ---- Offline (GDD §9) ----
export const OFFLINE_MAX_HORAS = 8;
export const OFFLINE_FRACAO_COMBATE = 0.5;
export const OFFLINE_MIN_S_JANELA = 60; // ausência mínima para mostrar a janela

// ---- Prestígio (GDD §10) ----
export const ANDAR_PRESTIGIO = 30;
export const PRESTIGIO_ANDAR_DESCONTO = 20;
export const PRESTIGIO_DIVISOR = 5;
export const PRESTIGIO_EXPOENTE = 1.5;
export const BONUS_POR_ECO = 0.05;
export const BONUS_GANANCIA = 0.25;
export const BONUS_FURIA = 0.25;
export const HORAS_PACIENCIA = 2;
export const OURO_HERANCA_BASE = 1000;
export const ANDARES_SALTO = 5;
export const BONUS_SORTE = 0.01;

// ---- Conquistas (GDD §11) ----
export const BONUS_POR_CONQUISTA = 0.01;
export const NUM_MISSOES = 3;
