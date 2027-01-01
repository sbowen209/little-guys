/**
 * @file useWorkshop.js
 * @description What you built yourself, on this device: your versions of the league's teams, and teams of your own.
 *
 *   { lords: { lordId: lord }, teams: [team], sides: [team, team], edition }     see rules/builder.js
 *     sides   the two teams that stand in the free build
 *     edition the league those lords were edited in (EDITION in data/lords.js). When the league has had new teams since,
 *             you are asked once whether to keep yours: `outdated` and `renew`
 *
 * An edited lord takes the place of the original everywhere (applyEdits in data/lords.js). None of this is in the shared
 * save, which has no room for it, so it is moved to another device as text (`write` and `read`).
 */

import { useCallback, useState } from 'react';
import { EDITION, applyEdits, ORIGINALS } from './data/lords.js';
import { cleanLord, cleanTeam, emptyTeam } from './rules/builder.js';

const KEY = 'squad_battler_workshop_v1';
const MOST_TEAMS = 60;

const cleanLords = (raw) => Object.fromEntries(ORIGINALS.map(({ id }) => [id, cleanLord(raw?.[id])]).filter(([, lord]) => lord));
/** The team alone: map would hand its place in the list to cleanTeam as well, and that broke the page for whoever had teams of their own. */
export const cleanTeams = (raw) => (Array.isArray(raw) ? raw : []).map((team) => cleanTeam(team)).filter(({ name, cells }) => name && Object.keys(cells).length).slice(0, MOST_TEAMS);
const clean = (raw) => ({
  lords: cleanLords(raw?.lords),
  teams: cleanTeams(raw?.teams),
  edition: raw?.lords && Object.keys(raw.lords).length ? raw.edition ?? null : EDITION,
  sides: [0, 1].map((side) => (raw?.sides?.[side] ? cleanTeam(raw.sides[side]) : emptyTeam(['Blue team', 'Red team'][side]))),
});

const load = () => {
  let stored = null;
  try { stored = JSON.parse(localStorage.getItem(KEY)); } catch { /* Storage can be off, or hold something else. */ }
  const workshop = clean(stored);
  applyEdits(workshop.lords);
  return workshop;
};

export function useWorkshop() {
  const [workshop, setWorkshop] = useState(load);

  const change = useCallback((patch) => setWorkshop((old) => {
    const next = { ...old, ...patch(old) };
    applyEdits(next.lords);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* It lasts until the page closes. */ }
    return next;
  }), []);

  const saveLord = useCallback((id, lord) => change(({ lords }) => ({ lords: { ...lords, [id]: cleanLord(lord) } })), [change]);
  /** Back to the original. */
  const revertLord = useCallback((id) => change(({ lords }) => ({ lords: Object.fromEntries(Object.entries(lords).filter(([key]) => key !== id)) })), [change]);
  /** Goes on with your edits in the new league, or puts their teams among your own and takes the new ones. */
  const renew = useCallback((keep) => change(({ lords, teams }) => {
    if (keep) return { edition: EDITION };
    const old = Object.values(lords).flatMap((lord) => lord.teams.map((team, i) => ({ ...team, name: `${lord.name}: ${i < 2 ? team.name : 'Tiebreaker'}`, level: lord.level, raised: lord.raised })));
    return { edition: EDITION, lords: {}, teams: cleanTeams([...teams, ...old]) };
  }), [change]);
  const setSides = useCallback((sides) => change(() => ({ sides })), [change]);
  /** One with the same name is replaced. */
  const keepTeam = useCallback((team) => change(({ teams }) => ({ teams: cleanTeams([team, ...teams.filter(({ name }) => name !== cleanTeam(team).name)]) })), [change]);
  const dropTeam = useCallback((name) => change(({ teams }) => ({ teams: teams.filter((team) => team.name !== name) })), [change]);

  const write = () => JSON.stringify({ lords: workshop.lords, teams: workshop.teams });
  /** What such a text holds, or null when it is not one. */
  const read = (text) => {
    try {
      const { lords, teams } = clean(JSON.parse(text));
      return Object.keys(lords).length || teams.length ? { lords, teams } : null;
    } catch { return null; }
  };
  /** Adds what was read to what is here. */
  const take = useCallback((found) => change(({ lords, teams }) => ({ lords: { ...lords, ...found.lords }, teams: cleanTeams([...found.teams, ...teams.filter(({ name }) => !found.teams.some((team) => team.name === name))]) })), [change]);

  return { ...workshop, outdated: Object.keys(workshop.lords).length > 0 && workshop.edition !== EDITION, saveLord, revertLord, renew, setSides, keepTeam, dropTeam, write, read, take };
}
