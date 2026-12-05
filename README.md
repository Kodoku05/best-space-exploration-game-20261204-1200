# best-space-exploration-game-20261204-1200
[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/Kodoku05/best-space-exploration-game-20261204-1200/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/Kodoku05/best-space-exploration-game-20261204-1200/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

FARLANTERN is an original space survey game: chart 14 worlds in three rings before a twelve-minute mission expires. Drift conserves fuel. Discover Ion Sails and a Deep Scanner, harvest minerals, and use two docks to extend your route through asteroid belts and solar storms. All art is procedural Canvas 2D; all audio is synthesized locally.

Run `node serve.ts --port 8901` and open `http://localhost:8901`.

WASD / arrows thrust; Shift boosts; Space scans; E harvests; X applies counterthrust to brake. Tab or a click on the minimap opens a route planner, where clicking sets a course. Click in space sets a waypoint; mouse wheel zooms. P / Esc pauses; M or the sound control mutes; R restarts. Coast into a green dock ring and hold still for 2.5 seconds to refuel and repair.

Build the local dossier with `MAKEFUN_OUTPUT_DIR=out node main.ts`. The deterministic `?selftest=1` autopilot runs the actual flight simulation for up to five simulated minutes. Screenshot checkpoints also use the live simulation. No runtime dependencies or external assets.

`node tools/verify.mjs` verifies free drift, braking, scanning, both upgrades, mineral collection, docking, asteroid damage, every ending, and screenshot checkpoints. The five-minute autopilot test completes 14/14 sites with 390 DATA, 120 cargo, and a score of 9425. Add `--browser` with a local Chromium debugging target on port 9223 to exercise launch, keyboard flight, pause, mute, chart planning, and restart.
