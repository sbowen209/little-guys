/** Planning a circuit: how many heats, which mount meets each rival, and the bet on it. Every heat is in view at once. */

import { LONGEST, oddsFor, returnsOf } from '../rules/circuit.js';
import { TRACK } from '../rules/track.js';
import { money, signed } from './describe.js';
import { MOST_BET } from '../save/device.js';
import { withArrows } from './withArrows.js';
import { Abilities, OddsBar, Stepper, Versus } from './Parts.jsx';
import HowItWorks from './HowItWorks.jsx';
import Mount from './Mount.jsx';
import RaceIcon from './RaceIcon.jsx';

const BETS = [50, 100, 200, 500];

function HeatCard({ index, rival, pick, mounts, onPick }) {
  const mount = mounts[pick.mount];
  const odds = oddsFor(mount, rival);
  const returns = returnsOf(pick.stake, odds);
  const races = rival.won + rival.lost;
  return (
    <section className="rc-heat" aria-label={`Heat ${index + 1}`}>
      <header>
        <h2>Heat {index + 1}</h2>
        {rival.isAce && <span className="sq-ace" title="One rival in every circuit is the Ace. It is level 5 or 6.">Ace</span>}
      </header>
      <div className="rc-heat__rival">
        <Mount look={rival.look} faces={-1} shown={190} />
        <div>
          <h3>{rival.name} <small>Level {rival.level}</small></h3>
          <p>Won {rival.won} of {races} races</p>
          <Abilities of={rival.passives} />
        </div>
      </div>
      <div className="rc-heat__mine" role="radiogroup" aria-label={`Your mount in heat ${index + 1}`} onKeyDown={withArrows}>
        {Object.entries(mounts).map(([id, m]) => (
          <button key={id} type="button" role="radio" aria-checked={id === pick.mount} tabIndex={id === pick.mount ? 0 : -1} className={id === pick.mount ? 'is-chosen' : ''} onClick={() => onPick({ mount: id })}>
            <Mount look={m.look} />
            <strong>{m.name}</strong>
            <span>Level {m.level}</span>
          </button>
        ))}
      </div>
      <Versus own={mount} rival={rival} />
      <div className="rc-heat__odds" title="From levels and records only. The bookmaker does not look at Speed, Jump, Turning or abilities, and keeps a tenth.">
        <span>The bookmaker's odds, from level and record only</span>
        <OddsBar share={odds.chance} names={[mount.name, rival.name]} />
      </div>
      <div className="rc-heat__bet">
        <Stepper label={`Bet on heat ${index + 1}`} prefix="$" value={pick.stake} step={50} max={MOST_BET} onChange={(stake) => onPick({ stake })} />
        <span className="rc-heat__amounts" role="group" aria-label="Quick amounts">{BETS.map((n) => <button key={n} type="button" aria-pressed={n === pick.stake} className={n === pick.stake ? 'is-on' : ''} onClick={() => onPick({ stake: n })}>${n}</button>)}</span>
        <p><span className="is-won">Win <b>{signed(returns - pick.stake)}</b></span><span className="is-lost">Lose <b>{signed(-pick.stake)}</b></span></p>
      </div>
    </section>
  );
}

/** `plan` is { practice, rivals, picks: [{ mount, stake }] }, one rival and one pick for each heat. */
export default function CircuitScreen({ plan, mounts, onPlan, onPick, onNewRivals, onStart, onStable }) {
  const { practice, rivals, picks } = plan;
  const staked = picks.reduce((n, p) => n + p.stake, 0);
  const most = picks.reduce((n, p, i) => n + returnsOf(p.stake, oddsFor(mounts[p.mount], rivals[i])), 0);
  return (
    <main className="sq-page rc-plan">
      <header className="sq-pagehead">
        <h1>Wager circuit</h1>
        <HowItWorks />
        <div className="rc-choice" role="radiogroup" aria-label="Heats" onKeyDown={withArrows}>
          <span>Heats</span>
          {Array.from({ length: LONGEST }, (_, i) => i + 1).map((n) => <button key={n} type="button" role="radio" aria-checked={n === rivals.length} tabIndex={n === rivals.length ? 0 : -1} className={n === rivals.length ? 'is-chosen' : ''} onClick={() => onPlan({ count: n })}>{n}</button>)}
        </div>
        <button type="button" role="switch" aria-checked={practice} className={`rc-switch ${practice ? 'is-on' : ''}`} title="Practice does not change records, winnings or history" onClick={() => onPlan({ practice: !practice })}><i aria-hidden="true" />Practice</button>
        <div className="rc-plan__more">
          <button type="button" className="sq-btn sq-btn--quiet" title="Other rivals. Your mounts and bets stay" onClick={onNewRivals}><RaceIcon of="again" /> New rivals</button>
          <button type="button" className="sq-btn sq-btn--quiet" onClick={onStable}><RaceIcon of="pencil" /> Edit mounts</button>
        </div>
      </header>
      <div className={`rc-heats rc-heats--${rivals.length}`}>
        {rivals.map((rival, i) => <HeatCard key={rival.id} index={i} rival={rival} pick={picks[i]} mounts={mounts} onPick={(patch) => onPick(i, patch)} />)}
      </div>
      <footer className="rc-bar">
        <p>
          {practice ? <><b>Practice.</b> Nothing is counted.</> : <><b>{money(staked)}</b> on {rivals.length === 1 ? 'one heat' : `${rivals.length} heats`}. All won pays back <b>{money(most)}</b>.</>}
          <span className="sq-wordy"> One lap each, {TRACK.length} spaces.</span>
        </p>
        <button type="button" className="sq-btn sq-btn--go" onClick={onStart}>Start circuit</button>
      </footer>
    </main>
  );
}
