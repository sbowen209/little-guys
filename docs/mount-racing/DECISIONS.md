# Mount racing: decisions so far

`Racing.md` has the rules and where everything is. Mark a choice of your own as not confirmed when you add it here.

## Decided by the owner
- Bring racing up to the quality of the Squad Battler: the pages, the course, and a save that follows you between devices.
- The core mechanic stays: the same rules, dice, abilities and outcomes. Propose a change to a rule or a number; do not make it.
- Careful improvements, not a new game.

## Chosen for the owner on 2026-12-25, not confirmed
- **Setting**: a racecourse at midday, with a stand, white rails and hedges to jump. The statue stays in the middle, and the announcer has a box beside the stand.
- **The course fits the screen.** Upright on a phone the first straight runs up the left side. Two racers on the same spaces are drawn a little apart, so neither hides the other; the number on a name is its real space.
- **Every turn says** whose it is, the die, what changed it, and what came of it. Point at a racer or a space, or tap it, to read about it. The log has the whole race.
- **The announcer's written lines are gone.** They were never shown before, and game text is plain and factual.
- **Setting up a circuit**: each heat starts with a mount and an opponent, and you change what you like. Taking an opponent from another heat swaps them.
- **"Win Prob" is now "The bookmaker's odds"**, with a line saying they come from level and record only. How a race really goes shows after it, in the Squad Battler's words: "in 63% of Umbra timelines". A quick heat shows that before the race, because nothing is at stake.
- **Leaving a race** takes you to the circuit. The same race waits for you, so leaving does not throw the dice again.
- **The stable** is a new page for your three mounts. What you typed in and what was raced add up to the record.
- **The five invented circuits** the old history page began with are not shown or counted. They are still on the device, in the old `raceHistory`.
- **The shared save** works like the Squad Battler's: everyone who opens the published game shares one save, without a code to type in. It is a separate save in the same database. The newest 10 circuits are shared; a device keeps 60, and can play its own races again.

## Proposed, not done
- **The bookmaker is easy to beat.** It only looks at level and record. At level 1 it gives Beefcake 30%, but Beefcake wins 55% of races against circuit opponents: about $67 profit for every $100 bet. Plum (55% against 52%) and Fudgedale (51% against 47%) are close. Odds from the dice themselves would be fair, and are quick to work out.
- **Leaving a circuit costs nothing**, so you can stop before a heat you expect to lose. It could cost the wagers that are left.
- **Super Charged** needs the total to be 1, so a bonus from Resilient or Strider stops it even when the die shows 1.
- Going first wins about 55% of races between equal mounts. The higher Jump goes first, so Jump is worth more than it looks.

## Testing
All from the repo root, with Node 22.12 or newer. In PowerShell list the files, or use Git Bash.

| Command | What it is for |
|---|---|
| `node --test src/Racing/tests/*.test.mjs` | rules, course, words, money and the save. About 7 seconds |
| `npx eslint src/Racing src/cloud` and `npm run build` | lint and build |
| `node src/Racing/tools/small-art.mjs` | run after adding or changing a mount's picture, or a test fails |

`same-rules.test.mjs` runs the engine from before beside the one now and fails if a rule changes. If the owner decides on a
new rule, change that test on purpose, in the same commit.
Test in the browser at http://test.localhost:5173/little-guys/#racing, so the owner's own saved races are not touched.

## Publishing
Not decided yet: ask the owner where racing should go live. The steps are in `docs/squad-battler-prototype/DECISIONS.md`.
Never use `npm run deploy`. Do not finish heats on the live page, because they count in the shared save.
