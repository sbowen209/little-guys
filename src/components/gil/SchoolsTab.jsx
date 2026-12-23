// src/components/gil/SchoolsTab.jsx
// The library of stolen schools: build the four-school loadout, roll one, keep
// favourites, and read any school in full before taking it.
import { useEffect, useRef, useState } from 'react';
import {
  SCHOOLS, SCHOOL_BY_ID, SCHOOL_BY_NAME, AFFINITY_ORDER, PAST_LOADOUTS,
} from '../../data/gil/schools';
import { Sigil } from './art';
import { Ability, Heading } from './ui';

const TIER_LISTS = [
  { id: 'min', label: 'Minor', cost: '1 petal', of: (s) => s.minors },
  { id: 'int', label: 'Intermediate', cost: '2 petals', of: (s) => s.inters },
  { id: 'adv', label: 'Advanced', cost: '4 petals', of: (s) => (s.advanced ? [s.advanced] : []) },
];

function SchoolDetail({ school, gil, onClose }) {
  const ref = useRef(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  const inLoadout = gil.state.loadout.includes(school.id);
  const reason = gil.blockReason(school.id);
  return (
    <dialog ref={ref} className={`g-detail aff-${school.affinity}`} onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) ref.current.close(); }}>
      <div className="sheet">
        <header>
          <Sigil affinity={school.affinity} />
          <div><h2>{school.name}</h2><p>{school.affinity} affinity</p></div>
          <button type="button" className="g-button" onClick={() => ref.current.close()}>Close</button>
        </header>
        <div className="body">
          {school.note && <p className="aside">{school.note}</p>}
          {TIER_LISTS.map((t) => t.of(school).length > 0 && (
            <section key={t.id} className={`tier t-${t.id}`}>
              <div className="tierbar"><h4>{t.label}</h4><span>{t.cost}</span></div>
              {t.of(school).map((s, i) => <Ability key={s.name} name={s.name} desc={s.desc} mark={t.id === 'adv' ? null : i + 1} />)}
            </section>
          ))}
          <section className="tier traits">
            <div className="tierbar"><h4>Also in this school</h4></div>
            {school.traits.map((t) => <Ability key={t.type + t.name} name={t.name} note={t.type} desc={t.desc} />)}
          </section>
        </div>
        <footer>
          <button type="button" className={`g-button ${inLoadout ? '' : 'solid'}`} disabled={!inLoadout && reason != null} onClick={() => gil.toggleSchool(school.id)}>
            {inLoadout ? 'Unequip this school' : reason === 'full' ? 'Four schools already equipped' : reason ? `A ${school.affinity} school is already equipped` : 'Equip this school'}
          </button>
        </footer>
      </div>
    </dialog>
  );
}

function LoadoutRow({ name, schools, onApply, onDelete }) {
  const ids = schools.map((s) => (SCHOOL_BY_ID[s] ? s : SCHOOL_BY_NAME[s]?.id)).filter(Boolean);
  return (
    <li>
      <div>
        <b>{name}</b>
        <span className="set">{ids.map((id) => <span key={id}><Sigil affinity={SCHOOL_BY_ID[id].affinity} />{SCHOOL_BY_ID[id].name}</span>)}</span>
      </div>
      <button type="button" className="g-button" onClick={() => onApply(ids)}>Equip</button>
      {onDelete && <button type="button" className="g-quiet" onClick={onDelete} aria-label={`Delete ${name}`}>Delete</button>}
    </li>
  );
}

export default function SchoolsTab({ gil }) {
  const { state } = gil;
  const [detail, setDetail] = useState(null);
  const [shadow, setShadow] = useState(true);
  const [name, setName] = useState('');
  const equipped = state.loadout.map((id) => SCHOOL_BY_ID[id]).filter(Boolean);

  return (
    <>
      <section className="g-band">
        <Heading right={<span>Four schools, each from a different affinity</span>}>Equipped</Heading>
        <div className="g-slots">
          {[0, 1, 2, 3].map((i) => {
            const s = equipped[i];
            if (!s) return <div key={i} className="slot vacant"><span>Empty</span></div>;
            return (
              <div key={s.id} className={`slot aff-${s.affinity}`}>
                <Sigil affinity={s.affinity} />
                <button type="button" className="name" onClick={() => setDetail(s)}>{s.name}</button>
                <button type="button" className="drop" onClick={() => gil.toggleSchool(s.id)} aria-label={`Unequip ${s.name}`}>Unequip</button>
              </div>
            );
          })}
        </div>

        <div className="g-tools">
          <button type="button" className="g-button solid" onClick={() => gil.randomizeLoadout(shadow)}>Roll four at random</button>
          <label><input id="always-shadow" type="checkbox" checked={shadow} onChange={(e) => setShadow(e.target.checked)} />Always include a Shadow school</label>
          <form onSubmit={(e) => { e.preventDefault(); gil.saveCurrentLoadout(name); setName(''); }}>
            <input id="loadout-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Name this loadout" aria-label="Loadout name" />
            <button type="submit" className="g-button" disabled={!equipped.length}>Save</button>
          </form>
          {equipped.length > 0 && <button type="button" className="g-quiet" onClick={gil.clearLoadout}>Unequip all</button>}
        </div>

        <div className="g-loadouts">
          <details open={state.saved.length > 0}>
            <summary>Saved loadouts ({state.saved.length})</summary>
            {state.saved.length === 0 ? <p>Equip some schools, name the set above and save it here.</p>
              : <ul>{state.saved.map((sv) => <LoadoutRow key={sv.id} {...sv} onApply={gil.applyLoadout} onDelete={() => gil.deleteSaved(sv.id)} />)}</ul>}
          </details>
          <details>
            <summary>Past fights ({PAST_LOADOUTS.length})</summary>
            <ul>{PAST_LOADOUTS.map((sv) => <LoadoutRow key={sv.name} {...sv} onApply={gil.applyLoadout} />)}</ul>
          </details>
        </div>
      </section>

      <section className="g-band">
        <Heading right={<span>Pick a name to read the whole school</span>}>All {SCHOOLS.length} schools</Heading>
        <div className="g-library">
          {AFFINITY_ORDER.map((a) => (
            <div key={a} className={`shelf aff-${a}`}>
              <header><Sigil affinity={a} /><h3>{a}</h3></header>
              <ul>
                {SCHOOLS.filter((s) => s.affinity === a).map((s) => {
                  const on = state.loadout.includes(s.id);
                  const reason = gil.blockReason(s.id);
                  return (
                    <li key={s.id} className={on ? 'on' : ''}>
                      <button type="button" className="name" onClick={() => setDetail(s)}>
                        <b>{s.name}</b>
                        <span>{[...s.minors, ...s.inters, ...(s.advanced ? [s.advanced] : [])].map((x) => x.name).join(', ')}</span>
                      </button>
                      <button type="button" className={`g-button ${on ? 'solid' : ''}`} disabled={!on && reason != null} onClick={() => gil.toggleSchool(s.id)}
                        aria-label={`${on ? 'Unequip' : 'Equip'} ${s.name}`} title={!on && reason ? (reason === 'full' ? 'Four schools already equipped' : `A ${a} school is already equipped`) : undefined}>
                        {on ? 'Equipped' : 'Equip'}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {detail && <SchoolDetail key={detail.id} school={detail} gil={gil} onClose={() => setDetail(null)} />}
    </>
  );
}
