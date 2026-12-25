import { joinRaces } from './shared.js';

/** A heat counts for its mount and goes into the history as soon as it is over. Practice does neither. */
export const addHeat = (saved, circuit, result) => {
  if (circuit.practice) return saved;
  const { mount: id, player, rival } = circuit.heats[circuit.results.length];
  const mount = saved.mounts[id];
  const heat = [player.look, player.level, result.at[0], rival.look, rival.level, result.at[1], result.profit];
  const before = saved.races.find((race) => race.id === circuit.id)?.heats ?? [];
  const raced = mount && { won: mount.raced.won + (result.won ? 1 : 0), lost: mount.raced.lost + (result.won ? 0 : 1), earned: mount.raced.earned + result.profit };
  return {
    ...saved,
    mounts: mount ? { ...saved.mounts, [id]: { ...mount, raced } } : saved.mounts,
    races: joinRaces([{ id: circuit.id, heats: [...before, heat] }], saved.races),
  };
};
