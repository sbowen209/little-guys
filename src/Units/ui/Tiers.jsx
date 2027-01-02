/** The tier list: everybody by how strong they measured at level 1, in the groups of data/everybody.js. Variants have a tab of their own, and are in none of the others (the owner). */

import { useEffect, useState } from 'react';
import { ROLES } from '../../SquadBattler/data/roles.js';
import { ROLE } from '../../Pets/data/constants.js';
import { useMedia } from '../../SquadBattler/ui/media.js';
import { Sprite } from '../../SquadBattler/ui/Parts.jsx';
import Sheet from '../../SquadBattler/ui/Sheet.jsx';
import { TIERS } from '../../Redux/data/tierlines.js';
import { FIGHTS, GROUP, GROUPS, PAIR, RANKED, UNIT, UNMARKED, markText } from '../data/everybody.js';
import { tiersLink } from '../routes.js';
import Head from './Head.jsx';
import Tip, { Place } from './Place.jsx';

const TABS = [{ id: null, label: 'Everyone', hex: '#f2b632' }, ...GROUPS.filter(({ id }) => id !== 'shelved')].map((tab) => ({ ...tab, href: tiersLink(tab.id) }));
/** Both kinds of Attacker are one here, and so are both kinds of Tank: nobody looks for only half of them. */
const JOBS = [
  { key: 'attacker', label: 'Attackers', roles: [ROLE.ATTACKER, ROLE.AFF_ATTACKER] },
  { key: 'tank', label: 'Tanks', roles: [ROLE.TANK, ROLE.AFF_TANK] },
  { key: 'stunner', label: 'Stunners', roles: [ROLE.STUNNER] },
  { key: 'healer', label: 'Healers', roles: [ROLE.HEALER] },
  { key: 'support', label: 'Supports', roles: [ROLE.SUPPORT] },
];
const TIP = 'sq-pet-tip';
/** Where there is nothing to hover with, or no room beside somebody, a tap opens their card in a sheet. */
const NO_HOVER = '(hover: none), (max-width: 760px)';

/** `onPoint` gets the tile's place on screen, or null when you leave it. */
function Tile({ unit, isShown, onPoint, onPress }) {
  const { id, def, name, mark, group } = unit;
  const point = (e) => onPoint(e.currentTarget.getBoundingClientRect());
  return (
    <button
      type="button"
      className={`sq-rated ${isShown ? 'is-shown' : ''}`}
      style={{ '--list': GROUP[group].hex }}
      aria-describedby={isShown ? TIP : undefined}
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') point(e); }}
      onPointerLeave={(e) => { if (e.pointerType === 'mouse') onPoint(null); }}
      onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) point(e); }}
      onBlur={() => onPoint(null)}
      onClick={() => onPress(id)}
    >
      <Sprite def={def} side={0} />
      <strong>{markText(mark.power)}</strong>
      <span>{name}</span>
      {PAIR[id] && <small>{FIGHTS.pair.toFixed(1)} with {UNIT[PAIR[id]].name}</small>}
    </button>
  );
}

/** `group` is the tab, or null for everyone. `onOpen(id)` shows somebody in the unit guide. */
export default function Tiers({ group, onOpen }) {
  /** One of JOBS, or null for every role. */
  const [job, setJob] = useState(null);
  /** Who is being pointed at: { id, rect }. */
  const [tip, setTip] = useState(null);
  const isTapping = useMedia(NO_HOVER);
  /** Whose card is in the sheet. */
  const [tapped, setTapped] = useState(null);

  useEffect(() => {
    // The card is placed once, so it goes away when the page moves under it.
    const hide = () => setTip(null);
    window.addEventListener('scroll', hide, { passive: true });
    window.addEventListener('resize', hide);
    return () => { window.removeEventListener('scroll', hide); window.removeEventListener('resize', hide); };
  }, []);
  const listed = RANKED.filter((unit) => (group ? unit.group === group : unit.group !== 'variant'));
  const having = ({ roles }) => listed.filter(({ role }) => roles.includes(role));
  const shown = job ? having(job) : listed;
  const unmarked = UNMARKED.filter((unit) => !group || unit.group === group).map(({ name }) => name);
  return (
    <main className="un-tiers">
      <Head title="Tier list" tabs={TABS} now={group} />
      <div className="sq-tabs sq-tabs--roles" role="radiogroup" aria-label="Which role to show">
        <button type="button" role="radio" aria-checked={!job} onClick={() => setJob(null)}>All roles</button>
        {JOBS.map((each) => <button key={each.key} type="button" role="radio" aria-checked={job === each} disabled={!having(each).length} style={{ '--role': ROLES[each.roles[0]].hex }} onClick={() => setJob(job === each ? null : each)}>{each.label}<b>{having(each).length}</b></button>)}
      </div>
      <p className="sq-tiers__about">How strong everybody is as a pet at level 1. {FIGHTS.average.toFixed(1)} is average, and each point is about 4% more wins. {isTapping ? 'Tap' : 'Point at'} somebody to see why.{!group && ' Variants have a tab of their own.'}</p>
      <div className="sq-tiers">
        {TIERS.map(({ name, from, colour }, i) => {
          const units = shown.filter(({ mark }) => mark.tier.name === name);
          return units.length > 0 && (
            <section key={name} style={{ '--tier': colour }} aria-label={`Tier ${name}`}>
              <h2>{name}<span>{i === TIERS.length - 1 ? `under ${TIERS[i - 1].from}` : `${from} and up`}</span></h2>
              <div>{units.map((unit) => <Tile key={unit.id} unit={unit} isShown={tip?.id === unit.id} onPoint={(rect) => setTip(rect && !isTapping ? { id: unit.id, rect } : null)} onPress={isTapping ? setTapped : onOpen} />)}</div>
            </section>
          );
        })}
      </div>
      <div className="un-notes">
        <p>Measured in {FIGHTS.pets.toLocaleString('en')} fights between mixed teams for the pets, and {FIGHTS.swamp.toLocaleString('en')} by the same test for everybody from the Adventure.</p>
        {unmarked.length > 0 && <p>{unmarked.join(' and ')} {unmarked.length > 1 ? 'have' : 'has'} no mark yet, and can be found in the unit guide.</p>}
        {(!group || group === 'swamp') && <p>The Strains and the Lesser Entropy Elemental are rated as one of five pets. What they are for, living in somebody and serving an Entropy Elemental, hardly comes up there.</p>}
      </div>
      {tip && !isTapping && <Tip key={tip.id} id={TIP} unit={UNIT[tip.id]} rect={tip.rect} />}
      {tapped && (
        <Sheet label={UNIT[tapped].name} onClose={() => setTapped(null)} footer={<button type="button" className="sq-btn sq-btn--go" onClick={() => onOpen(tapped)}>Open the full card</button>}>
          <Place unit={UNIT[tapped]} />
        </Sheet>
      )}
    </main>
  );
}
