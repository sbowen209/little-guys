# Pet Battler: true 5v5 redesign

Status: plan only. Nothing in `src/` has changed.

Numbers marked *tested* come from a scratch copy of the engine running these
rules with the real roster: level 5, +3 to every die, random teams with no
repeated species, 2,600 matches (about ±3.6 points per pet). Today's numbers use
the same setup with 4,000 matches.

![Formation mockup](formation-mockup.png)

## 1. The new battle

1. All ten pets are on the field from the opening bell. There is no bench.
2. The teams alternate turns. On a team's turn, **one** pet acts.
3. Pets act in lineup order, 1 to 5 and round again, skipping anyone who is down.
4. The acting pet attacks a **random** living enemy.
5. A knocked-out pet stays down. Nobody replaces it.
6. The last team with a pet standing wins.

The closest existing game is Hearthstone Battlegrounds: alternating sides, fixed
attack order, random targets.

### Front row and back row (recommended addition)

Slots 1-3 are the front row and 4-5 the back. A front-row pet is **twice as
likely to be targeted**. Targeting is still random.

Without this, lineup order stops mattering. Two copies of the same five pets,
arranged in opposite order (*tested*):

| Rule | Bulkiest pets in front wins | Hardest hitters in front wins |
|---|---|---|
| Today | 47% | 53% |
| 5v5, attack order only | 48% | 53% |
| **5v5 with front row x2** | **59%** | **43%** |

Bulky pets in front and hitters behind becomes a real decision. Tanks do not
need a separate taunt rule: with rows alone, every role averages 48.4-51.0%.

### Rules that change

| Rule | Today | 5v5 |
|---|---|---|
| First turn | Lead with the higher Max SPC | Team with the higher total Max SPC |
| After a knockout | The side that lost a pet goes next | Turns keep alternating |
| Fallen pet's charge | Inherited by its replacement | Lost |
| Stunned | Lose your turn | The same: that team's turn is spent |
| Stagnation | Hits both leads | Hits every living pet |
| "The opposing pet" | The enemy lead | Your target, or whoever attacked you |

### Special charge

Each pet acts a fifth as often, so with no change the first Special arrives on
turn 23 (today: turn 10-11). The fix:

- Every pet starts with **25** charge.
- A pet rolls its SPC die when it acts, **and again when it is targeted**.
- **Support** still charges while waiting. This keeps the protected rule in
  `PetBattler.md` section 4, but the share drops from 50% to **25%** of a roll.
  A Support now waits through four allies' turns, and 50% pushed the role to 53-57%.

### Result

| | Today | 5v5, kits untouched | 5v5, this plan |
|---|---|---|---|
| Turns per match | 84 | 84 | 77 |
| First Special (turn) | 10.5 | 23 | 12 |
| Specials per match | 11.8 | 9.8 | 17.8 |
| Winner's survivors | 1.5 | 2.2 | 2.1 |
| Role averages | 45-52% | 46-53% | 48-51% |
| Spread between pets (std dev) | 4.9 | 5.6 | 5.4 |
| Matches hitting the turn cap | 0 | 0 | 0 |

## 2. Abilities

27 of the 82 Specials and passives in use assume a lead or a bench. The other 55
work as written.

### Changed on purpose

| Pet | Ability | New behaviour | Why |
|---|---|---|---|
| Emboar | Heat Up | Burn the target **and one other enemy** | Already flagged as weak |
| Thunder Lion | Thunderstorm | 1 Stun Counter on **every** enemy, 1 Zaptap for you | Two counters on one random pet rarely becomes a stun |
| Bubble Trouble (both) | Bubble Shield | 1 permanent Damp on **every** enemy | Three on one random pet is mostly wasted |
| Mosstiff | Verdant Bloom | **Two** random allies gain a heart | The team is all there to heal |
| Balto | First Light | Double ATK and Advantage on your first action, and against enemies that have not acted yet. Advantage on DEF until you act | "First turn on the field" would cover most of the opening |
| Bellybummer | Spooked | At the bell, 1 Disadvantage on **every** enemy (was 10 on one) | Spreads the scare |
| Bellybummer | Stage Fright | At the bell, lock **one** random enemy's Special (was two) | It was the best pet in the first test at 63% |
| Felightning | Get Away | Paralyze **the killer** | Clearer cause and effect |

### Same effect, new wording

| Pet | Ability | Reads as |
|---|---|---|
| Watthog | Chain Shock, Chain Lightning | Other enemies instead of benched enemies |
| Punchadillo | Haymaker, Concussive Blast | Every other enemy |
| Decrephin | Sonic Boom | Stuns a random enemy other than the target |
| Swamp Fennec | Toxic Spray | The target and one other enemy |
| Balto | Sled Charge | 1 damage to the target and 1 to another enemy. Nobody is dragged in |
| Slicer | Sever | On a kill, the next enemy to act gets 2 Sliced |
| Gnollbacabra | Sunder | The target |
| Emboar, Mega Chicken, Decrephin, Swamp Fennec | Afterburn, Death Throes, Last Bite, Septic Burst | Hits the killer, or a random enemy if there was none |
| Swamp Fennec | Venom Blood | Poisons the attacker |
| Felightning, Mosstiff | Parting Charge, Last Bloom | Goes to the next ally to act |
| Balto, Bone Boar, Swamp Fennec | Fresh Legs, Ossuary Guard, Toxic Terrain | Triggers at the opening bell |

### Needs a tuning pass afterwards

- **Too strong:** Cerberus 59%, Bellybummer 58%, Scruffy 58%.
- **Too weak:** Gnollbacabra 39%, Decrephin 41%, both Bubble Troubles 42-43%.

Most of the weak ones are already near the bottom today.

## 3. The arena

- **Formation:** two facing crescents, three pets in front and two behind. The
  sand line moves up about 90px to make room.
- **Under each pet:** hearts and a charge bar only. Status icons sit on its outer edge.
- **Attacks travel:** the attacker leaves its spot, crosses to its actual target,
  strikes and returns. Ranged pets fire from where they stand. The attacker's
  empty spot and the target are both ringed.
- **Turn order strip:** the next eight pets to act, along the top. Playback
  controls move to a corner.
- **The roll:** one large ATK vs DEF on the wall, replacing the two bars.
- **Detail cards:** live dice and statuses for the two pets involved, in the
  bottom corners. Hovering any pet shows its card.
- **Knocked out:** the pet stays as a faded ghost so the losses are visible.
- **Pacing:** charge ticks and status expiries stop pausing the match. Estimated
  time at 1x falls from about 4.3 minutes to **about 2.2**.

## 4. What we take from Pokelike

Its battle code sends out the first living team member on each side, so it is
also lead against lead. It is not a model for the turn system.

The idea worth taking is **team traits**: it counts the types on your team and
grants tiered bonuses. For us that could be two or more pets sharing an element
or role. It is untested and not part of this build.

## 5. Build order

1. **Engine** (`engine/simulate.js`): turn rotation, targeting, charge, knockouts.
   Abilities reach the fight through a few `ctx` calls, so most kits need no
   logic change.
2. **Kits** (`data/abilities.js`, `data/passives.js`): both tables above, with
   card text.
3. **Checks** (`engine/balance.mjs`): replace the bench, switch-in and
   turn-after-knockout checks. Add checks for turn alternation, attack order,
   row weighting and waiting Support charge.
4. **Arena** (`ui/`): formation, travelling attacks, order strip, roll, cards.
   `BenchWings` goes.
5. **Setup screens**: front and back row slots in place of "Lead", in the Team
   Builder and the Gauntlet.
6. **Tuning and docs**: the outliers above, `PetBattler.md` v4.0, the tier-report skill.

Saved teams keep working, since slots 1-5 just become positions. Gauntlet scoring
does not change.
