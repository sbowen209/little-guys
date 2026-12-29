# START HERE: the Swamp, big pass

> **All of this is done, and it is live.** Where it stands and what comes next: `docs/swamp/HANDOVER.md`. Read that first. The limits in section 1 below still hold.

Written 29 December 2026 for a Claude session that knows nothing about this project yet. Everything you need is in this folder.

**The job, in two parts:**
1. **Make the Swamp look like the friend's Roll20 maps.** The owner does not like how it looks now. This comes first and matters most.
2. **Then keep building**: steps 4 to 8 of `docs/swamp/PLAN.md`, one after the other.

**The owner is asleep and wants the whole usage window used.** So work through this from top to bottom without waiting for an answer.

## The prompt to paste

> Read START-HERE.md in this folder and carry it out from top to bottom. I'm asleep: don't wait for answers, make the sensible choice and write it in docs/swamp/MORNING.md. Commit after every piece, and keep going until the plan is finished or the usage runs out.

If a session stops halfway, open this folder again and paste the same prompt. `docs/swamp/MORNING.md` says where it was.

---

## 1. How to work tonight

**What the owner said** (29 December): improve the current setup, then keep going through the steps "with full authority to keep building on the GitHub project".

- **Do not wait.** Where something is open, take the default given here or in `PLAN.md`, write it down in `MORNING.md`, and go on. If something is still stuck after three honest tries, write down what you tried and move to the next piece.
- **Commit after every piece that works**, on branch `feat/swamp`, and push that branch (`git push -u origin feat/swamp`). The repo belongs to the GitHub account `sbowen209`: check with `gh auth status`, and if another account is active, `gh auth switch -u sbowen209`, push, and switch back. If it is still refused, note it and carry on with local commits. Never force-push, and do not merge into `main`.
- **Keep `docs/swamp/MORNING.md` up to date** as you go. Create it first, with: where I am now, what is done, choices I made for you, what did not work, what to look at first. Short and plain. The owner reads it with breakfast.
- **Order beats completeness.** One screen that looks great is worth more than five that are half done. But do not polish one thing for hours either: each phase below says when it is done.

**Limits that stay, whatever else happens:**
- **Do not touch the pets, the Squad Battler or racing**: nothing in `src/Pets`, `src/SquadBattler`, `src/Racing`, nor their pictures. `src/Adventure` imports nothing from them, and a test checks that.
- **Do not use Chrome or Roll20.** The owner said so. Everything that was needed from there is saved in `roll20-art.local/`.
- **The repo is public.** No keys, passwords, names or other personal details in code, notes or commit messages. `.env` and `roll20-art.local/` stay out of git.
- **Do not change the Supabase project or its data.** The Squad Battler's shared save is in it and is in use. Do not finish Squad Battler fights in the dev version either: they count.
- **Never run `npm run deploy`.** It replaces the whole live site.
- `sharp` is blocked by Windows on this computer. Do not work around that: use Python with Pillow, as `src/Adventure/tools/small_art.py` does.

**Running and looking**
- `npm run dev`, then http://localhost:5173/little-guys/#adventure (the `/little-guys/` part matters).
- Tests, one second: `node --test src/Adventure/tests/*.test.mjs`. Lint: `npx eslint src/Adventure`. Build: `npx vite build`.
- **Look at every screen you change**, at 1440x900, 390x844 and 844x390, in the built-in browser. Never call something good without having seen it.
- Runs are kept in `localStorage` (`adventure_run_v2`), so you can put yourself in any zone or fight by writing one there and reloading. `roll20-art.local/_mockups/sweep.js` shows many states next to each other and freezes fight scenes. Read its first lines. It looks for the class names of today, so change it along with the screens.

---

## 2. What is wrong now

In the owner's words: it "doesn't look enough like the aesthetic that my friend has on his maps", "the battle screen doesn't look very good", "it looks too cutesy in some parts", "the rolls don't look good", and "when you're selecting the events and you're randomizing, that all doesn't look very good".

The reason, screen by screen:

| Now | Why it fails |
|---|---|
| You stand in a side view: lollipop trees, round clouds, a sun, flat cartoon hills (`ui/Scene.jsx`, `ui/scenery.js`) | None of it is his. His world is a painted map seen from above. The drawn trees next to his detailed art look like a children's app |
| His maps are thumbnails in a brown box at the side | The best thing he made is the smallest thing on the screen |
| Fights happen in that same cartoon field | He stages fights in a dark, glowing, painted cave. We have that picture and never used it |
| Rolls are two blue and red tubes | They look like a chart. No weight, no dice, no tension |
| Fight, Explore, Treasure: a flat picture swaps every 85 ms, then stops | It flickers. Nothing moves through space, nothing lands |
| Yellow buttons, cream cards, white pills, fat outlined Georgia letters | Taken from the Pet Battler. They fight with his bronze, leather and gold |
| Everything breathes, pops and bounces. The other heroes stand watching in a row | The cute part. His creatures are menacing |

An earlier note says to take a lot from the Pet Battler, because the friend likes it. **What the owner says now goes first.** Keep from the Pet Battler only how it plays: fights that run by themselves, speeds, clear blows, nothing covering a face. Not its look.

---

## 3. His style, from his own pages

**Look at these before you design anything**, all in `roll20-art.local/_reference/`:

| File | What to see in it |
|---|---|
| `3A-swamp.png`, `3A-cleared-red-x.png` | The Swamp zone, before and after a win |
| `3B-lake.png` | The lake: waterfall on a mossy cliff, a huge fish under the water |
| `2C-poison-plus30.png`, `3C-poison-sigil-clear.png` | Poison: violet pools, smoking buds, a special badge filling the corner |
| `5B-woods-brambles.png` | Woods: a mountain of brambles in the middle |
| `2A-beaten-enemy-red-x-full-clear.png` | A beaten enemy, large on the map with a red X through it |
| `temple.png`, `start-clearing.png`, `start-with-party-buffs.png` | The two ends of the climb |
| **`fight-scene-with-fighters.png`**, `fight-scene-empty.png` | **How he stages a fight** |
| `badges.png`, `sw_badges.png` | His badges. This is the interface style |
| `haul-rows.png`, `hearts-and-1A-enemies.png` | Loot in rows, crystal hearts, enemies lined up beside a zone |
| `sw_terrain.png`, `sw_plants.png` | Every piece of his maps with its number |

### What makes it his
1. **Seen from above and slightly from the front**, like a classic role-playing map. The ground fills the picture to its edges. There is no horizon and no sky.
2. **One dense, dark grass** under everything (`terrain/172.jpg`), about `#246402`. Deep and rich, not lime.
3. **Trees are round and leafy with orange roots, and throw a hard black shadow** to the lower right (`terrain/148`, `143`, `017`). Those shadows do most of the work: they make the map look solid.
4. **Water shows through holes in the grass.** The grass plate has the shape cut out, and a painted water texture (`terrain/005.png`) lies under it. Swamp water is mint, about `#61da88`. Poison is violet, about `#8b92cf`. The lake is teal, about `#6fc0af`.
5. **Glowing colours in small places only**: neon green and violet ferns, red aloes, orange thistles, crystal buds with purple smoke. Everything around them is dark green, so they shine.
6. **Brambles are real masses**, dozens overlapping, dark violet, up to a third of the map.
7. **Creatures are detailed paintings**, set on the map like tokens. Big, sharp and serious.
8. **Badges are bronze.** A worn, thick ring with four small gems at the compass points, a cracked leather field in one colour, and pale gold letters with a dark carved edge. Red is fight, blue is explore, green is treasure, violet is EXP, slate is clear, gold is full clear. Special ones have a braided ring.
9. **He marks things by putting something on the map**: a huge badge in the corner, a red X over a beaten enemy or lost loot. No boxes, no captions.
10. **Fights are in another world**: a cave with a glowing tree, mist, teal shadows, warm light, reflections in dark water. The fighters stand on it in loose groups, facing each other.

**Three words to test every screen against: dark, rich, carved.** If it looks soft, flat, round or bouncy, it is wrong.

---

## 4. What you have

`roll20-art.local/` is on this computer only and is ignored by git.

- `index.csv`: all pictures with number, name, size and where he uses them. Full-size originals are in `terrain`, `plants`, `badges`, `enemies`, `creatures-other`, `characters`, `heroes`, `items`.
- **`_layout/zones.json`: exactly where every piece lies on all 17 maps.** Per zone (`start`, `1A` to `5C`, `goal`) a list from bottom to top: `{file, x, y, w, h, rot, flipX, flipY}`. A zone is 700 by 490. `x` and `y` are the middle of the piece. **So you can rebuild his maps from real, separate sprites and bring them to life.**
- `_zones/*.webp`: the same maps flattened, 1400 by 980.
- `terrain/271.png`: **the painted fight scene**, 1600 by 900.
- `_tools/zones.py`: how the flat maps were made. It has the colours he put over water and smoke, which are not in the pictures: Swamp water `rgb(86,222,140)` at 62% and smoke `rgb(10,150,70)` at 75%. Poison water `rgb(150,140,232)` at 72% and smoke `rgb(120,30,190)` at 75%. The start has mint on the left half and violet on the right. Woods, lake and temple have none.

What each piece is: `005` water, `172` grass, `149`, `151`, `152`, `156`, `169`, `171`, `173`, `219` to `222` grass with holes for water, `148` dark tree, `143` and `017` lighter trees, `155` brambles, `146` and `145` green and violet fern, `009` aloe, `144` thistle, `147` crystal bud, `150` petal beast, `018` smoke, `012` mist, `007` roots, `010` stone wall, `011` paving, `040` waterfall, `047` mossy cliff. Check `sw_terrain.png` when in doubt.

**Code** (`src/Adventure`): `data` has numbers from the sheet, `rules` decides everything, `save` stores the run, `ui` shows it. **Rules and data are right and tested. Part 1 changes only `ui`, its pictures and its tests.**
- `ui/useClimb.js` runs the show: it takes the result from the rules first and stores it, then plays `moment`s. Keep that. A refresh must not undo a bad roll.
- `ui/scenes.js` cuts a round into scenes with their times. Keep the idea, change the times where needed.
- `ui/words.js` has all texts, `ui/looks.js` the colour and icon of all 19 abilities, `ui/art.js` the picture paths.
- To replace: `ui/Scene.jsx`, `ui/scenery.js`, `ui/scene.css`, most of `ui/base.css`, `climb.css`, `fight.css`, and the look of `Fight.jsx`, `FightParts.jsx`, `Climb.jsx`, `Board.jsx`, `HeroPick.jsx`, `Ending.jsx`, `Parts.jsx`.

---

## 5. Part 1: the look

**The idea in one line: his map, alive.** You are on his map, not next to it. The camera moves over one big board, badges are heavy pieces of metal that get thrown onto it, and a fight takes you down into the glowing cave.

This direction is a proposal, not something the owner has approved piece by piece. If you find something that looks more like the references, do that.

### Phase 1: the pieces (art and kit)
**Sprites.** Extend `small_art.py` so it also exports, from the originals: every piece used in `zones.json` as its own WebP with transparency at twice the size it is used, the grass plates, the water, all 36 badges at 512 px, and the fight scene. Generate `src/Adventure/data/maps.js` (or a JSON) from `zones.json`, with short names in place of file paths, so the repo does not depend on the local folder.

**A drawn kit in his badge style**, as SVG, in `ui/kit/`:
- `Medallion`: bronze ring, four gems, leather field, any colour, with a plain and a braided ring. It must be able to stand next to a real badge without looking fake. Hold them side by side and compare.
- `Plaque`: the same bronze and leather as a wide bar, which stretches. It replaces every button, card and pill.
- `Frame`: a thin bronze edge with gems in the corners, for panels on dark leather.
- `Carved` letters: pale gold to amber from top to bottom, a dark edge, a small light from above. Not a fat cartoon outline.
- `RedX`: two rough brush strokes, as in his pages.

For worn metal and cracked leather, use gradients plus noise and light (`feTurbulence`, `feDiffuseLighting`). These filters are slow when they move, so draw such a texture once, save it as WebP, and use that.

**Letters.** His badges use a flared, slightly medieval capital. Georgia is wrong here. Compare free fonts with an open licence such as Almendra SC, Metamorphous and Cinzel next to a real badge, pick one, and host it in the repo with its licence. Use it for titles, numbers and buttons, and a plain readable font for longer text.

**Colours**: take them from his pictures. Grass `#246402`, tree shadow near black, bronze `#8b6033` to `#bc9565`, letters `#edcc9d`, fields red `#9a0c09`, blue `#0b3777`, green `#275514`, violet `#512363`, slate `#4a515a`, full clear `#dc9e04`.

*Done when*: a test page shows the kit next to his real badges, and at a glance you cannot tell which are his.

### Phase 2: a living zone
`ui/ZoneMap.jsx` draws one zone from the layout, as layers. From bottom to top: water, grass plate with holes, things on the ground, shadows, plants, trees, smoke and mist, light.

- **Water moves**: two copies of the texture sliding slowly against each other, a soft light line along the shore, a ring now and then.
- **Plants and leaves sway** a little from their foot, each at its own moment. Tree shadows stay put.
- **Smoke curls** up from the buds. **Mist** drifts over the ground. Motes of light float, few and small.
- **3B**: the waterfall falls, foam at its foot, and the great fish glides slowly under the surface.
- **5B**: the bramble mountain creeps, barely.
- **The hero stands on the map** as a token, with a black shadow thrown the same way as the trees, and hides behind a tree when it stands lower.
- **Light by level** with one colour layer over everything: clear green on level 1, and deeper, colder and mistier up to level 5. Always readable. The temple gets warm light on the stones.
- **It fills the screen.** The zone is 10 by 7. On a wide screen the grass goes on past the edge with more of his trees and dark corners. On a phone the camera shows part of it and follows the hero. No white, no box around it.

Performance: a zone has 27 to 56 pieces. Move only `transform` and `opacity`, group what moves together, and stop everything that is off screen. If a canvas turns out smoother, use one. It must run well on a phone, and with "reduce motion" on, it stands still.

*Done when*: all 17 places, next to their file in `_reference` or `_zones`, are clearly the same map, only alive.

### Phase 3: one board, one camera
- **The board is the world**: all 17 zones in his order, the temple on top and the clearing below, on dark, wet forest floor with roots and mist between them. Not white, not a wooden box.
- **The climb screen is the camera close to your zone.** Moving on is a flight: it pulls back until you see where you are, your token hops to the next zone, and it dives in again. About 1.4 seconds, and a tap skips it.
- **A map button** pulls the camera out to the whole board, and you can look around. On a phone too, in place of the pop-up.
- **Zones you have not reached** lie in deep mist and shadow. The mist tears open when you arrive.
- **His way of keeping track**: the three small badges in the top corner of the zone, which slide to the other side when they are done. The three enemies of a zone stand beside it. **A beaten enemy lies large on the map with a red X.** CLEAR or FULL CLEAR is slammed into the corner, big, and stays there.
- Zones that are far away can be the flat pictures. Only the one you are in needs to live.

*Done when*: a full climb feels like one trip over one map, with no page changes except going into a fight.

### Phase 4: Fight, Explore or Treasure
This is the heart of the game, and the owner called it out. It has to feel like throwing something heavy.

1. **Gather** (0.3 s): the badges that lie in the corner lift off the map. Their shadows shrink and drift apart from them.
2. **Throw** (0.9 s): they fly to the middle and become one thick bronze coin tumbling in 3D, with a real edge, red, blue and green faces flashing past. It climbs towards you, blurs at its fastest, and light runs over the metal.
3. **Slow** (0.4 s): it comes down, and the last two or three turns can be read. This is where the tension is: you see Explore go by, then Fight, and then...
4. **Land** (0.25 s): it slams flat into the grass. Dust and torn grass fly, a ring runs through the plants, the map shakes once, and the zone takes on its colour for a moment.
5. **Settle** (0.4 s): it rocks and lies still, glowing at the rim. The other two slide back to their corner.
6. **Into it**: Fight cracks the ground and the camera drops into the cave. Explore unrolls the map from the badge. Treasure opens the chest.

The rules have decided before the throw, so the coin only plays towards the result. Never let it show one thing and land on another. A tap finishes it at once. From the third roll on it may go a third faster.

Do rolls for **which zone** (three paths light up, and one stays lit), **which enemy** (the three beside the zone, the light jumps and one steps forward) and **which find** in the same language. No flickering pictures anywhere.

*Done when*: you want to press Roll again just to see it. Look at it frame by frame, stopped at 8 moments. Each frame must look good on its own.

### Phase 5: the fight, in the cave
- **His painted scene is the place for every fight.** Cut `271.png` into about four depths by hand-made masks: cave and light at the back, village and tree, the banks, and the dark water with boats in front. Move them slightly against each other. If the cutting shows, leave it whole and move the camera slowly over it.
- **Bring it to life**: light beams breathe from the glowing crystals, spores float up, the reflection in the water shimmers, the teal lamps pulse, and thin mist passes in front.
- **Not the same fifteen times**: tint and crop it by zone. Swamp is greener with a mint glow, Woods is darker with his brambles growing in from the edges, Poison is violet with smoke, the lake is teal. Level 5 is nearly night, with only the crystal burning.
- **The fighters are the stars.** Large, hero on the left and enemy on the right, on the near bank, half as tall as the screen or more. A dark contact shadow, a faint reflection in the water, light from the crystal on their edges, and slightly darker at the feet, so they belong in the picture. The background is a little darker and softer behind them.
- **Menace, not charm.** No squashing, popping or bouncing. They sway with weight, lean in before a blow and are thrown back by one. An enemy arrives out of the dark: first the outline and the eyes, then the light.
- **Remove**: the row of watching heroes, the red and blue versus bars, the yellow, the cream, the white pills.
- **Around it**: names in carved letters, his crystal hearts (`items/heart`), Power in a small medallion, and the ability as a medallion with its text on a dark leather plaque. Leave the middle free.

*Done when*: a still of any fight could hang next to `fight-scene-with-fighters.png`, and looks like the same game, only better lit.

### Phase 6: the rolls
Throw the tubes away. The proposal: **two war medallions**, made of the kit.

- Each side has a heavy bronze medallion, blue for you and red for the enemy, low in the middle between the fighters.
- **The ring is the measure.** It fills with light as the roll climbs, a full circle being that side's whole Power. The number stands in the field in large carved digits that turn like wheels, fast and blurred first, then one by one to a stop.
- **Yours lands first**, with a thud. A beat of silence. Then theirs, a little slower. That wait is the whole game.
- **They clash**: both ram together, sparks fly, the higher one drives through, and the lower one cracks, goes grey as his CLEAR badge and drops away. The winner's fighter strikes in the same moment, so it is one blow.
- **Close calls** (within about 5) grind against each other before one gives way. A roll in the top tenth burns. A 1 is a dull clank.
- **A crushing blow or thorns** is a notched red stretch on the ring, so you see it coming near.
- **Small dice** for abilities (d4, d6, d8, d20) are real dice, carved bone or bronze, which tumble and land in the same light. Not numbers in squares.
- At 2x and 4x it keeps the landing and the clash, and shortens the rest.

If medallions do not work after real tries, throw real 3D dice instead. Do not go back to bars.

*Done when*: with the sound off and no text, someone who does not know the game can tell who won and by how much.

### Phase 7: blows and abilities
All 19 abilities (`data/abilities.js`, `ui/looks.js`) get an effect made of **his things**, not coloured dots: poison is his green sludge, brambles are his brambles bursting from the ground, plague is his smoke, thorns are bramble spikes, regrowth is moss and light, burning blood sizzles, rising again is the green glow of the elemental.

Hits need weight: a stop of about 80 ms on contact, a streak of light, splinters, a short shake, and the crystal heart shatters and leaves a dark socket. Paint the ability icons as small medallions, with a picture in place of a line drawing. Big ones may take the whole screen for a second, dark, with the enemy lit from below.

*Done when*: each of the 19, frozen at its best moment, can be told apart without reading.

### Phase 8: the other pages
- **Choosing a hero**: the clearing map, with the five standing in it as in `start-with-party-buffs.png`. The chosen one steps forward into the light.
- **What you found**: things lie on the map or rise out of the badge, as large as his. Then they go to the haul.
- **The haul**: his rows of loot, on dark leather. Knocked out: **a red X is drawn over each piece, one after the other**, and over the hero, as he does.
- **The temple**: the black chest on the stones opens, warm light, the final treasure.
- **Going home, knocked out, menu, log**: all from the kit.

### Phase 9: the critical look
Take every screen at three sizes and put it next to the matching reference. For each, write down the three things that look worst, and fix them. **Do this whole round three times.** Ask each time:
- Would his friend say "that is my map"?
- Is anything soft, flat, round, cute or bouncy? Is there any yellow button, cream card or fat outline left?
- Do shadows all fall the same way? Do the pieces share one light?
- Can everything be read on a phone? Is a face covered? Does something overlap or get cut off?
- Does it run smoothly? Is the first load under about 2 MB, and are later pictures fetched before they are needed?

Then update the tests (keep: Hearts only change in a shown scene, nothing tells a roll before it lands, every ability is seen and unique, no reduced-motion problems), delete what is no longer used in `src/Adventure`, and rewrite "How it looks" in `docs/swamp/PLAN.md`. Save the best stills in `roll20-art.local/_shots/`.

---

## 6. Part 2: keep building

Now steps 4 to 8 of `docs/swamp/PLAN.md`, in the look you just made. All numbers and wording are in `docs/swamp/RULES.md`. `src/Adventure/data/finds.js` marks what is still missing with `later`. Test every rule before you show it, the way the existing tests do.

**Step 4, Explore and Treasure.** All 90 results of each, the zone passives, poison and toxic, traders, taming, seeds, the Final Treasure. Every result gets a small scene on the map with his art, and a real choice where the sheet has one. No text boxes with only an OK. *Done when* nothing is marked `later` any more, except what truly depends on a later step.

**Step 5, heroes and cycles.** The passives of 4.0, levels and Power, who is knocked out, and the haul of a whole cycle. All five get one run each. Measure the odds again with `node src/Adventure/tools/odds.mjs --save`.

**Step 6, the special badges.** 27 of them, one on each level. What they do is a guess (table in `PLAN.md`). Build the guesses, keep each in one place in `data`, so it is a one-line change. They land in the corner of the zone, huge, as on his board.

**Step 7, allies and fishing.** One ally per run, and the fishing hole on level 3 with its eight fish. The animal companions in `characters` and the fish in the lake are his.

**Step 8, difficulty, record book, going live.** Difficulty settings and a record book first. Then the Adventure card in the menu opens the new Swamp. Move the old draft out in **one commit of its own**, so it can be brought back, and first check with a search that nothing else uses its files.

Going live is the very last thing, and only if everything before it is done, tested and looked at. It gets **a folder of its own**, `swamp/`, on the `gh-pages` branch, the way "Publishing" in `docs/squad-battler-prototype/DECISIONS.md` describes for the Squad Battler: build with the base `/little-guys/swamp/`, check out `gh-pages` in a separate worktree with `core.autocrlf=false`, add only that folder, and check that no other file on that branch changes. If anything is unclear, stop there and leave it for the owner. The game is just as good on the branch.

### Open questions, and what to do meanwhile
The full list is in `PLAN.md` under "Questions for the owner and their friend". Take "my guess" from there. Besides that:

| Open | Do this |
|---|---|
| Fresh heroes or their level now | Their level now |
| What a level costs in EXP | Choose a simple rising table in one file in `data`, and mark it as a guess |
| One shared save, or one each | Keep it on the device, behind `save/`, so it can be swapped. A shared save needs the database, which stays untouched |
| Rules that can be read two ways | The reading in `PLAN.md`, "How step 1 reads the sheet" |
| Whether the friend is fine with the art being public | Answered on 29 December 2026: yes. The owner's yes to going live came the same day |

---

## 7. Before every commit

1. `node --test src/Adventure/tests/*.test.mjs`, `npx eslint src/Adventure`, `npx vite build`.
2. `git diff --stat -- src/Pets src/SquadBattler src/Racing` shows nothing.
3. No personal details, and nothing from `roll20-art.local`.
4. You have seen the change on the screen.

At the end of each part, also run the tests of racing (all 82 pass) and the Squad Battler. **Six Squad Battler tests failed before you came**, and that is not your doing: the lords' season, the tier list, three about moves and badges having a look (line endings on Windows), and "several of one pet in a team". `rules.test.mjs` there takes 3 to 4 minutes, so run it in the background.

## 8. If there is usage left at the end

Go round Phase 9 again: there is always a worst screen. After that: sound (off by default, made with Web Audio, no downloaded files), smoother camera, richer arrivals for each of the 20 enemies, and the balance from `docs/swamp/ODDS.md`, where some fights are nearly impossible. Write the balance down as advice. Do not change his numbers.
