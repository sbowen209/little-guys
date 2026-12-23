// src/components/gil/AllySheet.jsx
// The allies tab: a row of portraits, then the chosen ally's sheet in their own
// colours (`ally.look`). Sections render only when the ally has that data.
import { assetUrl } from '../../utils/assets';
import { ALLIES } from '../../data/gil/allies';
import { Motif, RoseIcon } from './art';
import { Ability, Charges, CommitField, Heading, Health, Rules, Stepper } from './ui';

const lookVars = (look) => ({ '--ground': look.ground, '--field': look.field, '--accent': look.accent, '--hero-ink': look.ink });

function Resource({ ally, value, onSet }) {
  const r = ally.resource;
  return (
    <div className="g-resource">
      <div className="head">
        <CommitField numeric value={value} label={r.label} onCommit={onSet} className="big" />
        <div><h3>{r.label}</h3>{r.note && <p>{r.note}</p>}</div>
        <Stepper value={value} label={r.label} onChange={(d) => onSet(Math.max(0, value + d))} />
      </div>
      {r.perPoint && (
        <>
          <div className="roses" aria-hidden="true">
            {Array.from({ length: Math.max(6, Math.min(value, 24)) }, (_, i) => <RoseIcon key={i} bloomed={i < value} />)}
          </div>
          <ul className="yield">
            {r.perPoint.map((p) => <li key={p.after}><b>{value ? `${p.before}${value * p.dice}d${p.sides}` : '0'}</b> {p.after}</li>)}
          </ul>
        </>
      )}
      {r.start >= 20 && <div className="meter" aria-hidden="true"><i style={{ width: `${Math.min(100, (value / r.start) * 100)}%` }} /></div>}
      {r.spendAll && <button type="button" className="g-button" disabled={!value} onClick={() => onSet(0)}>{r.spendAll}</button>}
    </div>
  );
}

function Techniques({ ally, title, list, uses, onUse, full }) {
  return (
    <div className="tier">
      <h3>{title}</h3>
      {list.map((t) => {
        const used = uses[t.name] || 0;
        return (
          <Ability key={t.name} name={t.name} desc={t.desc} full={full} spent={t.charges != null && used >= t.charges}
            side={<Charges total={t.charges} used={used} label={`${ally.name}'s ${t.name}`} onSet={(v) => onUse(t.name, v)} />} />
        );
      })}
    </div>
  );
}

function AllySheet({ ally, gil, full }) {
  const { state } = gil;
  const hp = gil.allyHealth(ally.id);
  const points = state.ally[ally.resource.key] ?? ally.resource.start;
  const setPoints = (v) => gil.setCounter('ally', ally.resource.key, v);
  const onUse = (name, v) => gil.setCounter('allyUses', name, v);
  const groups = [...new Set(ally.techniques.map((t) => t.group || null))];

  return (
    <div className={`g-ally ally-${ally.id}`}>
      <section className={`g-hero ally ${ally.painted ? 'painted' : ''}`}>
        <div className="stage">
          <Motif kind={ally.look.motif} />
          <img src={assetUrl(ally.image)} alt={ally.name} />
        </div>
        <div className="vitals">
          <h1>{ally.name}</h1>
          <p className="byline">{ally.role}, {ally.affinity} affinity, weak to {ally.weakness}{ally.imagePlaceholder ? '. Placeholder art' : ''}</p>
          {ally.symbiosis && (
            <button type="button" className="g-veil" role="switch" aria-checked={state.symbiosis} onClick={gil.toggleSymbiosis}>
              <RoseIcon bloomed={state.symbiosis} />
              <span>{state.symbiosis ? 'On the field, sharing Virgil’s damage' : 'Summon to the field'}</span>
            </button>
          )}
          <Health id={ally.id} who={ally.name} hp={hp?.hp} max={hp?.max} onSet={(v) => gil.setAllyHp(ally.id, v)}
            onDamage={(n) => gil.changeAllyHp(ally.id, -n)} onHeal={(n) => gil.changeAllyHp(ally.id, n)}>
            {!hp && <p className="bond">{ally.healthNote || 'Type a Health total in place of the x to start tracking it.'}</p>}
          </Health>
          {ally.stats && (
            <dl className="g-stats">
              {ally.stats.map((s) => {
                const key = `${ally.id}:${s.label}`;
                return (
                  <div key={s.label}>
                    <dt>{s.label}</dt>
                    <dd>
                      {/* clearing an edited stat brings its starting value back */}
                      {s.editable ? <CommitField value={state.allyStats[key] || s.value} label={`${ally.name} ${s.label}`} onCommit={(v) => gil.setAllyStat(key, v)} /> : s.value}
                    </dd>
                  </div>
                );
              })}
            </dl>
          )}
          {ally.statsNote && <p className="footnote">{ally.statsNote}</p>}
          {ally.bursts && (
            <ul className="g-ally-bursts" aria-label="Bursts">
              {ally.bursts.map((b) => {
                const key = `${ally.id}:${b.label}`;
                return <li key={key}><span>{b.label}</span><Charges total={b.total} used={state.allyUses[key] || 0} label={`${ally.name}'s ${b.label}`} onSet={(v) => onUse(key, v)} /></li>;
              })}
            </ul>
          )}
        </div>
      </section>

      <section className="g-band g-ally-body">
        <Resource ally={ally} value={points} onSet={setPoints} />
        <div>
          <Heading>Techniques</Heading>
          <div className={`g-actions ${groups.length === 1 && ally.techniques.length < 4 ? 'single' : ''}`}>
            {groups.length > 1
              ? groups.map((g) => <Techniques key={g} ally={ally} title={g} list={ally.techniques.filter((t) => t.group === g)} uses={state.allyUses} onUse={onUse} full={full} />)
              : <Techniques ally={ally} title="" list={ally.techniques} uses={state.allyUses} onUse={onUse} full={full} />}
          </div>

          {ally.batterySpends && (
            <>
              <Heading>{ally.resource.label} actions</Heading>
              <div className="g-columns">
                {ally.batterySpends.map((s) => (
                  <Ability key={s.name} name={s.name} desc={s.desc} full={full}
                    side={s.cost === 'X' ? <span className="g-atwill">Costs X</span>
                      : <button type="button" className="cast" disabled={points < Number(s.cost)} onClick={() => setPoints(points - Number(s.cost))}>Spend {s.cost}</button>} />
                ))}
              </div>
            </>
          )}
          {ally.droneAbilities && (
            <>
              <Heading>Halo Drone abilities</Heading>
              <Rules>{ally.droneNote}</Rules>
              <div className="g-columns">
                {ally.droneAbilities.map((d) => <Ability key={d.n} name={d.name} desc={d.desc} mark={d.n} full={full} />)}
              </div>
            </>
          )}

          <Heading>Passives</Heading>
          <div className="g-columns">
            {ally.passives.map((p) => <Ability key={p.name} name={p.name} note={p.type === 'Passive' ? null : p.type} desc={p.desc} full={full} />)}
          </div>
        </div>
      </section>
    </div>
  );
}

export default function AlliesTab({ gil, full, allyId, onPick }) {
  const ally = ALLIES.find((a) => a.id === allyId) || ALLIES[0];
  return (
    <div className="g-allies" style={lookVars(ally.look)}>
      <nav className="g-roster" aria-label="Allies">
        {ALLIES.map((a) => (
          <button key={a.id} type="button" style={lookVars(a.look)} aria-pressed={a.id === ally.id} className={a.painted ? 'painted' : ''} onClick={() => onPick(a.id)}>
            <span className="frame"><img src={assetUrl(a.image)} alt="" /></span>
            <b>{a.name}</b>
          </button>
        ))}
      </nav>
      <AllySheet key={ally.id} ally={ally} gil={gil} full={full} />
    </div>
  );
}
