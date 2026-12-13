# saltbell-cove-fishing-edilson

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/alfarelbimaa/saltbell-cove-fishing-edilson/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/alfarelbimaa/saltbell-cove-fishing-edilson/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**Saltbell Cove — ring the bell, land the day.** A complete original
fishing game in the browser: three waters (Pier Shallows, Kelp Garden,
Deep Channel) with their own species, a cast you aim and charge, nibbles
that lie and a bell-ring bite you must strike, a tension fight where you
reel between runs and ease off before the line snaps, and every catch
counted in the creel, written in the catch log and priced at the dock
shop — where the day's worth buys a better rod, line, lure and creel.
Nine species from Glass Sardine to the legendary Saltbell Marlin, a sun
that moves from dawn to dusk (dawn and golden hour bite best), wind that
drifts your cast, a coin quota before dark, and sound synthesised live
with WebAudio — no audio files, no libraries, no network. Hold
**SPACE**/mouse to charge, release to cast, strike on the bite, hold to
reel; **1/2/3** change spot, **B** shop, **L** log, **P** pause,
**M** mute, **R** new day.

Layout: `game/` is the static game (`index.html`, `style.css`, and
`src/` modules with one job each — `config`, `random`, `audio`,
`world`, `render`, `main`); `screenshots/` holds four real renders
staged with the game's own `?shot=` positions; `main.ts` hands the
game in with the vendored `vendor/makefun-game.ts`.

## Run it

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080 in a desktop browser
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=3pzfwdbc&utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
