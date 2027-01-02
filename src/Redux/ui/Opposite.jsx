/** What stands in the centre of the enemy's grid when it is nobody to fight, and what is said about it. */
import { useState } from 'react';
import { shownAs } from '../../SquadBattler/ui/poses.js';
import { footprint } from '../../SquadBattler/rules/grid.js';
import { unitDef } from '../../SquadBattler/rules/simulate.js';
import { assetUrl } from '../../utils/assets.js';
import { Found } from '../../Adventure/ui/Show.jsx';
import { ItemIcon } from '../../Adventure/ui/Parts.jsx';
import { Carved, Panel, Plaque } from '../../Adventure/ui/kit/Kit.jsx';
import { useScreen } from '../../Adventure/ui/kit/screen.js';
import { GOONS, SQUAD } from '../data/creatures.js';
import { EXPLORES } from '../data/finds.js';
import { TRADERS } from '../data/trade.js';
import { EMBLEMS, SUPPORTS } from '../data/things.js';
import { Sign } from './Emblems.jsx';
import Bar from './Bar.jsx';
import Icon from './Icon.jsx';
import { amidThem, asShiva, chestAt, picture, thing } from './looks.js';
import { hasHoney } from '../rules/run.js';
import { SOBER, amount, emblemsIn, linesOf, nameOf, pct, poachersSay } from './words.js';

/** In arena units, how tall each of them is drawn. */
const TALL = { campfire: 215, tent: 168, event: 215, whirlpool: 250, chest: 138, plant: 190, sign: 190, sign_danger: 190, mote: 120, spring: 210, cage: 168, bush: 178, hunny: 150, orb: 172, gate: 372, fire: 176, kit: 104, goon: 117, caught: 122 };
/** The same chest, open: that picture is a little taller, and as wide. */
const OPENED = 1.058;
/** What some of them are pictures of, when it is not one of the Redux's own. */
const SIGHTS = { spring: '/images/adventure/show/whirlpool.webp', mote: '/images/adventure/items/motes.webp', bush: '/images/adventure/show/bush.webp', sphinx: '/images/adventure/folk/sphinx.webp', ...Object.fromEntries(['fire', 'frost', 'thunder', 'earth', 'shadow', 'spirit'].map((of) => [`orb_${of}`, `/images/adventure/items/orb_${of}.webp`])) };
/** Whoever is a person is measured by Shiva (asShiva in looks.js), next to whom they stand: the merchant with his pack, the Friendly Sentinel, those with a blessing, Vex, the Sphinx on all fours, and the fallen hero, who sits, under a banner that is a good deal taller. */
const PEOPLE = { trader: 1.05, sentinel: 0.97, turtle: 0.92, whiteolope: 1.14, batty: 0.84, weasel: 0.94, vex: 1.02, sphinx: 0.98, fallen_hero: 1.34 };
/** Their pictures look away from your army, so they are turned round. */
const TURNED = ['whiteolope', 'batty', 'weasel', 'sphinx', 'fallen_hero'];

function Stands({ arena, src, tall, className = '', lift = 0, side = 0, wide = 1, at = null }) {
  const { x, y, scale } = at ?? amidThem(arena);
  // Upright, what is said has the top of that side. Whoever supports you comes before there is anything to say.
  const isPerson = /is-support|is-person/.test(className);
  const small = arena.tall && !isPerson ? 0.72 : 1;
  return <img className={`rx-stands ${className}`} src={src} alt="" draggable="false" style={{ left: x + side * small, top: y + 52 - lift * small, height: (isPerson ? tall : Math.min(tall, arena.tall ? 230 : 999)) * small * scale, ...(wide !== 1 && { scale: `${/is-mirrored/.test(className) ? -wide : wide} 1` }) }} />;
}

/** Whoever is in the poachers' cage, in a free square, for as long as you have to decide (the friend, 2 January 2027). The squares come in this order, so that what is said never lies over it: that has the top of their side. */
const KEPT = { wide: [6, 3, 9, 5, 2, 8, 4, 1, 7], tall: [9, 7, 8, 6, 4, 5, 3, 1, 2] };
function Caught({ arena, who, foes }) {
  const taken = foes.flatMap(({ id, cell }) => footprint(unitDef(id).spans, cell));
  const at = arena.centre(1, KEPT[arena.tall ? 'tall' : 'wide'].find((cell) => !taken.includes(cell)) ?? 6);
  // The cage is painted solid, so its bars come once more, faintly, in front of whoever is in it.
  return <><Stands arena={arena} at={at} src={thing('cage')} tall={TALL.cage} /><Stands arena={arena} at={at} src={picture(shownAs({ id: who }).art)} tall={TALL.caught} lift={18} className="is-caught" /><Stands arena={arena} at={at} src={thing('cage')} tall={TALL.cage} className="is-bars" /></>;
}
/** A tent, and the fire before it. */
const Camp = ({ arena }) => <><Stands arena={arena} src={thing('tent')} tall={TALL.tent} side={18} lift={92} /><Stands arena={arena} src={thing('campfire')} tall={TALL.campfire} side={-46} className="is-fire" /></>;

export function Opposite({ arena, run, step, isDone }) {
  const { phase, here, support } = run;
  if (step === 'support' || (phase === 'start' && step === 'leave')) return <Stands arena={arena} src={picture(SUPPORTS[support].art)} tall={asShiva(arena) * SUPPORTS[support].size} wide={SUPPORTS[support].wide} className={`is-support ${SUPPORTS[support].looks === 'right' ? 'is-mirrored' : ''}`} />;
  if (!here || step === 'path') return null;
  if (phase === 'rest') return <Camp arena={arena} />;
  if (phase === 'temple') return <><Stands arena={arena} src={thing('temple_gate')} tall={TALL.gate} lift={40} className="is-gate" />{[-1, 1].map((way) => <Stands key={way} arena={arena} src={thing('temple_fire')} tall={TALL.fire} side={way * 205} lift={-34} className={`is-fire ${way > 0 ? '' : 'is-mirrored'}`} />)}</>;
  // The friend's new chest, closed and open, and a good deal smaller than the old one (30 December 2026). A Mimic looks just like it.
  if (here.kind === 'treasure') {
    const { of = 1, nth = 1 } = here;
    /** Each has a square of its own. Those you have been at stay open. */
    return Array.from({ length: of }, (_, i) => i + 1).map((n) => {
      const isOpen = n < nth || (n === nth && here.stage !== 'waits');
      return isOpen
        ? <Stands key={`open${n}`} arena={arena} at={chestAt(arena, n)} src={thing('chest_open')} tall={TALL.chest * OPENED} className={`is-chest ${n === nth ? 'is-open is-springing' : 'is-emptied'}`} />
        : <Stands key={`closed${n}`} arena={arena} at={chestAt(arena, n)} src={thing('chest')} tall={TALL.chest} className={`is-chest ${n === nth ? 'is-shut' : ''}`} />;
    });
  }
  if ( (here.id === 'mimic' && here.stage === 'waits')) return <Stands key="closed" arena={arena} src={thing('chest')} tall={TALL.chest} className="is-chest is-shut" />;
  if (here.kind !== 'explore') return null;
  const { kind, art } = EXPLORES[here.id];
  if (kind === 'event') return <Stands arena={arena} src={thing('event')} tall={TALL.event} lift={34} className={`is-floating ${isDone ? 'is-gone' : ''}`} />;
  if (here.id === 'poachers') return isDone && here.result?.won ? <Stands arena={arena} src={thing('cage')} tall={TALL.cage} /> : ['waits', 'asks'].includes(here.stage) && here.who ? <Caught arena={arena} who={here.who} foes={here.foes} /> : null;
  // Each in a square and a colour of its own. As they are taken along they are gone from there.
  if (art === 'kits') return here.kits?.map(({ cell, colour }) => <Stands key={cell} arena={arena} at={arena.centre(1, cell)} src={thing(`kit_${colour}`)} tall={TALL.kit} className={isDone ? 'is-gone' : ''} />) ?? null;
  // Their tent, until there is a fight (the friend).
  if (here.id === 'poacher_camp') return ['waits', 'asks'].includes(here.stage) ? <Stands arena={arena} src={thing('tent')} tall={TALL.tent * 1.25} lift={44} /> : null;
  if (kind === 'sphinx') return <Stands arena={arena} src={assetUrl(SIGHTS.sphinx)} tall={asShiva(arena) * PEOPLE.sphinx} className={`is-person is-mirrored ${isDone && here.result?.unworthy ? 'is-fading' : ''}`} />;
  if (art === 'camp') return <Camp arena={arena} />;
  if (art === 'hunny') { const { x, y, scale } = amidThem(arena); return <span className={`rx-stands rx-pot ${isDone && here.result?.bear ? 'is-eaten' : ''}`} style={{ left: x, top: y + 52 }}><img src={thing('hunny')} alt="" draggable="false" style={{ height: TALL.hunny * scale * (arena.tall ? 0.8 : 1) }} /></span>; }
  if (here.id === 'goon_squad') {
    if (isDone) return null;
    // All of them in a line along the middle row, from its first square to its last, however many there are (the friend).
    const [from, to] = [arena.centre(1, 8), arena.centre(1, 2)];
    const many = here.many ?? SQUAD[0];
    const on = (key, i) => from[key] + (to[key] - from[key]) * (i / (many - 1));
    return GOONS.slice(0, many).map((id, i) => <Stands key={id} arena={arena} at={{ x: on('x', i), y: on('y', i), scale: on('scale', i) }} src={picture(shownAs({ id }).art)} tall={TALL.goon} />);
  }
  if (here.id === 'wandering_buddy') return isDone ? null : <Stands arena={arena} src={picture(shownAs({ id: here.who }).art)} tall={200} />;
  if (kind === 'fishing') return <Stands arena={arena} src={assetUrl('/images/adventure/show/whirlpool.webp')} tall={TALL.whirlpool} lift={-6} className="is-pool" />;
  // Three offers take more room than one, so he stands a little further back.
  if (kind === 'merchant') return <Stands arena={arena} src={assetUrl('/images/adventure/folk/trader.webp')} tall={asShiva(arena) * PEOPLE.trader} lift={EXPLORES[here.id].swaps && !arena.tall ? 104 : 0} className="is-person is-mirrored" />;
  if (art === 'event') return <Stands arena={arena} src={thing('event')} tall={TALL.event} lift={34} className={`is-floating ${isDone ? 'is-gone' : ''}`} />;
  if (kind === 'sight') return <Stands arena={arena} src={SIGHTS[art] ? assetUrl(SIGHTS[art]) : thing(art)} tall={PEOPLE[art] ? asShiva(arena) * PEOPLE[art] : TALL[art] ?? (EXPLORES[here.id].champion ? TALL.orb : TALL.plant)} className={PEOPLE[art] ? `is-person ${TURNED.includes(art) ? 'is-mirrored' : ''}` : art === 'campfire' ? 'is-fire' : art === 'spring' ? 'is-pool' : isDone && ['healthy_herbs', 'natures_bounty'].includes(here.id) ? 'is-gone' : art === 'mote' ? 'is-floating' : EXPLORES[here.id].champion ? 'is-floating is-orb' : ''} lift={EXPLORES[here.id].champion ? (arena.tall ? -60 : 46) : art === 'fallen_hero' ? (arena.tall ? -112 : 86) : 0} />;
  return null;
}

/** The question mark can be pressed, and has to be, before you know what it is (the friend), and a chest before it opens (the owner). It lies over the picture. */
export function Reveal({ arena, chest = false, onReveal }) {
  const { x, y, scale } = amidThem(arena);
  const small = arena.tall ? 0.72 : 1;
  const size = (chest ? 214 : 236) * scale * small;
  const middle = chest ? y + 52 - (TALL.chest * small * scale) / 2 : y + 52 - 34 * small - (TALL.event * small * scale) / 2;
  return <button type="button" className={`rx-reveal ${chest ? 'is-chest' : ''}`} aria-label={chest ? 'Open the chest' : 'See what it is'} autoFocus style={{ left: x, top: middle, width: size, height: size }} onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()} onClick={onReveal} />;
}

/** Who supports you, in the empty space across from your army, before you go. */
export function SupportCard({ support }) {
  const { name, says, gives } = SUPPORTS[support];
  const { isNarrow, isLow } = useScreen();
  return (
    <Panel className="rx-support" role="status">
      <Carved as="h2" size={isNarrow || isLow ? 24 : 34}>{name}</Carved>
      <p>{says}</p>
      {gives.length > 0 && !Array.isArray(gives[0]) && <span className="rx-support__gift"><Icon of={gives[0]} /></span>}
    </Panel>
  );
}

const Offer = ({ title, item, n, pet = null }) => <span className={`rx-offer ${pet ? 'has-pet' : ''}`}><small>{title}</small><ItemIcon id={item} /><b>{amount(item, n)}</b>{pet && <img src={picture(shownAs({ id: pet }).art)} alt="" className="rx-offer__pet" />}</span>;

const Tamed = ({ tamed: { id, from, to, need } }) => <Bar src={picture(shownAs({ id }).art)} title={to >= need ? `${nameOf(id)} is tame, and comes home with you!` : `Taming ${nameOf(id)}`} from={from} to={to} need={need} />;

/** What she can test, what it asks of you, and what it brings (the friend). */
const RIDDLES = [
  ['mind', 'Mind', 'Read a meter, and say how much is in it.', '10% more special charge'],
  ['body', 'Body', 'Stop an arrow that is very quick.', '10% more damage'],
  ['will', 'Will', 'Know when ten seconds are over.', '10% more of both defences'],
];
/** Large words, what came of it, and what you can answer. */
export function Talk({ run, isDone, can, onDo, onLeave, goesOn }) {
  const { isNarrow, isLow } = useScreen();
  const [asked, setAsked] = useState(false);
  const { here, phase } = run;
  /** Something stands in the centre of that side, so what is said goes under it where there is room. Plants stand all over it. */
  const under = phase === 'rest' || (here.kind === 'explore' && !['volley', 'fight'].includes(EXPLORES[here.id].kind)) ? 'is-under' : '';
  const size = isLow ? 18 : isNarrow ? 22 : 30;
  /** Two answers fit beside each other on a phone. */
  const press = isLow ? 15 : isNarrow ? 18 : under ? 25 : 30;
  const button = (label, onClick, color = 'green', more = {}) => <Plaque key={label} color={color} size={press} onClick={onClick} {...more}>{label}</Plaque>;
  const result = here.result ?? {};

  if (phase === 'rest') {
    if (isDone) return <Panel className="rx-talk is-brief"><Carved as="h2" size={size * 1.3} tone="green">Rested</Carved><p>{`Everyone gets ${pct(result.healed)} of their full health back${Object.keys(result.washed).length ? ', and loses a debuff' : ''}.${result.sobered ? ` ${SOBER}` : ''}`}</p></Panel>;
    return (
      <Panel className={`rx-talk is-rest ${under}`} role="group" aria-label="Rest">
        <Carved as="h2" size={size * 1.2}>Rest</Carved>
        <p>Continue: everyone loses one debuff and gets some health back, and you go deeper.{hasHoney(run) && ' All honey wears off.'}</p>
        <p>{asked ? 'This ends the run. Go home with everything you found?' : 'Return: the run is over, and you keep everything you found.'}</p>
        <nav>{asked ? <>{button('Not yet', () => setAsked(false), 'slate')}{button('Go home', () => onDo('home'), 'red')}</> : <>{button('Return', () => setAsked(true), 'slate')}{button('Continue', () => onDo('rest'), 'green', { autoFocus: true })}</>}</nav>
      </Panel>
    );
  }

  if (!isDone) {
    if (here.id === 'immunity_plant' && here.stage === 'asks') return <Panel className="rx-talk"><Carved as="h2" size={size * 1.2}>Immunity Plant</Carved><p>{EXPLORES.immunity_plant.says}</p></Panel>;
    if (here.id === 'secret_spring' && here.stage === 'asks') return <Panel className="rx-talk"><Carved as="h2" size={size * 1.2}>Secret Spring</Carved><p>{EXPLORES.secret_spring.says}</p></Panel>;
    if (here.stage === 'asks' && ['poachers', 'taming'].includes(here.id)) {
      const isTaming = here.id === 'taming';
      return <Panel className="rx-talk"><Carved as="h2" size={size * 1.2}>{isTaming ? nameOf(here.who) : 'Poachers'}</Carved><p>{isTaming ? EXPLORES.taming.says : poachersSay(here)}</p><nav>{button(isTaming ? 'Leave it' : 'Walk on', () => onDo('leave'), 'slate')}{button(isTaming ? 'Fight it' : 'Fight them', () => onDo('stand'), 'red', { autoFocus: true })}</nav></Panel>;
    }
    if (here.id === 'poacher_camp' && here.stage === 'asks') {
      const { items, more } = here.price;
      const canDeal = can.includes('deal');
      // Three of them have to fit beside each other.
      const small = isLow ? 13 : isNarrow ? 15 : 22;
      const caged = here.foes.find(({ holds }) => holds)?.holds;
      return (
        <Panel className="rx-talk is-toll" role="group" aria-label="What they want">
          <Carved as="h2" size={size}>Poacher Camp</Carved>
          <p>{`"Lost, are you? Hand ${items.length > 1 ? 'those two' : 'that'} over, all of it, and we never saw you.${canDeal ? ` Throw in the third, and you can have the ${nameOf(caged.id)} in the cage."` : '"'}`}</p>
          <div className="rx-toll">{items.map(({ item, n }) => <Offer key={item} title="They want" item={item} n={n} />)}{canDeal && <Offer title={`For ${nameOf(caged.id)}`} item={more.item} n={more.n} pet={caged.id} />}</div>
          <nav>{button(items.length > 1 ? 'Give two' : 'Hand it over', () => onDo('pay'), 'slate', { size: small })}{canDeal && button('Give all three', () => onDo('deal'), 'gold', { size: small })}{button('Fight them', () => onDo('stand'), 'red', { autoFocus: true, size: small })}</nav>
        </Panel>
      );
    }
    if (here.id === 'sphinx' && here.stage === 'asks' && !here.riddle) {
      return (
        <Panel className={`rx-talk is-sphinx ${under}`} role="group" aria-label="The Sphinx">
          <Carved as="h2" size={size}>The Sphinx</Carved>
          <p>{EXPLORES.sphinx.says}</p>
          <ul>{RIDDLES.map(([kind, name, says, emblem]) => <li key={kind}>{button(name, () => onDo('riddle', { kind }), { mind: 'blue', body: 'red', will: 'green' }[kind], kind === 'mind' ? { autoFocus: true } : {})}<small>{says}</small><small className="is-prize"><i className="rx-flag" style={{ '--hex': EMBLEMS[kind].hex }}><Sign id={kind} /></i>{emblem}</small></li>)}</ul>
        </Panel>
      );
    }
    if (here.id === 'merchant_two' && here.stage === 'asks') {
      return (
        <Panel className={`rx-talk is-trade is-swaps ${under}`} role="group" aria-label="The merchant's offers">
          <Carved as="h2" size={size}>All or nothing</Carved>
          <p>{EXPLORES.merchant_two.says} One of these, or none.</p>
          <ul className="rx-swaps">{here.offers.map(({ from, n, to, m }, at) => (
            <li key={`${from} ${to}`}><button type="button" aria-label={`Give ${amount(from, n)}, and have ${amount(to, m * 2)} instead of ${m.toLocaleString('en')}`} onClick={() => onDo('trade', { at })}>
              <span><ItemIcon id={from} /><b>{amount(from, n)}</b><small>all of it</small></span><i aria-hidden="true" /><span><ItemIcon id={to} /><b>{amount(to, m * 2)}</b><small>{`instead of ${m.toLocaleString('en')}`}</small></span>
            </button></li>
          ))}</ul>
          <nav>{button('No, thank you', () => onDo('leave'), 'slate', { autoFocus: true })}</nav>
        </Panel>
      );
    }
    if (here.id === 'merchant' && here.stage === 'asks') {
      const { who, offer: { from, n, to, m, worth, gives } } = here;
      return (
        <Panel className={`rx-talk is-trade ${under}`} role="group" aria-label="The merchant's offer">
          <Carved as="h2" size={size}>{TRADERS[who].name}</Carved>
          <p>{TRADERS[who].says}</p>
          <div className="rx-swap"><Offer title="You give" item={from} n={n} /><i aria-hidden="true" /><Offer title="You get" item={to} n={m} /></div>
          <p className="is-note">{`Yours is worth a treasure of level ${worth.toFixed(1)}. His is worth one of level ${gives.toFixed(1)}.`}</p>
          <nav>{can.includes('leave') && button('No, thank you', () => onDo('leave'), 'slate')}{button('Trade', () => onDo('trade'), 'green', { autoFocus: true })}</nav>
        </Panel>
      );
    }
    return null;
  }

  const lines = linesOf(run);
  const isEvent = here.kind === 'explore' && EXPLORES[here.id].kind === 'event';
  /** She has only this to say to whoever fails (the friend). */
  const says = here.kind !== 'explore' ? null : result.unworthy ? '"Unworthy..."' : result.trusted ? '"Worthy."' : result.bear ? 'A pot full of honey. There is no stopping him.' : EXPLORES[here.id].says;
  return (
    <Panel className={`rx-talk ${goesOn ? 'is-brief' : under}`} role="status">
      {here.result?.won && <Carved as="h2" size={size * 1.6}>Victory</Carved>}
      {here.kind === 'explore' && !result.won && <Carved as="h2" size={size * 1.2}>{EXPLORES[here.id].name}</Carved>}
      {(isEvent || (here.kind === 'explore' && !result.won)) && <p className="is-large">{says}</p>}
      {result.thing && <div className="rx-gots">{Array.from({ length: result.n ?? 1 }, (_, i) => <span key={i} className="rx-got">{here.kits ? <img src={thing(`kit_${here.kits[i].colour}`)} alt="" draggable="false" /> : <Icon of={result.thing} />}</span>)}</div>}
      {emblemsIn(result).length > 0 && <div className="rx-gots">{emblemsIn(result).map(([id]) => <span key={id} className="rx-got rx-flag" style={{ '--hex': EMBLEMS[id].hex }}><Sign id={id} /></span>)}</div>}
      {result.loot?.length > 0 && <Found loot={result.loot} after={250} />}
      {lines.map((line) => <p key={line}>{line}</p>)}
      {result.tamed && <Tamed tamed={result.tamed} />}
      {result.trusted && <Bar src={picture('/images/adventure/folk/sphinx.webp')} title={result.trusted.to >= result.trusted.need ? 'The Sphinx trusts you' : 'The trust of the Sphinx'} {...result.trusted} />}
      {result.lure && <Bar src={picture('/images/adventure/items/bramblelure.webp')} title={result.lure.to >= result.lure.need ? 'The Bramblelure is yours!' : 'The Bramblelure'} {...result.lure} />}
      {!goesOn && <nav>{button('Go on', onLeave, 'green', { autoFocus: true })}</nav>}
    </Panel>
  );
}
