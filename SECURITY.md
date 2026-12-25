# Segurança

## Avisar sobre uma falha

Achou algo que possa prejudicar quem joga? Escreva pelo botão **Report a vulnerability**, na aba [Security](https://github.com/nhalves/torre-dos-ecos/security) deste repositório. Se o botão não aparecer, [abra uma issue](https://github.com/nhalves/torre-dos-ecos/issues) dizendo só que encontrou uma falha, sem explicar como usá-la, e peça um contato.

Só a versão no ar recebe correção.

## O que o jogo guarda e envia

- Não existe conta, servidor, anúncio nem medição de uso. O progresso fica no navegador de quem joga.
- Depois de carregado, o jogo não envia nada. A página publicada só pode buscar arquivos do próprio endereço.
- O eco de amigo leva o nome escolhido, o recorde, o grupo, a semana e a música. Ele fica no próprio link, então quem recebe o link lê esses dados. Use um apelido.
- Não há senha nem chave neste repositório, porque o jogo não usa nenhuma.

## Endereço oficial

O jogo oficial é **https://nhalves.github.io/torre-dos-ecos/**. A licença permite cópias em outros endereços, e quem as publica responde por elas. Uma cópia não alcança o progresso salvo no endereço oficial, mas lê qualquer código de save que você colar nela.

## O que não é falha

- **Mudar o próprio progresso.** O jogo roda inteiro no aparelho, e o painel de desenvolvimento é aberto a todos.
- **Inventar um recorde no código de amigo.** O código tem uma soma contra erro de digitação, não uma assinatura. Por isso a ajuda do amigo é fixa e não há placar mundial nem prêmio que dependa dele.

## Código colado ou importado

Todo save passa por uma conferência antes de ser usado: conteúdo que não existe no jogo sai, e andares, melhorias, listas e textos têm limite. Um save que trave ou quebre o jogo mesmo assim é uma falha, e queremos saber.
