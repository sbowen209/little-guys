# Handover: the Swamp, where it stands

**Newest: the owner's notes on fishing and the merchant (29 December 2026).** They are word for word in `docs/swamp-redux/DECISIONS.md`, with what is not confirmed. In short:
- **Fishing**: a whirl comes up, a few slow bubbles rise from it, and the fish pops out. The rolls of a cast stay until the next one.
- **The log** (`rules/angler.js`, `ui/FishLog.jsx`, in the record book) has what was caught, and what was perfect: caught without a single Break. Only a perfect one is male or female. A new fish makes a rod stronger by 1d4, and chance says which. The first perfect one of a kind does too, and there you choose.
- **The merchant** is always the same man. What he pays is still a roll.
- Three fish have the owner's new pictures: Bramble Balloonfish, S. Bramble Balloonfish and Bramble Terror. So those that looked like official art are gone.
- The new Swamp with armies is a beta on a page of its own: `docs/swamp-redux/DECISIONS.md`.

**Newest first: the friend's second list is built (29 December 2026).** His notes word for word, how each point came out, and what was chosen: `NOTES-2.md`. It goes before everything else here.
**It is online** since the same day, after the owner's yes, with everything on this branch up to then. Climbs and books that were stored before go on, tried with a save made by the old version: `save/mend.js` moves EXP out of the haul, Shiva from level 7 to 5, and gives another support to whoever had the Explorer.

Written 29 December 2026, brought up to date the same day after the redesign. Read this first, then `REDESIGN.md`: the friend's list, and part 8 for what was chosen. `MORNING.md` is the short version for the owner. `START-HERE.md` is the original
brief and its limits still hold (section 1), but how it looks is decided by `REDESIGN.md` now. `PLAN.md`, "How it looks", explains the code.

## Done, committed and pushed on `feat/swamp`
All eight steps of `PLAN.md`, the bug hunt, the sheet line by line (`SHEET-CHECK.md`), the owner's answers (`REDESIGN.md`, part 5), and **the redesign**: every point of the friend's list and of the owner's notes. All tests pass.
Every screen was looked at at 1440x900, 390x844 and 844x390, also with reduced motion, and the bot has played at all three.

## It is live
**https://sbowen209.github.io/little-guys/swamp/**, since 29 December 2026, after the owner's yes. The Swamp alone, without the other games. How to put a new version online: `PLAN.md`, "Live since 29 December 2026". Only when the owner asks.
**The redesign is on it** since the evening of the same day, again after the owner's yes, with everything on this branch up to then. Climbs and books that were stored with the first version go on.
`feat/swamp` is not merged into `main`, and that has not been asked for.

## What is open
- **The owner's answers** to the questions in `MORNING.md`. The answers that are built meanwhile are in `REDESIGN.md`, part 7.
- **Answers from the friend**: one in `NOTES-2.md`, part 4, and those in `SHEET-CHECK.md`. Most are one line to change.
- **`ROLL20-DIFFERENCES.md`** is for the owner to go through with the friend. Change no Hearts before they have.
- **Pictures that look like official art** from other games (Venusaur, Vileplume) are on the live page. The owner has not said anything about those. Three of the friend's fish were like that too, until the owner's new pictures took their place.
- **Nobody has heard the sound.** It was measured, not listened to. All voices are in `VOICES` in `ui/sound.js`, each with its own loudness.
- **A real phone**: everything was seen in the built-in browser only, at phone and tablet sizes.
- **Balance**: `BALANCE.md` is advice, and nothing in it was done.
- **Part 6 of `REDESIGN.md`** (one shared save, the friend as GM) is for later, and nothing of it is set up.

## Good to know
- **Commit and push** with `roll20-art.local/_tools/ship.sh "message"` in Git Bash. It lints, tests, builds, checks that the other games are untouched, commits, pushes as the owner of the repo and switches the account back.
  It adds only `src/Adventure`, its pictures and fonts, and `docs/swamp`: add `src/App.jsx` and removed files yourself.
- **The other games' tests**: `node roll20-art.local/_tools/others.mjs` runs all of racing and the Squad Battler, 4 to 5 minutes, so in the background. Run nothing heavy beside it:
  the long file takes over 2 GB, and this computer has 8. Cutting it in pieces makes that worse, because every piece builds its own fights.
  Six of the Squad Battler's fail, and did before: see `START-HERE.md` section 7.
- **To let it play itself**: open `/little-guys/roll20-art.local/_mockups/bot.html` on the dev server, and in its console `tour(40, { power: 460 })`: 40 seconds at each of the three sizes, with strong heroes.
  `found` has what it noticed: errors, a page that says something else than what is stored, buttons outside the screen, things over each other, a treasure map that is too full. `still: true` plays with reduced motion. Do not edit a file while it runs, also not one in `docs`: that reloads the page.
  **The browser pane has to be open for it.** In a hidden pane the clocks of a page all but stop. It uses the save of that browser, so clear `localStorage` afterwards.
- **To look at one instant**: on the dev page, `await import('/little-guys/roll20-art.local/_mockups/show.js?1')` (another number after every reload), then for example `await mom(zone('2A'), 'roll', [0.6, 0.2], 'harm', { ms: 500 })`. The numbers are chances from 0 to 1 in the order they are rolled.
  A zone in which nothing can be used rolls by itself after a moment. To hold it still, give the run something to choose, such as `traders: ['2A']`.
  Without a name it lists the moments. `rest(run)` shows the page while nothing happens, `did(run, choice, [chances])` the page after a choice, and `fight('3A', 1, {}, { hero: { hearts: 1 } })` makes a run that is in a fight. `over()` says what sticks out of the screen.
- **Three sizes next to each other**: `/little-guys/roll20-art.local/_mockups/phones.html`, then `await open_()` and ``await all(`await rest(zone('2A'))`)``. `open_(true)` is with reduced motion. Take a small picture first: the first one shows the page as it was before.
  The older helpers beside them (`look.js`, `states.js`, `new.js`, `sweep.js`) are for the look before the redesign.
- **A new moment** needs: a line in `ui/moments.js` with its time, something in `ui/Climb.jsx` that draws it, and a sound in `ui/sound.js`. `tests/stage.test.mjs` has the list of all kinds, and plays thousands of choices against the rules.
- **A cast** has its times in `ui/casting.js`, and the rules have decided it before it begins, like everything. **What a trader pays** is `RATES` in `data/traders.js`. **Which lures there are** is `LURES` in `data/fish.js`.
- **EXP is `run.exp`**, not in the haul. Everything that gives some goes through `put` in `rules/events.js`, or `clearZone`.
- **When stored books have to be changed**, raise `made` in `newBook` and `MADE` in `save/mend.js`.
- **A new chance** needs a line in `OUTSIDE` or `INSIDE` in `ui/wheels.js`: what is at stake, both tokens, and what is said. A test checks that there are as many tokens as the rules have chances.
- The dev server may get another port than 5173 if something else holds it. **Now and then the built-in browser takes a picture that is zoomed in and cut off.** The page is fine: check with `getBoundingClientRect`, or reload.
- **A special badge** (affix): all five are laid by `layBadges` in `rules/run.js` when a climb begins. `badgeNow` gives the one that takes the place of the roll going on now, and `{}` at every other time, by the kind of `run.slots[run.slot]`. The rules tell it with the beat `instead`.
  `spent` in a run is only for climbs stored before that, whose badge had gone off on arrival: `save/mend.js` sets it, and lays the badges that such a climb does not know yet.
- **Support**: `run.helpers` are those it can still be, until chance has decided. Then `run.ally`. The book keeps it in `supported` until the cycle is over.
- **Which picture of a hero shows** is decided in one place: `heroPicture(run, moment)` in `ui/props.js`. The full-size red Shiva is number 259, and `tools/small_art.py` makes the small one: `python src/Adventure/tools/small_art.py shiva_risen`.
- Tests that pick choices at random need `home` among them, or Shiva and a trader talk for ever.
- Whatever is new in a run or in the book belongs in `newRun` or `newBook`: then `save/mend.js` gives it to older saves by itself.
- Pictures are made by the five Python scripts in `src/Adventure/tools`. Those of the show (bush, map, chest, skull, tent) by `show_art.py`, and what is behind a fight by `fight_art.py`. The friend's three backdrops and his eight fish are in `roll20-art.local/backdrops` and `fish`. `pip` and `sharp` are blocked on this computer, and were not worked around.
