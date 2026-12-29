# How often each hero wins each fight

Made by `node src/Adventure/tools/odds.mjs --save`: 8,000 fights each, give or take 1%.
Every fight starts with all 5 Hearts. Heroes have the Power of the level they are at now, and their own passives as far as they work in a fight. Crocagator starts with his shell, Shiva still has her second life and 10 Power for every level, and Gil does not use his blade.
Cost is how many Hearts a win takes on average. A Poacher or a Plaguespreader counts as won only if you also beat what comes after it.

| Zone | Enemy | Power | Hearts | Marinska<br>level 4, 198 | Gil<br>level 9, 244 | Tornado Werewolf<br>level 5, 229 | Crocagator<br>level 5, 218 | Shiva<br>level 5, 234 | Cost |
|---|---|---|---|---|---|---|---|---|---|
| 1A | Bog Bug | 130 | 2 | 93% | 96% | 97% | 97% | 100% | 0.7 |
| 1A | Bramble Hound | 145 | 4 | 90% | 94% | 95% | 95% | 100% | 1.3 |
| 1A | Corpse Flower | 120 | 3 | 97% | 99% | 99% | 99% | 100% | 0.7 |
| 1B | Minor Entropy | 120 | 4 | 96% | 98% | 98% | 98% | 100% | 0.9 |
| 1B | Kalvadi Raider | 150 | 3 | 89% | 96% | 95% | 96% | 100% | 1.2 |
| 1B | Poacher | 130 | 3 | 93% | 95% | 96% | 96% | 99% | 1.0 |
| 1C | Venom Spitter | 140 | 3 | 87% | 93% | 94% | 94% | 99% | 1.1 |
| 1C | Mire Man | 110 | 5 | 83% | 83% | 82% | 82% | 96% | 1.4 |
| 1C | Corpse Flower | 120 | 3 | 96% | 98% | 99% | 99% | 100% | 0.7 |
| 2A | Mire Mantis | 180 | 3 | 69% | 76% | 84% | 81% | 94% | 1.5 |
| 2A | Bog Bug | 150 | 2 | 90% | 95% | 97% | 95% | 100% | 0.8 |
| 2A | Bramble Hound | 165 | 4 | 82% | 90% | 92% | 91% | 99% | 1.5 |
| 2B | Bramble Thrasher | 155 | 3 | 90% | 95% | 97% | 96% | 100% | 1.3 |
| 2B | Minor Entropy | 140 | 4 | 92% | 96% | 97% | 97% | 100% | 1.1 |
| 2B | Kalvadi Raider | 170 | 3 | 84% | 93% | 94% | 92% | 99% | 1.3 |
| 2C | Viralmander | 150 | 4 | 82% | 85% | 91% | 89% | 99% | 1.9 |
| 2C | Toxic Hydra | 160 | 3 | 82% | 89% | 92% | 90% | 99% | 1.2 |
| 2C | Mire Man | 130 | 5 | 82% | 86% | 87% | 85% | 98% | 1.5 |
| 3A | Sars Strand Viralphage | 180 | 4 | 58% | 59% | 73% | 67% | 95% | 2.6 |
| 3A | Mire Mantis | 200 | 3 | 66% | 74% | 83% | 79% | 95% | 1.5 |
| 3A | Bog Bug | 170 | 2 | 85% | 92% | 96% | 93% | 99% | 1.0 |
| 3B | Bramble Terrorhound | 200 | 5 | 30% | 44% | 54% | 41% | 87% | 2.7 |
| 3B | Bramble Thrasher | 175 | 3 | 82% | 92% | 94% | 91% | 100% | 1.5 |
| 3B | Minor Entropy | 160 | 4 | 87% | 93% | 95% | 93% | 100% | 1.3 |
| 3C | Scourge Strand Viralphage | 180 | 4 | 71% | 86% | 89% | 84% | 99% | 1.6 |
| 3C | Viralmander | 170 | 4 | 72% | 78% | 87% | 83% | 99% | 2.0 |
| 3C | Toxic Hydra | 180 | 3 | 74% | 85% | 91% | 85% | 98% | 1.4 |
| 4A | Devastation Strand Viralphage | 210 | 6 | 34% | 45% | 50% | 43% | 86% | 3.2 |
| 4A | Sars Strand Viralphage | 200 | 4 | 47% | 52% | 69% | 58% | 93% | 2.6 |
| 4A | Swamp Mantis | 220 | 3 | 61% | 71% | 83% | 76% | 94% | 1.6 |
| 4B | Entropy Elemental | 200 | 5 | 48% | 66% | 68% | 59% | 95% | 2.2 |
| 4B | Bramble Terrorhound | 220 | 5 | 23% | 37% | 48% | 33% | 85% | 2.8 |
| 4B | Bramble Thrasher | 195 | 3 | 72% | 86% | 91% | 85% | 99% | 1.8 |
| 4C | Plaguespreader Viralphage | 150 | 2 | 36% | 41% | 61% | 42% | 85% | 2.5 |
| 4C | Scourge Strand Viralphage | 200 | 4 | 60% | 80% | 84% | 76% | 98% | 1.8 |
| 4C | Viralmander | 190 | 4 | 63% | 73% | 82% | 75% | 98% | 2.1 |
| 5A | Corpsepile Flower | 210 | 6 | 27% | 48% | 55% | 38% | 92% | 2.5 |
| 5A | Devastation Strand Viralphage | 230 | 6 | 26% | 36% | 41% | 33% | 83% | 3.3 |
| 5A | Sars Strand Viralphage | 220 | 4 | 37% | 44% | 63% | 50% | 92% | 2.7 |
| 5B | Chaos Entropy Elemental | 250 | 8 | 2% | 5% | 7% | 3% | 38% | 3.4 |
| 5B | Entropy Elemental | 220 | 5 | 36% | 52% | 56% | 46% | 92% | 2.3 |
| 5B | Bramble Terrorhound | 240 | 5 | 17% | 30% | 42% | 25% | 83% | 2.8 |
| 5C | Veggiesaur Female | 200 | 7 | 7% | 11% | 16% | 9% | 47% | 2.8 |
| 5C | Plaguespreader Viralphage | 170 | 2 | 23% | 27% | 49% | 26% | 74% | 2.7 |
| 5C | Scourge Strand Viralphage | 220 | 4 | 51% | 72% | 79% | 66% | 97% | 2.0 |
