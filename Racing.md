# Mount Racing

Two mounts race one lap of The Oval on dice. The code is in `src/Racing`. What was decided and why is in
`docs/mount-racing/DECISIONS.md`. This file is the rules, and it matches the code.

## A race
The track has 150 spaces.

| Spaces | What is there |
|---|---|
| 0 to 50 | straight, with a jump of 10 at 25 |
| 50 to 75 | turn |
| 75 to 125 | straight, with jumps of 10 at 85, 15 at 100 and 10 at 115 |
| 125 to 150 | turn, then the finish |

- **Who goes first:** the higher Jump. If they are equal, both roll their Jump until one is higher.
- **A turn of play:** on a straight a mount rolls 1 to its Speed, in a turn 1 to its Turning, and moves that many spaces.
- **Jumps:** a mount that reaches a jump rolls 1 to its Jump. Reaching the number clears it, and the move goes on. Less is a
  fall: the move ends there, and the next roll is halved, rounded down, but at least 1. The jump is behind it either way.
- **Turns:** a move stops where a turn starts. Spaces left over are lost. Leaving a turn does not stop a move.
- **Winning:** the first to reach space 150 wins at once, even if the other has had one turn fewer.

## Abilities
"Twice" means two rolls, and the better one counts. The words players see are in `data/passives.js`.

| Ability | What it does |
|---|---|
| Headstrong | the first failed jump ends the move but does not halve the next roll |
| Super Charged | after moving 1 space, or rolling 1 at a jump, the next roll is made twice |
| Corner Demon | the first Turning roll is made twice |
| Jumper | the first Jump roll is made twice |
| Resilient | +1 to every roll on a turn that starts 3 or more spaces behind |
| Strider | +1 to Speed for each Speed roll in a row before it. Starts over at a turn or a fall |
| Strong Finisher | +2 to Turning in the last turn |
| Tunneling | passes the first jump without a roll |
| Winged | 1 or 2 more spaces after every jump it clears or tunnels under |
| Soar | Speed rolls are made twice while in front or level |

Bonuses are added to each roll before the better one is chosen, and before halving.

## Levels
- **Your mounts** get 1 more for every level (the owner, 2 January 2027). At an **even** level it goes on Speed, Jump or Turning at random. At an **odd** level you choose which.
- At level 5 a mount gets another ability, which you choose, or leave for later.
- **Level up** in the Stable does this (`rules/levels.js`), up to level 20. It asks for nothing in return. With Edit you can still set everything by hand.
- **Rivals** always get theirs at random, see below.

## A wager circuit
One to three heats, each against a rival made for the circuit. One rival, at random, is the Ace.

- **Rivals:** level 2 (20%), 3 (30%), 4 (30%) or 5 (20%). The Ace is level 5, or 6 one time in ten.
  60% are a Tauros or Harehorse, 30% a Throat Goat, Mudsdale or Warhog, and 10% a Buoffolaunt, Tunnel Viper or Perseus.
  Each number is the mount's own, plus or minus up to 6, plus 1 to a random number for every level.
- **Odds:** the bookmaker looks at levels and records only. Strength is `2 + 1.5 × level + share of races won`, and the chance is
  your strength divided by both. A win pays back `stake × 0.9 ÷ chance`, in whole dollars.
- **What counts:** every heat, as soon as it is over, unless the circuit is practice. Quick races never count.

## Where things are
| Folder | What is in it |
|---|---|
| `rules/` | the race, circuits and odds, and `tally.js`, which adds circuits up. No React, no clock |
| `data/` | mounts, rivals, abilities, and the archive of circuits up to August 2026 |
| `save/` | what is kept on the device, and what is shared |
| `ui/` | everything visible. `course.js` is where every space lies, `RaceScreen.jsx` plays a race back, `timing.js` says how fast and `scenes.js` what is on screen |
| `tests/` | `node --test src/Racing/tests/*.test.mjs` in Git Bash |

A race is worked out at once and then played back, like a fight in the Squad Battler, whose bars, sheets and controls it uses. The
sync code of both is in `src/cloud`.

A race can be watched again because its dice come from one number, its seed. If the rules or a mount's abilities change, races from before
can no longer be shown, and the button for them goes.
