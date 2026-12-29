# Handover: the Swamp, where it stands

Written 29 December 2026, after the bug hunt and the check against the friend's sheet, and brought up to date the same day after the special badges. Read this first, then the top of `MORNING.md` (what was found and chosen). `START-HERE.md` is the original
brief and its limits still hold (section 1). `PLAN.md`, "How it looks", explains the code.

## Done, committed and pushed on `feat/swamp`
All eight steps of `PLAN.md`. The bug hunt. The sheet, line by line: `SHEET-CHECK.md`. Sound, arrivals, reduced motion, tablets. **The special badges, as the owner said**: each takes the place of the roll of its colour. **Shiva is red after her second life.** 212 tests pass.

## It is live
**https://sbowen209.github.io/little-guys/swamp/**, since 29 December 2026, after the owner's yes. The Swamp alone, without the other games. How to put a new version online: `PLAN.md`, "Live since 29 December 2026". Only when the owner asks.
**The new rule for the badges, and the red Shiva, are not on that page yet.** They wait for the owner's yes.
`feat/swamp` is not merged into `main`, and that has not been asked for.

## What is open
- **A big redesign is coming. The owner's notes for it are in `REDESIGN.md`**, and they are still adding to them. Do not build any of it until they say so. New notes go in that list.
- **Smaller fixes** the owner names one by one are done as they come. The badges were the first, the red Shiva the second.
- **Three questions about the badges**, in `MORNING.md`: green, the three Full Zone badges, and red with a fight that an Explore finds. What was chosen meanwhile: `PLAN.md`, "The special badges".
- **Answers from the friend**: 14 questions in `SHEET-CHECK.md`, and the ones about fishing and allies under them. Then the nine in `PLAN.md`. Most are one line to change.
- **Rules the owner has answered, not built yet**: White Lightning, EXP for a level, and Catastrophe. `REDESIGN.md`, points 15, 17 and 18.
- **`ROLL20-DIFFERENCES.md`** is for the owner to go through with the friend. Change no Hearts before they have.
- **Pictures that look like official art** from other games (Venusaur, Vileplume) are on the live page. The owner has not said anything about those.
- **Nobody has heard the sound.** It was measured, not listened to. All voices are in `VOICES` in `ui/sound.js`, each with its own loudness.
- **A real phone**: everything was seen in the built-in browser only, at phone and tablet sizes.
- **The pictures of the eight fish** are stand-ins, in his colours. His own are inside the spreadsheet, and need his yes.
- **Balance**: `BALANCE.md` is advice, and nothing in it was done.

## Good to know
- **Commit and push** with `roll20-art.local/_tools/ship.sh "message"` in Git Bash. It lints, tests, builds, checks that the other games are untouched, commits, pushes as the owner of the repo and switches the account back.
  It adds only `src/Adventure`, its pictures and fonts, and `docs/swamp`: add `src/App.jsx` and removed files yourself.
- **The other games' tests**: `node roll20-art.local/_tools/others.mjs` runs all of racing and the Squad Battler, 4 to 5 minutes, so in the background. Run nothing heavy beside it:
  the long file takes over 2 GB, and this computer has 8. Cutting it in pieces makes that worse, because every piece builds its own fights.
  Six of the Squad Battler's fail, and did before: see `START-HERE.md` section 7.
- **To let it play itself**: open `/little-guys/roll20-art.local/_mockups/bot.html` on the dev server, and in its console `tour(25, { power: 460 })`: 25 seconds at each of the three sizes, with strong heroes.
  `found` has what it noticed: errors, a page that says something else than what is stored, buttons outside the screen, words over each other. `still: true` plays with reduced motion. Do not edit a file while it runs, also not one in `docs`: that reloads the page.
  It uses the save of that browser, so clear `localStorage` afterwards.
- **To look at one instant**: on the dev page, `await import('/little-guys/roll20-art.local/_mockups/look.js?1')` (another number after every reload), then `scene(...)`, `ability('poison')`, `herofight(...)`,
  `happen('1A', 6, [0.6])`, `still(ms)`. `states.js` in the same folder has whole screens (`U.trader()`, `U.ally()`, `U.swept()` and more) and `mom(run, choice, [dice from 0 to 1], 'event:cast', 500)`, which stops any moment of a real choice.
  `new.js` has the allies, the fishing, the Mimic and every arrival (`N.come('5C', 0, 700)`). `window.stage`, `window.climb` exist only in the dev version.
- The dev server may get another port than 5173 if something else holds it. **Now and then the built-in browser takes a picture that is zoomed in and cut off.** The page is fine: check with `getBoundingClientRect`, or reload.
- **A special badge**: `badgeNow` in `rules/run.js` gives the one that takes the place of the roll going on now, and `{}` at every other time, by the kind of `run.slots[run.slot]`. The rules tell it with the beat `instead`, and `ui/moments.js` makes the moment `claim` of it.
  `spent` in a run is only for climbs stored before that, whose badge had gone off on arrival: `save/mend.js` sets it.
- To look at a badge: `mom(run, 'roll', [0.6, 0.9], 'claim', 700)` with the badge in `run.badges`, such as `{ '2A': 'more_power' }`. The first die is the roll: 0.2 is Fight, 0.6 Explore, 0.99 Treasure. The second is the poison in the air, which misses.
- **Which picture of a hero shows** is decided in one place: `heroPicture(run, scene)` in `ui/props.js`. The full-size red Shiva is number 259, and `tools/small_art.py` makes the small one: `python src/Adventure/tools/small_art.py shiva_risen`.
- Tests that pick choices at random need `home` among them, or Shiva and a trader talk for ever.
- Whatever is new in a run or in the book belongs in `newRun` or `newBook`: then `save/mend.js` gives it to older saves by itself.
- Pictures are made by the four Python scripts in `src/Adventure/tools`. `pip` and `sharp` are blocked on this computer, and were not worked around.
