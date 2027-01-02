/** Units standing on the field between fights: the same pictures, bars and badges as in one, in the same places. */
import { memo } from 'react';
import FightUnit, { UnitReadout } from '../../SquadBattler/ui/FightUnit.jsx';
import { ACE_TEXT } from '../../SquadBattler/ui/describe.js';
import { WIDEST, ridersOf, shownAs, tuckedBy, wornBy } from '../../SquadBattler/ui/poses.js';

const NONE = [];
/** Over its head, in arena units. A unit of size 1 is as tall as this, if its cell has room for it (FightUnit.jsx). */
const TALL = 158;
const SKY = 64;
function Ace({ arena, unit }) {
  const { x, y, scale, tallest } = arena.unit(unit);
  const { size = 1, tall } = shownAs(unit);
  /** Over the head of one that is drawn taller than its place as well, and never up in the way at the top. */
  const top = y + 30 - (tall ? WIDEST * tall * scale : Math.min(TALL * size * scale, tallest));
  return <span className="rx-ace" title={unit.side === 0 ? ACE_TEXT : `${ACE_TEXT}, and a level higher`} style={{ left: x, top: Math.max(SKY, top) }}><i aria-hidden="true">♛</i>Ace</span>;
}
/** `acts` is { id: { className, style } } for whoever does something of their own (Visits.jsx). `held` is { id, dx, dy } for one that is being moved by hand, in arena units. `bare` leaves out the bars, for plants that are not there to be fought. An Ace says so over its head: a fight has a crown on its bar instead. */
function Army({ arena, units, held = null, picks = null, bare = false, acts = null }) {
  /** While somebody is moved by hand, all bars are on top. */
  const tucked = held || bare ? NONE : tuckedBy(arena, units);
  const shown = bare ? [] : units.filter((unit) => !unit.decoy);
  const readoutOf = (unit) => <UnitReadout arena={arena} unit={unit} falling={false} guards={NONE} />;
  return (
    <>
      <div className="sq-layer sq-units">
        {units.map((unit) => (
          <div key={unit.uid} className={`rx-one ${held?.id === unit.id ? 'is-held' : ''} ${picks?.includes(unit.side === 0 ? unit.id : unit.cell) ? 'is-pick' : ''} ${acts?.[unit.id]?.className ?? ''}`} style={held?.id === unit.id ? { transform: `translate(${held.dx}px, ${held.dy}px)` } : acts?.[unit.id]?.style}>
            <FightUnit arena={arena} def={shownAs(unit)} side={unit.side} cell={unit.cell} pose="idle" turn="idle" towards={null} flight="" acting={false} shielded={false} ready={false} worn={wornBy(unit)} fury={0} ascended={false} stone={Boolean(unit.status.petrify)} ice={Boolean(unit.status.frozen)} fading={false} egg={false} rider={ridersOf(unit)} also={unit.also} champion={unit.champion} rooted={Boolean(unit.status.ingrain)} />
          </div>
        ))}
        {shown.filter(({ uid }) => tucked[uid] !== undefined).map((unit) => <div key={`${unit.uid} bar`} className="sq-tucked" style={{ '--z': tucked[unit.uid] }}>{readoutOf(unit)}</div>)}
      </div>
      <div className="sq-layer sq-readouts">
        {shown.filter(({ uid }) => tucked[uid] === undefined).map((unit) => <div key={unit.uid} className={acts?.[unit.id]?.className === 'is-rushing' ? 'is-hushed' : undefined} style={held?.id === unit.id ? { transform: `translate(${held.dx}px, ${held.dy}px)` } : undefined}>{readoutOf(unit)}</div>)}
        {!bare && units.filter((unit) => unit.ace).map((unit) => <Ace key={unit.uid} arena={arena} unit={unit} />)}
      </div>
    </>
  );
}
export default memo(Army);
