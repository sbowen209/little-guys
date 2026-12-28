# How often each hero wins each fight

Made by `node src/Adventure/tools/odds.mjs --save`: 8,000 fights each, give or take 1%.
Every fight starts with all 5 Hearts. Heroes have the Power of the level they are at in the sheet, and **not their passives yet**, so real odds will be better.
Cost is how many Hearts a win takes on average. A Poacher or a Plaguespreader counts as won only if you also beat what comes after it.

| Zone | Enemy | Power | Hearts | Marinska<br>level 4, 198 | Gil<br>level 9, 244 | Tornado Werewolf<br>level 5, 229 | Crocagator<br>level 5, 218 | Shiva<br>level 7, 241 | Cost |
|---|---|---|---|---|---|---|---|---|---|
| 1A | Bog Bug | 130 | 2 | 92% | 96% | 95% | 94% | 96% | 1.0 |
| 1A | Bramble Hound | 145 | 4 | 86% | 93% | 92% | 90% | 93% | 1.7 |
| 1A | Corpse Flower | 120 | 3 | 95% | 98% | 98% | 97% | 98% | 1.0 |
| 1B | Minor Entropy | 120 | 4 | 94% | 98% | 97% | 96% | 97% | 1.3 |
| 1B | Kalvadi Raider | 150 | 3 | 87% | 95% | 93% | 92% | 94% | 1.5 |
| 1B | Poacher | 130 | 3 | 90% | 95% | 93% | 92% | 94% | 1.3 |
| 1C | Venom Spitter | 140 | 3 | 85% | 91% | 90% | 88% | 92% | 1.4 |
| 1C | Mire Man | 110 | 5 | 68% | 81% | 78% | 75% | 80% | 1.8 |
| 1C | Corpse Flower | 120 | 3 | 95% | 98% | 98% | 97% | 98% | 1.0 |
| 2A | Mire Mantis | 180 | 3 | 66% | 75% | 71% | 71% | 74% | 1.8 |
| 2A | Bog Bug | 150 | 2 | 89% | 94% | 92% | 92% | 94% | 1.1 |
| 2A | Bramble Hound | 165 | 4 | 77% | 89% | 87% | 84% | 88% | 1.9 |
| 2B | Bramble Thrasher | 155 | 3 | 87% | 95% | 92% | 91% | 95% | 1.7 |
| 2B | Minor Entropy | 140 | 4 | 89% | 95% | 94% | 92% | 95% | 1.5 |
| 2B | Kalvadi Raider | 170 | 3 | 81% | 91% | 89% | 86% | 91% | 1.6 |
| 2C | Viralmander | 150 | 4 | 74% | 84% | 82% | 79% | 83% | 2.3 |
| 2C | Toxic Hydra | 160 | 3 | 78% | 88% | 86% | 83% | 88% | 1.6 |
| 2C | Mire Man | 130 | 5 | 71% | 84% | 80% | 77% | 84% | 1.9 |
| 3A | Sars Strand Viralphage | 180 | 4 | 43% | 60% | 55% | 52% | 60% | 2.9 |
| 3A | Mire Mantis | 200 | 3 | 62% | 72% | 70% | 68% | 72% | 1.9 |
| 3A | Bog Bug | 170 | 2 | 84% | 91% | 89% | 88% | 91% | 1.2 |
| 3B | Bramble Terrorhound | 200 | 5 | 19% | 40% | 33% | 28% | 39% | 3.0 |
| 3B | Bramble Thrasher | 175 | 3 | 77% | 90% | 87% | 83% | 90% | 2.0 |
| 3B | Minor Entropy | 160 | 4 | 82% | 92% | 90% | 88% | 91% | 1.7 |
| 3C | Scourge Strand Viralphage | 180 | 4 | 65% | 84% | 78% | 75% | 82% | 2.0 |
| 3C | Viralmander | 170 | 4 | 64% | 78% | 75% | 72% | 78% | 2.4 |
| 3C | Toxic Hydra | 180 | 3 | 70% | 82% | 80% | 76% | 82% | 1.7 |
| 4A | Devastation Strand Viralphage | 210 | 6 | 23% | 42% | 35% | 31% | 41% | 3.4 |
| 4A | Sars Strand Viralphage | 200 | 4 | 35% | 53% | 47% | 42% | 51% | 3.0 |
| 4A | Swamp Mantis | 220 | 3 | 57% | 70% | 66% | 63% | 68% | 2.0 |
| 4B | Entropy Elemental | 200 | 5 | 35% | 60% | 54% | 48% | 60% | 2.6 |
| 4B | Bramble Terrorhound | 220 | 5 | 14% | 33% | 26% | 21% | 32% | 3.1 |
| 4B | Bramble Thrasher | 195 | 3 | 65% | 83% | 79% | 75% | 82% | 2.2 |
| 4C | Plaguespreader Viralphage | 150 | 2 | 24% | 40% | 34% | 30% | 38% | 2.8 |
| 4C | Scourge Strand Viralphage | 200 | 4 | 54% | 75% | 70% | 65% | 74% | 2.2 |
| 4C | Viralmander | 190 | 4 | 54% | 71% | 66% | 63% | 71% | 2.5 |
| 5A | Corpsepile Flower | 210 | 6 | 18% | 42% | 33% | 27% | 39% | 2.8 |
| 5A | Devastation Strand Viralphage | 230 | 6 | 16% | 33% | 27% | 24% | 31% | 3.4 |
| 5A | Sars Strand Viralphage | 220 | 4 | 26% | 44% | 38% | 34% | 44% | 3.0 |
| 5B | Chaos Entropy Elemental | 250 | 8 | 1% | 3% | 2% | 2% | 3% | 3.6 |
| 5B | Entropy Elemental | 220 | 5 | 25% | 49% | 40% | 35% | 46% | 2.7 |
| 5B | Bramble Terrorhound | 240 | 5 | 10% | 26% | 20% | 16% | 25% | 3.1 |
| 5C | Veggiesaur Female | 200 | 7 | 3% | 9% | 7% | 6% | 9% | 3.0 |
| 5C | Plaguespreader Viralphage | 170 | 2 | 12% | 25% | 20% | 17% | 23% | 3.0 |
| 5C | Scourge Strand Viralphage | 220 | 4 | 44% | 67% | 59% | 54% | 66% | 2.3 |
