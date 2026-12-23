# 🗼 Torre dos Ecos

Jogo idle/incremental de fantasia para o navegador, feito para o celular (tela vertical) e também jogável no PC. Funciona sem internet e pode ser instalado como app. Sem login, sem anúncios.

**Jogar:** https://nhalves.github.io/torre-dos-ecos/

## Como jogar
- Seus heróis atacam sozinhos. **Toque no monstro** para causar dano extra.
- Cada monstro derrotado dá **ouro**. A cada 10 monstros você sobe um andar; a cada 10 andares aparece um **chefe** com 30 s de tempo limite.
- Gaste o ouro em **Heróis** (níveis e novos recrutas) e no **Acampamento** (ouro por segundo, mesmo parado).
- Monstros deixam **equipamentos**: equipe na **Mochila**, desmonte os fracos em fragmentos e melhore os bons.
- Ao chegar no andar 30, faça o **Prestígio (Eco)** na aba **Mais**: você recomeça mais forte, com Ecos permanentes.
- Fechou o jogo? Ao voltar, você recebe os **ganhos offline** (até 8 h).

## Instalar no celular
- **Android (Chrome):** abra o link acima, vá em **Mais → Instalar o jogo** (ou no menu ⋮ → *Instalar app* / *Adicionar à tela inicial*).
- **iPhone (Safari):** toque em **Compartilhar** → *Adicionar à Tela de Início*.

Depois da primeira abertura, o jogo funciona offline. O progresso fica salvo no próprio aparelho. Para levar o save para outro aparelho, use **Configurações → Baixar cópia** e, no outro, **Importar save**.

## Desenvolvimento
```bash
npm install
npm run dev      # servidor local (use: npm run dev -- --host para abrir no celular pela rede Wi-Fi)
npm test         # testes da lógica (inclui a simulação de balanceamento)
npm run build    # build de produção em dist/
```

Regras do jogo em [`docs/GDD.md`](docs/GDD.md), plano em [`docs/PLANO.md`](docs/PLANO.md) e decisões em [`docs/DECISOES.md`](docs/DECISOES.md).
