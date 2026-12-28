# Handover: the Swamp, where it stands

Written 29 December 2026, after the chat that finished the brief. Read this first, then `MORNING.md` (what was chosen and why). `START-HERE.md` is the original
brief and its limits still hold (section 1). `PLAN.md`, "How it looks", explains the code.

## Done, committed and pushed on `feat/swamp`
The look, and all eight steps of `PLAN.md`, except going live. The Adventure card opens the new Swamp, and the old draft is gone. 170 tests pass.

## Going live waits for the owner
Everything about it is in `PLAN.md`, "Going live". Do not do it without a yes: whether the friend is fine with the art being public is still not answered.

## Next, in a chat of its own: bugs, the sheet, and improvements
- **Hunt for bugs**: play whole runs with every hero, at all three sizes, with 1x, 2x, 4x, pause and skip, a refresh in the middle of everything, taps during every moment, and reduced motion.
  One bug of the kind to look for: a badge led back down a level, and going up again landed on a level with no unseen zone.
  Another: after going home, a refresh left the page blank, because the stage asked who lives in the clearing. **Any error while a stored run loads locks the player out for good**, because the run is still there
  after the next refresh. A net under it is worth having: something that catches the error and offers to let that run go.
- **Not looked at yet**: reduced motion with the new coins and sludge, and a real phone. Everything was seen in the built-in browser only, at phone sizes.
- **Something that can hardly happen**: Forking Paths on level 3 goes up without asking whether the temple is open. It only matters if every zone of level 4 and 5 is known already.
- **Compare everything with the friend's sheet again**, line by line: `RULES.md`, and the sheet itself (`Little Guys 4.0.xlsx` in the owner's Downloads, only to read). Also the notes beside the levels, and anything
  of the Swamp that never made it into `RULES.md`. Known gap: White Lightning (Tornado Werewolf) does nothing.
- **Improve**: section 8 of `START-HERE.md` (sound that is off by default, richer arrivals, balance as advice only), and whatever the playing turns up.

## Good to know
- **Commit and push** with `roll20-art.local/_tools/ship.sh "message"` in Git Bash. It lints, tests, builds, checks that the other games are untouched, commits, pushes as the owner of the repo and switches the account back.
  It adds only `src/Adventure`, its pictures and fonts, and `docs/swamp`: add `src/App.jsx` and removed files yourself.
- **The other games' tests**: `node roll20-art.local/_tools/others.mjs` runs all of racing and the Squad Battler, 4 to 5 minutes, so in the background. Run nothing heavy beside it:
  the long file takes over 2 GB, and this computer has 8. Cutting it in pieces makes that worse, because every piece builds its own fights.
  Six of the Squad Battler's fail, and did before: see `START-HERE.md` section 7.
- **To look at one instant**: on the dev page, `await import('/little-guys/roll20-art.local/_mockups/look.js?1')` (another number after every reload), then `scene(...)`, `ability('poison')`, `herofight(...)`,
  `happen('1A', 6, [0.6])`, `still(ms)`. `states.js` in the same folder has whole screens (`U.trader()`, `U.ally()`, `U.swept()` and more) and `mom(run, choice, [dice from 0 to 1], 'event:cast', 500)`, which stops any moment of a real choice. `window.stage`, `window.climb` exist only in the dev version.
- The dev server may get another port than 5173 if something else holds it. **Now and then the built-in browser takes a picture that is zoomed in and cut off.** The page is fine: check with `getBoundingClientRect`, or reload.
- That browser runs at 30 frames a second. A frame takes about 6.5 ms of graphics time at 1440x900.
- Tests that pick choices at random need `home` among them, or Shiva and a trader talk for ever.
- Pictures are made by the four Python scripts in `src/Adventure/tools`. `pip` and `sharp` are blocked on this computer, and were not worked around.
