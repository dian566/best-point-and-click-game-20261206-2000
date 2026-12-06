[![SEVEN](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=badge&utm_campaign=best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/dian566/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=badge&utm_campaign=best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/dian566/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=badge&utm_campaign=best-point-and-click-game-20261206-2000)

# SEVEN — Escape the Clockmaker's Attic in 7 clicks

A complete point-and-click game that plays offline in a desktop browser from
static files. One rule bends the genre: **every click is spent forever**. You
have exactly **7 clicks** to escape the Clockmaker's Attic — take the brass
key, open the oak chest, feed the gear to the stopped clock, and walk out the
door. Ask Marmalade the cat for a hint and that costs a click too, so every
question is a gamble.

## How to play

- **Mouse:** hover a hotspot to see its name, click to use it. Click an object
  in your pocket to hold it, then click the thing it belongs to.
- **Keyboard:** Tab cycles the hotspots, Enter uses the focused one, 1–6 jump
  straight to a hotspot, R restarts, Esc returns to the title.
- **Win:** escape in as few clicks as you can. The perfect run takes 4 clicks
  and leaves 3 to spare — a curious player who asks the cat, peeks out the
  window and rattles the locked door arrives at the door with exactly 0 left.

## The room

A painted attic at night: a brass clock stopped at 6:59, a round window with
the moon, an oak door with three bolts, a workbench, and Marmalade the tabby,
who remembers everything you have done and answers accordingly. Sounds are
synthesised with WebAudio — no audio files, no network requests.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

## Files

- `main.ts` — the entry program (Node 22): copies `game/` and `screenshots/`
  to `/output` and writes `/output/dossier.json`.
- `game/` — the playable game: `index.html` plus ES modules under `src/`
  (`config`, `world`, `render`, `input`, `audio`, `shots`, `main`), one clear
  job each.
- `screenshots/` — four real renders of the game's own code (see `shots.json`
  for the `?shot=` scene behind each one).
- `vendor/makefun-game.ts` — the kit's library, copied unchanged.

Built for the [Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
bounty on make.fun. MIT licensed.
