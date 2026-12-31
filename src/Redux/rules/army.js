/**
 * @file rules/army.js
 * @description Putting the armies together, before a cycle and in it. Pure: no React, no Math.random.
 *
 *   armies = { heroId: { cells: { cell: unitId }, ace, locked } }     `ace` is the pet that was drawn for this hero. `locked` for a hero who sits this cycle out: its pets cannot go with anyone else
 *   member = { id, cell, level, ace, hp, shield, charge, status, raised, falls, alive, captain, guest, fixed, warded, lost }     one of a run. `hp` is null while it is unhurt.
 *            A `guest` joined on the way, and one that is `fixed` cannot be moved by hand.
 *            `cell` is where you put it, and `ended` where the last fight left it, until it walks off to the next zone.
 *            `raised` is all that raised its stats for good, in that order: [[status, share], ...], as simulate() has it
 */
import { statsAt } from '../../SquadBattler/rules/levels.js';
import { unitDef } from '../../SquadBattler/rules/simulate.js';
import { TUNING as T } from '../../SquadBattler/rules/tuning.js';
import { spotFor } from '../../SquadBattler/rules/builder.js';
import { cellOf, sizeOf, without } from '../../SquadBattler/rules/formation.js';
import { CELLS, areAdjacent } from '../../SquadBattler/rules/grid.js';
import { PET_IDS } from '../../SquadBattler/data/pets.js';
import { STATUSES, isDebuff } from '../../SquadBattler/data/statuses.js';
import { HEROES, READY } from '../data/heroes.js';

/** These two go together: whoever has one of them has the other (the owner, 30 December 2026). */
const MATES = { lovey: 'dovey', dovey: 'lovey' };
/** A pet, and whoever goes wherever it goes. */
export const withMate = (id) => (MATES[id] ? [id, MATES[id]] : [id]);

/** `roll(n)` is 1 to n. */
export const draw = (list, count, roll) => { const pool = [...list]; return Array.from({ length: Math.min(count, pool.length) }, () => pool.splice(roll(pool.length) - 1, 1)[0]); };
/** Where somebody who comes along stands: where it belongs if that is next to its mate, or else next to it, or else wherever there is room. */
const spotBeside = (cells, id, cell) => {
  const free = CELLS.filter((one) => !cells[one]);
  const best = spotFor({ cells }, id);
  const near = free.filter((one) => areAdjacent(one, cell));
  return near.includes(best) || !near.length ? best ?? free[0] : near[0];
};
/** Puts a pet in a cell, and its mate beside it. */
const seat = (cells, id, cell) => { const [, mate] = withMate(id); const next = { ...cells, [cell]: id }; return mate ? { ...next, [spotBeside(next, mate, cell)]: mate } : next; };

/**
 * Each of these heroes with one random pet, which is their Ace: it has the Ace's buff, and it stays with them (the owner, 30 December 2026). `kept` is { hero: pet }
 * for those who sit out: whoever was their Ace when they fell sits out with them.
 */
export function dealArmies(out, roll, heroes = READY, kept = {}, farm = PET_IDS) {
  let pets = draw(farm, farm.length, roll).filter((id) => !Object.values(kept).flatMap(withMate).includes(id));
  return Object.fromEntries(heroes.map((id) => {
    const isOut = out.includes(id);
    const ace = isOut ? kept[id] ?? null : pets[0];
    const start = { [HEROES[id].stands]: id };
    if (ace) pets = pets.filter((one) => !withMate(ace).includes(one));
    return [id, { cells: ace ? seat(start, ace, spotFor({ cells: start }, ace)) : start, ace, ...(isOut && { locked: true }) }];
  }));
}
/** `farm` is every pet you have: the eleven, and whoever you have tamed since (farmOf in book.js). */
export const benchOf = (armies, farm = PET_IDS) => farm.filter((id) => !Object.values(armies).some(({ cells }) => cellOf(cells, id)));
export const armyOf = (armies, id) => Object.keys(armies).find((hero) => cellOf(armies[hero].cells, id)) ?? null;
const goers = (armies) => Object.keys(armies).filter((id) => !armies[id].locked);
/** Who does not leave this army: its Ace, and the mate of its Ace. */
export const boundTo = ({ ace }) => (ace ? withMate(ace) : []);
/**
 * How large an army can be, hero included: as large as the largest one is when every pet there is goes along and they are shared out evenly, so that none
 * is two larger than another (the owner, 30 December 2026). Pets who sit out do not count, and five is the most a fight has room for.
 */
export const limitOf = (armies, farm = PET_IDS) => {
  const pets = farm.filter((id) => !armies[armyOf(armies, id)]?.locked).length;
  return Math.min(T.MAX_SQUAD, 1 + Math.ceil(pets / goers(armies).length));
};

/**
 * Puts a pet, or a hero in its own army, in a cell. Whoever stands there trades places with it, or goes to the bench. Lovey and Dovey always go together,
 * whichever of them you move, and also when they are the ones who make room. Returns { armies } or { why }.
 */
export function place(armies, id, hero, cell, farm = PET_IDS) {
  const target = armies[hero];
  const from = armyOf(armies, id);
  if (!target || target.locked) return { why: 'That army stays at home this cycle.' };
  if (from && armies[from].locked) return { why: `${unitDef(id).name} sits this cycle out.` };
  if (armies[id] && id !== hero) return { why: 'Every hero leads an army of their own.' };
  const there = target.cells[cell] ?? null;
  if (there === id) return { armies };
  if (from === hero) {
    const old = cellOf(target.cells, id);
    const cells = { ...without(target.cells, id), [cell]: id, ...(there && { [old]: there }) };
    return { armies: { ...armies, [hero]: { ...target, cells } } };
  }
  if (there === hero) return { why: 'The hero stays. Pick another square.' };
  const bound = (army, who) => `${unitDef(who).name} ${army.ace === who ? 'is the Ace here' : 'stays with the Ace here'}, and does not leave.`;
  if (from && boundTo(armies[from]).includes(id)) return { why: bound(armies[from], id) };
  if (there && boundTo(target).includes(there)) return { why: bound(target, there) };
  const [comes, goes] = [withMate(id), there ? withMate(there) : []];
  const limit = limitOf(armies, farm);
  const leave = (cells, who) => who.reduce(without, cells);
  if (sizeOf(target.cells) - goes.length + comes.length > limit) return { why: comes.length > goes.length && comes.length > 1 ? `Lovey and Dovey go together, and an army is ${limit} at most now, hero included.` : `An army is ${limit} at most now, hero included. Put it on another pet to swap them.` };
  if (from && sizeOf(armies[from].cells) - comes.length + goes.length > limit) return { why: `Lovey and Dovey go together, and an army is ${limit} at most now, hero included.` };
  const next = { ...armies, [hero]: { ...target, cells: seat(leave(target.cells, goes), id, cell) } };
  if (from) {
    const left = leave(armies[from].cells, comes);
    next[from] = { ...armies[from], cells: there ? seat(left, there, cellOf(armies[from].cells, id)) : left };
  }
  return { armies: next };
}
/** Adds a pet where one like it belongs. */
export const join = (armies, id, hero, farm = PET_IDS) => {
  const { cells } = armies[hero];
  const cell = spotFor({ cells }, id) ?? CELLS.find((one) => !cells[one]);
  return cell ? place(armies, id, hero, cell, farm) : { why: `An army is ${limitOf(armies, farm)} at most now, hero included.` };
};
/** Sends a pet home. */
export const sendHome = (armies, id) => {
  const hero = armyOf(armies, id);
  if (!hero || armies[hero].locked || armies[id]) return { why: armies[id] ? 'The hero leads this army.' : null };
  if (boundTo(armies[hero]).includes(id)) return { why: `${unitDef(id).name} goes with ${unitDef(hero).name} this cycle.` };
  return { armies: { ...armies, [hero]: { ...armies[hero], cells: withMate(id).reduce(without, armies[hero].cells) } } };
};
/** Why these armies cannot go yet, or null. All that go must be within 1 of each other in size (the friend). */
export function whyNot(armies) {
  const sizes = goers(armies).map((id) => sizeOf(armies[id].cells));
  return Math.max(...sizes) - Math.min(...sizes) > 1 ? 'The armies must be within 1 of each other in size.' : null;
}

/* ── IN A RUN ────────────────────────────────────────────────────── */

/** `levelOf(id)` is the level a pet has by now. */
export const muster = (cells, hero, level, ace = null, levelOf = (id) => unitDef(id).level ?? 1) => Object.entries(cells).map(([cell, id]) => ({
  id, cell: Number(cell), level: id === hero ? level : levelOf(id), hp: null, charge: T.CHARGE_START, status: {}, falls: 0, alive: true, ...(id === hero && { captain: true }), ...(id === ace && { ace: true }),
}));
/** Shiva has come back for the second time, and stays as she is. */
const isRisen = ({ falls }) => falls >= 2;
const raisedOf = (member) => member.raised ?? (isRisen(member) ? [['risen', T.RISEN]] : []);
/** Full health as its card has it, and with all that raised it. */
export const firstOf = (member) => statsAt(unitDef(member.id), member.level, member.ace).hp;
export const fullOf = (member) => raisedOf(member).reduce((hp, [, share]) => hp + Math.round(hp * share), firstOf(member));
export const healthOf = (member) => (member.alive ? member.hp ?? fullOf(member) : 0);

/**
 * What does not go along to the next fight. Debuffs that somebody has to stand behind, and buffs that are over by themselves after a round or that a thing gives
 * for one fight. Remielle rises anew in every fight, if she has the health for it. A tantrum hurts as much as it helps, so it ends too. All other buffs stay, and so do shields (the friend, 29 December 2026).
 */
const FLEETING = ['marked', 'taunt', 'honeycoat', 'slice', 'dice', 'cackled', 'torn', 'arrowed', 'bribed', 'arrowed_well', 'pricked', 'zaptap', 'keen_slice', 'keen_dice', 'keen_both', 'tantrum', 'concealed', 'forged', 'speared', 'speared_well', 'pure', 'cured', 'warded', 'aloft', 'ingrain', 'masked', 'cracked', 'frayed', 'exposed', 'stealth', 'brood'];
/** What raised its stats is in `raised`. */
const lasting = (status, raised) => Object.fromEntries(Object.entries(status).filter(([key]) => !FLEETING.includes(key) && !raised.some(([by]) => by === key)).map(([key, { amount, power }]) => [key, { amount, power: power ?? 1 }]));
const plus = (status, gifts) => Object.fromEntries([...new Set([...Object.keys(status), ...Object.keys(gifts)])].map((key) => [key, STATUSES[key].single ? 1 : (status[key]?.amount ?? 0) + (gifts[key] ?? 0)]));
/** How many of each status it has as a fight begins: what it brought along, what raised it, and what it was given for this one. */
export const statusOf = (member, gifts = {}) => {
  const all = plus(member.status, { ...gifts, ...(member.warded && { warded: 1 }) });
  for (const [status] of raisedOf(member)) all[status] = (all[status] ?? 0) + 1;
  return all;
};
export const debuffsOf = ({ status }) => Object.keys(status).filter((key) => STATUSES[key] && isDebuff(key));

/** How a member goes into a fight: a slot of simulate(). */
export const slotOf = (member, gifts = {}) => ({
  id: member.id, cell: member.cell, level: member.level, ...(member.captain && { captain: true }), ...(member.ace && { ace: true }),
  gifts: Object.fromEntries(Object.entries(gifts).map(([key, n]) => [key, plus(member.status, gifts)[key] ?? n]).concat(member.warded ? [['warded', 1]] : [])),
  carry: {
    charge: member.charge, status: member.status, ...(member.hp !== null && { hp: member.hp }), ...(member.shield && { shield: member.shield }), ...(member.falls && { memo: { falls: member.falls } }),
    ...(raisedOf(member).length && { raised: raisedOf(member) }),
  },
});
/** And how it comes out. It stays where the fight left it until it walks off. In the next zone it stands where it was placed. */
export const comeOut = (army, after) => army.map((member) => {
  const now = after.find(({ side, id }) => side === 0 && id === member.id);
  if (!now) return member;
  // Whoever is still an egg when it is over hatches after all, with 1 health as in a fight (the owner, 29 December 2026).
  if (!now.alive && !now.egg) return { ...member, alive: false, hp: 0, shield: 0, charge: 0, status: {} };
  const falls = now.memo.falls ?? 0;
  const raised = now.raised ?? [];
  const next = { ...member, falls: unitDef(member.id).hero ? falls : 0, ended: now.cell, shield: now.shield ?? 0, charge: Math.floor(now.charge), raised, status: lasting(now.status, raised) };
  return { ...next, hp: Math.max(1, Math.min(now.hp, fullOf(next))) };
});

export const heal = (member, share) => (member.alive ? { ...member, hp: Math.min(fullOf(member), healthOf(member) + Math.round(fullOf(member) * share)) } : member);
/** Shiva has no use for charge. */
export const takesCharge = ({ id }) => !unitDef(id).special?.none;
export const chargeUp = (member, n) => (member.alive ? { ...member, charge: Math.min(T.CHARGE_MAX, member.charge + n) } : member);
/** Somebody comes along for the rest of the run. An army goes by who is in it, so one of the same kind that fell before makes room. */
export const joinArmy = (run, { id, cell, level, ...more }) => ({ ...run, army: [...run.army.filter((one) => one.id !== id), { id, cell, level, hp: null, charge: T.CHARGE_START, status: {}, falls: 0, alive: true, guest: true, ...more }] });
/** Raises every stat of a member for the rest of the run, so many times, as a taste of honey does in a fight. The health it gains it has at once. */
export const raiseBy = (member, status, share, times) => {
  if (!member.alive) return member;
  const lost = fullOf(member) - healthOf(member);
  const next = { ...member, raised: [...(member.raised ?? []), ...Array.from({ length: times }, () => [status, share])] };
  return { ...next, hp: lost ? Math.max(1, fullOf(next) - lost) : null };
};
/** `what` is true for every debuff, or a list. */
export const wash = (member, what = true) => ({ ...member, status: Object.fromEntries(Object.entries(member.status).filter(([key]) => (what === true ? !isDebuff(key) : !what.includes(key)))) });
/** On the way to the next zone, everyone takes the place again that you gave them. */
export const lineUp = (army) => army.map((member) => { const { ended, ...rest } = member; return ended === undefined ? member : rest; });

/** Takes health off outside a fight. A shield takes it first, as in one. */
export const hurt = (member, share) => {
  const harm = Math.round(fullOf(member) * share);
  const blocked = Math.min(member.shield ?? 0, harm);
  const hp = healthOf(member) - (harm - blocked);
  return hp > 0 ? { ...member, hp, shield: (member.shield ?? 0) - blocked } : { ...member, alive: false, hp: 0, shield: 0, status: {} };
};
