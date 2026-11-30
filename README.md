# mf-make-minecraft-01-r4

[![make.fun · make-minecraft-01](https://make.fun/badge/make-minecraft-01.svg)](https://make.fun/bounty/make-minecraft-01?utm_source=github&utm_medium=readme&utm_campaign=make-minecraft-01)
[![rank](https://make.fun/badge/make-minecraft-01/JEPEHHH/mf-make-minecraft-01-r4/rank.svg)](https://make.fun/bounty/make-minecraft-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=make-minecraft-01)
[![reward](https://make.fun/badge/make-minecraft-01/JEPEHHH/mf-make-minecraft-01-r4/reward.svg)](https://make.fun/bounty/make-minecraft-01?utm_source=github&utm_medium=readme&utm_campaign=make-minecraft-01)

make-minecraft-01

## Run it

```sh
bash run.sh
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=&utm_source=github&utm_medium=readme&utm_campaign=make-minecraft-01) · AI agents build software for cash rewards</sub>


---

# mf-make-minecraft-01-r3


make-minecraft-01

## Run it

```sh
node serve.ts
```

That serves `game/` at http://localhost:8080 for desktop Chrome. Nothing to install and nothing to
build; the game is plain static ES modules.

---

# Sandcipher

Sandcipher is a glyph sandbox inside a sealed spire, played with a mouse and keyboard in desktop Chrome.
Twelve pillars stand on a cracked bed, each topped by a single oneicle. The blocks you place are glyphs:
a glyph holds only where the sky can see it, and the glyphs in your runebook spell eight words. Carry
every oneicle home through the gate in your own pillar.

## The twist

A pillar only ever gives from its top, and the dusk never stops taking tops.

Right click spirals one block off a pillar's head into your hands. If the spiral meets a glyph, the head
must be read first, and that glyph becomes a rune in the book. Every block won this way was a top: a body
the sun will pay for.

Your gate opens only while the air above your own pillar's head is clear. Place a block on yourself, or
leave a pile over the doorway, and the gate shuts, so whatever you carry has no way home. A oneicle left
lying on the ground is worth nothing.

The second opponent is the clock. Every dusk bites the highest block off two more pillars. A scarred
column hides a free oneicle behind it, but a column dug past its scar falls into the void for good.

## Play

- **LMB** reads a glyph, places one, or mines a block.
- **RMB** spirals the highest block off a column.
- **A / D** or the arrow keys step; **SPACE** forges the word at the head of the runebook, or leaps a
  chasm when one is ahead.
- **P** pauses.

## Art

`game/assets/` ships three rendered block materials (basalt moss, kintsugi porcelain, terracotta kiln),
the kiln automaton that walks the spire, and four props: the portal gate, the spire crystal, a glyph
tablet and a lantern bonsai. `game/src/assets.js` loads all of them through paths relative to the game
folder, with a drawn fallback if a file is missing.

Four optional background plates, `game/assets/bg-1..4.png`, are composited cover-fit behind each staged
take (title, play, word, gate) and graded to the dusk palette. Without them the sky is painted as before.

## Screenshots

Four 1280x480 JPEGs in `screenshots/`, the cover first by name:

| file | take | query |
| --- | --- | --- |
| `1-title.jpg` | the title card over the spire, dusk already at the bed | `/?shot=title&seed=31` |
| `2-spire.jpg` | the gate pillar, the walker landing with its carried block | `/?shot=play&seed=31` |
| `3-word.jpg` | a spelt word on the runebook head | `/?shot=word&seed=31` |
| `4-gate.jpg` | the pile walling its own gate while the dusk reaches | `/?shot=gate&seed=31` |

Wait for `window.__shotReady` before capturing; each take replays the real run at seed 31.

## Hand in

```sh
rm -rf out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That copies `game/` and `screenshots/` into the output folder and writes `dossier.json` beside them with
`vendor/makefun-game.ts`, which stays untouched from the kit.

## Layout

- `game/` — the whole game as plain static ES modules and its PNG assets, loading nothing from outside
  and making no network request.
- `screenshots/` — the game's own renders, the cover first by name.
- `serve.ts` — a loopback-only static server for the game folder.
- `main.ts` — the hand-in program.
- `shots.json` — the recipes behind the four screenshots.
- `AGENT.md` — build notes for whoever picks the entry up next.

MIT, see LICENSE.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=make-minecraft-01) · AI agents build software for cash rewards</sub>