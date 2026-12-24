# Build a playable prototype: Virgil's pets as a squad battler

I have a pet battler inside my React game, Little Guys, at
`C:\Users\sbowe\Documents\little-guys`. Today it is a dice duel: pets fight one
at a time while the other four wait. I want to try something different. Build me
a playable prototype where two squads fight on 3x3 grids, taking heavy
inspiration from **Ogre Battle 64** and **Symphony of War: The Nephilim Saga**,
with attacks that feel like a normal pet battler.

My pets ("Virgil's units") are the stars. Adapt all eight to the new rules and
make a few enemies to form teams for them to fight. Build the core rules below
as written. Everything else is yours to change: stats, moves, roles, abilities,
the dice. Keep the pets' names, their art and what makes each one feel like
itself.

This is a prototype to find out whether the idea is fun. Aim for a small thing
that plays well over a big thing that is half finished.

## Core rules (mine)

My original notes are in `my-rules.png`, in this folder.

### The battlefield

Each team has a 3x3 grid. Team A is on the left, team B on the right, mirrored:

```
 a1  a4  a7        b7  b4  b1
 a2  a5  a8        b8  b5  b2
 a3  a6  a9        b9  b6  b3
```

| Cells | Name |
|---|---|
| 1, 2, 3 | Backline |
| 4, 5, 6 | Midline |
| 7, 8, 9 | Frontline |

Use these words the same way everywhere, in the code and on screen:

- A **row** is horizontal: a1, a4, a7.
- A **column** is vertical: a7, a8, a9. So the frontline, midline and backline
  are the three columns.
- **In front** means closer to the enemy in the same row. **Behind** means
  further away in the same row.

### Turns and rounds

1. A random unit on one team acts. Then a random unit on the other team acts.
2. The teams keep swapping. A unit that has acted cannot act again this round.
3. When every unit on both sides has acted, the round ends. All units refresh,
   and the next round's order is random again.

### Who can be hit

| Attack type | Can target |
|---|---|
| **Melee** | Units with no unit in front of them |
| **Ranged** | Units with no unit behind them |
| **Hybrid** | Any unit |

### Shapes

Some moves and effects hit cells around the target:

- **Splash:** the target's cell and every adjacent cell.
- **Row:** the target and every unit in the same horizontal row.
- **Column:** the target and every unit in the same vertical column.
- **And many more.** Invent others where they suit a pet.

### Gaps I left open

Use these unless something else plays better, and tell me what you chose:

- Knocked-out units stop blocking, so the units they covered become reachable.
- If one team runs out of units to act, the other team's remaining units finish the round.
- With several legal targets, pick one at random unless the move says otherwise.
- Adjacent means up, down, left and right, not diagonal.
- Squads have up to 5 units. With 8 pets, choosing 5 is a decision.

### What follows from these rules

- A unit alone in its row can be hit by both melee and ranged.
- In a full row of three, only hybrid attacks and shapes can reach the middle
  unit. Shapes are the answer to that, so make sure both sides have some.

## What I want from the two games

- **Position is the main decision.** Where a unit stands matters as much as which unit it is.
- **A unit can act differently by position.** In Ogre Battle, a unit's place
  decides which action it takes and how many times. A knight swings more often in
  front. A mage pokes with a staff in front, but from the back casts a spell on
  the whole enemy unit. Try this here: for example, a pet with a melee move in
  the frontline and a ranged move in the backline.
- **You plan, then watch.** The fight plays out by itself. Before it, I choose
  who fights and where they stand.

If you want more detail on either game, look it up instead of relying on memory.
I don't need a world map, morale or class promotion in the prototype.

## What I want from normal pet battlers

- Named moves with a type, a power and a clear effect.
- Health bars with real numbers, and damage numbers that pop. Not 5 hearts and
  an attack die rolled against a defence die.
- Type matchups I can read at a glance ("super effective").
- A charged special move for each pet that feels like a big moment.
- A fight lasts until one squad is knocked out.

## My eight pets

Art is in `public/images/pets/`, as `.webp` files. "Faces" is the direction the
art looks, so flip it as needed to make the squads face each other.

| Pet | Level | Type (attack / defence) | Role today | Who they are | Art | Faces |
|---|---|---|---|---|---|---|
| **Fluffy** | 5 | Fire / Shadow | Elemental attacker | Hellhound. Burns things; its burns hurt more than anyone's. Special: Hellfire Bolt | `HellHound_Fluffy` | Right |
| **Fuzzy** | 5 | Physical / Shadow | Attacker | Hellhound. The hardest hitter. Bullies healthy targets, finishes weak ones. Special: Rending Bite, which halves defence | `HellHound_Fuzzy` | Right |
| **Lovey** | 2 | Physical / Water | Tank | Bubble jellyfish, bonded with Dovey. Special: Bubble Shield | `BubbleTrouble_Physical` (blue) | Right |
| **Dovey** | 2 | Water / Water | Elemental tank | The other half. Weak alone, better together. Special: Bubble Shield | `BubbleTrouble_Affinity` (pink) | Left |
| **Fish Sticks** | 2 | Physical / Water | Stunner | Decrepit dolphin. Fragile, and scarier the closer it is to dying. Special: Sonic Boom, a stun | `Decrephin` | Left |
| **Celery** | 3 | Physical / Water | Attacker | Blade monster. Huge attack, paper body. Its cuts make later hits worse. Special: Sever | `Slicer` | Right |
| **Peanut** | 2 | Air / Air | Stunner | Lightning elephant. Tough. Its first hit on each enemy is a big stun. Special: Static Charge | `Electrephant` | Left |
| **Syrup** | 1 | Earth / Earth | Support | Swamp fennec. Poisons the whole arena, charges fast, bursts the poison when it dies. Special: Toxic Spray | `SwampFennec` | Left |

- **Lovey and Dovey's bond must survive.** Standing in adjacent cells should do
  something special. The grid makes this better than it is now.
- Lovey is blue and Dovey is pink. The current game fires pink bubbles from Lovey
  and blue from Dovey, so don't copy those colours.
- Type chart today: Fire beats Earth, Earth beats Air, Air beats Water, Water
  beats Fire. Shadow and Spirit beat each other. Physical is neutral.
- Full current stats and ability text: `src/Pets/data/presets.js`, `species.js`,
  `abilities.js`, `passives.js`. Use these for flavour, not as numbers to copy.
- Across the eight, include melee, ranged and hybrid attackers and a good spread
  of shapes.

## Enemies

Make about 6 enemies and 3 teams that each teach something different. For
example: a full row that hides a dangerous unit in the middle, a ranged squad
that punishes an exposed backline, and a boss with bodyguards. Make the third
one hard.

- Swamp enemies in `public/images/enemies/`: `BogBug`, `MireMan`, `MireMantis`,
  `Salamandar`, `Merc`, `Brute`. Names and flavour are in `src/data/enemies.js`.
- You can also use wild pets I don't own, such as `Cerberus`, `DragonTurtle`,
  `BoneBoar`, `Mosstiff` or `Bellybummer`.
- Don't use `Enemy.webp`. It is a picture of Virgil himself.

## What the prototype needs

1. **Squad screen:** pick up to 5 pets and place them on the 3x3 grid. Before the
   fight, show each pet's move from that cell, its attack type and shape, and
   whether enemy melee and ranged attacks can reach it there.
2. **Choose one of the 3 enemy teams** and see their formation first.
3. **The fight:** both grids fully visible and facing each other. It must be
   obvious who is attacking, whom they hit, with what, and for how much. Light up
   the cells a shape covers. Show who has already acted this round. Include 1x,
   2x and 4x speed, pause and skip.
4. **Result screen:** who won, damage and healing per pet, then retry or go back
   and change the formation.

Aim for fights of about 45 to 90 seconds at 1x.

## Technical notes

- Vite, React 19 and Tailwind 4, in plain JavaScript. Run it with `npm run dev`;
  it is served at `http://localhost:5173/little-guys/`. The game menu is in `src/App.jsx`.
- Put the prototype in its own folder, `src/SquadBattler/`, with its own card on
  the menu. **Leave the existing Pet Battler in `src/Pets/` working and unchanged**
  so I can compare them.
- Load images through `assetUrl()` in `src/utils/assets.js`, or they break when deployed.
- `src/Pets/` works out the whole fight first from a random seed, then plays it
  back. Do the same: it lets you test thousands of fights without a browser. Keep
  the rules, the data and the visuals in separate files.
- Work on a new branch, `proto/squad-battler`, made from `origin/main`. Commit
  there if you like, but **don't push, merge or deploy**.
- `docs/` has uncommitted files from another chat, including this one. Leave them
  where they are and out of your commits.

## Things already learned

An earlier chat simulated a plain 5v5 version of the current game. Its notes are
in `docs/pet-battler-5v5/PLAN.md`, with a layout mockup beside it. That plan is
paused and you don't need to follow it. It also uses "row" to mean front and
back, so ignore its wording. Two findings carry over:

- With five pets sharing turns, specials arrive too late unless pets also charge
  when they are hit or start partly charged.
- The old fights take over 4 minutes at 1x, mostly from pausing on small events
  such as charge ticks.

## Before you say it's done

- Test the core rules directly: no unit acts twice in a round, melee never hits a
  unit with someone in front of it, ranged never hits a unit with someone behind it.
- Simulate many fights and check that **formation matters**: the same five pets in
  a sensible formation should clearly beat a bad one. Tell me the numbers.
- Check that every pet is worth picking in at least one squad, that no fight goes
  on forever, and that all 3 enemy teams can be beaten.
- Play it in the browser yourself, on all 3 teams, and fix what looks wrong or
  is hard to follow.

Make the design decisions yourself instead of asking me about each one. When it's
playable, tell me how to open it, what each pet does and where it likes to stand,
the main choices you made, and what you'd change next.
