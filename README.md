# best-card-game-20261218-0000

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/narraalsava-oss/best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/narraalsava-oss/best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Lanternfall — Duel of the Four Suits.** An original card duel on a lantern-lit court at dusk. Four original suits — Ember (flame), Tide (wave drop), Thorn (leaf) and Star (diamond) — told apart by colour, shape and icon. Build a Chain by matching suits or playing rising costs to multiply your damage, read the rival's telegraphed intent and counter it with Block or a Taunt lane, then climb a ladder of 5 rival lantern-keepers. Between duels, pick 1 of 3 reward cards and spend gold in the lantern shop on 12 relics that bend the rules. 36 cards, 3 lanes, status effects (Burn, Soak, Thorn, Starlight), a collection screen, saved profile, synth sound and full mouse + keyboard play — no libraries, no network, just canvas and ES modules.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` directly in a browser. To produce the make.fun hand-in bundle (copies `game/` and `screenshots/` and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Click a card, then a glowing lane (damage spells target a rival creature or the rival portrait; other spells cast on a second click). Keys `1`–`5` select cards, `Enter` ends the turn, `Esc` backs out, `M` mutes.

---

<sub>Entered on [make.fun](https://make.fun/?ref=gfeqjfrp&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
