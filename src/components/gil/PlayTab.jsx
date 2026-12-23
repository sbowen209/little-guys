// src/components/gil/PlayTab.jsx
// The page Virgil is played from: vitals beside his portrait, the petal pool,
// the four equipped schools as stained-glass windows, then everything else.
import { useState } from 'react';
import { assetUrl } from '../../utils/assets';
import { SCHOOL_BY_ID, AFFINITY_ORDER } from '../../data/gil/schools';
import { TIERS } from '../../data/gil/tiers';
import {
  IDENTITY, STATS, BURSTS, MAX_HP, ARDEN_HP, CORE_KIT, FLOWERS, BLESSED_ITEMS, BLOOM_BINGO,
} from '../../data/gil/core';
import { Sigil, RoseWindow, PetalDial, RoseIcon, Brambles } from './art';
import { Ability, Charges, Heading, Health, Rules, Stepper } from './ui';

const PASSIVES = CORE_KIT.filter((k) => !TIERS.some((t) => t.type === k.type));
const pick = (n) => Math.floor(Math.random() * n);
const plural = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;

// ─────────────────────────── hero ───────────────────────────

function Hero({ gil }) {
  const { state } = gil;
  const veil = state.ardenvale;
  const rose = gil.allyHealth('blackrose');
  return (
    <section className="g-hero">
      <div className="stage">
        <RoseWindow petals={state.petals} />
        <Brambles />
        <img src={assetUrl(IDENTITY.image)} alt={IDENTITY.fullName} width="1805" height="1947" />
      </div>

      <div className="vitals">
        <h1>{IDENTITY.name}</h1>
        <p className="byline">{IDENTITY.byline}</p>
        <button type="button" className="g-veil" role="switch" aria-checked={veil} onClick={gil.toggleArdenvale}>
          <RoseIcon bloomed={veil} />
          <span>{veil ? 'In the Arden Veil' : 'Enter the Arden Veil'}</span>
        </button>

        <Health id="virgil" who="Virgil" hp={state.vitals.hp} max={veil ? ARDEN_HP : MAX_HP}
          onSet={(v) => gil.setCounter('vitals', 'hp', v)} onDamage={gil.damage} onHeal={gil.heal}>
          {state.symbiosis && (
            <p className="bond">
              Blackrose takes the same damage{rose ? <> (<b>{rose.hp}</b> left)</> : ''}, and Virgil can’t drop below 1.
            </p>
          )}
        </Health>

        <dl className="g-stats">
          {STATS.filter((s) => s.key !== 'health').map((s) => {
            const value = veil ? s.ardenvale : s.base;
            return <div key={s.key} className={value !== s.base ? 'raised' : ''}><dt>{s.label}</dt><dd>{value}</dd></div>;
          })}
        </dl>

        <ul className="g-bursts" aria-label="Bursts">
          {BURSTS.map((b) => (
            <li key={b.key} className={state.bursts[b.key] ? '' : 'empty'}>
              <span className="count">{state.bursts[b.key]}</span>
              <span className="label">{b.label}</span>
              <Stepper value={state.bursts[b.key]} label={b.label} onChange={(d) => gil.bump('bursts', b.key, d)} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ─────────────────────────── petal pool ───────────────────────────

function PetalPool({ gil }) {
  const [last, setLast] = useState(null);
  const random = () => {
    const a = AFFINITY_ORDER[pick(AFFINITY_ORDER.length)];
    gil.bump('petals', a, +1);
    setLast({ a, at: Date.now() });
  };
  return (
    <section className="g-pool" aria-label="Petals">
      {AFFINITY_ORDER.map((a) => (
        <div key={last?.a === a ? `${a}${last.at}` : a}
          className={`aff-${a} ${gil.state.petals[a] ? '' : 'empty'} ${last?.a === a ? 'gained' : ''}`}>
          <Sigil affinity={a} />
          <span className="count">{gil.state.petals[a]}</span>
          <span className="label">{a}</span>
          <Stepper value={gil.state.petals[a]} label={`${a} Petal`} onChange={(d) => gil.bump('petals', a, d)} />
        </div>
      ))}
      <button type="button" className="random" onClick={random}>
        Random petal
        <span aria-live="polite">{last ? `Rolled ${last.a}` : 'Rolls an affinity'}</span>
      </button>
    </section>
  );
}

// ─────────────────────────── school windows ───────────────────────────

function SchoolWindow({ school, petals, onPetal, onRemove, full }) {
  const [cast, setCast] = useState(null); // { tier, index, free }
  const tiers = [
    { id: 'min', label: 'Minor', cost: 1, spells: school.minors },
    { id: 'int', label: 'Intermediate', cost: 2, spells: school.inters },
    { id: 'adv', label: 'Advanced', cost: 4, spells: school.advanced ? [school.advanced] : [] },
  ].filter((t) => t.spells.length);

  // One spell in the tier means nothing to roll.
  const roll = (t, free) => {
    if (!free) onPetal(-t.cost);
    setCast({ tier: t.id, index: pick(t.spells.length), free });
  };

  return (
    <article className={`g-school aff-${school.affinity}`}>
      <div className="arch">
        <Sigil affinity={school.affinity} />
        <PetalDial count={petals} />
        <Stepper value={petals} label={`${school.affinity} Petal`} onChange={onPetal} />
      </div>
      <header>
        <h3>{school.name}</h3>
        <p>{school.affinity}, {plural(petals, 'petal')}</p>
      </header>

      <div className="spells">
        {school.note && <p className="aside">{school.note}</p>}
        {tiers.map((t) => (
          <section key={t.id} className={`tier t-${t.id} ${cast?.tier === t.id ? 'rolled' : ''}`}>
            <div className="tierbar">
              <h4>{t.label}</h4>
              {t.spells.length > 1 && (
                <button type="button" className="die" onClick={() => roll(t, true)} title={`Roll a d${t.spells.length} without spending petals`}>
                  Roll d{t.spells.length}
                </button>
              )}
              <button type="button" className="cast" disabled={petals < t.cost} onClick={() => roll(t, false)}>
                Cast, {plural(t.cost, 'petal')}
              </button>
            </div>
            {t.spells.map((s, i) => (
              <Ability key={s.name} name={s.name} desc={s.desc} full={full || (cast?.tier === t.id && cast.index === i)}
                mark={t.spells.length > 1 ? i + 1 : null}
                className={cast?.tier === t.id && cast.index === i ? 'result' : ''} />
            ))}
            {cast?.tier === t.id && (
              <p className="outcome" aria-live="polite">
                {cast.free ? 'Rolled' : 'Cast'} <b>{t.spells[cast.index].name}</b>
                <button type="button" onClick={() => setCast(null)}>Clear</button>
              </p>
            )}
          </section>
        ))}
        <section className="tier traits">
          <div className="tierbar"><h4>Also in this school</h4></div>
          {school.traits.map((t) => <Ability key={t.type + t.name} name={t.name} note={t.type} desc={t.desc} full={full} />)}
        </section>
        <button type="button" className="g-quiet" onClick={onRemove}>Unequip {school.name}</button>
      </div>
    </article>
  );
}

function EquippedSchools({ gil, full, onRules, onManage }) {
  const { state } = gil;
  const equipped = state.loadout.map((id) => SCHOOL_BY_ID[id]).filter(Boolean);
  const open = 4 - equipped.length;
  return (
    <section className="g-band">
      <Heading id="schools" right={(
        <>
          {/* the top bar has no room for this on a phone */}
          <button type="button" className="g-button phone" aria-pressed={full} onClick={() => onRules(!full)}>{full ? 'Names only' : 'Show rules'}</button>
          <button type="button" className="g-button" onClick={onManage}>Change schools</button>
        </>
      )}>Stolen Schools</Heading>
      <div className="g-windows">
        {equipped.map((s) => (
          <SchoolWindow key={s.id} school={s} petals={state.petals[s.affinity]} full={full}
            onPetal={(d) => gil.bump('petals', s.affinity, d)} onRemove={() => gil.toggleSchool(s.id)} />
        ))}
        {open > 0 && (
          <div className="g-open" style={{ '--open': open }}>
            <p>{equipped.length ? `Room for ${plural(open, 'more school')}` : 'No schools equipped'}</p>
            <span>Four in all, each from a different affinity.</span>
            <button type="button" className="g-button solid" onClick={onManage}>Choose schools</button>
            {!equipped.length && <button type="button" className="g-button" onClick={() => gil.randomizeLoadout(true)}>Roll four at random</button>}
          </div>
        )}
      </div>
    </section>
  );
}

// ─────────────────────────── the rest of the kit ───────────────────────────

function Actions({ gil, full }) {
  const { uses } = gil.state;
  return (
    <section className="g-band">
      <Heading id="actions">Actions</Heading>
      <div className="g-actions">
        {TIERS.map((t) => (
          <div key={t.id} className={`tier t-${t.id}`}>
            <h3>{t.label}</h3>
            {CORE_KIT.filter((k) => k.type === t.type).map((k) => {
              const used = uses[k.name] || 0;
              return (
                <Ability key={k.name} name={k.name} desc={k.desc} full={full} spent={k.charges != null && used >= k.charges}
                  side={<Charges total={k.charges} used={used} label={k.name} onSet={(v) => gil.setCounter('uses', k.name, v)} />} />
              );
            })}
          </div>
        ))}
      </div>
    </section>
  );
}

function Garden({ gil }) {
  const { flowers, bloom } = gil.state;
  const done = BLOOM_BINGO.filter((b) => bloom[b.sin]).length;
  return (
    <section className="g-band g-garden-band">
      <Heading id="garden" right={<span>Every flower blooms on 86 or higher</span>}>The Garden</Heading>
      <ul className="g-garden">
        {FLOWERS.map((fl) => {
          const n = flowers[fl.name] ?? 0;
          return (
            <li key={fl.name} className={n ? '' : 'empty'}>
              <img src={assetUrl(fl.image)} alt="" width="714" height="775" loading="lazy" style={fl.hue ? { '--hue': `${fl.hue}deg` } : undefined} />
              <div className="tag">
                <h3>{fl.name}</h3><span className="count">{n}</span>
                <Stepper value={n} label={`${fl.name} flower`} onChange={(d) => gil.bump('flowers', fl.name, d)} />
              </div>
              <Rules>{fl.desc}</Rules>
            </li>
          );
        })}
      </ul>

      <Heading id="bingo" right={<span>{done === 7 ? 'All seven, bingo!' : `${done} of 7 in bloom`}</span>}>Bloom Bingo</Heading>
      <ul className="g-bingo">
        {BLOOM_BINGO.map((b) => (
          <li key={b.sin}>
            <button type="button" aria-pressed={!!bloom[b.sin]} onClick={() => gil.toggleBloom(b.sin)}>
              <RoseIcon bloomed={!!bloom[b.sin]} />
              <b>{b.sin}</b>
              <span>{b.trigger.startsWith('[') ? 'No trigger recorded yet' : b.trigger}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function PlayTab({ gil, full, onRules, onManage }) {
  return (
    <>
      <Hero gil={gil} />
      <PetalPool gil={gil} />
      <EquippedSchools gil={gil} full={full} onRules={onRules} onManage={onManage} />
      <Actions gil={gil} full={full} />
      <Garden gil={gil} />
      <section className="g-band">
        <Heading id="passives">Passives</Heading>
        <div className="g-columns">
          {PASSIVES.map((k) => <Ability key={k.name} name={k.name} note={k.type === 'Passive' ? null : k.type} desc={k.desc} full={full} />)}
        </div>
        <Heading id="items">Blessed items</Heading>
        <div className="g-columns items">
          {BLESSED_ITEMS.map((k) => <Ability key={k.name} name={k.name} desc={k.desc} full={full} />)}
        </div>
      </section>
    </>
  );
}
