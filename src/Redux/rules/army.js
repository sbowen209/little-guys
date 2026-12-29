/**
 * @file rules/army.js
 * @description Putting the armies together, before a cycle and in it. Pure: no React, no Math.random.
 *
 *   armies = { heroId: { cells: { cell: unitId }, locked } }     `locked` for a hero who sits this cycle out: its pets cannot go with anyone else
 *   member = { id, cell, level, hp, charge, status, falls, alive, captain, guest, warded, lost }     one of a run. `hp` is null while it is unhurt
 */
import { statsAt } from '../../SquadBattler/rules/levels.js';
import { unitDef } from '../../SquadBattler/rules/simulate.js';
import { TUNING as T } from '../../SquadBattler/rules/tuning.js';
import { spotFor } from '../../SquadBattler/rules/builder.js';
import { cellOf, sizeOf, without } from '../../SquadBattler/rules/formation.js';
import { CELLS } from '../../SquadBattler/rules/grid.js';
import { PET_IDS } from '../../SquadBattler/data/pets.js';
import { STATUSES, isDebuff } from '../../SquadBattler/data/statuses.js';
import { READY } from '../data/heroes.js';

export const MOST = T.MAX_SQUAD;
/** Everybody starts with so many random pets (the friend). */
const DEALT = 2;

/** `roll(n)` is 1 to n. */
export const draw = (list, count, roll) => { const pool = [...list]; return Array.from({ length: Math.min(count, pool.length) }, () => pool.splice(roll(pool.length) - 1, 1)[0]); };
const withPet = (cells, id) => ({ ...cells, [spotFor({ cells }, id) ?? CELLS.find((cell) => !cells[cell])]: id });

/** Every hero with two random pets. Those who sit out come first: they get theirs too, and keep them. */
export function dealArmies(out, roll) {
  const pets = draw(PET_IDS, PET_IDS.length, roll);
  return Object.fromEntries(READY.map((id) => {
    const cells = pets.splice(0, DEALT).reduce(withPet, { 8: id });
    return [id, { cells, ...(out.includes(id) && { locked: true }) }];
  }));
}
export const benchOf = (armies) => PET_IDS.filter((id) => !Object.values(armies).some(({ cells }) => cellOf(cells, id)));
export const armyOf = (armies, id) => Object.keys(armies).find((hero) => cellOf(armies[hero].cells, id)) ?? null;
const goers = (armies) => Object.keys(armies).filter((id) => !armies[id].locked);

/** Puts a pet, or a hero in its own army, in a cell. Whoever stands there trades places with it, or goes to the bench. Returns { armies } or { why }. */
export function place(armies, id, hero, cell) {
  const target = armies[hero];
  const from = armyOf(armies, id);
  if (!target || target.locked) return { why: 'That army stays at home this cycle.' };
  if (from && armies[from].locked) return { why: 'That pet stays with its hero this cycle.' };
  if (armies[id] && id !== hero) return { why: 'Every hero leads an army of their own.' };
  const there = target.cells[cell] ?? null;
  if (there === id) return { armies };
  if (from === hero) {
    const old = cellOf(target.cells, id);
    const cells = { ...without(target.cells, id), [cell]: id, ...(there && { [old]: there }) };
    return { armies: { ...armies, [hero]: { ...target, cells } } };
  }
  if (there === hero) return { why: 'The hero stays. Pick another square.' };
  if (!there && sizeOf(target.cells) >= MOST) return { why: `An army is ${MOST} at most, hero included. Put it on another pet to swap them.` };
  const next = { ...armies, [hero]: { ...target, cells: { ...target.cells, [cell]: id } } };
  if (from) {
    const old = cellOf(armies[from].cells, id);
    next[from] = { ...armies[from], cells: { ...without(armies[from].cells, id), ...(there && { [old]: there }) } };
  }
  return { armies: next };
}
/** Adds a pet where one like it belongs. */
export const join = (armies, id, hero) => {
  const { cells } = armies[hero];
  const cell = sizeOf(cells) < MOST ? spotFor({ cells }, id) ?? CELLS.find((one) => !cells[one]) : null;
  return cell ? place(armies, id, hero, cell) : { why: `An army is ${MOST} at most, hero included.` };
};
/** Sends a pet home. */
export const sendHome = (armies, id) => {
  const hero = armyOf(armies, id);
  if (!hero || armies[hero].locked || armies[id]) return { why: armies[id] ? 'The hero leads this army.' : null };
  return { armies: { ...armies, [hero]: { ...armies[hero], cells: without(armies[hero].cells, id) } } };
};
/** Why these armies cannot go yet, or null. All that go must be within 1 of each other in size (the friend). */
export function whyNot(armies) {
  const sizes = goers(armies).map((id) => sizeOf(armies[id].cells));
  return Math.max(...sizes) - Math.min(...sizes) > 1 ? 'The armies must be within 1 of each other in size.' : null;
}

/* ── IN A RUN ────────────────────────────────────────────────────── */

export const muster = (cells, hero, level) => Object.entries(cells).map(([cell, id]) => ({
  id, cell: Number(cell), level: id === hero ? level : unitDef(id).level ?? 1, hp: null, charge: T.CHARGE_START, status: {}, falls: 0, alive: true, ...(id === hero && { captain: true }),
}));
/** Shiva has come back for the second time, and stays as she is. */
const isRisen = ({ falls }) => falls >= 2;
export const fullOf = (member) => { const { hp } = statsAt(unitDef(member.id), member.level); return isRisen(member) ? hp + Math.round(hp * T.RISEN) : hp; };
export const healthOf = (member) => (member.alive ? member.hp ?? fullOf(member) : 0);

/** Only what lasts goes along to the next fight: debuffs that nobody has to stand behind. Buffs do not (the owner). */
const FLEETING = ['marked', 'taunt', 'honeycoat', 'slice', 'dice', 'cackled', 'arrowed', 'bribed'];
const lasting = (status) => Object.fromEntries(Object.entries(status).filter(([key]) => isDebuff(key) && !FLEETING.includes(key)).map(([key, { amount, power }]) => [key, { amount, power: power ?? 1 }]));
export const debuffsOf = ({ status }) => Object.keys(status).filter((key) => STATUSES[key] && isDebuff(key));

/** How a member goes into a fight: a slot of simulate(). */
export const slotOf = (member, gifts = {}) => ({
  id: member.id, cell: member.cell, level: member.level, ...(member.captain && { captain: true }),
  gifts: { ...gifts, ...(member.warded && { warded: 1 }) },
  carry: { charge: member.charge, status: member.status, ...(member.hp !== null && { hp: member.hp }), ...(member.falls && { memo: { falls: member.falls } }), ...(isRisen(member) && { raised: [['risen', T.RISEN]] }) },
});
/** And how it comes out. Everyone goes back to where they were placed. */
export const comeOut = (army, after) => army.map((member) => {
  const now = after.find(({ side, id }) => side === 0 && id === member.id);
  if (!now) return member;
  if (!now.alive) return { ...member, alive: false, hp: 0, charge: 0, status: {} };
  const falls = now.memo.falls ?? 0;
  const next = { ...member, falls: unitDef(member.id).hero ? falls : 0, charge: Math.floor(now.charge), status: lasting(now.status) };
  return { ...next, hp: Math.min(now.hp, fullOf(next)) };
});

export const heal = (member, share) => (member.alive ? { ...member, hp: Math.min(fullOf(member), healthOf(member) + Math.round(fullOf(member) * share)) } : member);
/** `what` is true for every debuff, or a list. */
export const wash = (member, what = true) => ({ ...member, status: what === true ? {} : Object.fromEntries(Object.entries(member.status).filter(([key]) => !what.includes(key))) });
/** Takes health off outside a fight. */
export const hurt = (member, share) => { const hp = healthOf(member) - Math.round(fullOf(member) * share); return hp > 0 ? { ...member, hp } : { ...member, alive: false, hp: 0, status: {} }; };
