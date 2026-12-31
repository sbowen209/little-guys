/**
 * @file save/canon.js
 * @description Keeps this device's copy of the canon save and the one in the cloud the same. No React, no browser: `api` is cloud/api.js, or a pretend one in the tests.
 *
 *   file = { stamp, book, run }                       what is in the cloud, as text. Every write has a stamp of its own
 *   link = { code, revision, isDirty, sent, isMaker }
 *     revision   the version this device last agreed on with the cloud
 *     isDirty    something here has not arrived there yet
 *     sent       stamps of writes we never heard back about. They may have arrived
 *     isMaker    the canon save was made on this device, so it needs no warning
 *
 * A cycle cannot be played twice, so two games are never made into one. The cloud refuses a write from a device that is behind. If that device has nothing of its own
 * it takes in the newer game, and if it has played too somebody has to say which one stays ('clash'). Whichever does not is kept.
 */
import { newBook } from '../rules/book.js';
import { isSound } from './device.js';

/** What stays on the device: the teams of a free battle and practice fishing, where nothing counts. Two people may do either at once. */
const shared = ({ book, run }) => JSON.stringify({ book: { ...book, battle: undefined, pond: book.pond?.mode === 'practice' ? null : book.pond ?? null }, run: run ?? null });
const packed = (stamp, text) => `{"stamp":${JSON.stringify(stamp)},${text.slice(1)}`;
const parse = (text) => { try { return JSON.parse(text); } catch { return null; } };
/** Whether this version of the game knows everything in it. An old page that is still open must not write over what a newer one made. */
const canRead = (file) => Boolean(file?.book?.heroes) && Array.isArray(file.book.rows) && Array.isArray(file.book.past) && (file.book.made ?? 0) <= newBook().made && (!file.run || isSound(file.run));

/** What to say about a game before you open it. */
export const aboutOf = ({ book, run }) => ({ cycle: book.cycle, runs: book.rows.length + book.past.reduce((n, { rows }) => n + rows.length, 0), hero: run?.hero ?? null, zone: run?.zone ?? null });

/** Cycles and runs only ever get more. A game with fewer is a mistake, such as an empty book from a browser that keeps nothing. */
const goesBack = (next, before) => { const [a, b] = [next, before].map(aboutOf); return a.cycle < b.cycle || a.runs < b.runs; };

/**
 *   adopt(game, quiet)   a newer game came from the cloud, last played this many seconds ago. The page of the one before has to be gone when this returns
 *   setAside(game, why)  this one made way
 *   onState(state)       { status, theirs?, quiet? }: 'saving', 'saved', 'offline', 'missing', 'empty', 'old' or 'clash'
 */
export function createCanon({ api, code, link: savedLink, game = null, storeLink, adopt, setAside, onState, newStamp = () => crypto.randomUUID() }) {
  // Without the game itself this device knows nothing, whatever it says about a revision: then all of it is fetched again.
  let link = game && savedLink?.code === code ? savedLink : null;
  let local = game && link ? shared(game) : null;
  let clash = null;
  let isOld = false;
  let keepCopy = false;
  let running = null;
  let again = false;

  const setLink = (next) => { link = next; storeLink(next); };
  const mine = () => parse(local);

  /** Returns whether this device may go on writing. */
  const takeIn = (found) => {
    const file = parse(found.save);
    if (!canRead(file)) { isOld = true; onState({ status: 'old' }); return false; }
    // Our own write did arrive, only the answer was lost.
    if (link?.sent.includes(file.stamp)) { setLink({ ...link, revision: found.revision, sent: [], isDirty: local !== shared(file) }); return true; }
    if (link?.isDirty) { clash = { found, file }; onState({ status: 'clash', theirs: aboutOf(file), mine: aboutOf(mine()), quiet: found.quiet }); return false; }
    local = shared(file);
    // In this order: if the page is closed in between, it is only taken in once more.
    adopt({ book: file.book, run: file.run }, found.quiet);
    setLink({ isMaker: false, ...link, code, revision: found.revision, isDirty: false, sent: [] });
    return true;
  };

  const exchange = async (pull) => {
    if (pull || !link || link.sent.length) {
      const found = await api.load(code, link?.revision ?? null);
      if (!found) { onState({ status: 'missing' }); return; }
      if (!found.revision) { onState({ status: 'empty' }); return; }
      if (found.revision !== link?.revision && !takeIn(found)) return;
    }
    while (link.isDirty) {
      onState({ status: 'saving' });
      const [text, stamp] = [local, newStamp()];
      setLink({ ...link, sent: [...link.sent, stamp] });
      const answer = await api.write(code, link.revision, packed(stamp, text), keepCopy);
      if (!answer) { onState({ status: 'missing' }); return; }
      if (answer.ok) { keepCopy = false; setLink({ ...link, revision: answer.revision, sent: [], isDirty: local !== text }); } else if (!takeIn(answer)) return;
    }
    onState({ status: 'saved' });
  };

  /** One exchange at a time. Asking during one runs another straight after. */
  const sync = (pull = false) => {
    if (clash || isOld) return Promise.resolve();
    if (running) { again = pull || again === true ? true : 'push'; return running; }
    running = (async () => {
      let how = pull;
      do { again = false; try { await exchange(how); } catch { onState({ status: 'offline' }); break; } how = again === true; } while (again && !clash && !isOld);
      running = null;
    })();
    return running;
  };

  return {
    sync,
    isMaker: () => Boolean(link?.isMaker),
    /** The canon game as this device has it. It does not come from the browser's storage, which can be off. */
    game: mine,
    /** Whether this device can go on without the cloud: it had the save before. */
    isLinked: () => Boolean(link),
    /** What is in the cloud, without opening it: { status: 'there', about, quiet }, or 'empty', 'missing', 'offline' or 'old'. */
    look: async () => {
      try {
        const found = await api.load(code, null);
        if (!found) return { status: 'missing' };
        if (!found.revision) return { status: 'empty' };
        const file = parse(found.save);
        return canRead(file) ? { status: 'there', about: aboutOf(file), quiet: found.quiet } : { status: 'old' };
      } catch { return { status: 'offline' }; }
    },
    /** Puts the first game in the cloud. The database takes only one: returns whether it was this one. */
    make: async (first) => {
      const [text, stamp] = [shared(first), newStamp()];
      let answer;
      try { answer = await api.write(code, 0, packed(stamp, text), false); } catch {
        // It may have arrived all the same.
        try { const found = await api.load(code, null); answer = parse(found?.save)?.stamp === stamp ? { ok: true, revision: found.revision } : null; } catch { answer = null; }
      }
      if (!answer?.ok) return false;
      local = text;
      setLink({ code, revision: answer.revision, isDirty: false, sent: [], isMaker: true });
      return true;
    },
    /** Something happened in the canon game, and it is on the device already. `isBig` asks the cloud to keep a copy of what this replaces. */
    changed: (next, isBig = false) => {
      const text = shared(next);
      if (!link || text === local) return;
      if (goesBack(next, mine())) throw new Error('The canon save cannot go back.');
      local = text;
      keepCopy = keepCopy || isBig;
      setLink({ ...link, isDirty: true });
      sync();
    },
    /** After a clash: 'theirs' takes in the game in the cloud, and 'mine' puts this device's in its place. */
    settle: (which) => {
      if (!clash) return Promise.resolve();
      const { found, file } = clash;
      clash = null;
      if (which === 'mine') {
        setAside({ book: file.book, run: file.run }, 'theirs, replaced by the one on this device');
        keepCopy = true;
        setLink({ ...link, revision: found.revision, sent: [] });
      } else {
        setAside(mine(), 'mine, given up for the one in the cloud');
        setLink({ ...link, isDirty: false, sent: [] });
        takeIn(found);
      }
      return sync(which !== 'mine');
    },
  };
}
