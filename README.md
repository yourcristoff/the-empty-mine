# Pumpkin Hollow

Nine games for phone and laptop behind one start screen (`index.html`). `kit.css`/`kit.js` give every game the same buttons and menu, `basics.js` is the short welcome tutorial they all share, `guide.js` the longer tours. `clans/art.js` builds Lantern Clans in 3D. `lightfall/` is a 3D space colony with its own copy of three.js r170 (MIT); `moon/`, `parade/` and `clans/` are battle games. The first three were: a 3D kingdom (`kingdom.html`), a pixel sandbox (`pocket/`) and an older tap game (`mine/`). Nothing to build or install: open `index.html` through a web server.

- `core.js`: rules, prices, raids, goals and story lines
- `world.js`: 3D drawing (three.js)
- `game.js`: touch, panels, saving, sound
- `models.js`: packed 3D models, made by `pack.py`

Buildings: KayKit Medieval Hexagon Pack by Kay Lousberg (CC0), www.kaylousberg.com

## Without a signal
`sw.js` keeps a full copy of the games on the phone. It is made by `offline.py`: run it before every push. Font: Fredoka (SIL Open Font License 1.1). `three.min.js`: three.js r149 (MIT).

`god/` is Hand of Sky, a 3D god simulator (`world.js` draws the island, `powers.js` holds life and every power). The empty mine is archived: still playable, under Archive on the start screen.

`power/` is Overcharge, a first and third person powers sandbox in a wet night city (`world.js` city and light, `main.js` powers, physics and controls).

`bellfall/` is Bellfall, a side-view army battle game (`sim.js` rules, `data.js` fighters, lands and story, `plan.js` progress, `look.js` and `bodies.js` drawing). `.tests/bellbot.js` plays every battle by itself to check the balance.
