/** The front page: your squad facing whoever is next, and the way to everything else. */

import { unitDef } from '../rules/simulate.js';
import { isOver, nextChallenge, scoreOf } from '../rules/league.js';
import { VARIANT_IDS, WILD_IDS } from '../data/enemies.js';
import { HERO_IDS } from '../data/heroes.js';
import { PETS, SUGGESTED } from '../data/pets.js';
import { LORDS, LORD_TEAMS, recordOf } from '../data/lords.js';
import { scoreOfEntry } from '../codex/entries.js';
import { sizeOf } from '../rules/formation.js';
import { PAGES } from '../routes.js';
import Coliseum from './Coliseum.jsx';
import { SharedStatus } from './Basics.jsx';
import { Crest, Faces, Sprite } from './Parts.jsx';
import { plainClick } from './plainClick.js';

/** A few faces for the cover of the unit guide. */
const GUIDE = ['fruit_punch', 'syrup', 'birthday_phoenix', 'cerberus'];

/** Five units in a loose line, whoever stands in front nearest the middle. */
function Line({ cells, side }) {
  const ids = Object.entries(cells).sort(([a], [b]) => a - b).map(([, id]) => id);
  return (
    <div className={`sq-line sq-line--${side ? 'foe' : 'own'}`}>
      {(side ? ids.reverse() : ids).map((id, i) => <Sprite key={i} shown={window.innerHeight * (window.innerWidth > 760 ? 0.2 : 0.13)} def={unitDef(id)} side={side} style={{ '--size': unitDef(id).size ?? 1 }} />)}
    </div>
  );
}

function Tile({ page, onGo, title, children }) {
  return (
    <a className="sq-tilecard" href={PAGES[page]} onClick={plainClick(() => onGo(page))}>
      <strong>{title}</strong>
      {children}
    </a>
  );
}

const total = (tally, key) => Object.values(tally).reduce((n, r) => n + r[key], 0);

export default function HomeScreen({ saved, open, entries, onGo, onChallenge, onLeave, cloudStatus }) {
  const { lord, match } = nextChallenge(open, saved.league);
  const record = recordOf(lord);
  const beaten = LORDS.filter(({ id }) => saved.league[id]?.won);
  const score = match && scoreOf(match);
  const decided = match && isOver(match);
  const favourite = LORD_TEAMS.find((t) => t.id === saved.teamId);

  return (
    <main className="sq-home">
      <Coliseum cover />
      {/* What the navigation has no room for on a phone. */}
      <div className="sq-home__top">
        <button type="button" onClick={onLeave}>‹ All games</button>
        <SharedStatus status={cloudStatus} />
      </div>
      <h1>Squad Battler</h1>
      <div className="sq-faceoff" aria-hidden="true">
        <Line cells={sizeOf(saved.squad) ? saved.squad : SUGGESTED} side={0} />
        <Line cells={lord.teams[0].cells} side={1} />
      </div>

      <div className="sq-menu">
        <section className="sq-next" style={{ '--crest': lord.colour }}>
          <Crest lord={lord} />
          <div className="sq-next__text">
            <span>{match ? 'Match in play' : beaten.length === LORDS.length ? 'Defend your title' : 'Next in the league'}</span>
            <h2>{lord.name}</h2>
            <p>{lord.style}</p>
            <p className="sq-next__record"><b>{record.won}–{record.lost}</b> in this season</p>
          </div>
          <button type="button" className="sq-btn sq-btn--go" onClick={() => onChallenge(lord.id)}>
            {decided ? `${score.own > score.lord ? 'Won' : 'Lost'} ${score.own}–${score.lord}: save it?` : match ? `Continue at ${score.own}–${score.lord}` : 'Challenge'}
          </button>
        </section>

        <Tile page="league" onGo={onGo} title="League">
          <span className="sq-shields">{LORDS.map((l) => <span key={l.id} className={beaten.includes(l) ? '' : 'is-off'} title={`${l.name}${beaten.includes(l) ? ', beaten' : ''}`}><Crest lord={l} small /></span>)}</span>
          <span>{beaten.length} of {LORDS.length} lords beaten</span>
        </Tile>
        <Tile page="fights" onGo={onGo} title="Single fights">
          <Faces cells={favourite.cells} ace={favourite.ace} side={1} />
          <span>Next up: {favourite.name}</span>
          <span>{total(saved.record, 'fought') ? `Won ${total(saved.record, 'won')} of ${total(saved.record, 'fought')}` : `All ${LORD_TEAMS.length} of the lords' teams to practise on`}</span>
        </Tile>
        <Tile page="codex" onGo={onGo} title="Codex">
          {entries.slice(0, 3).map((entry) => {
            const { won } = scoreOfEntry(entry);
            return <span key={entry.id} className={`sq-tilecard__line ${won ? 'is-won' : 'is-lost'}`}>{won ? 'Beat' : 'Lost to'} {entry.name}</span>;
          })}
          <span>{entries.length ? `${entries.length} saved` : 'Save a fight to read its recap and watch it again'}</span>
        </Tile>
        <Tile page="units" onGo={onGo} title="Unit guide">
          <Faces cells={GUIDE} side={0} />
          <span>{Object.keys(PETS).length} farm pets, {WILD_IDS.length} Kongan ones, {VARIANT_IDS.length} variants and {HERO_IDS.length} Dark Stalkers</span>
        </Tile>
      </div>
    </main>
  );
}
