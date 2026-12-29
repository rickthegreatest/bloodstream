# BLOODSTREAM

A tower defense inside a human body. Invaders ride the bloodstream towards the heart; the immune
cells you grow along the vessels are all that stands in the way. Only cells fight: there are no
powers and nothing to click on in a fight. The heartbeat drives the blood, the cells and the music.

Every line of the game is [Blood](https://blood-lang.org): simulation, renderer, lettering,
synthesiser, icon, window handling. No shaders, no game engine, no images, no sound files. It
talks to macOS itself for the window, the mouse and the speakers.

## Play

Build it (below), then double-click `Bloodstream.app`. It needs a Mac.

| | |
|---|---|
| 1 to 8, or click a card | pick a cell, then click in the tissue near the stream |
| click a cell | open its panel |
| U, I, O | the choices in that panel: grow, pick a path, fuse |
| T | whom it attacks: first, last, strongest, closest, weak to it |
| X | sell (all your energy back if it has not attacked yet) |
| Enter | send the next wave (early gives extra energy) |
| Space | freeze time; you can keep building |
| Tab | 1x, 2x, 4x speed |
| B | the cell book: every match and every fusion |
| P / M / F | pause / sound / full screen |
| right click, Esc | put the cell back |

## Rules worth knowing

- **Shapes.** Neutrophil and macrophage beat bacteria (triangle), B cell and killer T beat viruses
  (hexagon), platelet and mast cell beat parasites (square): 50% more damage. Each pair is 30%
  weaker against one other shape. Nothing is ever immune.
- **Paths.** The last growth step is a choice between two, and it is final.
- **Fusing.** Two fully grown cells of different kinds that stand together can fuse into one of
  fifteen new cells. It keeps the better match of both.
- **Savings.** Unspent energy pays 3% after every wave, up to 45. Marrow pays every wave too.
- **Memory.** After waves 3, 7, 11 and 15 you choose one of three lasting bonuses.
- **Endless.** After wave 20 you can keep your defence and see how far it holds.

## Build

With Blood 0.0.26 installed:

    export PATH="$HOME/.blood/bin:$PATH"
    blood build bloodstream.main --release -o bloodstream-dev
    ./bloodstream-dev pack bloodstream-dev Bloodstream.app
    codesign --force -s - Bloodstream.app

`blood test src/game_tests.blood --release` and the other `src/*_tests.blood` files check the
rules, the buttons, the sound, the pacing and the difficulty.
