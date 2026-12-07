# Pulau Karang: Surat dalam Botol

[![Make the best point and click game](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/ahmadcrypto/best-point-and-click-game-20261206-2000-entry/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/ahmadcrypto/best-point-and-click-game-20261206-2000-entry/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A complete, original point-and-click game that plays offline in a desktop browser from its own
files. A castaway washes up on a small tropical island and finds a bottle with a letter inside.
Read the letter, gather what is needed, and light a signal fire before nightfall so a passing
ship sees it.

## Story

The sea threw you onto Pulau Karang with nothing but the clothes on your back. On the sand lies
a green bottle. Inside it, a letter from someone who was stranded here before you:

> "Nyalakan api sinyal sebelum malam tiba — kapal lewat saat senja. Daun kering ada di bawah
> palem, batu api di peti berkarat."

A red parrot watches from the palm branch. It talks, and it knows this island better than you.

## How to play

Click the hotspots on the island — each one glows softly so you can see it is usable:

1. **Botol (the bottle)** — open it and take the **letter**. Click the letter in your inventory
   any time to read it again.
2. **Pohon palem (the palm tree)** — shake it so dry palm leaves fall by the fire pit.
3. **Peti berkarat (the rusted chest)** — pry it open and take the **flint**.
4. **Nuri (the parrot)** — talk to it. Its hints change as you make progress.
5. **Tungku api (the fire pit)** — pick the flint from your inventory, then click the fire pit
   to light the signal fire.

Light the fire before the sun sets (you have five minutes of daylight). When the fire is lit, a
ship on the horizon sees the smoke and turns toward the island — you are rescued.

## Controls

- **Mouse / touch:** move to hover a hotspot, click to use it; click an inventory slot to read
  the letter or pick up / put down the flint; click the dialogue box to dismiss it.
- **Keyboard:** Tab or arrow keys move the focus between hotspots, Enter or Space activates the
  focused one, 1 and 2 pick an inventory object, P pauses, R restarts.
- The fastest rescue time is kept in this browser between visits.

## Scenes and puzzles

- One painted island scene: sky that warms as the sun sinks, a moving sea, a sandy beach, a
  leaning palm, a half-buried chest, the bottle, the fire pit, the castaway in silhouette, and
  the talking parrot.
- One puzzle chain with a clear order: letter → dry leaves → flint → fire. Each step changes
  the island (the bottle empties, the leaves pile by the pit, the chest lid flies open, the fire
  blazes and smokes).
- A day timer: the sun sinks toward the horizon, and if night falls before the fire is lit the
  ship passes without seeing you. You can restart at once.
- Title, pause, win ("Kamu diselamatkan!") and lose ("Malam tiba...") screens, plus a live
  dialogue box and an inventory strip that always holds exactly the two objects of the story.

## Running it

Serve `game/` and open it in a desktop browser:

```sh
node serve.ts
# then open http://localhost:8080
```

No build step, no network request, no library: the game is plain HTML, CSS and ES modules
drawn on one canvas. Screenshots are staged with `?shot=start|play|end&seed=1` and listed in
`shots.json`.

## Screenshots

- `screenshots/1-start.jpg` — the title screen over the island.
- `screenshots/2-play.jpg` — mid-game: the letter and the flint in the inventory, the parrot's
  hint in the dialogue box, the chest open and dry leaves by the fire pit.
- `screenshots/3-end.jpg` — the rescue: the signal fire lit, smoke rising, and the ship on the
  horizon at sunset.

## Layout

- `main.ts` — the program that hands the game in (copies `game/` and `screenshots/`, writes
  `dossier.json` with the vendored make.fun library).
- `serve.ts` — a tiny static server for local play.
- `game/index.html` — the page and its canvas.
- `game/src/config.js` — every tuning number, colour and layout.
- `game/src/random.js` — the seeded random generator.
- `game/src/world.js` — the island's rules: hotspots, inventory, dialogue, sun, win and lose.
- `game/src/input.js` — pointer and keyboard input.
- `game/src/render.js` — the painted island, the HUD, the dialogue box and the inventory.
- `game/src/shots.js` — the three screenshot scenes.
- `game/src/main.js` — boot and the one loop.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
