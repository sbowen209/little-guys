/**
 * @file rules/circuit.js
 * @description The Wagering Circuit: up to three heats, each one of your mounts against one
 * opponent for money. Records, the bookmaker's odds and what a bet pays.
 */

import { MOUNTS, PLAYER_PRESETS, generateOpponent } from '../../data/mounts.js';

export const HEATS = [1, 2, 3];
export const WAGERS = [50, 100, 200, 500];
export const WAGER = { least: 1, usual: 100, most: 100_000 };

/** Whole dollars, and never less than one. */
export const cleanWager = (value) => Math.min(WAGER.most, Math.max(WAGER.least, Math.round(Number(value)) || WAGER.least));

const skinOf = (species, skinId) => MOUNTS[species].skins.find((s) => s.id === skinId) ?? MOUNTS[species].skins[0];
/** A picture and the way it faces, for a species and one of its looks. */
export const lookOf = (species, skinId) => { const { id, name, imagePath, facing } = skinOf(species, skinId); return { species, skin: id, name, art: imagePath, faces: facing.toLowerCase() }; };

/** The names and looks of your own mounts. What they can do is in the save. */
export const OWN = Object.fromEntries(PLAYER_PRESETS.map((p) => [p.id, { ...lookOf(p.mountId, p.skinId), id: p.id, name: p.label.split(' (')[0] }]));
export const OWN_IDS = Object.keys(OWN);

/** One of them is the ace: level 5 or 6. */
export const drawOpponents = (count) => {
  const ace = Math.floor(Math.random() * count);
  return Array.from({ length: count }, (_, i) => {
    const { id, speciesId, imagePath, level, stats, wins, losses, passives, isAce } = generateOpponent(i, i === ace);
    const { id: skin } = MOUNTS[speciesId].skins.find((s) => s.imagePath === imagePath);
    return { ...lookOf(speciesId, skin), id, level, stats, passives, ace: isAce, record: { won: wins, lost: losses } };
  });
};

/** What the bookmaker makes of a mount: its level, and a little of its record. */
const strength = ({ level, record: { won, lost } }) => 2 + level * 1.5 + (won + lost > 0 ? won / (won + lost) : 0);
/** The bookmaker keeps a tenth. */
const HOUSE = 0.9;

/** `chance` is the bookmaker's, from 0 to 1. `pays` is what a dollar becomes when you win. */
export const oddsFor = (mount, foe) => {
  const [ours, theirs] = [strength(mount), strength(foe)];
  const chance = ours / (ours + theirs);
  return { chance, pays: (1 / chance) * HOUSE };
};

/** What a bet adds when it is won, in whole dollars, so the heats of a circuit always add up. */
export const profitOf = (wager, pays) => Math.round(wager * pays) - wager;

export const money = (amount) => `${amount < 0 ? '−' : ''}$${Math.abs(Math.round(amount)).toLocaleString('en-US')}`;
export const signed = (amount) => (amount > 0 ? `+${money(amount)}` : money(amount));

/** What a list of heats added up to. */
export const totalOf = (heats) => heats.reduce((sum, h) => sum + h.profit, 0);
