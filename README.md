# Periodic Powder

A falling-sand game with all 118 elements, compounds and sci-fi materials. It runs offline as a Windows program or as a single HTML page.

## Layout

- `game/`: the game's source. `game.tmpl.js` is the core, `phys.js` motion, pressure and solid pieces, `pull.js` the pull every grain has on every other, `soft.js` pieces that bend and tear, `electro.js` semiconductors and EMP, `warmth.js` heat control, `collide.js` fusion, heavy hydrogen, pads and beam collisions, `fun.js` the Game of Life, the virus, energy shields and firework stars, `daily.js` clay, wax, sponge, soap and resin, `gel.js` ballistics gel and what gets into it, `wild.js` the made-up explosives, `chem.js` formulas and balanced reactions, `water.js` water soaking and weight on walls, `fluid.js` and `rust/fluid.rs` moving liquids (every grain has its own speed), `texture.js` the surfaces of solids, `flow.js` moving air, `particles.js` subatomic particles, `weather.js` clouds, lightning, fire, plants, plasma, magnets and mushroom clouds, `gl.js` the shader looks, `builds.js` the ready-made contraptions.
- `app/`: the Windows program and its updater.
- `update/`: what installed copies download. `latest.json` is signed.
- `tools/`, `tests/`: build scripts and checks.

## Releasing a game update

1. Raise `version` in `app/package.json`.
2. `python3 tools/build.py`
3. `node tools/publish.js path/to/private-key.pem`
4. Commit and push to `main`. Installed copies download it at their next start and use it the start after that.

The private key is not in this repository. New materials must go at the end of the material list, because saves store materials by number.

Changes to `main.js`, `update.js` or Electron need a full download: raise `SHELL` in `app/update.js` as well if the game cannot do without the change, then make a new zip with `tools/package.py`.

From 2.63.0 the program lets the page share memory between processor cores. The game checks for that itself and runs on one core without it, so `SHELL` stayed at 1. `rust/par.rs` shares the work out; the result is the same to the last bit whoever does it (`tests/n61.js`).

Fonts: Barlow and Barlow Semi Condensed, SIL Open Font License (`game/fonts/LICENSE`).
