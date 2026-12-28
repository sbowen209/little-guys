# How often each hero wins each fight

Made by `node src/Adventure/tools/odds.mjs --save`: 8,000 fights each, give or take 1%.
Every fight starts with all 5 Hearts. Heroes have the Power of the level they are at in the sheet, and their own passives as far as they work in a fight. Crocagator starts with his shell, Shiva still has her second life and 10 Power for every level, and Gil does not use his blade.
Cost is how many Hearts a win takes on average. A Poacher or a Plaguespreader counts as won only if you also beat what comes after it.

| Zone | Enemy | Power | Hearts | Marinska<br>level 4, 198 | Gil<br>level 9, 244 | Tornado Werewolf<br>level 5, 229 | Crocagator<br>level 5, 218 | Shiva<br>level 7, 241 | Cost |
|---|---|---|---|---|---|---|---|---|---|
| 1A | Bog Bug | 130 | 2 | 93% | 96% | 96% | 97% | 100% | 0.8 |
| 1A | Bramble Hound | 145 | 4 | 89% | 94% | 93% | 95% | 100% | 1.4 |
| 1A | Corpse Flower | 120 | 3 | 96% | 99% | 98% | 99% | 100% | 0.8 |
| 1B | Minor Entropy | 120 | 4 | 96% | 98% | 97% | 99% | 100% | 1.0 |
| 1B | Kalvadi Raider | 150 | 3 | 89% | 96% | 95% | 95% | 100% | 1.2 |
| 1B | Poacher | 130 | 3 | 93% | 96% | 95% | 96% | 100% | 1.1 |
| 1C | Venom Spitter | 140 | 3 | 87% | 92% | 92% | 94% | 100% | 1.2 |
| 1C | Mire Man | 110 | 5 | 80% | 83% | 80% | 83% | 96% | 1.5 |
| 1C | Corpse Flower | 120 | 3 | 96% | 99% | 98% | 99% | 100% | 0.8 |
| 2A | Mire Mantis | 180 | 3 | 69% | 76% | 77% | 81% | 95% | 1.6 |
| 2A | Bog Bug | 150 | 2 | 90% | 95% | 95% | 95% | 100% | 0.9 |
| 2A | Bramble Hound | 165 | 4 | 81% | 91% | 89% | 90% | 99% | 1.6 |
| 2B | Bramble Thrasher | 155 | 3 | 89% | 95% | 95% | 96% | 100% | 1.4 |
| 2B | Minor Entropy | 140 | 4 | 92% | 96% | 95% | 97% | 100% | 1.2 |
| 2B | Kalvadi Raider | 170 | 3 | 83% | 93% | 91% | 92% | 100% | 1.4 |
| 2C | Viralmander | 150 | 4 | 79% | 84% | 85% | 88% | 99% | 2.0 |
| 2C | Toxic Hydra | 160 | 3 | 81% | 88% | 88% | 89% | 99% | 1.4 |
| 2C | Mire Man | 130 | 5 | 79% | 87% | 83% | 86% | 99% | 1.6 |
| 3A | Sars Strand Viralphage | 180 | 4 | 54% | 61% | 63% | 67% | 95% | 2.7 |
| 3A | Mire Mantis | 200 | 3 | 65% | 75% | 76% | 78% | 95% | 1.6 |
| 3A | Bog Bug | 170 | 2 | 85% | 92% | 92% | 93% | 99% | 1.0 |
| 3B | Bramble Terrorhound | 200 | 5 | 28% | 44% | 44% | 42% | 89% | 2.8 |
| 3B | Bramble Thrasher | 175 | 3 | 81% | 92% | 89% | 92% | 100% | 1.7 |
| 3B | Minor Entropy | 160 | 4 | 86% | 93% | 92% | 93% | 100% | 1.4 |
| 3C | Scourge Strand Viralphage | 180 | 4 | 70% | 85% | 84% | 85% | 99% | 1.8 |
| 3C | Viralmander | 170 | 4 | 72% | 80% | 80% | 83% | 98% | 2.1 |
| 3C | Toxic Hydra | 180 | 3 | 73% | 85% | 84% | 85% | 98% | 1.5 |
| 4A | Devastation Strand Viralphage | 210 | 6 | 33% | 44% | 41% | 43% | 87% | 3.3 |
| 4A | Sars Strand Viralphage | 200 | 4 | 46% | 53% | 56% | 58% | 94% | 2.7 |
| 4A | Swamp Mantis | 220 | 3 | 60% | 72% | 73% | 75% | 94% | 1.7 |
| 4B | Entropy Elemental | 200 | 5 | 44% | 65% | 60% | 59% | 96% | 2.3 |
| 4B | Bramble Terrorhound | 220 | 5 | 22% | 36% | 35% | 33% | 87% | 2.8 |
| 4B | Bramble Thrasher | 195 | 3 | 69% | 85% | 84% | 85% | 99% | 1.9 |
| 4C | Plaguespreader Viralphage | 150 | 2 | 32% | 40% | 47% | 43% | 87% | 2.6 |
| 4C | Scourge Strand Viralphage | 200 | 4 | 59% | 80% | 76% | 76% | 99% | 1.9 |
| 4C | Viralmander | 190 | 4 | 61% | 72% | 74% | 76% | 98% | 2.2 |
| 5A | Corpsepile Flower | 210 | 6 | 25% | 47% | 42% | 38% | 92% | 2.6 |
| 5A | Devastation Strand Viralphage | 230 | 6 | 23% | 36% | 33% | 33% | 84% | 3.3 |
| 5A | Sars Strand Viralphage | 220 | 4 | 37% | 45% | 49% | 49% | 92% | 2.8 |
| 5B | Chaos Entropy Elemental | 250 | 8 | 2% | 5% | 4% | 3% | 40% | 3.4 |
| 5B | Entropy Elemental | 220 | 5 | 33% | 53% | 46% | 47% | 93% | 2.4 |
| 5B | Bramble Terrorhound | 240 | 5 | 15% | 30% | 28% | 24% | 85% | 2.9 |
| 5C | Veggiesaur Female | 200 | 7 | 6% | 11% | 10% | 9% | 50% | 2.8 |
| 5C | Plaguespreader Viralphage | 170 | 2 | 20% | 27% | 32% | 26% | 74% | 2.8 |
| 5C | Scourge Strand Viralphage | 220 | 4 | 50% | 73% | 69% | 66% | 98% | 2.1 |
