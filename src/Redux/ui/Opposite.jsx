/** What stands in the centre of the enemy's grid when it is nobody to fight, and what is said about it. */
import { useState } from 'react';
import { unitDef } from '../../SquadBattler/rules/simulate.js';
import { shownAs } from '../../SquadBattler/ui/poses.js';
import { assetUrl } from '../../utils/assets.js';
import { Found } from '../../Adventure/ui/Show.jsx';
import { ItemIcon } from '../../Adventure/ui/Parts.jsx';
import { Carved, Panel, Plaque } from '../../Adventure/ui/kit/Kit.jsx';
import { useScreen } from '../../Adventure/ui/kit/screen.js';
import { TRADERS } from '../../Adventure/data/traders.js';
import { GOONS } from '../data/creatures.js';
import { DUST_EACH, EXPLORES } from '../data/finds.js';
import { EMBLEMS, SUPPORTS } from '../data/things.js';
import { Sign } from './Emblems.jsx';
import Icon from './Icon.jsx';
import { amidThem, picture, thing } from './looks.js';
import { amount, linesOf, nameOf, pct } from './words.js';

/** In arena units, how tall each of them is drawn. */
const TALL = { campfire: 215, tent: 168, event: 215, whirlpool: 250, chest: 138, plant: 190, sign: 190, sign_danger: 190, mote: 120, spring: 210, cage: 168 };
/** The same chest, open: that picture is a little taller, and as wide. */
const OPENED = 1.058;
/** What some of them are pictures of, when it is not one of the Redux's own. */
const SIGHTS = { spring: '/images/adventure/show/whirlpool.webp', mote: '/images/adventure/items/motes.webp' };
/** Whoever is a person is measured by Shiva, next to whom they stand: the merchant with his pack, and the Friendly Sentinel. */
const PEOPLE = { trader: 1.05, sentinel: 0.97 };
/** A support of size 1 is as tall as Shiva in the middle of your front, on any screen (the owner: they were a bit too tall next to the heroes). 158 is a unit of size 1, see FightUnit.jsx. */
const asShiva = (arena) => { const { scale, tallest } = arena.centre(0, 8); return Math.min(158 * unitDef('shiva').size, tallest / scale); };

function Stands({ arena, src, tall, className = '', lift = 0, side = 0 }) {
  const { x, y, scale } = amidThem(arena);
  // Upright, what is said has the top of that side. Whoever supports you comes before there is anything to say.
  const isPerson = /is-support|is-person/.test(className);
  const small = arena.tall && !isPerson ? 0.72 : 1;
  return <img className={`rx-stands ${className}`} src={src} alt="" draggable="false" style={{ left: x + side * small, top: y + 52 - lift * small, height: (isPerson ? tall : Math.min(tall, arena.tall ? 230 : 999)) * small * scale }} />;
}

export function Opposite({ arena, run, step, isDone }) {
  const { phase, here, support } = run;
  if (step === 'support' || (phase === 'start' && step === 'leave')) return <Stands arena={arena} src={picture(SUPPORTS[support].art)} tall={asShiva(arena) * SUPPORTS[support].size} className={`is-support ${SUPPORTS[support].looks === 'right' ? 'is-mirrored' : ''}`} />;
  if (!here || step === 'path') return null;
  if (phase === 'rest') return <><Stands arena={arena} src={thing('tent')} tall={TALL.tent} side={18} lift={92} /><Stands arena={arena} src={thing('campfire')} tall={TALL.campfire} side={-46} className="is-fire" /></>;
  // The friend's new chest, closed and open, and a good deal smaller than the old one (30 December 2026). A Mimic looks just like it.
  if (here.kind === 'treasure' && here.stage !== 'waits') return <Stands key="open" arena={arena} src={thing('chest_open')} tall={TALL.chest * OPENED} className="is-chest is-open is-springing" />;
  if (here.kind === 'treasure' || (here.id === 'mimic' && here.stage === 'waits')) return <Stands key="closed" arena={arena} src={thing('chest')} tall={TALL.chest} className="is-chest is-shut" />;
  if (here.kind !== 'explore') return null;
  const { kind, art } = EXPLORES[here.id];
  if (kind === 'event') return <Stands arena={arena} src={thing('event')} tall={TALL.event} lift={34} className={`is-floating ${isDone ? 'is-gone' : ''}`} />;
  if (here.id === 'poachers') return isDone && here.result?.won ? <Stands arena={arena} src={thing('cage')} tall={TALL.cage} /> : null;
  if (here.id === 'goon_squad') return isDone ? null : GOONS.map((id, i) => { const { x, y, scale } = arena.centre(1, [8, 5, 2][i]); return <img key={id} className="rx-stands" src={picture(shownAs({ id }).art)} alt="" draggable="false" style={{ left: x, top: y + 52, height: 117 * scale }} />; });
  if (here.id === 'wandering_buddy') return isDone ? null : <Stands arena={arena} src={picture(shownAs({ id: here.who }).art)} tall={200} />;
  if (kind === 'fishing') return <Stands arena={arena} src={assetUrl('/images/adventure/show/whirlpool.webp')} tall={TALL.whirlpool} lift={-6} className="is-pool" />;
  if (kind === 'merchant') return <Stands arena={arena} src={assetUrl('/images/adventure/folk/trader.webp')} tall={asShiva(arena) * PEOPLE.trader} className="is-person is-mirrored" />;
  if (art === 'event') return <Stands arena={arena} src={thing('event')} tall={TALL.event} lift={34} className={`is-floating ${isDone ? 'is-gone' : ''}`} />;
  if (kind === 'sight') return <Stands arena={arena} src={SIGHTS[art] ? assetUrl(SIGHTS[art]) : thing(art)} tall={PEOPLE[art] ? asShiva(arena) * PEOPLE[art] : TALL[art] ?? TALL.plant} className={PEOPLE[art] ? 'is-person' : art === 'campfire' ? 'is-fire' : art === 'spring' ? 'is-pool' : isDone && ['healthy_herbs', 'natures_bounty'].includes(here.id) ? 'is-gone' : art === 'mote' ? 'is-floating' : ''} />;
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

const Offer = ({ title, item, n }) => <span className="rx-offer"><small>{title}</small><ItemIcon id={item} /><b>{amount(item, n)}</b></span>;

function Tamed({ tamed: { id, from, to, need } }) {
  return (
    <div className="rx-tamed">
      <img src={picture(shownAs({ id }).art)} alt="" />
      <span><b>{to >= need ? `${nameOf(id)} is tame!` : `Taming ${nameOf(id)}`}</b><i style={{ '--from': `${(from / need) * 100}%`, '--to': `${(to / need) * 100}%` }}><u /></i><small>{to} of {need}</small></span>
    </div>
  );
}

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
    if (isDone) return <Panel className="rx-talk is-brief"><Carved as="h2" size={size * 1.3} tone="green">Rested</Carved><p>{`Everyone gets ${pct(result.healed)} of their full health back${Object.keys(result.washed).length ? ', and loses a debuff' : ''}.`}</p></Panel>;
    if (here.stage === 'beta') {
      return (
        <Panel className={`rx-talk ${under}`} role="dialog" aria-label="The end of the beta">
          <Carved as="h2" size={size * 1.5}>You made it!</Carved>
          <p>This is a beta, and the swamp ends here for now. Level 4 and the Temple are still to come.</p>
          <p>Thank you for playing! Everything you found goes home with you.</p>
          <nav>{button('Go home', () => onDo('home'), 'green', { autoFocus: true })}</nav>
        </Panel>
      );
    }
    return (
      <Panel className={`rx-talk is-rest ${under}`} role="group" aria-label="Rest">
        <Carved as="h2" size={size * 1.2}>Rest</Carved>
        <p>Continue: everyone loses one debuff and gets some health back, and you go deeper.</p>
        <p>{asked ? 'This ends the run. Go home with everything you found?' : 'Return: the run is over, and you keep everything you found.'}</p>
        <nav>{asked ? <>{button('Not yet', () => setAsked(false), 'slate')}{button('Go home', () => onDo('home'), 'red')}</> : <>{button('Return', () => setAsked(true), 'slate')}{button('Continue', () => onDo('rest'), 'green', { autoFocus: true })}</>}</nav>
      </Panel>
    );
  }

  if (!isDone) {
    if (here.id === 'sigil_dust') return <Panel className={`rx-talk ${under}`}><Carved as="h2" size={size * 1.2}>Sigil Dust</Carved><p>{EXPLORES.sigil_dust.says} It is worth 1 to {DUST_EACH * run.zone} Sigil Dust.</p><nav>{button('Leave it alone', () => onDo('leave'), 'slate')}{button('Take it', () => onDo('take'), 'green', { autoFocus: true })}</nav></Panel>;
    if (here.id === 'immunity_plant' && here.stage === 'asks') return <Panel className="rx-talk"><Carved as="h2" size={size * 1.2}>Immunity Plant</Carved><p>{EXPLORES.immunity_plant.says}</p></Panel>;
    if (here.id === 'secret_spring' && here.stage === 'asks') return <Panel className="rx-talk"><Carved as="h2" size={size * 1.2}>Secret Spring</Carved><p>{EXPLORES.secret_spring.says}</p></Panel>;
    if (here.id === 'poachers' && here.stage === 'asks') return <Panel className="rx-talk"><Carved as="h2" size={size * 1.2}>Poachers</Carved><p>{EXPLORES.poachers.says}</p><nav>{button('Walk on', () => onDo('leave'), 'slate')}{button('Fight them', () => onDo('stand'), 'red', { autoFocus: true })}</nav></Panel>;
    if (here.id === 'merchant_two' && here.stage === 'asks') {
      const { from, n, to, m } = here.offer;
      return (
        <Panel className={`rx-talk is-trade ${under}`} role="group" aria-label="The merchant's offer">
          <Carved as="h2" size={size}>All or nothing</Carved>
          <p>{EXPLORES.merchant_two.says}</p>
          <div className="rx-swap"><Offer title="You give all" item={from} n={n} /><i aria-hidden="true" /><Offer title="You get as many again" item={to} n={m} /></div>
          <nav>{button('No, thank you', () => onDo('leave'), 'slate')}{button('Trade', () => onDo('trade'), 'green', { autoFocus: true })}</nav>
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
  return (
    <Panel className={`rx-talk ${goesOn ? 'is-brief' : under}`} role="status">
      {here.result?.won && <Carved as="h2" size={size * 1.6}>Victory</Carved>}
      {here.kind === 'explore' && !result.won && <Carved as="h2" size={size * 1.2}>{EXPLORES[here.id].name}</Carved>}
      {(isEvent || (here.kind === 'explore' && !result.won)) && <p className="is-large">{EXPLORES[here.id].says}</p>}
      {result.thing && <span className="rx-got"><Icon of={result.thing} /></span>}
      {result.emblem && <span className="rx-got rx-flag" style={{ '--hex': EMBLEMS[result.emblem].hex }}><Sign id={result.emblem} /></span>}
      {result.loot?.length > 0 && <Found loot={result.loot} after={250} />}
      {lines.map((line) => <p key={line}>{line}</p>)}
      {result.tamed && <Tamed tamed={result.tamed} />}
      {!goesOn && <nav>{button('Go on', onLeave, 'green', { autoFocus: true })}</nav>}
    </Panel>
  );
}
