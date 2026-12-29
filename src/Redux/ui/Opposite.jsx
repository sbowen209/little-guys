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
import { EXPLORES } from '../data/finds.js';
import { SUPPORTS } from '../data/things.js';
import Icon from './Icon.jsx';
import { amidThem, picture, thing } from './looks.js';
import { amount, linesOf, nameOf, pct } from './words.js';

/** In arena units, how tall each of them is drawn. */
const TALL = { campfire: 215, tent: 168, event: 215, whirlpool: 250, chest: 210, plant: 190 };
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
  if (here.kind === 'treasure' && here.stage !== 'waits') return <><Stands arena={arena} src={assetUrl('/images/adventure/show/chest_base.webp')} tall={TALL.chest} className="is-chest is-mirrored is-open" /><Stands arena={arena} src={assetUrl('/images/adventure/show/chest_lid.webp')} tall={TALL.chest} className="is-chest is-mirrored is-lid" /></>;
  if (here.kind === 'treasure') return <Stands arena={arena} src={assetUrl('/images/adventure/folk/chest.webp')} tall={TALL.chest} className="is-chest is-mirrored" />;
  if (here.kind !== 'explore') return null;
  const { kind, art } = EXPLORES[here.id];
  if (kind === 'event') return <Stands arena={arena} src={thing('event')} tall={TALL.event} lift={34} className={`is-floating ${isDone ? 'is-gone' : ''}`} />;
  if (here.id === 'wandering_buddy') return isDone ? null : <Stands arena={arena} src={picture(shownAs({ id: here.who }).art)} tall={200} />;
  if (kind === 'fishing') return <Stands arena={arena} src={assetUrl('/images/adventure/show/whirlpool.webp')} tall={TALL.whirlpool} lift={-6} className="is-pool" />;
  if (kind === 'merchant') return <Stands arena={arena} src={assetUrl('/images/adventure/folk/trader.webp')} tall={asShiva(arena) * PEOPLE.trader} className="is-person is-mirrored" />;
  if (kind === 'sight') return <Stands arena={arena} src={thing(art)} tall={PEOPLE[art] ? asShiva(arena) * PEOPLE[art] : TALL[art] ?? TALL.plant} className={PEOPLE[art] ? 'is-person' : art === 'campfire' ? 'is-fire' : isDone && here.id === 'healthy_herbs' ? 'is-gone' : ''} />;
  return null;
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
          <p>This is a beta, and the swamp ends here for now. Levels 3 and 4 and the Temple are still to come.</p>
          <p>Everything you found goes home with you.</p>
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
    if (here.id === 'sigil_dust') return <Panel className={`rx-talk ${under}`}><Carved as="h2" size={size * 1.2}>Sigil Dust</Carved><p>{EXPLORES.sigil_dust.says} It is worth 1 to 40 Sigil Dust.</p><nav>{button('Leave it alone', () => onDo('leave'), 'slate')}{button('Take it', () => onDo('take'), 'green', { autoFocus: true })}</nav></Panel>;
    if (here.id === 'immunity_plant' && here.stage === 'asks') return <Panel className="rx-talk"><Carved as="h2" size={size * 1.2}>Immunity Plant</Carved><p>{EXPLORES.immunity_plant.says}</p></Panel>;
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
      {result.loot?.length > 0 && <Found loot={result.loot} after={250} />}
      {lines.map((line) => <p key={line}>{line}</p>)}
      {result.tamed && <Tamed tamed={result.tamed} />}
      {!goesOn && <nav>{button('Go on', onLeave, 'green', { autoFocus: true })}</nav>}
    </Panel>
  );
}
