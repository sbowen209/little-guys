/**
 * Setting up a circuit. Choose a heat, then click the mount and the opponent for it: each heat
 * starts out with one of both, so you only change what you like. Nothing here changes size when
 * you do.
 */

import { useState } from 'react';
import { HEATS, OWN_IDS, WAGER, WAGERS, cleanWager, money, oddsFor, profitOf, signed } from '../rules/circuit.js';
import { ownMount } from '../save/saveData.js';
import { ABILITIES } from './describe.js';
import Mount from './Mount.jsx';
import { Abilities, Choice, Compare, DiceRow, MountCard, OddsBar } from './Parts.jsx';
import RaceIcon from './RaceIcon.jsx';

const Record = ({ won, lost }) => <span className="rc-record" title={`Won ${won}, lost ${lost}`}><b>{won}</b> won <b>{lost}</b> lost</span>;

/** What each side's abilities do, in full. */
function AbilityTexts({ mount, tone }) {
  return (
    <div className={`rc-texts rc-texts--${tone}`}>
      <h3>{mount.name}</h3>
      {mount.passives.length ? mount.passives.map((id) => <p key={id}><strong><RaceIcon of={id} />{ABILITIES[id].name}.</strong> {ABILITIES[id].text}</p>) : <p>No abilities.</p>}
    </div>
  );
}

/** The bet. What you type counts once it is a number, so the field can be empty for a moment. */
function Wager({ value, onChange }) {
  const [typed, setTyped] = useState(null);
  const settle = () => { if (typed !== null) onChange(cleanWager(typed)); setTyped(null); };
  return (
    <div className="rc-wager">
      <label>Wager<span><i>$</i><input type="number" inputMode="numeric" min={WAGER.least} max={WAGER.most} value={typed ?? value} onChange={(e) => { setTyped(e.target.value); if (Number(e.target.value) >= WAGER.least) onChange(cleanWager(e.target.value)); }} onBlur={settle} onKeyDown={(e) => { if (e.key === 'Enter') settle(); }} /></span></label>
      {WAGERS.map((n) => <button key={n} type="button" className={n === value ? 'is-on' : ''} aria-pressed={n === value} onClick={() => { setTyped(null); onChange(n); }}>${n}</button>)}
    </div>
  );
}

export default function CircuitSetup({ device, circuit, onEdit, onStart, onCount, onRedraw }) {
  const { heats, foes, practice } = circuit;
  const [picked, setPicked] = useState(0);
  const chosen = Math.min(picked, heats.length - 1);
  const heat = heats[chosen];
  const mounts = OWN_IDS.map((id) => ownMount(device, id));
  const mountOf = ({ mount }) => mounts.find((m) => m.id === mount);
  const own = mountOf(heat);
  const foe = foes[heat.foe];
  const { chance, pays } = oddsFor(own, foe);
  const change = (patch) => onEdit({ heats: heats.map((h, i) => (i === chosen ? { ...h, ...patch } : h)) });
  /** Every opponent runs once, so taking one from another heat gives that heat yours. */
  const takeFoe = (at) => onEdit({ heats: heats.map((h, i) => (i === chosen ? { ...h, foe: at } : h.foe === at ? { ...h, foe: heat.foe } : h)) });
  const share = Math.round(chance * 100);

  return (
    <main className="sq-page rc-setup">
      <header className="sq-pagehead">
        <h1>Wagering circuit</h1>
        <Choice label="Heats" options={HEATS.map((n) => [n])} value={heats.length} onChoose={(n) => { if (n !== heats.length) { onCount(n); setPicked(0); } }} />
        <Choice label="Results" options={[[false, 'Count'], [true, 'Practice']]} value={practice} onChoose={(on) => onEdit({ practice: on })} />
      </header>

      <div className="rc-heats" role="tablist" aria-label="Heats">
        {heats.map((h, i) => {
          const [a, b] = [mountOf(h), foes[h.foe]];
          return (
            <button key={i} type="button" role="tab" aria-selected={i === chosen} className={`rc-heat ${i === chosen ? 'is-chosen' : ''}`} onClick={() => setPicked(i)}>
              <Mount racer={a} looks={1} /><span><small>Heat {i + 1}</small><strong>{a.name}</strong><em>against {b.name}</em></span><b>{money(h.wager)}</b><Mount racer={b} looks={-1} />
            </button>
          );
        })}
      </div>

      <div className="rc-setup__cols">
        <section>
          <h2 className="sq-side sq-side--own">Your mount <span>for heat {chosen + 1}</span></h2>
          <div className="rc-cards">
            {mounts.map((m) => (
              <MountCard key={m.id} mount={m} chosen={m.id === own.id} note={`Lv ${m.level}`} onClick={() => change({ mount: m.id })}>
                <DiceRow stats={m.stats} /><Record {...m.record} /><Abilities passives={m.passives} />
              </MountCard>
            ))}
          </div>
        </section>
        <section>
          <h2 className="sq-side sq-side--foe">Opponent <button type="button" className="rc-redraw" onClick={onRedraw}><RaceIcon of="again" />New opponents</button></h2>
          <div className="rc-cards">
            {foes.map((m, i) => {
              const elsewhere = heats.findIndex((h, n) => h.foe === i && n !== chosen);
              return (
                <MountCard key={m.id} mount={m} tone="foe" looks={-1} chosen={i === heat.foe} note={`Lv ${m.level}`} onClick={() => takeFoe(i)}>
                  <DiceRow stats={m.stats} /><Record {...m.record} /><Abilities passives={m.passives} />
                  <span className="rc-card__where">{i === heat.foe ? `In heat ${chosen + 1}` : `In heat ${elsewhere + 1}: click to swap`}{m.ace && <i title="The strongest opponent of the circuit: level 5 or 6">Ace</i>}</span>
                </MountCard>
              );
            })}
          </div>
        </section>

        <aside className="rc-bet">
          <h2>{own.name} against {foe.name}</h2>
          <Compare own={own} foe={foe} />
          <h3>The bookmaker's odds</h3>
          <OddsBar share={share} names={[own.name, foe.name]} />
          <p className="rc-small">Worked out from level and record only. The bookmaker does not look at dice or abilities, and keeps a tenth.</p>
          <Wager key={chosen} value={heat.wager} onChange={(wager) => change({ wager })} />
          <p className="rc-stakes"><span className="is-up">Win <b>{signed(profitOf(heat.wager, pays))}</b></span><span className="is-down">Lose <b>{signed(-heat.wager)}</b></span></p>
          <div className="rc-bet__texts"><AbilityTexts mount={own} tone="own" /><AbilityTexts mount={foe} tone="foe" /></div>
        </aside>
      </div>

      <div className="rc-start">
        <p>{practice ? 'Practice: no records, no money and no history.' : `${heats.length} ${heats.length === 1 ? 'heat' : 'heats'}, ${money(heats.reduce((sum, h) => sum + h.wager, 0))} at stake`}</p>
        <button type="button" className="sq-btn sq-btn--go" onClick={onStart}>Start the circuit</button>
      </div>
    </main>
  );
}
