/**
 * @file ui/belongings.js
 * @description What lies in the bottom left above your support: what you can use, and the signs for what is good or bad for you. No React, so it can be tested.
 *
 *   belongings(run) = [{ id, token, name, says, n?, uses?, isBad? }]
 *     token   what it looks like, see wheels.js
 *     uses    [[choice, label], ...] if it is something to use. Whether that is possible now, choices(run) says. Without `uses` it is a sign
 */

import { ALLIES, POTIONS } from '../data/allies.js';
import { HEROES, PASSIVES, has } from '../data/heroes.js';
import { nameOfZone } from '../data/swamp.js';
import { KINDS } from '../rules/run.js';
import { WHAT } from './wheels.js';

const badge = (id) => ({ art: ['badge', id] });
const item = (id, medal = 'slate') => ({ medal, art: ['item', id] });
const folk = (id, medal = 'green') => ({ medal, art: ['folk', id] });
const icon = (id, medal) => ({ medal, art: ['icon', id] });
const talent = (hero, does) => PASSIVES[hero].find((one) => one.does === does);

const POTION_USES = { rage: [['rage', 'Drink it']], intuition: [['guide', 'Choose the zone']], sensing: [['sense', 'Another Treasure'], ['sense_more', 'Another amount']] };

/** Once in a climb, and then it is gone. */
function toUse(run) {
  const { hero, used, ally, potion, milk, luck, traders, level } = run;
  const it = ALLIES[ally];
  const own = (does, medal, label) => { const { name, says } = talent(hero, does); return { id: does, token: icon(does, medal), name, says, uses: [[does, label]] }; };
  const support = (choice, label) => ({ id: choice, token: icon(choice, 'green'), name: it.name, says: it.says, uses: [[choice, label]] });
  return [
    ...(luck > 0 ? [{ id: 'luck', token: badge('luck'), n: luck, name: 'Luck', says: 'Once more, for what you rolled last. Never for a fight.', uses: [['reroll', 'Try it again']] }] : []),
    ...(potion ? [{ id: 'potion', token: item(`potion_${potion}`), name: `Potion of ${POTIONS[potion].name}`, says: POTIONS[potion].says, uses: POTION_USES[potion] ?? [] }] : []),
    ...(milk > 0 ? [{ id: 'milk', token: item('milk', 'blue'), name: 'Moo Moo Milk', says: 'A Heart back, in the Deep Woods.', uses: [['milk', 'Drink it']] }] : []),
    ...(it?.guides && !used.guide ? [support('guide', 'Choose the zone')] : []), ...(it?.foresees && !used.tell ? [support('tell', 'Ask what comes')] : []), ...(it?.fences && !used.fence ? [support('fence', 'Another Treasure')] : []),
    ...(has(hero, 'bloom') && !used.bloom ? [own('bloom', 'red', 'Draw the blade')] : []), ...(has(hero, 'whirl') && !used.whirl ? [own('whirl', 'blue', 'Let it blow')] : []),
    ...(has(hero, 'sacrifice') ? [own('sacrifice', 'red', 'Give a Heart')] : []),
    ...(traders.some((id) => id[0] === String(level)) ? [{ id: 'trader', token: folk('trader', 'slate'), name: 'Trader', says: 'He is still on this level.', uses: [['trader', 'Go to him']] }] : []),
  ];
}

/** What waits to happen, or lasts. In a fight Toxic, Vulnerable and the shell are as the fight has them. */
function signs(run) {
  const { fight, foresight, prizes, wax } = run;
  const [shell, vulnerable] = [fight ? fight.hero.shell : run.shell, run.vulnerable || fight?.vulnerable];
  const sign = (id, token, name, says, more) => ({ id, token, name, says, ...more });
  return [
    ...(shell ? [sign('shell', icon('shell', 'green'), 'Shell armor', 'Takes the first blow of a fight for you.')] : []),
    ...(run.used.rise ? [sign('rise', icon('second_life', 'gold'), 'Second life', `${HEROES[run.hero].name} got up again. That works once.`)] : []),
    ...(fight?.hero.toxic ? [sign('toxic', { medal: 'violet', art: ['show', 'skull_toxic'] }, 'Toxic', 'After each round, 1 time in 4 you lose a Heart.', { isBad: true })] : []),
    ...(run.toxicNext ? [sign('toxicNext', { medal: 'violet', art: ['show', 'skull_toxic'] }, 'Toxic', 'You will be Toxic in your next fight.', { isBad: true })] : []),
    ...(vulnerable ? [sign('vulnerable', icon('vulnerable', 'red'), 'Vulnerable', 'The next harm outside a fight costs 1 more Heart.', { isBad: true })] : []),
    ...(run.nextTreasure === 'double' ? [sign('double', badge('double_treasure'), 'A good sign', 'The next Treasure is doubled.')] : []),
    ...(run.nextTreasure === 'lost' ? [sign('lost', badge('lose_random'), 'A bad sign', 'The next Treasure is lost.', { isBad: true })] : []),
    ...(run.immune ? [sign('immune', item('poison_thistlevine', 'green'), 'Immune', 'Poison and toxic cannot hurt you in this climb.')] : []),
    ...(run.vaccine ? [sign('vaccine', item('toxic_thistlevine', 'violet'), 'Vaccine', '50 more Power against every Viralphage in this climb.')] : []),
    ...(run.mustFight ? [sign('mustFight', badge('fight'), 'Rested', 'The next roll is a Fight.', { isBad: true })] : []),
    ...(run.shuffle ? [sign('shuffle', badge('random_zone'), 'Shifting paths', 'The next zone on this level has three rolls you cannot know.')] : []),
    ...(run.abnormal ? [sign('abnormal', badge('more_difficult'), 'Abnormality', 'The next zone is like one of level 5.', { isBad: true })] : []),
    ...(wax ? [sign('wax', badge('fishing'), 'Pole Wax', `It adds ${wax} the next time you fish.`, { n: wax })] : []),
    ...(run.called ? [sign('called', item('kankerous_koi', 'blue'), 'The Koi', 'You choose which fish comes next.')] : []),
    ...(foresight?.dice.length ? [sign('foresight', badge('pick_opponent'), 'You know what comes', `Level ${foresight.zone[0]} - ${nameOfZone(foresight.zone)}: ${foresight.dice.map((die) => WHAT[KINDS[die - 1]]).join(', then ')}.`)] : []),
    ...(prizes ? [sign('prizes', badge('chest'), 'One prize more', 'The temple keeps it for you.', { n: prizes > 1 ? prizes : undefined })] : []),
  ];
}
export const belongings = (run) => [...toUse(run), ...signs(run)];
