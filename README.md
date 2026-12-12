# Kartu Lentera: Menara Akar

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/kikaymalla93-bot/kartu-lentera-menara-akar/rank.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/kikaymalla93-bot/kartu-lentera-menara-akar/reward.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)

Bounty: https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600

Roguelike deckbuilder orisinal: kau penjaga lentera terakhir yang memanjat
Menara Akar, menara akar raksasa yang cahayanya dicuri Ibu Akar Penelan
Cahaya di puncak.

An original roguelike deckbuilder: you are the last lantern keeper climbing
the root tower, drafting a deck of light-and-root cards, reading enemy
intents, and choosing your path room by room to the boss at the top.

## Cara bermain / How to play

- **Peta ruangan bercabang**: klik ruangan bercahaya untuk memilih jalan -
  Pertarungan, Elite, Api Unggun (istirahat/tempa kartu), Pedagang,
  Peristiwa, dan Boss Ibu Akar di Floor 8.
- **Pertarungan**: tiap giliran ambil 5 kartu dengan 3 Energi. Klik kartu
  lalu klik musuh target, atau tekan `1`-`9` lalu `Enter`. `Space`/`Enter`
  mengakhiri giliran, `Esc` batal, `D` lihat deck, `M` suara.
- **Intent musuh** tertulis di atas kepala mereka (Attack / Block / Buff /
  Debuff) - siapkan Blok sebelum serangan besar datang.
- **Status**: Rapuh (serangan melemah), Terluka (+50% kerusakan diterima),
  Kuat (+kerusakan), Racun Akar (kerusakan tiap giliran).
- Menang pertarungan: dapat emas dan pilih 1 dari 3 kartu hadiah
  (Umum / Langka / Pusaka). Elite memberi relic. 27 kartu, 7 jenis musuh
  + boss, semua nama, art SVG, dan suara WebAudio orisinal.

- **Branching room map**: click a glowing room to choose your path - battle,
  elite, rest camp, shop, event, and the boss Ibu Akar on Floor 8.
- **Combat**: draw 5 cards with 3 Energy each turn. Click a card, then a
  target enemy, or press `1`-`9` then `Enter`. `Space` ends the turn.
- **Enemy intents** are shown above their heads; block before big attacks.
- Win battles for gold and a 1-of-3 card reward; elites drop relics.

## Menjalankan / Run

```sh
node serve.ts        # then open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand in: game/ + screenshots/ + dossier.json
```

Static files only, no network requests, no build step. Screenshot staging:
`?shot=battle|map|reward|end&seed=1` (see `shots.json`).

## License

MIT - see `LICENSE`.
