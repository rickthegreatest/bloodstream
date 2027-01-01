# BLOODSTREAM

**A bloody tower defense, written in Blood.**

[![From the trailer: immune cells swallow, snare and skewer the invaders in the veins of the lungs](docs/trailer.webp)](https://github.com/rickthegreatest/bloodstream/releases/latest/download/bloodstream.mp4)

**[Play it in your browser](https://rickthegreatest.github.io/bloodstream/)** ·
**[Watch the trailer](https://github.com/rickthegreatest/bloodstream/releases/latest/download/bloodstream.mp4)** (94 seconds, with sound) ·
**[Download for Mac](https://github.com/rickthegreatest/bloodstream/releases/latest/download/Bloodstream.zip)**

A tower defense inside a human body. Invaders ride the bloodstream towards the heart; the immune
cells you grow along the vessels are all that stands in the way. Only cells fight: there are no
powers and nothing to click on in a fight. The heartbeat drives the blood, the cells and the music.

Every line of the game is [Blood](https://blood-lang.org): simulation, renderer, lettering,
synthesiser, icon, window handling. No shaders, no game engine, no images, no sound files. It
talks to macOS itself for the window, the mouse and the speakers. In a browser the very same program
runs; only the [shell around it](docs/play.js), which passes on the mouse, the keys, the pixels and the
sound, is JavaScript.

The trailer is Blood too: [the game films itself](src/film.blood). Camera, focus, titles and music
are all in there, on one heartbeat from start to end, and every scene washes into the next. The
pictures on this page are frames it saved. Only packing them into a video file is done by another
program.

| | |
|---|---|
| ![The Cut: the last wave comes in through the veins of an arm, with the tumour behind it](docs/cut.jpg) | ![The Lungs: ninety viruses at once, and a pair of blood flukes](docs/lungs.jpg) |
| ![The Heart: one fused cell hits the tumour from the other side of the chest, and others in the same blow](docs/heart.jpg) | ![The cell book, with all sixty fused cells](docs/cell-book.jpg) |

## How real is it?

The heart is a 3D model, sculpted in Blood. When a level opens, the model itself is moved through
sixteen moments of a heartbeat and lit anew in each; in play they flow into each other. It follows
measurements in healthy people where they exist, and the tests hold it to them:

- **The beat.** Ventricles, a rest, then the atria: the timing and the way of the valves were followed
  through [an MRI scan of a beating heart](https://commons.wikimedia.org/wiki/File:4-CH_cine_normal.gif)
  (by Doregan, CC BY-SA 4.0). The heart pumps mostly by pulling its valves towards the tip, about
  [14 to 16 mm on the left](https://portal.research.lu.se/en/publications/atrioventricular-plane-displacement-is-the-major-contributor-to-l/)
  and [23 to 24 mm on the right](https://iris.cnr.it/handle/20.500.14243/424021),
  [down, to the left and forwards](https://pubmed.ncbi.nlm.nih.gov/16524092/). Tip and base
  [wring in opposite ways](https://pmc.ncbi.nlm.nih.gov/articles/PMC4310464).
- **The volumes.** The whole heart [shrinks by only some 8%](https://www.scilit.net/publications/8b3b04409c8dc51550aca1fb1bafcce2),
  because the atria fill while the ventricles empty. The right atrium
  [lets go of 56% of its blood](https://pmc.ncbi.nlm.nih.gov/articles/PMC5056480/), and the artery to the
  lungs [grows by some 42% in cross-section](https://pmc.ncbi.nlm.nih.gov/articles/PMC4778312/).
- **The blood.** It enters in [two surges, of about 46 and 27 cm/s, with a little flowing back](https://pubmed.ncbi.nlm.nih.gov/3668102/).
  Blood from the body is dark; [blood from the lungs](https://my.clevelandclinic.org/health/body/23242-pulmonary-veins) is bright.
- **The veins.** The Cut is an arm: the cephalic vein up the thumb side, at the elbow
  [the median cubital vein](https://en.wikipedia.org/wiki/Median_cubital_vein) crossing to
  [the basilic vein](https://www.ncbi.nlm.nih.gov/books/NBK546676/), and the two meeting again near the
  armpit. In The Lungs the veins of the upper and middle lobe
  [only ever join](https://radiopaedia.org/articles/pulmonary-vein?lang=us), into one that leaves for
  the heart. In The Heart the [veins of both sides](https://en.wikipedia.org/wiki/Brachiocephalic_vein)
  meet above it in the superior vena cava, the inferior vena cava comes from below, and a vein of the
  left lung from the side. In all of them blood runs towards the heart.
- **The valves.** Arm veins have them: two flaps that let blood through to the heart and not back. They
  keep the rhythm [filmed in twenty people](https://pubmed.ncbi.nlm.nih.gov/14603200/): 0.27 s opening,
  0.65 s open, 0.41 s closing, 0.45 s shut. A shut valve holds up blood and invaders alike. Open flaps
  do not touch the wall: they [leave about two thirds of the vein](https://phlebolymphology.org/?p=2111),
  the blood shoots between them, and a smaller part of it swirls through the pocket behind each flap.

Everyone in the fight exists too, and much of what they do in the game has been seen for real:

- **Platelets** do more than clot: they [kill malaria inside red cells](https://europepmc.org/article/MED/19197068),
  and in mice [trypanosomes](https://europepmc.org/article/MED/10910715). Here they beat parasites.
- **Neutrophils** [swarm](https://europepmc.org/article/MED/23708969) to where a cell dies, and together with
  platelets they [catch bacteria in nets](https://europepmc.org/article/MED/17384648).
- **Marrow** [makes far more white cells](https://europepmc.org/article/MED/24751955) when an infection gets out of
  hand, and [stores energy as fat](https://openstax.org/books/anatomy-and-physiology-2e/pages/6-1-the-functions-of-the-skeletal-system).
- **Lymph nodes** [swell during an infection](https://corporate.dukehealth.org/news/understanding-how-lymph-nodes-respond-infection-may-redefine-how-immune-system-functions).
  They lie where they lie [in an arm](https://theodora.com/anatomy/the_lymphatics_of_the_upper_extremity.html) and
  [in a chest](https://theodora.com/anatomy/the_lymphatic_vessels_of_the_thorax.html).
- **Fever** [helps the defence](https://europepmc.org/article/MED/25976513)
  [at a price in energy](https://europepmc.org/article/MED/30845977), and makes the heart beat
  [about 7 times a minute faster](https://pubmed.ncbi.nlm.nih.gov/31345594/) for every degree.
- **Measles** [wiped out 11 to 73%](https://europepmc.org/article/MED/31672891) of the antibodies that children
  had built up against other diseases. Here it makes you forget a card.
- **Trypanosomes** cause sleeping sickness, and in mice they
  [erase what B cells remember](https://europepmc.org/article/MED/18516300). Here your cells fall asleep.
- **Malaria** hides in red cells and makes them [stiff and sticky](https://europepmc.org/article/MED/22417683).
- **Fungus** grows in threads; [pieces break off and travel with the blood](https://europepmc.org/article/MED/17050430).
- **Blood flukes** [live in the vessels in pairs](https://www.cdc.gov/dpdx/schistosomiasis/index.html), for years,
  and lay [hundreds to thousands of eggs a day](https://europepmc.org/article/MED/24698483). Eggs that get stuck
  draw immune cells around them. Here they draw fire.
- **Staphylococci** build [a slime of sugars, protein and DNA](https://europepmc.org/article/MED/32792334), and let cells
  go from it to settle elsewhere. On a heart valve
  [that is life-threatening](https://www.msdmanuals.com/home/heart-and-blood-vessel-disorders/endocarditis/infective-endocarditis).
- **Tumour cells** do [travel through the blood in clusters](https://europepmc.org/article/MED/25171411), and tumours
  [can turn immune cells off](https://www.cancer.gov/about-cancer/treatment/types/immunotherapy).
- **Iron** is something the body [hides from invaders, and they have ways to steal it](https://europepmc.org/article/MED/20015678).

And where the game wins: two different immune cells do not fuse into a new one, and nothing in you shoots
lightning. A tumour is no virus; it counts as one here because killer T cells fight both. Measles does melt
cells together into giant ones, but we found no report of those drifting through the blood. Real veins
bend far less, a pulse crosses the body far quicker, blood holds far more red cells, and valves do not
hold invaders up that long.

## Play

[In your browser](https://rickthegreatest.github.io/bloodstream/): a recent Chrome, Edge, Safari or Firefox,
on a computer with a mouse. It keeps your runs in that browser, and picks a size of picture your computer
can keep up with.

Or as an app, always at full sharpness. [Download it](https://github.com/rickthegreatest/bloodstream/releases/latest/download/Bloodstream.zip),
unzip it and open `Bloodstream.app`. It needs a Mac with Apple silicon and macOS 15 or newer.

The app is not signed with an Apple developer account, so macOS stops it the first time. Close that
message, go to System Settings > Privacy & Security, scroll down and choose Open Anyway. Or build it
yourself (below); then there is no message.

| | |
|---|---|
| 1 to 8, or click a card | pick a cell, then click in the tissue near the stream |
| click a cell | open its panel |
| U, I, O | the choices in that panel: grow, pick a path, fuse, ripen |
| T | whom it attacks: first, last, strongest, closest, weak to it |
| X | sell (all your energy back until the next wave starts, three quarters after that) |
| Enter | send the next wave (early gives extra energy, and a fever) |
| Space | freeze time; you can keep building |
| Tab | 1x, 2x, 4x speed |
| 1, 2, 3 at the cards | take one; 4 deals three others, 5 takes energy instead |
| B | the book: your cells, all sixty fused ones, the feats, every invader |
| P / M / F | pause / sound / full screen |
| right click, Esc | put the cell back |

## Rules worth knowing

- **No two runs are the same.** Twenty waves are drawn anew each time, with one of three bosses halfway
  and the tumour at the end. Point at the bar at the top to see what is on its way. Each boss asks for
  another answer: biofilm grows its slime back, flukes split in two, and measles that gets through makes you
  forget the card you took last.
- **Arrows.** Between waves, gold arrows in a vein show where the next one comes in. Red ones warn of
  a new way in, two waves ahead.
- **Valves.** In The Cut they keep shutting, and invaders bunch up behind them: a good place for a cell.
- **Shapes.** Neutrophil and macrophage beat bacteria (triangle), B cell and killer T beat viruses
  (hexagon), platelet and mast cell beat parasites (square): 50% more damage. Each pair is 30%
  weaker against one other shape. Nothing is ever immune.
- **Paths.** The last growth step is a choice between two, and it is final. It also decides what the
  cell will bring along when it fuses.
- **Fusing.** Put two different cells right beside each other and grow both to three dots. A gold
  plus appears between them: click it, and the two become one new cell, with the better match of both.
  There are sixty: every pair can make four, by the path each of the two had taken. With several
  partners you pick one; a cell fuses only once. The book keeps count of the ones you have made.
- **Ripening.** A fused cell goes on growing for as long as you can pay for it: each time 20% harder, 20%
  faster or 20% further, as you choose. Over a whole run the three are worth about the same, but not to
  every cell. Beads beside it show what it chose.
- **Lymph nodes.** Three are swollen in every run, each time in other places. A cell beside one hits 30%
  harder, acts 25% faster or reaches 20% further; the word beside it tells which.
- **Fever.** Calling a wave early pays, but it heats the body. Every degree adds 7 heartbeats a minute, so
  all cells act faster, and gives 8% more energy for kills and 50% more score. It cools down by
  itself. From 39 degrees on, you lose twice as many lives.
- **Savings.** Unspent energy pays 3% after every wave, up to 45. Marrow pays every wave too.
- **Memory.** After every second wave you choose one of three cards that last until the end, pay for three
  others, or take energy instead. Such a wave has to be beaten before you can call the next. A boss leaves
  rare cards. There are 34; twelve have to be earned.
- **Iron thieves.** Golden bacteria that cost no lives. Catch them before they get away with their energy.

## One more run

- **Strains.** Each level has eight. Holding one opens the next, and with all three hearts the one after
  it as well. Every strain adds a rule to those before it: mutants, giants, fewer lives, faster
  swimmers, invaders that resist what killed them, hardly any rest, and bosses in pairs.
- **Feats.** Twelve of them, each opening a new card: another way to play, not more power.
- **Today's infection.** One run a day that is the same for everyone, for the highest score.
- **Endless.** After wave 20 you can keep your defence and see how far it holds.
- **Stop when you like.** A run you leave waits for you, from the last break between two waves.

## Build

You need a Mac with Apple silicon, [Blood](https://blood-lang.org) 0.0.30, and Xcode or its command line
tools (Clang 17 or newer):

    export PATH="$HOME/.blood/bin:$PATH"
    blood build bloodstream.main --release -o bloodstream-dev
    ./bloodstream-dev pack bloodstream-dev Bloodstream.app
    codesign --force -s - Bloodstream.app

For the browser it takes the linker `wasm-ld`, which comes with LLVM. After that, any web server can
serve the folder `docs`:

    BLOOD_WASM_LD=wasm-ld blood build bloodstream.web.root --target wasm32-unknown-unknown \
        --emit cdylib --release --opt=3 --lto=full -o docs/bloodstream.wasm

A web page gets no memory that its workers can share. So one copy of the program plays the game and lists
what there is to see, and a few others paint a part of every picture each ([how](src/relay.blood)). A test
holds them to the same pixels as the window.

`blood test src/game_tests.blood --release` and the other `src/*_tests.blood` files check the
rules, the buttons, the sound, the pacing and the difficulty. One of them
[pulls the plug](src/saves_tests.blood) before and after every step of saving, to see that nothing gets lost.

The difficulty was not guessed: robots with different habits play whole runs, each in less than a second,
and tell how it went. The arguments are level, habit, strain, first run and number of runs:

    blood build bloodstream.lab.main --release -o bloodstream-lab
    ./bloodstream-lab 0 1 1 1 20

`./bloodstream-lab strength` tells how long a few cells of each sort last by themselves. The tests use the
same robots to [keep the game fair](src/balance_tests.blood).

To film the trailer, let the game write its frames to an encoder and its sound to a file. Add
`quick` after the sound file for a small, fast version:

    ./bloodstream-dev film sound.pcm | ffmpeg -f rawvideo -pix_fmt bgra -s 1920x1080 -r 60 -i - silent.mp4
    ffmpeg -i silent.mp4 -f s16le -ar 48000 -ac 2 -i sound.pcm -c:v copy bloodstream.mp4

What changed between versions is in [CHANGELOG.md](CHANGELOG.md); to report a security problem, see
[SECURITY.md](SECURITY.md).

## Licence

[MIT](LICENSE)

The logo of Blood in the trailer belongs to the makers of [Blood](https://blood-lang.org). Its letters
are those of [Anton](https://github.com/googlefonts/AntonFont), under the SIL Open Font License.
