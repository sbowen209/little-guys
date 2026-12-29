/** Units standing on the field between fights: the same pictures, bars and badges as in one, in the same places. */
import { memo } from 'react';
import FightUnit, { UnitReadout } from '../../SquadBattler/ui/FightUnit.jsx';
import { shownAs, wornBy } from '../../SquadBattler/ui/poses.js';

const NONE = [];
/** `held` is { id, dx, dy } for one that is being moved by hand, in arena units. `bare` leaves out the bars, for plants that are not there to be fought. */
function Army({ arena, units, held = null, picks = null, bare = false }) {
  return (
    <>
      <div className="sq-layer sq-units">
        {units.map((unit) => (
          <div key={unit.uid} className={`rx-one ${held?.id === unit.id ? 'is-held' : ''} ${picks?.includes(unit.side === 0 ? unit.id : unit.cell) ? 'is-pick' : ''}`} style={held?.id === unit.id ? { transform: `translate(${held.dx}px, ${held.dy}px)` } : undefined}>
            <FightUnit arena={arena} def={shownAs(unit)} side={unit.side} cell={unit.cell} pose="idle" turn="idle" towards={null} flight="" acting={false} shielded={false} ready={false} worn={wornBy(unit)} fury={0} ascended={false} stone={false} ice={false} fading={false} egg={false} />
          </div>
        ))}
      </div>
      <div className="sq-layer sq-readouts">
        {!bare && units.filter((unit) => !unit.decoy).map((unit) => <div key={unit.uid} style={held?.id === unit.id ? { transform: `translate(${held.dx}px, ${held.dy}px)` } : undefined}><UnitReadout arena={arena} unit={unit} falling={false} guards={NONE} /></div>)}
      </div>
    </>
  );
}
export default memo(Army);
