# Pumpkin Hollow

Twelve games for phone and laptop behind one start screen (`index.html`). `kit.css`/`kit.js` give every game the same buttons and menu, `basics.js` is the short welcome tutorial they all share, `guide.js` the longer tours. `clans/art.js` builds Lantern Clans in 3D. `lightfall/` is a 3D space colony with its own copy of three.js r170 (MIT); `moon/`, `parade/` and `clans/` are battle games. The first three were: a 3D kingdom (`kingdom.html`), a pixel sandbox (`pocket/`) and an older tap game (`mine/`). Nothing to build or install: open `index.html` through a web server.

- `core.js`: rules, prices, raids, goals and story lines
- `land.js`: ground, water, trees, sky, sun and weather, smoke, windows at night and the film look
- `body.js`: people and monsters
- `world.js`: the kingdom in 3D (buildings, carts, raids, camera)
- `walk.js`: walking and riding through the kingdom, the movie camera, falling stars, boss entrances
- `game.js`: touch, panels, saving, sound
- `models.js`: packed 3D models, made by `pack.py`

Buildings: KayKit Medieval Hexagon Pack by Kay Lousberg (CC0), www.kaylousberg.com

## Without a signal
`sw.js` keeps a full copy of the games on the phone. It is made by `offline.py`: run it before every push. Font: Fredoka (SIL Open Font License 1.1). `three.min.js`: three.js r149 (MIT).

`god/` is Hand of Sky, a 3D god simulator (`world.js` draws the island, `powers.js` holds life and every power). The planet around it: `planet.js` holds every other city as numbers (no drawing, runs in Node), `globe.js` draws the planet from space. Only the city you stand in is simulated person by person; `L.raise` in `life.js` builds a city the first time you visit it. `.tests/planet.js` checks all of this. The empty mine is archived: still playable, under Archive on the start screen.

`power/` is Overcharge, a first and third person powers sandbox in a wet night city (`main.js` you, camera, controls, menu and saving; `world.js` light and picture, `city.js` buildings, `things.js` cars and physics, `people.js` bodies, `life.js` crowds and traffic, `powers.js` the first ten powers, `more.js` ten more and the dragon, `care.js` hurt and healed people with Drain and Heal, `town.js` time, weather, umbrellas, ambulance, police and fire truck, `fx.js` light trails and chips, `nature.js` trees and ice, `dragon.js`, `ruin.js` falling buildings, `fight.js` fists, dodges and the style meter, `magic.js` spells, `beast.js` dog and wolf, `hero.js` the five heroes, `folk.js` talking, requests, friends and Kestrel, `run.js` the night run and its upgrades, `toys.js` the toy box, `foes.js`, `jobs.js` story, `trials.js` challenges and medals; they share `ctx.js`). `.tests/pow.js` plays every job, power and challenge, `.tests/powt.js` checks screens, touch, saves and offline.

`bellfall/` is Bellfall, a side-view army battle game (`sim.js` rules, `data.js` fighters, lands and story, `plan.js` progress, `look.js` and `bodies.js` drawing). `.tests/bellbot.js` plays every battle by itself to check the balance.

`pocket/light.js` lays sun, shadows, water, clouds and lamps over the pixel picture of Pocket World (WebGL 2; without it the plain picture stays). `.tests/kingdom.js` and `.tests/pocket.js` play the new parts of both games, `.tests/home.js` checks the start screen.

`ascend/` is Ascend, a cultivation action game (`main.js` you, ranks, breakthroughs, camps, saving; `foes.js` enemies; `lands.js` the worlds, add a new one there; `look.js` light and picture). It borrows bodies, sounds and the immortal arts from `power/` (`people.js`, `sound.js`, `dao.js`, `geo.js`), so test both after changing those. `.tests/ascend.js` takes pictures and has a robot that plays.

`thornlight/` is Thornlight, a lane defence game with living plants (`data.js` plants, machines, levels, story; `sim.js` rules, runs in Node; `geo.js` model builder, `flora.js` plants, `steel.js` machines, `hall.js` the five halls, `look.js` light and materials, `fx.js` smoke and sparks, `view.js` rules to picture). `.tests/thornbots.sh` plays every level for balance, `.tests/thorns.sh` checks it in a browser, `.tests/thorncards.js` draws `cards.jpg` again.

`city/` is Everline, a future city builder about roads and traffic (`maps.js` five maps as numbers, `sim.js` all rules, both run in Node; `look.js` light, sky, mirror and film look, `ground.js` land, streets, water, sky roads and trees, `build.js` homes, shops and offices, `special.js` placed buildings and the seven big projects, `geo.js` shape builder, `move.js` cars, trains, ships, drones and people, `fx.js` smoke, fire and rain, `sound.js` music, `main.js` controls and panels, `demo.js` the title city). `.tests/citybot.mjs` plays it by itself to check the balance, `.tests/city.js` checks it with real taps.
