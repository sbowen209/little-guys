# The five heroes as units

Marinska, Garou, Renekton, Shiva and Remielle, all in the beta since 30 December 2026. Cards: `src/SquadBattler/data/heroes.js`, stats in `stats.js` next to it, passives in `passives.js`. How Shiva and Garou came about is in `LITTLE-GUYS.md` on branch `proto/little-guys-units`.

**"Mine" is Claude's reading or number, and not confirmed.** Everything else is from the owner.

## Renekton
Tank, melee. Attacks as Water, defends as Shadow. 1200 Health, 70 Attack, 124 / 102 defence, 25 Special charge.
- **Minefield** (legendary): the fight starts with two sea mines in open enemy squares, or as many as there is room for. One goes off for massive damage (power 130, mine) when somebody hits it.
- **Thick Hide**: immune to debuffs, and 1 Block every round.
- **Shove Off**: basic attacks knock the enemy in a vector away from him.
- **Special, Tidal Wave** (power 48, mine): a wave in one of four directions, at random. It damages every enemy, takes every mine along until it hits an enemy or the edge, and leaves one more mine.
- Mine: the names. A mine also goes off when an enemy is moved into it by anything at all. The knock is one square, straight back or at an angle, and slides along where it is blocked. A mine stops behind another one.

## Marinska
Affinity Attacker, ranged, Shadow. 440 Health, 102 Attack, 68 / 90 defence, 30 Special charge.
- **Pool of Blood** (legendary): a pool under all enemies that does low damage, and all of that heals her.
- **Blood Drinker**: basic attacks give her some health back (35% of the damage, mine).
- **Airborne**: in the backline she dodges 5 in 6 melee attacks, and 1 in 6 from afar or on an area.
- **Special, Blood Rain** ("it's like the elephants but cooler. figure it out"), so all of this is mine: it pours down on every enemy at once (22), and the next three rounds start with rain on all of them (10) and a lance of blood on one at random (42). Half of all that damage heals her, and what she has no need for goes to her most hurt ally. Used again while it rains, it lasts as long again and a lance strikes everyone.
- Mine: the pool works at the start of every round, for as long as she stands. A melee attack on an area counts as an area.

## Remielle
Affinity Tank ("Tank or Aff Tank. decide whats better"), melee. Attacks as Earth, defends as Shadow. 500 Health, 120 Attack, 130 / 142 defence. The best defences of the five.
- **Ram Force** (legendary): she rises as the fight starts. Her attack takes her to the open enemy square where she hits the most, she hits everyone next to it and knocks them away, and then she is back in front of the ally with the least health. Below 100 health she is back to her normal picture, and that is over until the next fight, if she starts that one with 100 or more.
- **Sorrow**: the first two attacks on her every turn do nothing. After those, a melee attacker does its damage and then has a 1 in 4 chance of being carried off. It is next to her, does nothing and cannot be targeted, until she falls below 100. Two at most. If those are the last ones left, the fight is won.
- **Head Maid**: once a turn she cleans herself and an ally next to her.
- **She has no special.** The owner's list has none for her, so nobody made one up. `none: true` on her card is all that has to go.
- Mine: Affinity Tank, because most of the swamp does affinity damage and Renekton is the Tank for the other kind. 100 health is 100 at every level. Of several squares where she hits as many, she takes the one with the most room to knock them away. Ignoring attacks stops below 100 too. "Turn" is a round. She does not clean off a stun. A special that strikes more than once counts as one attack. Damage over time and what passives do are no attacks, so Sorrow does not stop them. The ones she carries do not lose health to poison either.
- **Good to know**: against one or two enemies who each attack once a round, nothing they attack with ever hurts her.

## Garou
Buffed on 30 December ("u can buff him a bit then"): 1000 Health, 115 Attack, 112 / 98 defence. It was 750, 103 and 101 / 87.

## How strong they are
A first guess: "I don't want to do a big balance test right now". They should all be about as strong, with Remielle and then Shiva on top. From `node src/Redux/tools/runs.mjs 1000`, each at their own level with two random pets:

| | Hard fight on level 2, won | Reaches the end of the beta |
|---|---|---|
| Remielle | 98% | 89% |
| Marinska | 80% | 71% |
| Renekton | 88% | 65% |
| Shiva | 87% | 63% |
| Garou | 57% | 58% |

- **With five heroes the armies are smaller**: 11 pets over five is a hero and two pets each. With only Shiva and Garou it was a hero and four, and they reached the end 83% of the time.
- Remielle is level 5, which is mine: she is not in the Swamp. Marinska is level 4 there, and so here.

## Where it is
- Rules in `src/SquadBattler/rules/simulate.js`: `mines`, `runTide`, `awayFrom`, `comeHome`, `snatch`, `letGo`, `bleedOn`. Fights without these three go exactly as before: 700 fights were compared, beat by beat.
- Pictures: `Sea.jsx`, `Blood.jsx`, `Sorrow.jsx` and `guys.css` in `src/SquadBattler/ui`. The mines, the pool, the wave, the rain and the arm are drawn in code. The heroes are the friend's own pictures.
- Tests: `src/SquadBattler/tests/heroes.test.mjs`.
