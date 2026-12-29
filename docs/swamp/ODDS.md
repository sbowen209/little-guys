# How often each hero wins each fight

Made by `node src/Adventure/tools/odds.mjs --save`: 8,000 fights each, give or take 1%.
Every fight starts with all 5 Hearts. Heroes have the Power of the level they are at in the sheet, and their own passives as far as they work in a fight. Crocagator starts with his shell, Shiva still has her second life and 10 Power for every level, and Gil does not use his blade.
Cost is how many Hearts a win takes on average. A Poacher or a Plaguespreader counts as won only if you also beat what comes after it.

| Zone | Enemy | Power | Hearts | Marinska<br>level 4, 198 | Gil<br>level 9, 244 | Tornado Werewolf<br>level 5, 229 | Crocagator<br>level 5, 218 | Shiva<br>level 7, 241 | Cost |
|---|---|---|---|---|---|---|---|---|---|
| 1A | Bog Bug | 130 | 2 | 93% | 96% | 97% | 97% | 100% | 0.8 |
| 1A | Bramble Hound | 145 | 4 | 88% | 94% | 95% | 95% | 100% | 1.4 |
| 1A | Corpse Flower | 120 | 3 | 96% | 99% | 99% | 99% | 100% | 0.8 |
| 1B | Minor Entropy | 120 | 4 | 96% | 98% | 98% | 98% | 100% | 1.0 |
| 1B | Kalvadi Raider | 150 | 3 | 90% | 95% | 95% | 96% | 100% | 1.2 |
| 1B | Poacher | 130 | 3 | 93% | 96% | 96% | 96% | 100% | 1.1 |
| 1C | Venom Spitter | 140 | 3 | 87% | 92% | 94% | 94% | 99% | 1.2 |
| 1C | Mire Man | 110 | 5 | 80% | 83% | 83% | 82% | 96% | 1.5 |
| 1C | Corpse Flower | 120 | 3 | 96% | 99% | 99% | 99% | 100% | 0.8 |
| 2A | Mire Mantis | 180 | 3 | 69% | 75% | 84% | 82% | 94% | 1.5 |
| 2A | Bog Bug | 150 | 2 | 90% | 95% | 97% | 95% | 100% | 0.9 |
| 2A | Bramble Hound | 165 | 4 | 82% | 91% | 92% | 90% | 99% | 1.6 |
| 2B | Bramble Thrasher | 155 | 3 | 90% | 96% | 97% | 96% | 100% | 1.3 |
| 2B | Minor Entropy | 140 | 4 | 92% | 96% | 97% | 96% | 100% | 1.2 |
| 2B | Kalvadi Raider | 170 | 3 | 84% | 93% | 94% | 93% | 100% | 1.3 |
| 2C | Viralmander | 150 | 4 | 80% | 85% | 90% | 88% | 99% | 1.9 |
| 2C | Toxic Hydra | 160 | 3 | 81% | 88% | 92% | 90% | 99% | 1.3 |
| 2C | Mire Man | 130 | 5 | 79% | 86% | 87% | 86% | 99% | 1.6 |
| 3A | Sars Strand Viralphage | 180 | 4 | 54% | 60% | 73% | 68% | 95% | 2.6 |
| 3A | Mire Mantis | 200 | 3 | 65% | 73% | 84% | 79% | 95% | 1.6 |
| 3A | Bog Bug | 170 | 2 | 85% | 92% | 96% | 92% | 99% | 1.0 |
| 3B | Bramble Terrorhound | 200 | 5 | 27% | 44% | 55% | 41% | 89% | 2.7 |
| 3B | Bramble Thrasher | 175 | 3 | 81% | 92% | 94% | 92% | 100% | 1.6 |
| 3B | Minor Entropy | 160 | 4 | 86% | 93% | 95% | 93% | 100% | 1.4 |
| 3C | Scourge Strand Viralphage | 180 | 4 | 70% | 86% | 90% | 85% | 99% | 1.7 |
| 3C | Viralmander | 170 | 4 | 72% | 79% | 87% | 83% | 98% | 2.0 |
| 3C | Toxic Hydra | 180 | 3 | 73% | 84% | 91% | 85% | 99% | 1.4 |
| 4A | Devastation Strand Viralphage | 210 | 6 | 32% | 44% | 49% | 43% | 87% | 3.3 |
| 4A | Sars Strand Viralphage | 200 | 4 | 46% | 53% | 68% | 58% | 94% | 2.7 |
| 4A | Swamp Mantis | 220 | 3 | 59% | 73% | 82% | 75% | 94% | 1.6 |
| 4B | Entropy Elemental | 200 | 5 | 44% | 66% | 66% | 60% | 96% | 2.2 |
| 4B | Bramble Terrorhound | 220 | 5 | 21% | 36% | 47% | 33% | 87% | 2.8 |
| 4B | Bramble Thrasher | 195 | 3 | 70% | 86% | 91% | 84% | 99% | 1.8 |
| 4C | Plaguespreader Viralphage | 150 | 2 | 32% | 40% | 63% | 43% | 87% | 2.6 |
| 4C | Scourge Strand Viralphage | 200 | 4 | 60% | 79% | 84% | 75% | 98% | 1.9 |
| 4C | Viralmander | 190 | 4 | 61% | 73% | 83% | 75% | 98% | 2.2 |
| 5A | Corpsepile Flower | 210 | 6 | 25% | 47% | 54% | 38% | 92% | 2.5 |
| 5A | Devastation Strand Viralphage | 230 | 6 | 23% | 36% | 41% | 33% | 84% | 3.3 |
| 5A | Sars Strand Viralphage | 220 | 4 | 37% | 46% | 63% | 49% | 92% | 2.7 |
| 5B | Chaos Entropy Elemental | 250 | 8 | 2% | 5% | 7% | 3% | 40% | 3.4 |
| 5B | Entropy Elemental | 220 | 5 | 33% | 53% | 56% | 47% | 93% | 2.4 |
| 5B | Bramble Terrorhound | 240 | 5 | 16% | 30% | 41% | 24% | 85% | 2.8 |
| 5C | Veggiesaur Female | 200 | 7 | 7% | 11% | 17% | 9% | 49% | 2.8 |
| 5C | Plaguespreader Viralphage | 170 | 2 | 20% | 26% | 48% | 26% | 75% | 2.8 |
| 5C | Scourge Strand Viralphage | 220 | 4 | 50% | 72% | 78% | 66% | 98% | 2.0 |
