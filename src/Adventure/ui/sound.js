/**
 * @file ui/sound.js
 * @description What it sounds like: bronze, bone, water, wind and low drums, all of it made here with Web Audio. No files, and off until
 * somebody turns it on.
 *
 *   soundsOf(moment)   [[when, voice, options], ...] in milliseconds from its beginning. No Web Audio, so it can be tested
 *   makeSound()        { moment(moment), place(page, level), turn(isOn) }
 *   VOICES             each is (make, options), and makes itself out of the four things in `makerFor`
 */

import { CLAIMS_AT, LANDS_AT, THROW_MS, coinAt, lightAt } from './stage/throw.js';

/** From rest to loud to nothing, on one gain. */
function shape(gain, at, long, much, attack = 0.004) {
  gain.setValueAtTime(0.0001, at);
  gain.exponentialRampToValueAtTime(much, at + attack);
  gain.exponentialRampToValueAtTime(0.0001, at + Math.max(attack + 0.01, long));
}

/** The four things everything is made of. `keep` hears of everything that will sound, so that it can be called off. */
export function makerFor(ctx, out, start, keep = () => {}) {
  if (!ctx.hiss) {
    ctx.hiss = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = ctx.hiss.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  }
  /** A tone that may slide. */
  const tone = ({ at = 0, from, to = from, long, much, type = 'sine', attack }) => {
    const [wave, gain, t] = [ctx.createOscillator(), ctx.createGain(), start + at];
    wave.type = type;
    wave.frequency.setValueAtTime(from, t);
    wave.frequency.exponentialRampToValueAtTime(to, t + long);
    shape(gain.gain, t, long, much, attack);
    wave.connect(gain).connect(out);
    wave.start(t);
    wave.stop(t + long + 0.03);
    keep(wave, t);
  };
  /** Air, water, dust and grit: noise through a filter that may slide. */
  const air = ({ at = 0, from, to = from, long, much, sharp = 0.9, type = 'bandpass', attack = 0.01 }) => {
    const [wave, filter, gain, t] = [ctx.createBufferSource(), ctx.createBiquadFilter(), ctx.createGain(), start + at];
    wave.buffer = ctx.hiss;
    wave.loop = true;
    filter.type = type;
    filter.Q.value = sharp;
    filter.frequency.setValueAtTime(from, t);
    filter.frequency.exponentialRampToValueAtTime(to, t + long);
    // A filter leaves little of the noise: the narrower, the less.
    shape(gain.gain, t, long, much * (type === 'lowpass' ? 1.8 : 4 * Math.sqrt(sharp)), attack);
    wave.connect(filter).connect(gain).connect(out);
    wave.start(t, Math.random() * 1.5);
    wave.stop(t + long + 0.03);
    keep(wave, t);
  };
  /** Struck metal: partials that do not fit each other, the high ones gone first. */
  const bronze = ({ at = 0, pitch, long, much }) => [1, 1.483, 2.09, 2.91, 3.77].forEach((times, i) => tone({ at, from: pitch * times, long: long / (1 + i * 0.7), much: much / (1 + i * 0.9), attack: 0.002 }));
  /** Something hard on something hard. */
  const knock = ({ at = 0, pitch, much }) => { tone({ at, from: pitch, to: pitch * 0.62, long: 0.07, much, type: 'triangle', attack: 0.001 }); air({ at, from: pitch * 5, long: 0.025, much: much * 0.5, attack: 0.001 }); };
  /** The weight under everything heavy. */
  const drum = ({ at = 0, pitch = 74, long = 0.5, much }) => { tone({ at, from: pitch * 1.9, to: pitch * 0.62, long, much, attack: 0.003 }); air({ at, from: 260, to: 90, long: long * 0.4, much: much * 0.45, type: 'lowpass', attack: 0.002 }); };
  return { tone, air, bronze, knock, drum };
}

export const VOICES = {
  tick: ({ knock }, { pitch = 420, much = 0.2 }) => knock({ pitch, much }),
  /** The one that stays lit. */
  chosen: ({ knock, bronze }) => { knock({ pitch: 300, much: 0.24 }); bronze({ pitch: 392, long: 0.7, much: 0.07 }); },
  throw: ({ air, bronze }) => { air({ from: 220, to: 1500, long: 0.75, much: 0.10, attack: 0.3 }); bronze({ at: 0.02, pitch: 640, long: 0.5, much: 0.05 }); },
  turn: ({ air }, { much = 0.15 }) => air({ from: 900, to: 420, long: 0.09, much, attack: 0.03 }),
  slam: ({ drum, bronze, air }) => { drum({ pitch: 66, long: 0.7, much: 0.62 }); bronze({ pitch: 168, long: 1.3, much: 0.20 }); air({ at: 0.02, from: 1400, to: 300, long: 0.4, much: 0.09 }); },
  wind: ({ air }, { long = 1.2 }) => { air({ from: 260, to: 720, long, much: 0.11, sharp: 0.7, attack: long * 0.45 }); air({ from: 1100, to: 500, long, much: 0.03, attack: long * 0.5 }); },
  step: ({ drum, air }) => { drum({ pitch: 58, long: 0.28, much: 0.30 }); air({ from: 1900, to: 700, long: 0.16, much: 0.06 }); },
  down: ({ drum, air, tone }) => { drum({ pitch: 60, long: 0.4, much: 0.5 }); air({ from: 800, to: 70, long: 0.8, much: 0.22, type: 'lowpass', attack: 0.05 }); tone({ from: 120, to: 34, long: 0.8, much: 0.26, attack: 0.06 }); },
  up: ({ air }) => air({ from: 120, to: 900, long: 0.6, much: 0.34, type: 'lowpass', attack: 0.2 }),
  shine: ({ bronze }) => { bronze({ pitch: 523, long: 0.9, much: 0.07 }); bronze({ at: 0.08, pitch: 784, long: 0.8, much: 0.05 }); },
  warm: ({ tone }) => [262, 330, 392].forEach((from, i) => tone({ at: i * 0.07, from, long: 0.9, much: 0.09, type: 'triangle', attack: 0.05 })),
  bone: ({ knock }, { pitch = 760 }) => [0, 0.11, 0.19, 0.25].forEach((at, i) => knock({ at, pitch: pitch * (1 - i * 0.05), much: 0.16 * (1 - i * 0.17) })),
  rattle: ({ knock }, { long = 0.5 }) => { for (let at = 0, gap = 0.035; at < long; at += gap, gap *= 1.07) knock({ at, pitch: 900 + Math.random() * 260, much: 0.05 }); },
  clank: ({ bronze, knock }, { pitch = 250 }) => { knock({ pitch: 210, much: 0.22 }); bronze({ pitch, long: 0.55, much: 0.13 }); },
  grind: ({ air, bronze }) => { air({ from: 2300, to: 1500, long: 0.4, much: 0.09, sharp: 3 }); bronze({ pitch: 196, long: 0.5, much: 0.08 }); },
  blow: ({ drum, air }, { much = 0.6 }) => { drum({ pitch: 82, long: 0.34, much }); air({ from: 2600, to: 420, long: 0.2, much: much * 0.28, attack: 0.002 }); },
  crystal: ({ tone, air }) => { [2093, 2637, 3322].forEach((from, i) => tone({ at: 0.03 + i * 0.03, from, to: from * 0.94, long: 0.3, much: 0.035 })); air({ at: 0.02, from: 5200, long: 0.16, much: 0.05 }); },
  harm: ({ drum, air }) => { drum({ pitch: 70, long: 0.3, much: 0.34 }); air({ from: 520, to: 180, long: 0.5, much: 0.13, sharp: 2.4 }); },
  thud: ({ drum }) => drum({ pitch: 50, long: 0.6, much: 0.55 }),
  /** An ability so big that its name crosses the screen. */
  dread: ({ drum, tone }) => { drum({ pitch: 48, long: 1, much: 0.55 }); tone({ from: 92, to: 87, long: 1.1, much: 0.12, type: 'sawtooth', attack: 0.15 }); tone({ from: 138, to: 131, long: 1, much: 0.06, type: 'sawtooth', attack: 0.2 }); },
  brush: ({ air }) => air({ from: 700, to: 2600, long: 0.2, much: 0.20, sharp: 1.6, attack: 0.03 }),
  splash: ({ air, tone }) => { air({ from: 1300, to: 420, long: 0.6, much: 0.16, attack: 0.01 }); tone({ at: 0.05, from: 330, to: 780, long: 0.12, much: 0.10 }); tone({ at: 0.17, from: 420, to: 940, long: 0.10, much: 0.06 }); },
  snap: ({ knock, air }) => { knock({ pitch: 1300, much: 0.30 }); air({ from: 3600, to: 900, long: 0.14, much: 0.14 }); },
  gone: ({ tone, air }) => { tone({ from: 220, to: 98, long: 0.6, much: 0.14, type: 'triangle', attack: 0.02 }); air({ from: 900, to: 200, long: 0.5, much: 0.06 }); },
  chest: ({ air, bronze, tone, drum }) => { air({ from: 240, to: 520, long: 0.5, much: 0.10, sharp: 6, attack: 0.1 }); drum({ at: 0.55, pitch: 60, long: 0.8, much: 0.4 }); [196, 247, 294, 392, 494].forEach((from, i) => { tone({ at: 0.7 + i * 0.12, from, long: 1.9, much: 0.09, type: 'triangle', attack: 0.06 }); bronze({ at: 0.7 + i * 0.12, pitch: from * 2, long: 1.2, much: 0.03 }); }); },
  drip: ({ tone }, { pitch = 700 }) => { tone({ from: pitch, to: pitch * 1.9, long: 0.07, much: 0.03 }); tone({ at: 0.13, from: pitch * 1.2, to: pitch * 2.1, long: 0.05, much: 0.012 }); },
};

/** When something that jumps gets to the next one. */
const changes = (ms, valueAt, step = 8) => { const at = []; let before = valueAt(0); for (let t = step; t <= ms; t += step) { const now = valueAt(t); if (now !== before) at.push(t); before = now; } return at; };
const jumps = (ms, count, pick, rounds) => { const all = changes(ms, (t) => lightAt(t, ms, count, pick, rounds).on); return [...all.map((at, i) => [at, 'tick', { pitch: 380 + (i % count) * 34 }]), [Math.max(0, ...all) + 40, 'chosen']]; };

const EVENTS = {
  chance: ({ beat, ms }) => [[beat.sides === 2 ? ms * 0.1 : ms * 0.2, beat.sides === 2 ? 'turn' : 'bone'], [ms * 0.5, beat.sides === 2 ? 'clank' : 'tick'], ...(beat.value <= beat.need && beat.why !== 'whirl' ? [[ms * 0.62, 'harm']] : [])],
  hurt: ({ ms }) => [[ms * 0.3, 'harm'], [ms * 0.36, 'crystal']], heal: () => [[60, 'warm']], power: ({ beat }) => [[60, beat.n > 0 ? 'warm' : 'gone']],
  clash: ({ beat, ms }) => [[0, 'brush'], [ms * 0.45, beat.lost ? 'blow' : 'snap', { much: 0.4 }]], lose: ({ ms }) => [[ms * 0.26, 'brush'], [ms * 0.46, 'brush'], [ms * 0.7, 'gone']],
  double: ({ ms }) => [[ms * 0.3, 'shine']], void: ({ ms }) => [[ms * 0.45, 'gone']], swap: () => [[80, 'clank', { pitch: 420 }]], tame: ({ ms }) => [[ms * 0.35, 'warm']],
  gift: () => [[60, 'shine']], safe: () => [[80, 'shine']], unclear: () => [[0, 'wind', { long: 0.7 }]], stuck: () => [[60, 'thud']], foresee: ({ beat, ms }) => beat.dice.map((_, i) => [ms * (0.14 + i * 0.16), 'chosen']),
  stash: ({ ms }) => [[ms * 0.5, 'thud']], recover: () => [[80, 'shine']], reroll: () => [[60, 'turn'], [200, 'shine']], felled: ({ ms }) => [[ms * 0.34, 'brush'], [ms * 0.5, 'brush'], [ms * 0.55, 'thud']], solved: ({ beat }) => [[40, beat.isRight ? 'shine' : 'thud']],
  bait: ({ ms }) => [[0, 'splash'], [ms * 0.42, 'clank'], [ms * 0.64, 'splash']], knack: ({ ms }) => [[ms * 0.2, 'bone'], [ms * 0.55, 'shine']],
  cast: ({ beat, ms }) => { const [theirs, mine, over] = beat.again ? [0.14, 0.66, 0.8] : [0.2, 0.42, 0.62]; return [[0, 'rattle', { long: (ms / 1000) * theirs }], [ms * theirs, 'clank', { pitch: 200 }], [ms * mine, 'clank', { pitch: 310 }], ...(beat.broke ? [[ms * over, 'snap']] : []), ...(beat.beaten ? [[ms * over + 60, 'blow', { much: 0.35 }]] : []), ...(beat.end ? [[ms * 0.86, beat.end === 'caught' ? 'splash' : 'gone']] : [])]; },
};

const SCENES = {
  spin: ({ ms }) => [[0, 'rattle', { long: ms / 1000 }]], land: () => [[0, 'clank', { pitch: 300 }]],
  verdict: ({ ms, scene }) => [[0, 'clank', { pitch: 210 }], ...(scene.close ? [[ms * 0.3, 'grind']] : []), ...(scene.cut ? [[60, 'dread']] : [])], tie: () => [[60, 'grind']],
  hit: ({ scene }) => [[0, 'blow', { much: scene.heavy ? 0.75 : 0.55 }], [70, 'crystal']], dice: ({ ms }) => [[0, 'bone'], [ms * 0.62, 'tick', { pitch: 300 }]],
  hurt: ({ ms }) => [[ms * 0.3, 'harm'], [ms * 0.36, 'crystal']], gain: ({ scene }) => [[40, scene.cut ? 'dread' : 'warm']], leech: () => [[40, 'warm']], weaken: () => [[40, 'gone']], afflict: () => [[40, 'harm']],
  brambles: () => [[0, 'brush'], [130, 'brush'], [250, 'brush']], clash: ({ ms, scene }) => (scene.why === 'lightning' ? [[0, 'dread'], [ms * 0.5, 'clank', { pitch: 300 }]] : [[ms * 0.3, scene.lost ? 'blow' : 'snap', { much: 0.34 }]]), shell: () => [[0, 'blow', { much: 0.35 }], [30, 'snap']],
  fall: ({ ms, scene }) => [...(scene.cut ? [[0, 'dread']] : []), [ms * 0.45, 'thud']], loot: () => [[60, 'shine']], meet: () => [[40, 'dread']], stand: () => [[0, 'dread']], revive: () => [[0, 'dread'], [500, 'warm']], bloom: ({ ms, scene }) => [[ms * 0.2, 'brush'], ...(scene.hits ? [[ms * 0.5, 'blow']] : [])], rage: () => [[0, 'dread']],
};

const MOMENTS = {
  throw: ({ ms }) => { const pace = ms / THROW_MS; const turns = changes(LANDS_AT, (t) => Math.round(coinAt(t)?.turn ?? 0)).slice(-5); return [[150 * pace, 'throw'], ...turns.map((at, i) => [at * pace, 'turn', { much: 0.09 + i * 0.03 }]), [LANDS_AT * pace, 'slam']]; },
  stalk: ({ ms, enemies, pick }) => jumps(ms * 0.62, enemies.length, pick, 2), seek: ({ ms, pick }) => jumps(ms, 6, pick, 2), paths: ({ ms, options, pick }) => jumps(ms, options.length, pick),
  plunge: () => [[0, 'down']], reveal: () => [[80, 'shine']], stamp: () => [[390, 'slam']], claim: () => [[40, 'throw'], [CLAIMS_AT, 'slam']], surface: () => [[0, 'up']], cross: ({ ms }) => [[ms * 0.1, 'brush'], [ms * 0.48, 'brush']], slam: () => [[210, 'slam']],
  flight: ({ ms }) => [[0, 'wind', { long: (ms / 1000) * 0.9 }], [ms * 0.66, 'step']], chest: () => [[200, 'chest']],
  event: (moment) => EVENTS[moment.beat.type]?.(moment) ?? [],
  scene: (moment) => SCENES[moment.scene.type]?.(moment) ?? [],
};
export const soundsOf = (moment) => (MOMENTS[moment.kind]?.(moment) ?? []).filter(([at]) => at < moment.ms);

const LOUD = 0.55;

export function makeSound() {
  let ctx = null;
  let master = null;
  let isOn = false;
  let waiting = [];
  let swamp = null;
  let where = { page: 'pick', level: 0 };
  let dripping = null;

  /** The Swamp by itself: wind that comes and goes, and a drip now and then. */
  const ambience = () => {
    const out = ctx.createGain();
    out.gain.value = 0.0001;
    const wind = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const [slow, much] = [ctx.createOscillator(), ctx.createGain()];
    makerFor(ctx, out, 0);
    wind.buffer = ctx.hiss;
    wind.loop = true;
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    slow.frequency.value = 0.07;
    much.gain.value = 150;
    slow.connect(much).connect(filter.frequency);
    wind.connect(filter).connect(out).connect(master);
    wind.start();
    slow.start();
    return out;
  };
  const drip = () => {
    clearTimeout(dripping);
    if (!isOn) return;
    dripping = setTimeout(() => { if (ctx.state === 'running') VOICES.drip(makerFor(ctx, master, ctx.currentTime + 0.02), { pitch: 420 + Math.random() * 700 }); drip(); }, 2500 + Math.random() * 6500);
  };
  const settle = () => { if (swamp) swamp.gain.setTargetAtTime(where.page === 'fight' ? 0.018 : 0.03 + where.level * 0.006, ctx.currentTime, 0.8); };
  const wake = () => { if (isOn && ctx?.state === 'suspended' && !document.hidden) ctx.resume(); };
  const hide = () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else wake(); };

  return {
    turn(next) {
      isOn = next;
      if (!isOn) { clearTimeout(dripping); ctx?.close(); ctx = null; swamp = null; waiting = []; removeEventListener('pointerdown', wake); document.removeEventListener('visibilitychange', hide); return; }
      if (ctx) return;
      ctx = new AudioContext();
      master = ctx.createGain();
      master.gain.value = LOUD;
      const soft = ctx.createDynamicsCompressor();
      master.connect(soft).connect(ctx.destination);
      swamp = ambience();
      settle();
      drip();
      // A browser lets nothing sound before the first touch of the page.
      addEventListener('pointerdown', wake);
      document.addEventListener('visibilitychange', hide);
    },
    place(page, level) { where = { page, level }; settle(); },
    /** What comes of the one before is called off: a tap went past it. */
    moment(moment) {
      if (!ctx) return;
      const now = ctx.currentTime;
      for (const [wave, at] of waiting) if (at > now + 0.01) try { wave.stop(); } catch { /* it has not begun */ }
      waiting = [];
      if (!moment || ctx.state !== 'running') return;
      for (const [at, voice, options = {}] of soundsOf(moment)) VOICES[voice](makerFor(ctx, master, now + 0.01 + at / 1000, (wave, when) => waiting.push([wave, when])), options);
    },
  };
}
