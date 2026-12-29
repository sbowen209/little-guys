/**
 * @file data/swamp.js
 * @description The 45 fights of the Swamp, from Little Guys 4.0. docs/swamp/RULES.md is the sheet
 * itself, and tests/swamp.test.mjs holds the two against each other, wording included.
 *
 *   FIGHTS['1A'] = [fight, fight, fight]      which one is a roll of 1d3
 *   fight = { name, power, hearts, ability, drop, viralphage? }
 *     ability   { id, ...numbers }, see data/abilities.js
 *     drop      { item, n } or { item, d }     n of them, or a roll of 1d(d). `dare` is the die if you risk the Toxic Bog
 */

export const LEVELS = 5;
export const ZONES = ['A', 'B', 'C'];
/** The friend's own names, one for each column, and one zone that has a name to itself. */
export const ZONE_NAMES = { A: 'Poison Swamp', B: 'Deep Woods', C: 'Toxic Bog' };
export const nameOfZone = (id) => (id === '3B' ? 'Fishing Hole' : ZONE_NAMES[id[1]]);

const fight = (name, power, hearts, ability, drop) => ({ name, power, hearts, ability, drop });
const phage = (...all) => ({ ...fight(...all), viralphage: true });

const part = (size) => ({ item: `part_${size}`, n: 1 });
const roll = (item, d) => ({ item, d });

const poison = { id: 'poison' };
const firstStrike = { id: 'first_strike' };
const wither = { id: 'wither', power: 10 };
const vulnerable = { id: 'vulnerable' };
const rage = { id: 'rage', power: 50 };
const toxic = { id: 'toxic' };
const acid = { id: 'acid' };
const backlash = { id: 'backlash' };
const brambles = { id: 'brambles', upTo: 4, power: 80 };
const lastBreath = { id: 'last_breath' };
const plague = { id: 'plague' };
const sap = { id: 'sap', power: 10 };
const regrow = (hearts) => ({ id: 'regrow', hearts });
const heavy = (from) => ({ id: 'heavy', from });
const thorns = (upTo) => ({ id: 'thorns', upTo });

export const FIGHTS = {
  '1A': [
    fight('Bog Bug', 130, 2, poison, part('small')),
    fight('Bramble Hound', 145, 4, firstStrike, part('small')),
    fight('Corpse Flower', 120, 3, wither, roll('blue_flower', 10)),
  ],
  '1B': [
    fight('Minor Entropy', 120, 4, vulnerable, roll('motes', 100)),
    fight('Kalvadi Raider', 150, 3, rage, roll('delc', 50)),
    fight('Poacher', 130, 3, { id: 'ambush' }, roll('delc', 50)),
  ],
  '1C': [
    fight('Venom Spitter', 140, 3, toxic, part('small')),
    fight('Mire Man', 110, 5, regrow(2), { item: 'motes', d: 75, dare: 150 }),
    fight('Corpse Flower', 120, 3, wither, roll('red_flower', 10)),
  ],
  '2A': [
    fight('Mire Mantis', 180, 3, heavy(150), part('medium')),
    fight('Bog Bug', 150, 2, poison, roll('part_small', 2)),
    fight('Bramble Hound', 165, 4, firstStrike, roll('part_small', 2)),
  ],
  '2B': [
    fight('Bramble Thrasher', 155, 3, thorns(80), { item: 'bramble_bush', n: 1 }),
    fight('Minor Entropy', 140, 4, vulnerable, roll('motes', 150)),
    fight('Kalvadi Raider', 170, 3, rage, roll('delc', 100)),
  ],
  '2C': [
    fight('Viralmander', 150, 4, acid, part('medium')),
    fight('Toxic Hydra', 160, 3, toxic, roll('part_small', 2)),
    fight('Mire Man', 130, 5, regrow(1), { item: 'motes', d: 100, dare: 200 }),
  ],
  '3A': [
    phage('Sars Strand Viralphage', 180, 4, backlash, roll('poison_sludge', 10)),
    fight('Mire Mantis', 200, 3, heavy(170), roll('part_medium', 2)),
    fight('Bog Bug', 170, 2, poison, roll('part_small', 4)),
  ],
  '3B': [
    fight('Bramble Terrorhound', 200, 5, brambles, part('large')),
    fight('Bramble Thrasher', 175, 3, thorns(100), roll('bramble_bush', 2)),
    fight('Minor Entropy', 160, 4, vulnerable, roll('motes', 200)),
  ],
  '3C': [
    phage('Scourge Strand Viralphage', 180, 4, sap, roll('toxic_sludge', 4)),
    fight('Viralmander', 170, 4, acid, roll('part_medium', 2)),
    fight('Toxic Hydra', 180, 3, toxic, roll('part_small', 4)),
  ],
  '4A': [
    phage('Devastation Strand Viralphage', 210, 6, lastBreath, roll('poison_sludge', 30)),
    phage('Sars Strand Viralphage', 200, 4, backlash, roll('poison_sludge', 20)),
    fight('Swamp Mantis', 220, 3, heavy(190), roll('part_medium', 4)),
  ],
  '4B': [
    fight('Entropy Elemental', 200, 5, { id: 'rise', power: 100 }, roll('motes', 300)),
    fight('Bramble Terrorhound', 220, 5, brambles, roll('part_large', 2)),
    fight('Bramble Thrasher', 195, 3, thorns(120), roll('bramble_bush', 4)),
  ],
  '4C': [
    phage('Plaguespreader Viralphage', 150, 2, plague, roll('toxic_sludge', 30)),
    phage('Scourge Strand Viralphage', 200, 4, sap, roll('toxic_sludge', 20)),
    fight('Viralmander', 190, 4, acid, roll('part_medium', 4)),
  ],
  '5A': [
    fight('Corpsepile Flower', 210, 6, sap, part('rare')),
    phage('Devastation Strand Viralphage', 230, 6, lastBreath, roll('poison_sludge', 50)),
    phage('Sars Strand Viralphage', 220, 4, backlash, roll('poison_sludge', 50)),
  ],
  '5B': [
    fight('Chaos Entropy Elemental', 250, 8, { id: 'chaos' }, roll('motes', 5000)),
    fight('Entropy Elemental', 220, 5, { id: 'rise' }, roll('motes', 500)),
    fight('Bramble Terrorhound', 240, 5, brambles, roll('part_large', 4)),
  ],
  '5C': [
    fight('Veggiesaur Female', 200, 7, { id: 'overgrowth' }, part('rare')),
    phage('Plaguespreader Viralphage', 170, 2, plague, roll('toxic_sludge', 50)),
    phage('Scourge Strand Viralphage', 220, 4, sap, roll('toxic_sludge', 50)),
  ],
};
