/**
 * Putting the armies together, and then saying who explores what. Press a pet and then a square, or drag it. The grids are those of the Squad Battler,
 * so where a pet stands says who can reach it, as there.
 */
import { useState } from 'react';
import { Grid, UnitCard } from '../../SquadBattler/ui/SquadBoard.jsx';
import { Sprite } from '../../SquadBattler/ui/Parts.jsx';
import { sizeOf } from '../../SquadBattler/rules/formation.js';
import { unitDef } from '../../SquadBattler/rules/simulate.js';
import { ROLES } from '../../SquadBattler/data/roles.js';
import { Carved, Plaque } from '../../Adventure/ui/kit/Kit.jsx';
import { useScreen } from '../../Adventure/ui/kit/screen.js';
import { HEROES, PET_COST } from '../data/heroes.js';
import { armyOf, benchOf, boundTo, join, limitOf, place, whyNot } from '../rules/army.js';
import { farmOf, petLevel, restingOf, voidLevelOf } from '../rules/book.js';
import VoidSign from './Void.jsx';
import { picture, backOf } from './looks.js';

const NOTHING = { cells: {}, ace: null };
/** From this size on whoever you look at has a column of their own, that is always there. In redux.css as well. */
const WIDE = [1200, 640];
const listed = (ids) => ids.map((id) => unitDef(id).name).join(' and ');
export function Armies({ book, onChange, onKeep, onLetOut, onDeal, onConfirm, onBack }) {
  const { width, height, isNarrow, isLow } = useScreen();
  const hasColumn = width >= WIDE[0] && height >= WIDE[1];
  const { armies } = book;
  const [picked, setPicked] = useState(null);
  const [hovered, setHovered] = useState(null);
  const [notice, setNotice] = useState(null);
  /** Where the pointer is, so that a card that floats is on the other side. */
  const [isLeft, setLeft] = useState(true);
  const farm = farmOf(book);
  const bench = benchOf(armies, farm);
  const limit = limitOf(armies, farm);
  const levelOf = (id) => (HEROES[id] ? book.heroes[id].level : petLevel(book, id));
  const expOf = (id) => book.pets?.[id]?.exp ?? 0;
  const resting = restingOf(book);
  /** At home for this cycle, and nobody draws it any more. Whoever it was drawn for has somebody else then, if there is anybody. */
  const keep = (id) => {
    const hero = armyOf(armies, id);
    const wasBound = Boolean(hero) && boundTo(armies[hero]).includes(id);
    const { why, came } = onKeep(id);
    setNotice(why ?? (wasBound ? (came.length ? `${unitDef(id).name} stays at home, and ${listed(came)} ${came.length > 1 ? 'go' : 'goes'} with ${HEROES[hero].name} instead.` : `${unitDef(id).name} stays at home. There is nobody left to take its place.`) : `${unitDef(id).name} stays at home this cycle.`));
    if (!why) setPicked(null);
  };
  const settle = ({ armies: next, why }) => { setNotice(why ?? null); if (next) { onChange(next); setPicked(null); } };
  const press = (hero, cell) => {
    const there = armies[hero].cells[cell];
    if (picked && there !== picked) settle(place(armies, picked, hero, cell, farm));
    else if (there) { setPicked(picked === there ? null : there); setNotice(null); }
  };
  const why = whyNot(armies);
  // Without a column the card lies over the page, so it is gone while you choose a square.
  const about = hasColumn ? hovered ?? picked : isNarrow || isLow || picked ? null : hovered;
  const home = about && armyOf(armies, about);
  const cell = home ? Number(Object.keys(armies[home].cells).find((at) => armies[home].cells[at] === about)) : null;
  const pickedHome = picked && armyOf(armies, picked);
  const isResting = Boolean(picked) && resting.includes(picked);
  const canLeave = Boolean(picked) && !HEROES[picked] && !(pickedHome && armies[pickedHome].locked);
  const count = Object.keys(armies).length;
  /** With four or five armies there is room beside the last of them, and otherwise it is under all of them. */
  const isBeside = hasColumn && count > 3;
  const atHome = (
    <div className={`rx-bench ${isBeside ? 'is-beside' : ''}`} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const id = e.dataTransfer.getData('text/plain'); if (unitDef(id) && armyOf(armies, id)) keep(id); }}>
      <h2>At home <small>{bench.length ? 'These pets stay behind.' : 'Everyone is going.'}</small></h2>
      <div>
        {bench.map((id) => (
          <button key={id} type="button" draggable className={`sq-pet ${picked === id ? 'is-selected' : ''} ${resting.includes(id) ? 'is-resting' : ''}`} title={resting.includes(id) ? 'Stays at home this cycle' : undefined} onDragStart={(e) => { e.dataTransfer.setData('text/plain', id); e.dataTransfer.effectAllowed = 'move'; }} onClick={() => { setNotice(null); setPicked(picked === id ? null : id); }} onDoubleClick={() => { const hero = Object.keys(armies).filter((one) => !armies[one].locked).sort((a, b) => sizeOf(armies[a].cells) - sizeOf(armies[b].cells))[0]; settle(join(armies, id, hero, farm)); }} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHovered(id); }} onPointerLeave={() => setHovered(null)}>
            <Sprite def={unitDef(id)} side={0} /><strong>{unitDef(id).name}</strong><span style={{ color: ROLES[unitDef(id).role].hex }}>{ROLES[unitDef(id).role].label}</span><small>{resting.includes(id) ? 'Stays at home' : `Level ${levelOf(id)}`}</small><i style={{ '--to': `${(expOf(id) / PET_COST) * 100}%` }} title={`${expOf(id)} of ${PET_COST} EXP`} />
          </button>
        ))}
      </div>
    </div>
  );
  const card = about && <UnitCard key={about} focus={{ id: about, side: 0, cell }} cells={home ? armies[home].cells : {}} ace={null} team={NOTHING} home={null} known={levelOf(about)} swamp />;
  const learned = about && !HEROES[about] && <p className="rx-learned">{`Level ${levelOf(about)} in the swamp, ${expOf(about)} of ${PET_COST} EXP to the next one.`}</p>;
  return (
    <div className="rx-page rx-armies">
      <header><Carved as="h1" size={isNarrow || isLow ? 28 : 46}>Your armies</Carved><p>{notice ?? why ?? (picked ? `Choose a square for ${unitDef(picked).name}, or somebody to trade places with.` : `Everybody starts with two random pets. Press or drag the others, or keep anyone at home. An army is ${limit} at most, and within 1 of the rest.`)}</p></header>
      <main onPointerMove={(e) => setLeft(e.clientX < width / 2)}>
        <div className={`rx-armies__grids ${count > 2 ? 'is-many' : ''}`}>
          {Object.entries(armies).map(([hero, { cells, locked }]) => (
            <section key={hero} className={locked ? 'is-locked' : ''} aria-label={`${HEROES[hero].name}'s army`}>
              <h2><img src={picture(HEROES[hero].art)} alt="" />{HEROES[hero].name}<small>{locked ? 'sits this cycle out' : `${sizeOf(cells)} of ${limit}`}</small></h2>
              <Grid side={0} cells={cells} ace={null} fixed={boundTo(armies[hero])} levelOf={levelOf} selected={pickedHome === hero ? { id: picked } : null} waiting={picked && !locked ? 'all' : null} onCell={(at) => press(hero, at)} onHover={(what) => setHovered(what?.id ?? null)} onDrop={(id, at) => { if (unitDef(id)) settle(place(armies, id, hero, at, farm)); }} />
            </section>
          ))}
          {isBeside && atHome}
        </div>
        {!isBeside && atHome}
        {hasColumn && <div className="rx-about"><div>{learned}{card ?? <aside className="sq-panel sq-panel--empty"><h2>Who is who</h2><p>Point at anyone to read what they can do.</p></aside>}</div></div>}
        {!hasColumn && card && <div className={`rx-about is-floating ${isLeft ? 'is-right' : ''}`}>{card}</div>}
      </main>
      <footer>
        <Plaque size={isNarrow || isLow ? 17 : 20} onClick={onBack}>Back</Plaque>
        <Plaque size={isNarrow || isLow ? 17 : 20} onClick={onDeal}>Deal again</Plaque>
        {/* Always there, or the others would jump aside when somebody is picked. */}
        <Plaque size={isNarrow || isLow ? 17 : 20} color="brown" disabled={!canLeave} onClick={() => { if (isResting) { onLetOut(picked); setPicked(null); setNotice(`${unitDef(picked).name} can go again.`); } else keep(picked); }}>{isResting ? 'Can go again' : 'Keep at home'}</Plaque>
        <Plaque color="green" size={isNarrow || isLow ? 22 : 32} className="is-main" disabled={Boolean(why)} onClick={onConfirm}>Ready</Plaque>
      </footer>
    </div>
  );
}

const BIOMES = [{ id: 'swamp', name: 'The Swamp', says: 'Poison, toxic bogs and brambles.', open: true }];
/** Every biome there is, and who explores it. For now that is only the Swamp (the friend). */
export function Biomes({ book, onAssign, onStart, onBack }) {
  const { isNarrow, isLow } = useScreen();
  const size = isNarrow || isLow ? 24 : 34;
  const free = Object.keys(book.biomes).filter((id) => !book.biomes[id]);
  const [picked, setPicked] = useState(null);
  const chosen = picked && free.includes(picked) ? picked : free[0];
  return (
    <div className="rx-page rx-biomes">
      <header><Carved as="h1" size={isNarrow || isLow ? 28 : 46}>Who goes where?</Carved><p>{free.length ? `Choose a biome for ${HEROES[chosen].name}.` : `Everyone knows where to go. ${HEROES[Object.keys(book.biomes)[0]].name} sets out first.`}</p></header>
      <main>
        <ul className="rx-waiting">{free.map((id) => <li key={id}><button type="button" className={chosen === id ? 'is-on' : ''} draggable onDragStart={(e) => e.dataTransfer.setData('text/plain', id)} onClick={() => setPicked(id)}><img src={picture(HEROES[id].art)} alt="" /><b>{HEROES[id].name}</b></button></li>)}</ul>
        {BIOMES.map(({ id, name, says }) => (
          <section key={id} className="rx-biome" style={{ backgroundImage: `url(${backOf('poison')})` }} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const hero = e.dataTransfer.getData('text/plain'); if (free.includes(hero)) onAssign(hero, id); }}>
            <button type="button" disabled={!chosen} onClick={() => onAssign(chosen, id)}><Carved as="h2" size={size}>{name}</Carved><p>{says}</p></button>
            <div className="rx-biome__void"><VoidSign level={voidLevelOf(book)} /></div>
            <ul>{Object.keys(book.biomes).filter((hero) => book.biomes[hero] === id).map((hero) => <li key={hero}><button type="button" title={`${HEROES[hero].name}: take back`} onClick={() => onAssign(hero, null)}><img src={picture(HEROES[hero].art)} alt={HEROES[hero].name} /></button></li>)}</ul>
          </section>
        ))}
      </main>
      <footer><Plaque size={isNarrow || isLow ? 17 : 20} onClick={onBack}>Back</Plaque><Plaque color="green" size={size} className="is-main" disabled={free.length > 0} onClick={onStart}>Set out</Plaque></footer>
    </div>
  );
}
