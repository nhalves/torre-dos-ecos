<div align="center">

<img src="public/icon.svg" width="96" alt="Belfry of Echoes icon">

# Belfry of Echoes

*Torre dos Ecos in Portuguese, Torre de los Ecos in Spanish.*

**An idle RPG where music is the weapon.**
Six heroes climb a tower and fight on their own. You tap on the beat, pick the paths and ring the Great Bell to start over stronger.

### [▶ Play now in your browser](https://nhalves.github.io/torre-dos-ecos/?lang=en)

Also on [itch.io](https://nhalves.itch.io/belfry-of-echoes), with separate progress.

Free, no sign-up, no ads. English, Português and Español. Works on phones and computers.

[Português](README.md) · [Report a problem](https://github.com/nhalves/torre-dos-ecos/issues/new/choose) · [Security](SECURITY.md)

</div>

![Desktop screen: the party fights in the Inner Sea, on floor 214, with quests and the map on the left and the heroes on the right](docs/imagens/en/desktop.webp)

## How it plays

**Your party fights by itself.** Every monster beaten gives gold, and gold buys levels, new heroes and buildings in the village. After your first Bell, it can do the buying on its own too, if you turn that on.

**You join in on the beat.** A ring closes over the enemy in time with the music. A tap at the right moment is worth 6 taps, builds a streak and interrupts boss attacks.

**Heroes play together.** Each one has a skill, and some pairs turn two skills into a duet.

**The Bell starts it all over.** From floor 30 on, ringing the Bell trades your climb for Echoes, a permanent bonus. The party you left behind comes back as an echo and fights beside you.

**Closed the game? It keeps earning.** The village and the party gather gold for up to 8 hours.

<p align="center">
<img width="190" src="docs/imagens/en/fight.webp" alt="A fight in the Crimson Forge">
<img width="190" src="docs/imagens/en/heroes.webp" alt="The six heroes">
<img width="190" src="docs/imagens/en/village.webp" alt="The village at night">
<img width="190" src="docs/imagens/en/bell.webp" alt="The Great Bell and its score">
</p>

There are 9 regions, early monsters with quirks that ask for a different answer, 20 optional feats, six rhythms to choose from that change the music and one rule of each climb, jam sessions with the heroes, 24 refrains, 6 duets, 24 relics, 12 hero classes, a weekly tower, a road with six cities, and a story with an ending. After floor 600 you write the music of the fight yourself.

## Your progress

It is saved only in your browser. Clearing the site data deletes it, so use **Settings, Save backup** now and then. The game sends nothing anywhere: there is no account, server or tracking.

## Help test it

Tell us where you got confused and where you stopped. **Settings, Copy test summary** gives you a few lines (version, floor, play time, screen, browser) to paste with your comment or in a [new issue](https://github.com/nhalves/torre-dos-ecos/issues/new/choose).

## Run it yourself

You need [Node.js](https://nodejs.org/) 22.

```bash
git clone https://github.com/nhalves/torre-dos-ecos.git
cd torre-dos-ecos
npm install
npm run dev
```

The game, its art and its music are made of code: the pictures are drawn by scripts and the browser plays the soundtrack live, with no audio files. It is built with the help of AI (Claude). The rest of the documentation is in Portuguese. License: [MIT](LICENSE).
