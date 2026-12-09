# Decisões de projeto

Registro das escolhas feitas quando o GDD estava ambíguo (ver `CLAUDE.md`).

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
