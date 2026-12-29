/**
 * @file ui/sound.js
 * @description What it sounds like: bronze, bone, water, wind and low drums, all of it made here with Web Audio. No files, and off until
 * somebody turns it on.
 *
 *   soundsOf(moment)   [[when, voice, options], ...] in milliseconds from its beginning. No Web Audio, so it can be tested
 *   makeSound()        { moment(moment), place(page, level), turn(isOn) }
 *   VOICES             each is (make, options), and makes itself out of the four things in `makerFor`
 */

import { castPlan } from './casting.js';
import { GUST, LEAPS, STAYS, lightPath, turnsAt } from './roulette.js';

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
  slam: ({ drum, bronze, air }) => { drum({ pitch: 66, long: 0.7, much: 0.62 }); bronze({ pitch: 168, long: 1.3, much: 0.20 }); air({ at: 0.02, from: 1400, to: 300, long: 0.4, much: 0.09 }); },
  wind: ({ air }, { long = 1.2 }) => { air({ from: 260, to: 720, long, much: 0.11, sharp: 0.7, attack: long * 0.45 }); air({ from: 1100, to: 500, long, much: 0.03, attack: long * 0.5 }); },
  step: ({ drum, air }) => { drum({ pitch: 58, long: 0.28, much: 0.30 }); air({ from: 1900, to: 700, long: 0.16, much: 0.06 }); },
  down: ({ drum, air, tone }) => { drum({ pitch: 60, long: 0.4, much: 0.5 }); air({ from: 800, to: 70, long: 0.8, much: 0.22, type: 'lowpass', attack: 0.05 }); tone({ from: 120, to: 34, long: 0.8, much: 0.26, attack: 0.06 }); },
  up: ({ air }) => air({ from: 120, to: 900, long: 0.6, much: 0.34, type: 'lowpass', attack: 0.2 }),
  shine: ({ bronze }) => { bronze({ pitch: 523, long: 0.9, much: 0.07 }); bronze({ at: 0.08, pitch: 784, long: 0.8, much: 0.05 }); },
  warm: ({ tone }) => [262, 330, 392].forEach((from, i) => tone({ at: i * 0.07, from, long: 0.9, much: 0.09, type: 'triangle', attack: 0.05 })),
  /** Dry paper that unfolds. */
  paper: ({ air }) => [0, 0.28, 0.55].forEach((at, i) => { air({ at, from: 2600 - i * 300, to: 900, long: 0.3, much: 0.15, sharp: 0.8, attack: 0.05 }); air({ at: at + 0.12, from: 5200, long: 0.06, much: 0.07 }); }),
  /** Something behind the leaves. */
  leaves: ({ air }, { much = 0.15 }) => [0, 0.09, 0.2, 0.29].forEach((at, i) => air({ at, from: 3400 - i * 420, to: 1700, long: 0.13, much: much * (1 - i * 0.12), sharp: 0.7, attack: 0.02 })),
  /** The light on the ring of a roll, which goes round at one speed until it stops. */
  whirr: ({ knock }, { long = 0.5 }) => { for (let at = 0; at < long - 0.04; at += 0.11) knock({ at, pitch: 940, much: 0.045 }); },
  /** Drops, more and more of them. */
  stirs: ({ tone, air }, { long = 2 }) => { for (let at = 0; at < long; at += 0.42 - 0.32 * (at / long)) tone({ at, from: 300 + Math.random() * 260, to: 760, long: 0.09, much: 0.02 + 0.05 * (at / long) }); air({ from: 260, to: 620, long, much: 0.08, sharp: 0.8, attack: long * 0.8 }); },
  gulp: ({ tone }) => [0, 0.34, 0.68, 1.02].forEach((at) => { tone({ at, from: 250, to: 120, long: 0.16, much: 0.16 }); tone({ at: at + 0.12, from: 180, to: 330, long: 0.07, much: 0.06 }); }),
  /** An aura that grows in four steps. */
  roar: ({ drum, air, tone }, { long = 3 }) => { [0, 0.17, 0.34, 0.51].forEach((share, i) => drum({ at: share * long, pitch: 52 + i * 8, long: 0.6, much: 0.34 + i * 0.1 })); air({ from: 180, to: 1500, long, much: 0.2, sharp: 0.6, attack: long * 0.6 }); tone({ from: 58, to: 130, long, much: 0.1, type: 'sawtooth', attack: long * 0.6 }); },
  clank: ({ bronze, knock }, { pitch = 250 }) => { knock({ pitch: 210, much: 0.22 }); bronze({ pitch, long: 0.55, much: 0.13 }); },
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

/** The light goes from one to the next, and stays. With several rows at once only the first is heard. */
const goes = (ms, count, pick) => { const { steps, stays } = lightPath(ms, count, pick); return [...steps.slice(1, -1).map(([at, on]) => [at, 'tick', { pitch: 380 + on * (200 / count) }]), [stays, 'chosen']]; };
const wheelOf = ({ ms, wheel }) => goes(ms, wheel.rows[0].tokens.length, wheel.rows[0].pick);
/** And what it means for you is heard once it stays. */
const means = ({ ms, wheel }) => [...wheelOf({ ms, wheel }), ...(wheel.isHit ? [[ms * STAYS + 160, wheel.isGood ? 'warm' : 'dread']] : [])];

const BEATS = {
  clash: ({ beat, ms }) => [[0, 'whirr', { long: (ms / 1000) * 0.4 }], [ms * 0.42, 'clank', { pitch: 300 }], [ms * 0.62, beat.lost ? 'blow' : 'snap', { much: 0.4 }]],
  pond: ({ ms }) => [[0, 'stirs', { long: (ms / 1000) * LEAPS }], [ms * LEAPS, 'splash'], [ms * 0.7, 'chosen']],
  cast: ({ beat }) => { const { shows, again, lays, tells } = castPlan(beat); return [...[...shows, ...(again?.shows ?? [])].map((at, i) => [at, 'tick', { pitch: 420 + (i % shows.length) * 60 }]), [lays, 'brush'], ...tells.map((at, i) => (beat.pairs[i] >= 0 ? [at, 'blow', { much: 0.35 }] : [at, 'snap']))]; },
  landed: ({ beat }) => [[0, beat.end === 'caught' ? 'warm' : 'gone'], [60, 'splash']],
  whirl: ({ ms, slots }) => [[ms * GUST[0], 'wind', { long: (ms / 1000) * 0.4 }], ...slots.flatMap(({ slot, isDone }) => (isDone ? [[ms * turnsAt(slot), 'chosen']] : []))],
  milk: ({ ms }) => [[ms * 0.2, 'gulp'], [ms * 0.72, 'warm']],
  trader: ({ step }) => (step === 'opens' ? [[60, 'shine']] : []),
};

const SCENES = {
  spin: ({ ms }) => [[0, 'whirr', { long: ms / 1000 }]], land: ({ ms }) => [[0, 'clank', { pitch: 300 }], [60, 'whirr', { long: ms / 1000 }]], verdict: () => [[0, 'clank', { pitch: 210 }]], tie: () => [[0, 'clank', { pitch: 210 }]],
  hit: ({ scene }) => [[0, 'blow', { much: scene.heavy ? 0.75 : 0.55 }], [70, 'crystal']], check: ({ ms, scene }) => means({ ms, wheel: scene.wheel }),
  hurt: () => [[0, 'harm'], [90, 'crystal']], gain: () => [[40, 'warm']], weaken: () => [[40, 'gone']], afflict: () => [[40, 'harm']], brambles: () => [[0, 'brush'], [130, 'brush'], [250, 'brush']], shell: () => [[0, 'blow', { much: 0.35 }], [30, 'snap']],
  fall: ({ ms }) => [[ms * 0.2, 'thud']], loot: () => [[60, 'shine']], meet: () => [[40, 'dread']], stand: () => [[0, 'dread']], revive: ({ ms }) => [[ms * 0.1, 'roar', { long: (ms / 1000) * 0.62 }], [ms * 0.62, 'slam']], rage: () => [[0, 'dread']],
};

const MOMENTS = {
  tokens: ({ ms, tokens, pick }) => goes(ms, tokens.length, pick), roulette: means, paths: ({ ms, options, pick }) => goes(ms, options.length, pick), mini: () => [[0, 'up']],
  harm: () => [[200, 'harm'], [300, 'crystal']], gain: () => [[60, 'warm']], note: () => [[60, 'shine']], banner: ({ isZone }) => [[60, isZone ? 'chosen' : 'dread']], affix: () => [[120, 'slam']], clear: () => [[120, 'slam']],
  bush: ({ ms }) => [[ms * 0.12, 'leaves'], [ms * 0.34, 'leaves', { much: 0.24 }], [ms * 0.56, 'dread']], sheet: ({ step }) => (step === 'opens' ? [[0, 'paper'], [1150, 'shine']] : []), chest: ({ step }) => (step === 'opens' ? [[200, 'chest'], [1700, 'shine']] : []), won: ({ step }) => (step === 'opens' ? [[60, 'warm']] : []),
  out: ({ ms }) => [[0, 'wind', { long: (ms / 1000) * 0.9 }]], dive: ({ ms }) => [[0, 'wind', { long: (ms / 1000) * 0.9 }]], walk: ({ ms }) => [0.12, 0.34, 0.56, 0.78].map((share) => [ms * share, 'step']), back: () => [[0, 'up']], defeated: ({ ms }) => [[0, 'down'], [ms * 0.5, 'dread']],
  ...BEATS,
  scene: (moment) => SCENES[moment.scene.type]?.({ ...moment, scene: moment.scene }) ?? [],
};
/** What only waits to be read is silent. */
export const soundsOf = (moment) => (moment.waits ? [] : MOMENTS[moment.kind]?.(moment) ?? []).filter(([at]) => at < moment.ms);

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
