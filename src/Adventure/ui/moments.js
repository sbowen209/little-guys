/**
 * @file ui/moments.js
 * @description What you see between a choice and its result, as a list of moments with their times. No React, so it can be tested.
 * The rules have decided already: a moment only plays towards what they said.
 *
 *   moment = { kind, ms, now, wide, page?, commit?, waits?, ...what it shows }
 *            `now` is { hearts, power, haul, exp, place, done } at this moment, and `wide` whether the whole map is in view
 *            `page` is what lies open meanwhile: the treasure map, the chest, or whoever was beaten. See below
 *            `isRisen` is for Shiva's second life, see heroPicture in props.js. With `isFishing` you are at the water, see Fishing.jsx
 *            With `commit` the page shows the new run from its start. With `waits` it stays until the button is pressed, and `again` is what can be rolled once more
 *     tokens   { tokens, pick, isClear }      the three giant ones of a zone. The light goes round, and stays on one
 *     roulette { wheel }                      any other chance, see wheels.js
 *     mini     { art }                        what the light stayed on becomes small, and goes to its place in the bottom left
 *     harm     { n, text, wheel }             Hearts break. The tokens that did it stay in sight
 *     gain     { n, text }                    Hearts come back
 *     note     { title, text }                something else that is worth a line
 *     banner   { title, lines }               large words that fade: the zone you come to, or the danger in it
 *     affix    { id }                         the special badge of the zone takes the place of what was rolled
 *     bush     { enemy }                      a giant bush, and who is behind it
 *     sheet    { step }                       the treasure map: it opens and fills in, and then it `reads`
 *     chest    { step }                       the same for the chest
 *     won      { step }                       and for an enemy that fell
 *     clash    { beat }                       brambles, on the treasure map
 *     trader   { step }                       he comes up, large, and gives you something. What he offers is a question
 *     whirl    { tokens, slots }              the wind goes through the three, and those that are done turn over
 *     milk     { n }                          a bottle is emptied, and a Heart comes back
 *     pond     { beat }                       a whirl in the water, bubbles rise from it, and a fish jumps out
 *     cast     { beat }                       both sides roll, see casting.js
 *     landed   { beat }                       it is yours, or it got away. It waits if you could try that cast again
 *     clear    { how, exp }                   nothing new in this zone, or nothing left
 *     out, paths { options, pick }, walk { from, to }, dive      the camera goes out, the light goes along the zones, you walk there, and the camera goes in
 *     scene    { scene }                      a piece of a round of a fight, see scenes.js
 *     back                                    out of a fight, onto the map
 *     defeated { }                            your hero alone, and everything else goes dark
 *
 *   page = { kind: 'sheet' | 'chest' | 'won' | 'trader', title, picture, intro, lines, loot, tokens, who }
 */

import { BADGES } from '../data/badges.js';
import { FINDS, PASSIVES } from '../data/finds.js';
import { HEROES, has } from '../data/heroes.js';
import { LEVELS, ZONES, nameOfZone } from '../data/swamp.js';
import { TRADERS } from '../data/traders.js';
import { BLOWS, KINDS, SECONDS, TEMPLE, choices } from '../rules/run.js';
import { castPlan } from './casting.js';
import { ASK_PICTURES, findPicture } from './props.js';
import { scenesFor } from './scenes.js';
import { growWheel, listOf, rodWheel, sexWheel, threeOf, wheelOf, WHAT } from './wheels.js';
import { bushes, happening, isAfter, saysOf, shortName, titleOfAsk, titleOfFind } from './words.js';

export const TIMES = {
  roulette: 2900, support: 5000, potion: 4600, prize: 4200, mini: 900, harm: 1500, gain: 1500, note: 1700, banner: 1700, affix: 2400, bush: 2800, sheet: 2100, chest: 2700, won: 900,
  clash: 1300, whirl: 4000, milk: 3400, trader: 1500, pond: 4400, nextPond: 3600, landed: 1700, sex: 3000, rod: 3200, grow: 2700, clear: 1600, out: 1100, paths: 2800, walk: 1500, dive: 1000, back: 600, defeated: 3400,
};
/** The three giant tokens take a little longer on level 4, and longest on level 5 (the friend, 29 December 2026). */
export const threeMs = (level) => ({ 4: 4200, 5: 5600 }[level] ?? 3000);
/** A zone has its name up for so long, and longer if there is more to read. */
const NAMED = 2300;
const LINE = 1100;

/** What you do in a fight. Everything else is on the map. */
export const isBlow = (choice) => BLOWS.includes(choice);
/** What can be rolled once more, while you look at what it was. */
export const AGAIN = ['reroll', 'sacrifice', ...SECONDS];

/** The questions that are asked at the water. */
export const AT_WATER = ['lure', 'catch', 'call_fish', 'rod'];
export const isFishing = (run, moment) => (moment ? Boolean(moment.isFishing) : AT_WATER.includes(run?.ask?.kind));
/** These have a page of their own, and no treasure map under them. */
const OWN_PAGE = [...AT_WATER, 'pick_treasure', 'conceal', 'where', 'opponent'];

/** Where you are. A run that has gone home is back in the clearing. */
export const placeOf = (run) => (!run || run.level === 0 || run.end === 'home' ? 'start' : run.level >= TEMPLE ? 'goal' : `${run.level}${run.zone}`);
/** Whether the whole map is in view while nothing happens: before you go, and whenever a zone is clear. */
export const isWide = (run) => Boolean(run) && !run.end && !run.fight && (run.level === 0 || Boolean(run.clear));

const placeFrom = ({ level, zone }) => (level >= TEMPLE ? 'goal' : `${level}${zone}`);
export const nameOfPlace = (place) => (place === 'start' ? 'The clearing' : place === 'goal' ? 'The Temple' : `Level ${place[0]} - ${nameOfZone(place)}`);

/** What a beat does to what the page shows. */
function follow(now, { type, item, n, from, to, m, haul }) {
  const all = now.haul;
  const more = (id, count) => { if (id === 'exp') { now.exp += count; return; } all[id] = (all[id] ?? 0) + count; if (all[id] <= 0) delete all[id]; };
  if (type === 'hurt') now.hearts -= n;
  if (type === 'heal' || type === 'milk') now.hearts += n;
  if (type === 'power') now.power = Math.max(1, now.power + n);
  if (type === 'loot' || type === 'double') more(item, n);
  if (type === 'lose') more(item, -n);
  if (type === 'swap') { more(from, -n); more(to, m); }
  if (type === 'stash') now.haul = {};
  if (type === 'recover') for (const [id, count] of Object.entries(haul)) more(id, count);
}

/** The moments alone, for tests and for looking at one. */
export const momentsFor = (...what) => showFor(...what).moments;

/** { moments, page }: `page` is what came of an answer, if the next question is asked at once. */
export function showFor(choice, beats, before, next, random = Math.random) {
  if (choice === 'reroll' || choice === 'sacrifice') {
    const [first, ...rest] = beats;
    const run = { ...before.undo.run, hearts: before.undo.run.hearts - (first.cost === 'heart' ? 1 : 0) };
    const show = showFor(first.choice, rest, run, next, random);
    const now = { hearts: run.hearts, power: run.power, haul: run.haul, exp: run.exp, place: placeOf(run), done: run.done };
    return { ...show, moments: [{ kind: 'note', ms: TIMES.note, now, wide: isWide(run), title: choice === 'reroll' ? 'Luck' : 'Blood price', text: choice === 'reroll' ? 'You try it once more.' : 'You pay with a Heart, and try it once more.' }, ...show.moments] };
  }
  // What the first Treasure did to you never happened.
  const was = SECONDS.includes(choice) ? before.found.run : before;
  const now = { hearts: was.hearts, power: was.power, haul: { ...was.haul }, exp: was.exp, place: placeOf(was), done: was.done };
  const moments = [];
  let wide = isWide(was);
  let page = null;
  let told = null;
  let wheel = null;
  let isFighting = isBlow(choice);
  /** Shiva has got up again in this fight, and the run from before it does not know yet. */
  let isRisen = false;
  const snap = () => (page ? { kind: page.kind, title: page.title, picture: page.picture, intro: page.intro, lines: [...page.lines], loot: page.loot.map((it) => ({ ...it })), tokens: page.tokens, ...(page.who ? { who: page.who } : {}) } : undefined);
  const add = (kind, more = {}, ms = TIMES[kind]) => moments.push({ kind, ms, wide, now: { ...now, haul: { ...now.haul } }, ...(page ? { page: snap() } : {}), ...(isRisen ? { isRisen } : {}), ...more });

  /** Something lies open now. It is drawn with all that is known of it before chance has its say. */
  const open = (kind, more) => { page = { kind, title: '', picture: null, intro: null, lines: [], loot: [], tokens: null, isShown: false, ...more }; wheel = null; };
  const show = () => { if (page && !page.isShown) { page.isShown = true; add(page.kind, { step: 'opens' }); } };
  /** It has been read. If a question comes next, what is on it goes along with the question instead. */
  const close = (isLast = false) => {
    if (!page) return;
    if (page.lines.length || page.loot.length || page.tokens || !page.isAsk) {
      show();
      if (isLast && next.ask && page.kind === 'sheet') told = snap();
      else add(page.kind, { step: 'reads', waits: true, again: choices(next).filter((one) => AGAIN.includes(one)) }, 0);
    }
    page = null;
    wheel = null;
  };
  const isOpen = () => { if (!page) open('sheet', { title: { trader: 'Trader', tell: 'Joyce knows' }[choice] ?? 'Explore' }); return page; };
  const say = (line) => { if (line && !isOpen().lines.includes(line)) page.lines.push(line); };
  /** A line on what lies open, and words of their own if nothing does. */
  const tell = (line) => { if (page) say(line); else if (line) add('note', { text: line }); };
  const leaveFight = () => { if (!isFighting) return; isFighting = false; add('back', next.end === 'lost' ? {} : { commit: true }); };
  const goOut = () => { if (wide) return; wide = true; add('out'); };

  if (isFighting) {
    for (const scene of scenesFor(beats, before.fight, random)) add('scene', { scene }, scene.ms);
    if (next.fight) return { moments, page: null };
    isRisen = Boolean(next.used.rise);
    Object.assign(now, { hearts: moments.at(-1).scene.now.mine, power: next.power });
    if (next.end === 'lost' && !beats.some((beat) => beat.type === 'hurt' && isAfter(beat))) { add('defeated', { inFight: true }); return { moments, page: null }; }
    const name = shortName(before.fight.enemy.name);
    // What a second life costs was told in the fight.
    for (const beat of beats) if (beat.type === 'lose' && beat.item) follow(now, beat);
    open('won', { title: `${name} falls`, enemy: before.fight.enemy.name, picture: { art: ['enemy', before.fight.enemy.name] } });
  } else if (before.ask?.kind === 'trader') {
    open('trader', { title: TRADERS[before.ask.offer.who].name, who: before.ask.offer.who, intro: 'He shakes your hand, and packs up.', isShown: true, isAsk: true });
  } else if (before.ask && !OWN_PAGE.includes(before.ask.kind)) {
    open('sheet', { title: titleOfAsk(before.ask), picture: ASK_PICTURES[before.ask.kind], isShown: true, isAsk: true });
  }

  /** After a fight only what it was good for is left to show. */
  const after = isBlow(choice) ? beats.filter((beat) => isAfter(beat) && beat.type !== 'lose') : beats;
  /** How the rods are at this moment, and which fish was caught last. */
  let rods = before.fishing?.rods ?? [];
  let caughtFish = before.ask?.fish ?? null;
  /** The danger of the zone has had its name up, and has come once. */
  let dangers = 0;
  let seen = before.seen;

  for (const beat of after) {
    const { type } = beat;
    if (type === 'land') {
      const { level } = before;
      const why = beat.forced ? (beat.what === 'fight' ? 'You rested, so now it is a Fight.' : 'Cherry knows this water, so first you Explore.') : beat.seen ? 'You knew this one.' : null;
      add('tokens', { tokens: threeOf(before, now.place), pick: beat.slot, what: beat.what, isClear: before.done.includes(beat.slot), why }, threeMs(level));
    } else if (type === 'support' || type === 'potion' || type === 'prize') {
      show();
      wheel = listOf(beat);
      add('roulette', { wheel }, TIMES[type]);
      if (type !== 'prize') add('mini', { wheel });
    } else if (type === 'chance') {
      const isDanger = beat.why === 'passive';
      if (isDanger && !page && !dangers) add('banner', { title: PASSIVES[now.place[1]].name });
      if (beat.why === 'shell') close();
      show();
      wheel = wheelOf(beat, now.place[1], random);
      if (isDanger && dangers) wheel.rule = `Once more. ${wheel.rule}`;
      if (isDanger) dangers += 1;
      add('roulette', { wheel, isDanger });
      if (beat.why === 'find' && !wheel.isHit) say(wheel.verdict);
    } else if (type === 'safe' && !page) {
      if (beat.why === 'passive' && !dangers) add('banner', { title: PASSIVES[now.place[1]].name });
      dangers += beat.why === 'passive' ? 1 : 0;
      tell(happening(beat, now.place[1]));
    } else if (type === 'hurt') {
      follow(now, beat);
      show();
      add('harm', { n: beat.n, text: happening(beat, now.place[1]), wheel });
      // Six brambles are told in one line, when the last of them is done.
      if (page) { if (!['passive', 'bush'].includes(beat.why)) say(happening(beat, now.place[1])); wheel = null; }
    } else if (type === 'heal') {
      follow(now, beat);
      const line = happening(beat, now.place[1]);
      if (page) say(line);
      else if (beat.n) add('gain', { n: beat.n, text: line, wheel });
      else tell(line);
    } else if (type === 'clash') {
      show();
      add('clash', { beat });
      if (beat.i === beat.count - 1) say(bushes(beats));
    } else if (type === 'whirl') {
      add('whirl', { tokens: threeOf(before, now.place), slots: beat.slots });
      now.done = [...now.done, ...beat.slots.filter(({ isDone }) => isDone).map(({ slot }) => slot)];
    } else if (type === 'milk') {
      follow(now, beat);
      add('milk', { n: beat.n, text: happening(beat) });
    } else if (type === 'trader') {
      if (!beat.isGift) continue;
      show();
      open('trader', { title: TRADERS[beat.who].name, who: beat.who, intro: 'You carry nothing that he deals in. He feels for you, and gives you something.' });
    } else if (type === 'bait') {
      close();
      add('pond', { beat, isFishing: true, text: happening(beat) }, beat.nth === 1 ? TIMES.pond : TIMES.nextPond);
    } else if (type === 'cast') {
      add('cast', { beat, isFishing: true, text: happening(beat) }, castPlan(beat).ms);
      const again = beat.end === 'escaped' ? choices(next).filter((one) => AGAIN.includes(one)) : [];
      caughtFish = beat.fish;
      if (beat.end) add('landed', { beat, isFishing: true, text: happening(beat), ...(again.length ? { waits: true, again } : {}) }, again.length ? 0 : TIMES.landed);
    } else if (type === 'sex') {
      wheel = sexWheel(beat, random);
      add('roulette', { wheel, isFishing: true }, TIMES.sex);
    } else if (type === 'rod') {
      wheel = beat.why === 'new' ? rodWheel(beat, rods, caughtFish) : null;
      if (wheel) add('roulette', { wheel, isFishing: true }, TIMES.rod);
      wheel = growWheel(beat);
      add('roulette', { wheel, isFishing: true }, TIMES.grow);
      rods = rods.map((sides, i) => (i === beat.rod ? sides + beat.by : sides));
    } else if (type === 'fished') {
      open('sheet', { title: 'Back on land', picture: ASK_PICTURES.fishing, intro: happening(beat), loot: Object.entries(beat.got).map(([item, n]) => ({ item, n })) });
    } else if (type === 'instead') {
      const { kind, name, says, does } = BADGES[beat.id];
      close();
      if (kind === 'fight' || !does) add('affix', { id: beat.id });
      else open(kind === 'treasure' ? 'chest' : 'sheet', { title: name, picture: { art: ['badge', beat.id] }, intro: says });
    } else if (type === 'find') {
      const { what, place, pick, how } = beat;
      const isMore = page?.kind === 'chest' && ['trove', 'windfall', 'mimic'].includes(how);
      if (!isMore) {
        close();
        leaveFight();
        open(what === 'treasure' ? 'chest' : 'sheet', { title: how === 'bloom' ? 'Cultivation' : titleOfFind(beat) });
      }
      const { does } = FINDS[what][place][pick - 1];
      const line = saysOf(beat) ?? (what === 'treasure' && does[0]?.hurt ? 'Poison!' : !does.length ? (isMore ? null : 'It is empty.') : null);
      page.picture ??= findPicture(beat);
      if (isMore) say(line); else page.intro = line;
    } else if (type === 'felled') {
      close();
      open('won', { title: `${shortName(beat.enemy)} falls`, picture: { art: ['enemy', beat.enemy] }, intro: happening(beat) });
    } else if (type === 'loot') {
      follow(now, beat);
      // A fish goes to the others in the bottom left, and is told of with all of them at the end.
      if (beat.quiet) { add('mini', { wheel: { rows: [{ tokens: [{ art: ['item', beat.item.replace(/_[mf]$/, '')] }], pick: 0 }] }, isFishing: true }); continue; }
      const { loot } = isOpen();
      const had = loot.find(({ item }) => item === beat.item);
      if (had) had.n += beat.n; else loot.push({ item: beat.item, n: beat.n });
    } else if (type === 'meet') {
      close();
      add('bush', { enemy: beat.enemy });
    } else if (type === 'enter') {
      close();
      leaveFight();
      goOut();
      const to = placeFrom(beat);
      const options = to === 'goal' ? ['goal'] : ZONES.map((zone) => `${beat.level}${zone}`).filter((id) => !seen.includes(id));
      if (options.length > 1) add('paths', { options, pick: options.indexOf(to) });
      add('walk', { from: now.place, to });
      Object.assign(now, { place: to, done: [] });
      seen = [...seen, to];
      wide = false;
      dangers = 0;
      add('dive', { to });
      const lines = to === 'goal' ? [] : linesOn(beat, before, seen);
      add('banner', { title: nameOfPlace(to), lines, isZone: true }, NAMED + lines.length * LINE);
      if (to === 'goal') open('chest', { title: 'The black chest' });
    } else if (type === 'clear') {
      close();
      leaveFight();
      now.done = next.done;
      now.exp += beat.exp ?? 0;
      add('clear', { how: beat.how, exp: beat.exp ?? 0 });
    } else if (type === 'end') {
      // Whoever has fallen has nothing more to read.
      if (beat.how === 'lost') page = null; else close();
      if (beat.how === 'lost') { add('defeated'); } else if (beat.how === 'home') { goOut(); add('walk', { from: now.place, to: 'start' }); now.place = 'start'; wide = false; add('dive', { to: 'start' }); }
    } else if (type === 'power' && !page) {
      follow(now, beat);
      add('note', { title: 'Climber', text: `${beat.n} more Power on every new level.` });
    } else {
      follow(now, beat);
      if (type === 'swap') page.loot.push({ item: beat.to, n: beat.m });
      if (type === 'foresee') isOpen().tokens = beat.dice.map((die) => KINDS[die - 1]);
      tell(happening(beat, now.place[1]));
    }
  }
  close(true);
  if (!next.end || next.end === 'temple') leaveFight();
  if (isWide(next)) goOut();
  commit(moments, next);
  return { moments, page: told };
}

/** What there is to know about a zone as you come in, besides its name. */
function linesOn({ level, slots, as, known }, before, seen) {
  const isUsual = slots.every((what, i) => what === KINDS[i]);
  const isLastChance = has(before.hero, 'proud') && !before.won.includes(level) && ZONES.every((one) => seen.includes(`${level}${one}`));
  return [
    ...(as ? [`Something is wrong here. Everything is as on level ${LEVELS}.`] : []),
    ...(isUsual ? [] : new Set(slots).size === 1 ? [`All three rolls here are ${{ fight: 'Fights', explore: 'Explores', treasure: 'Treasures' }[slots[0]]}.`] : ['The paths have shifted. These are the three rolls here.']),
    ...(known ? [`You know what comes: ${known.map((what) => WHAT[what]).join(', then ')}.`] : []),
    ...(isLastChance ? [`The last zone of this level, and ${HEROES[before.hero].name} has won no fight on it. Without one it is home, with nothing.`] : []),
  ];
}

/** From where on the page can show the new run: once you are where it is, and nothing is left but to read. Never before the end if that is a fight, or the end of the climb. */
function commit(moments, next) {
  if (next.end || next.fight) return;
  const moves = ['walk', 'dive', 'paths', 'bush'];
  for (let i = moments.length - 1; i >= 0; i -= 1) {
    const { kind, now, waits } = moments[i];
    if (moves.includes(kind) || kind === 'back' || now.place !== placeOf(next)) return;
    if (waits || kind === 'out') { moments[i].commit = true; if (waits) return; }
  }
}
