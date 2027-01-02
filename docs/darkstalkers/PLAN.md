# One Darkstalkers project: the plan

Written on 1 January 2027. **Step 1 of the order below is online since that day, and the short address leads there. The rest is not built yet.** The owner asked for one address with a menu, pets whose levels count in both games, one
database that can be cleared part by part, and one Codex. What they decided after that is in the next part. Everything else here is a proposal. The rule stays: make up no mechanics, ask first.

## What the owner decided (1 January 2027)

- **League fights give no EXP yet.** It comes from the Adventure, and from food. Build it so that the league can be switched on later.
- **Tamed swamp pets join the farm and can fight in the league.**
- **Pet Food gives pets EXP, and Mount Food gives mounts EXP.** How much is not decided.
- **The front page is four windows**, one for each game: version B of the mockup.
- **The address is `darkstalkers.pages.dev`**, free at Cloudflare. So the second public repository, which was fine too, is not needed.

## One home for everything (2 January 2027)

The owner: "a lot of the menus between all of the projects in the little guys project on GitHub are very unclear and sometimes redundant and not routed well", "the big things that I'm looking at are like the unit guide and the tier list. We want to try to fix those, combine them, streamline them", "I like things like differentiating tabs on the tier list", and "the sigils and runes are essentially the same thing. We call them sigils". **Online since the same day** ("Put it all live", commit a52e99c). It goes before what is written further down.

What was there more than once, and where it is now:

| It was in | Now |
|---|---|
| Two tier lists, and two unit guides with the five heroes in both | One of each, `src/Units`, with everybody in the same tabs on both: farm, Konga, variants, swamp, poachers, Dark Stalkers |
| Every pet a third time, on the rules page | Only in the unit guide. The rules link to it |
| The Codex, a page of links to those | Gone. **Tier list** and **Unit guide** are in the bar on top of every page, by name |
| "Tiers and units" at The Farm too | Gone from there, for the same reason |
| Past cycles and the best of all runs, at The Farm and in Records | Only in Records |
| The fishing log, at The Farm and in Records | Only at The Farm, next to "Go fishing" |
| Runes, and a list of Sigils in the store, with two counts | One page, **Sigils**, and one count, in the shared save |
| A link in small print from one free battle to the other | Two tabs on both: Coliseum and Swamp. The Adventure has "Free battle" on its bar as well |

- **Every page has one home, and Back leads there.** Before, Back and the gold line in the bar went by the last list you had looked at, so the tier list could say it was in Records.
- **Every unit has an address**, such as `#unit-swamp_dragon`, and so has every tab, and every page of Gil. Old addresses lead to the new ones (`OLD` in `src/Front/routes.js`).
- **On a unit's page** is all that was in either guide: the large portrait, its numbers, every move and every word explained, and why it is in its tier. Whoever it does best or worst against can be pressed.
- **Nothing was measured again, and no mark has changed.** Both lists were on one scale already. Ranks are still counted apart: pets among pets, variants among variants, the Adventure by itself.
- **What stays in two places on purpose**: "Saved fights" and "Past circuits" are in the menus of their games (the owner: every page of a game stays there) and in Records, which collects them. "Mounts" at The Farm leads to the stable in Mount Racing.
- **The old page of the Adventure alone** (`redux.html`) has no tier list any more. The copy that is online is not touched.

**Sigils**
- **The picture of every Sigil is the friend's rune stone** (the owner: "Don't use like the whole skull thingy"). Sigil Dust had that stone, so it has the same stone in pieces now. That picture is made from his (`dust` in `src/Adventure/tools/small_art.py`), and not confirmed.
- **The ten from before are added to the shared save once**, by `withSigils` in `src/Redux/rules/book.js`. With the Gul that Marinska brought home in cycle 4 that makes eleven: El, Eld, Nef, Ral, Amn, Dol, Lum, Fal, Gul, Ohm and Lo. The Gul was no longer in the store on 2 January. It is counted because the owner said it is another rune.
- On screen only what they make is still called a runeword, as in the friend's guide.

**Mine, and not confirmed**: that the word Codex is gone, where each page's one home is, and the names of the tabs.

## The idea

One farm, and four things to do with it.

| Place | What it is | What it is now |
|---|---|---|
| **Adventure** | Heroes and farm pets through the swamp | `src/Redux`, live at `/little-guys/redux/` |
| **Pet Battling** | The league, single fights, free battles | `src/SquadBattler`, live at `/little-guys/squad-battler/` |
| **Mount Racing** | Circuits and bets | `src/Racing`, live in two places |
| **Gil** | His character page | `src/views/CharacterSheet.jsx`, live at `/little-guys/` |

Three places belong to all of them:

- **The Farm**: every pet with its level, tamed ones too, the mounts, what is in store, the runes and the upgrades.
- **The Codex**: everybody there is, from heroes to poachers, on the same kind of page.
- **Records**: cycles, league matches, races, the fishing log, and saved fights to watch again.

## One address

- Everything in one build. Today there are four, 88 MB together, with many pictures in them more than once.
- The old addresses are to forward to the new one, so nobody is left on an old copy. Not done yet: first the owner looks at the new page online.
- `feat/swamp-redux` has everything that is in `main` and the newest racing, so it can become `main` without conflicts.

**The address is `darkstalkers.pages.dev`** (the owner). The others that were looked up on 1 January 2027, in case the name turns out to be taken. `darkstalkers.github.io` and the GitHub name `darkstalkers` belong to somebody else.

| Address | Looks free | What it takes |
|---|---|---|
| `darkstalkers.pages.dev` | Yes | A free Cloudflare account. At most 20,000 files, and we have a few hundred |
| `darkstalkers.vercel.app`, `.netlify.app`, `.web.app` | Yes | The same at Vercel, Netlify or Google |
| `darkstalkersgame.github.io`, `dstalkers.github.io` | Yes | A free GitHub organization with that name |
| `tinyurl.com/darkstalkersgame` | Yes | Only forwards, and the long address is what you see |
| `sbowen209.github.io/darkstalkers/` | Yes | A second repository |

Only trying to claim a name shows for certain that it is free.

**What a browser keeps belongs to the address**, so a page at the short one cannot read what the games kept at `sbowen209.github.io`. The short address was to forward at first, and to become the home after the database (step 4).
The owner wanted to see the short one in the address bar right away ("and not the other ugly one"), so since 1 January 2027:

- **`darkstalkers.pages.dev` shows the game itself.** A small script at Cloudflare (`hosting/darkstalkers.pages.dev/_worker.js`) fetches the page from GitHub Pages. So a new version only has to go to GitHub, as before. Everything asked for counts for Cloudflare's free plan, which takes 100,000 a day.
- **The long address leads to the short one.** That is only `/little-guys/darkstalkers/`. The old pages, `/redux/`, `/squad-battler/`, `/swamp/` and the main one, do not forward (the owner: "Not yet").
- **Saves move by one button** (`src/Front/Move.jsx`). The short address asks once, before anything else. It copies what the games kept in that browser, deletes nothing at the old address, and overwrites nothing at the new one. What is online needs no moving.
- **From then on a browser has two places**: what is played on the old pages stays there. The canon save, the league and the mounts are online, and the same on both.

It is the Pages project `darkstalkers` in the owner's personal Cloudflare account, on the free plan. To change `_worker.js`: in the project press "Create deployment", choose Production, and drop in the folder `hosting/darkstalkers.pages.dev`, or a zip of what is in it.

**Putting a new version online** (only when the owner asks), in Git Bash, from a commit that is pushed. The repo belongs to `sbowen209`, and a plain `git push` from this computer goes out as another account and is refused.
1. `MSYS_NO_PATHCONV=1 npx vite build --base=/little-guys/darkstalkers/ --outDir dist/darkstalkers`. To try it: `darkstalkers-built` in `.claude/launch.json`. It has the real shared saves, so finish nothing there.
2. Check out `origin/gh-pages` in a separate worktree with `core.autocrlf=false`, and copy `dist/darkstalkers` over the folder `darkstalkers`. **Delete nothing in its `assets`**: a page that is open somewhere still asks for the files of its own version, and without them it was a black screen (1 January 2027). Files older than a month can go. Commit.
3. Check that nothing outside that folder changed, and push to `gh-pages`, never with force. The page follows after about a minute. Never `npm run deploy`.

## The front page and the bar

Built on 1 January 2027, in `src/Front`, and online since the same day ("Put it live"). The owner chose it from a mockup with two versions (`roll20-art.local/_mockups/front`): "B: four windows".

- **Four windows side by side**, with slanted gold bars between them: the five in the swamp, the pets in the arena by torchlight, Gil on Plum on the racecourse, and Gil among the thorns. On a phone they are four bands below each other.
  The one you point at opens wider. Under each name is one line about what waits there, from what the games keep in the browser (`news.js`).
- **Changed on 2 January 2027**, and online since that day (the owner: "The phoenix is way too big. The elephant needs to be bigger. Add a few more pets", "Don't use the image of Virgil", "I also don't like the stands"): nine pets, as large next to each other as in a fight,
  with Peanut the largest. Plum, Beefcake and Fudgedale without Gil. Instead of the arena and the racecourse there are two of the friend's painted swamps, in amber and in blue, with sand to stand on. Which four pets came along, and the two places, are mine and not confirmed.
- **The Adventure has no title of its own there.** Its window goes straight to "Who sets out?", or back into the run that is going on.
- **Changed on 2 January 2027**, see "One home for everything": what is said here about the Codex no longer holds.
- **The bar**: the tree leads to the front page, then the game you are in and its own pages, and on the right The Farm, the tier list, the unit guide and Records. It is gone during a run, a fight or a race.
- **The Farm** has its own address, and is open in the middle of a run too. The run waits. "Go fishing" is there now, and shut while a cycle goes on.
- **Every page of a game stays in that game's own menu** (the owner, after the unit guide and the tier list had gone from it: "I can't see the unit guide or the tier list"). The Codex and Records only collect them. A test looks after that.
- **The Codex and Records** are only lists for now, of what each game has: unit guide, tier lists, rules, and past cycles, saved fights, past circuits. What Pet Battling and Mount Racing called the Codex is called "Saved fights" and "Past circuits", so "Save to the Codex" says "Save to Records".
- **The Squad Battler is called Pet Battling** on screen, and "Free build" is "Free battle". From there a link leads to the free battle with swamp creatures. One page for both is step 5.
- **The old Swamp and the original Pet Battler** are under Records, "From before", and play as they did. Their code has to stay in any case, because the new games use its cards, art and fishing.
- **Mine, and not confirmed**: Remielle receives you at the Codex and Shiva at Records, as Belle does at The Farm.
- To try it out: `npm run dev`, and http://test.localhost:5173/little-guys/, where nothing touches a real save. To look at what would go online: `MSYS_NO_PATHCONV=1 npx vite build --base=/little-guys/darkstalkers/ --outDir dist/darkstalkers`. That version has the real shared saves.

## Pets that grow in both games

Both games already have the same 11 pets, the same cards and the same fights. Only the level is kept twice:

- The Adventure keeps EXP for each pet, 50 for a level, in its shared save.
- Pet Battling has fixed levels in `data/pets.js`: 2 for Fluffy and Fuzzy, 1 for the others.

So there will be one level for each pet, at the Farm, and both games use it. This replaces the older decision that pets level up in the Adventure only.

**Tamed pets** come to the farm at level 1, and then count as farm pets everywhere (the owner). There are 15 who can be tamed, and none is tame yet.
- Read as: they can be drawn for a league squad like any other farm pet, so the draw gets wider with each one. Not confirmed.
- The Hemotoxic Hydra and the Vile Wurm take up two cells. They have no place in an army yet, and so none in the league either.
- The league only knows the 11 pets of `data/pets.js`, and the Adventure adds its creatures as guests. So first there has to be one list of who is on the farm.

**Food** is given at the Farm, to one pet or mount at a time.
- Pet Food is easy: the store and the EXP of the pets are in the same save already.
- Mounts have no EXP today. Their level and numbers are typed in by hand. What a level gives is decided (2 January 2027): 1 more at random at even levels, and 1 more that you choose at odd ones (`Racing.md`). So it only takes a price for a level.
- The store and the mounts are in two saves. Feeding a mount has to change both at once, so it waits for the one database.

**What it does to the league.** No pet has gained a level yet (the most is 10 of 50 EXP), so nothing changes on the first day. After that the lords stay as strong as they are, and the pets outgrow them.
How often five random farm pets, seated well, win one game (440 games for each number, on 1 January 2027):

| Lord | Now | Every pet +1 level | +2 | +4 |
|---|---|---|---|---|
| Crumb, the easiest | 68% | 88% | 97% | 100% |
| Weathervane, in the middle | 50% | 77% | 93% | 100% |
| Storme | 16% | 40% | 65% | 93% |
| Arshfec, the champion | 10% | 28% | 48% | 86% |
| All ten together | 43% | 66% | 82% | 96% |

So a level is worth a lot: at two more the champion is a coin flip, and at four the league is beaten. Levels come slowly, though. The first cycle gave a pet 10 EXP at most, a fifth of a level.
Proposed: leave the lords alone, so that growing in the swamp is how you beat Arshfec, and make a stronger second season once he falls too easily.

**To take care of:**
- A league match plays its fights again from a seed. It has to keep the levels it was fought at, or a level gained halfway would change a fight that is over.
- The tier list stays at level 1, because it compares pets and not how far yours are.
- Single fights and the league use the Farm's levels. In a free battle you set any level, as now.

## One Codex

Today there are two unit guides and two tier lists. They are measured by the same test, and the five heroes are in both guides.

- One page for everybody: the heroes, the farm pets, Konga's pets, the swamp, the poachers and the bosses. With a portrait, the numbers, the special, the passives, the tier, and who it is good with and against.
- The Adventure's units get all that the pets have now: the large portrait page, comparing two side by side, type matchups, and every status explained.
- You filter by where you meet somebody. A farm pet also shows its own level and EXP.
- Pressing a unit in any fight leads to its page.
- "Codex" now also means saved fights in Pet Battling and old races in Mount Racing. Those go to Records, so that the word means one thing.
- Fights from the Adventure can be saved and watched again, as league fights can.

## One database

Today:

| What | Where it is kept |
|---|---|
| Adventure: cycles, EXP, store | Cloud, with older copies |
| Pet Battling: wins and squad | Cloud, 4 KB at most |
| Pet Battling: saved fights, own teams, edited lords, open matches | One browser only |
| Racing: mounts and about a dozen circuits | Cloud, 4 KB at most |
| Racing: older circuits, replays | One browser only |
| Gil's page | One browser only |
| Runes | A file in the code, and one browser |

It becomes one shared save in parts. Each part is saved on its own, so one person can race while another is in the swamp.

| Part | What is in it | What clearing it does |
|---|---|---|
| Farm | Levels and EXP of the pets, tamed pets, store, runes | One button for each of these |
| Adventure | Cycles, runs, levels of the heroes, fishing log | Back to cycle 1. The Farm stays |
| Pet Battling | League, matches, squads, own teams, edited lords | The league begins again. Pets keep their levels |
| Mount Racing | Mounts, circuits | The history, or the mounts too |
| Gil | Loadouts, counters, allies | Back to how the page begins |
| Saved fights | Recordings to watch | Gone from Records |

- **Every clear can be undone.** The part is copied first, and the settings have a list of older copies to put back. That matters more than before: whoever has the address can play on the shared save, so they can also press Clear.
- **EXP remembers where it came from**: one line for each run. Then two devices can never count the same run twice, and a run that is thrown away takes its EXP with it.
- **Moving in.** The first time a device opens the new page, it sends what only that device has. Saved fights and teams of two devices are put together. Where only one can stay, such as Gil's page, it asks.
- **The first cycle cannot be played again.** So the old rows and the old browser storage are never written to or removed. At the move the Adventure's save is marked as newer than the old pages, which already makes them stop, and the other old addresses forward. So nobody plays on in an old copy.

## Links that are half there already

- **Free battle** is there twice. It becomes one, with everybody in it and a choice of place: the coliseum's rules or the swamp's.
- **Money.** The Adventure has Delc, and racing has winnings without a name. Could be one purse. Needs a rule.

## The order

Each step can go online by itself, after the owner's yes.

1. **One address, the front page and the bar.** No save changes. Online since 1 January 2027, but for the old addresses: they do not forward yet.
2. **Shared levels**, tamed pets in the league, and Pet Food. Pet Battling reads the farm from the Adventure's shared save.
3. **One Codex.** Online since 2 January 2027 as one tier list and one unit guide. Left of it: pressing a unit in a fight, and a pet's own level on its page.
4. **One database**: the parts, moving in, clearing and undoing. The most careful step, so it gets a rehearsal on a copy of the real save.
5. **Mount Food, Records and the one free battle.**
6. **New links**, such as one purse, once there are rules for them.

## Open questions

1. **How much EXP does one food give?** Proposed: 1. A pet needs 50 for a level, and one find is up to 10 food on the first level of the swamp, and 15, 20 and 40 on the next three.
2. **What does a level cost a mount?** Proposed: 50 EXP as for a pet. What it gives is decided, see Food.
3. **Is there one purse** for Delc and racing winnings? Only needed for step 6.
