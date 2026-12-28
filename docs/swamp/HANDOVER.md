# Handover: the Swamp, where it stands

Written 29 December 2026, at the end of a long session. Read this first, then `MORNING.md` (what was chosen and why). `START-HERE.md` is the original
brief and its limits still hold (section 1). `PLAN.md`, "How it looks", explains the code.

## Done, committed and pushed on `feat/swamp`
Part 1 (the look), and steps 4, 5, 6 and 7 of `PLAN.md`. 165 tests pass. Of step 8, **only the rules**: `data/difficulty.js`, and `difficulty`, `chosen` and `records`
in `rules/book.js`. Nothing of step 8 is on the screen yet.

## Chat 1: finish the brief, in this order
1. **Step 8 on the screen.**
   - Difficulty: let the player choose 0 up to `book.difficulty` on the hero page (it sets `book.chosen`), show what each step does (`DIFFICULTY[n].says`), and say on the
     ending that a step opened (`run.news.difficulty`).
   - `Climb.jsx` says "does not go up without winning a fight on this level" whenever `mayAdvance` is false. Since difficulty 1 that is also false when the temple is shut
     (`isTempleOpen`): that needs a line of its own.
   - A record book from `book.records` and `book.past`: runs, temples, clears, and all enemies, dark until beaten once. Also fish, flowers and tamed creatures. In the kit, like `Cycle.jsx`.
2. **Look at what nobody has seen on the screen yet**, at 1440x900, 390x844 and 844x390: the ally question (its panel was just moved to the top), the Sphinx, Pick Opponent, Pick Treasure,
   50/50, Auto Victory, the lake monster, Previous Level, the whirlwind, a swept-away ending, a detour, the hidden haul, and the hero page, cycle page and trader on a phone.
3. **The third critical round** of Phase 9 in `START-HERE.md`. Known weak spots: the poison sludge looks like lily pads in rows; long questions cover the middle of a phone.
4. **The other games' tests**, not run since this work began: all racing tests (82 passed before), and the Squad Battler's (six failed before, see `START-HERE.md` section 7; one file takes 3 to 4 minutes).
5. **Bring `PLAN.md` up to date**: steps 4 to 8, the part "What step 2 has, and what it does not" is old, and saves are now `adventure_run_v2` and `adventure_book_v1`.
6. **The menu.** The Adventure card in `src/App.jsx` opens the new Swamp (`window.location.hash = 'adventure'`).
7. **Move the old draft out, in one commit of its own**, after a search that nothing else uses its files. The flower pictures in `public/images/resources` stay: Gil's sheet uses them.
8. **Going live**: only under the conditions in `START-HERE.md`, end of section 6. If anything is unclear, stop there and leave it for the owner. Whether the friend is fine with the art
   being public is still not answered: keep that question at the top of `MORNING.md`.

## Chat 2, after that: bugs, the sheet, and improvements
- **Hunt for bugs**: play whole runs with every hero, at all three sizes, with 1x, 2x, 4x, pause and skip, a refresh in the middle of everything, taps during every moment, and reduced motion.
  One bug of the kind to look for: a badge led back down a level, and going up again landed on a level with no unseen zone.
- **Compare everything with the friend's sheet again**, line by line: `RULES.md`, and the sheet itself (`Little Guys 4.0.xlsx` in the owner's Downloads, only to read). Also the notes beside the levels, and anything
  of the Swamp that never made it into `RULES.md`. Known gap: White Lightning (Tornado Werewolf) does nothing.
- **Improve**: section 8 of `START-HERE.md` (sound that is off by default, richer arrivals, balance as advice only), and whatever the playing turns up.

## Good to know
- **Commit and push** with `roll20-art.local/_tools/ship.sh "message"` in Git Bash. It lints, tests, builds, checks that the other games are untouched, commits, pushes as the owner of the repo and switches the account back.
  It adds only `src/Adventure`, its pictures and fonts, and `docs/swamp`: add `src/App.jsx` and removed files yourself.
- **To look at one instant**: on the dev page, `await import('/little-guys/roll20-art.local/_mockups/look.js?1')` (another number after every reload), then `scene(...)`, `ability('poison')`, `herofight(...)`,
  `happen('1A', 6, [0.6])`, `still(ms)`. `window.stage`, `window.climb` exist only in the dev version.
- The dev server may get another port than 5173 if something else holds it. **Now and then the built-in browser takes a picture that is zoomed in and cut off.** The page is fine: check with `getBoundingClientRect`, or reload.
- That browser runs at 30 frames a second. A frame takes about 6.5 ms of graphics time at 1440x900.
- Tests that pick choices at random need `home` among them, or Shiva and a trader talk for ever.
- Pictures are made by the four Python scripts in `src/Adventure/tools`. `pip` and `sharp` are blocked on this computer, and were not worked around.
