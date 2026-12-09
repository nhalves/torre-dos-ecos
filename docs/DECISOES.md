# Decisões de projeto

Registro das escolhas feitas quando o GDD estava ambíguo (ver `CLAUDE.md`).

## Fase 1 — Base técnica
- O loop roda em `requestAnimationFrame`, acumula o delta real e chama `tick` a cada ~100 ms (≤ 10 atualizações de UI por segundo). Dentro do `tick` a simulação anda em passos de no máximo 1 s.
- `tick` é puro: clona o estado (`structuredClone`) e devolve `{ estado, eventos }`. Os eventos (abates, drops, chefe falhou…) viram avisos na interface.
- O save mescla o JSON lido sobre um estado inicial: campos ausentes ganham o valor padrão e números inválidos (NaN, Infinity, negativos) são descartados. Um save que não dá para ler é copiado para `torre-dos-ecos-save-corrompido` e o jogo começa do zero.
- `formatarNumero` trunca em vez de arredondar (999.999.999 vira "999M", nunca "1000M"). Números fracionados menores que 10 mostram uma casa (ex.: "0,5" de ouro/s).
- Itens equipados ficam dentro do herói (`herois[id].equip`), e não no inventário. O limite de 40 vale só para a mochila.
