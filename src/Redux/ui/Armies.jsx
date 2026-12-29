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
import { HEROES } from '../data/heroes.js';
import { MOST, armyOf, benchOf, join, place, sendHome, whyNot } from '../rules/army.js';
import { picture, backOf } from './looks.js';

const NOTHING = { cells: {}, ace: null };
export function Armies({ book, onChange, onDeal, onConfirm, onBack }) {
  const { isNarrow, isLow } = useScreen();
  const { armies } = book;
  const [picked, setPicked] = useState(null);
  const [hovered, setHovered] = useState(null);
  const [notice, setNotice] = useState(null);
  const bench = benchOf(armies);
  const levelOf = (id) => (HEROES[id] ? book.heroes[id].level : unitDef(id).level);
  const settle = ({ armies: next, why }) => { setNotice(why ?? null); if (next) { onChange(next); setPicked(null); } };
  const press = (hero, cell) => {
    const there = armies[hero].cells[cell];
    if (picked && there !== picked) settle(place(armies, picked, hero, cell));
    else if (there) { setPicked(picked === there ? null : there); setNotice(null); }
  };
  const why = whyNot(armies);
  const about = hovered ?? picked;
  const home = about && armyOf(armies, about);
  const cell = home ? Number(Object.keys(armies[home].cells).find((at) => armies[home].cells[at] === about)) : null;
  return (
    <div className="rx-page rx-armies">
      <header><Carved as="h1" size={isNarrow || isLow ? 28 : 46}>Your armies</Carved><p>{notice ?? why ?? (picked ? `Choose a square for ${unitDef(picked).name}, or somebody to trade places with.` : 'Press a pet and then a square, or drag it. The armies must be within 1 of each other in size.')}</p></header>
      <main>
        <div className="rx-armies__grids">
          {Object.entries(armies).map(([hero, { cells, locked }]) => (
            <section key={hero} className={locked ? 'is-locked' : ''} aria-label={`${HEROES[hero].name}'s army`}>
              <h2><img src={picture(HEROES[hero].art)} alt="" />{HEROES[hero].name}<small>{locked ? 'sits this cycle out' : `${sizeOf(cells)} of ${MOST}`}</small></h2>
              <Grid side={0} cells={cells} levelOf={levelOf} selected={picked && cells[cell] === picked && home === hero ? { id: picked } : null} waiting={picked && !locked ? 'all' : null} onCell={(at) => press(hero, at)} onHover={(what) => setHovered(what?.id ?? null)} onDrop={(id, at) => { if (unitDef(id)) settle(place(armies, id, hero, at)); }} />
            </section>
          ))}
        </div>
        <div className="rx-bench" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const id = e.dataTransfer.getData('text/plain'); if (unitDef(id) && armyOf(armies, id)) settle(sendHome(armies, id)); }}>
          <h2>At home <small>{bench.length ? 'These pets stay behind.' : 'Everyone is going.'}</small></h2>
          <div>
            {bench.map((id) => (
              <button key={id} type="button" draggable className={`sq-pet ${picked === id ? 'is-selected' : ''}`} onDragStart={(e) => { e.dataTransfer.setData('text/plain', id); e.dataTransfer.effectAllowed = 'move'; }} onClick={() => { setNotice(null); setPicked(picked === id ? null : id); }} onDoubleClick={() => { const hero = Object.keys(armies).filter((one) => !armies[one].locked).sort((a, b) => sizeOf(armies[a].cells) - sizeOf(armies[b].cells))[0]; settle(join(armies, id, hero)); }} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHovered(id); }} onPointerLeave={() => setHovered(null)}>
                <Sprite def={unitDef(id)} side={0} /><strong>{unitDef(id).name}</strong><span style={{ color: ROLES[unitDef(id).role].hex }}>{ROLES[unitDef(id).role].label}</span>
              </button>
            ))}
          </div>
        </div>
        {!isNarrow && !isLow && about && <aside className="rx-about"><UnitCard key={about} focus={{ id: about, side: 0, cell }} cells={home ? armies[home].cells : {}} ace={null} team={NOTHING} home={null} /></aside>}
      </main>
      <footer>
        <Plaque size={isNarrow || isLow ? 17 : 20} onClick={onBack}>Back</Plaque>
        <Plaque size={isNarrow || isLow ? 17 : 20} onClick={onDeal}>Deal again</Plaque>
        {picked && !HEROES[picked] && armyOf(armies, picked) && <Plaque size={isNarrow || isLow ? 17 : 20} color="brown" onClick={() => settle(sendHome(armies, picked))}>Leave at home</Plaque>}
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
      <header><Carved as="h1" size={isNarrow || isLow ? 28 : 46}>Who goes where?</Carved><p>{free.length ? `Choose a biome for ${HEROES[chosen].name}.` : 'Everyone knows where to go. Who sets out first is up to chance.'}</p></header>
      <main>
        <ul className="rx-waiting">{free.map((id) => <li key={id}><button type="button" className={chosen === id ? 'is-on' : ''} draggable onDragStart={(e) => e.dataTransfer.setData('text/plain', id)} onClick={() => setPicked(id)}><img src={picture(HEROES[id].art)} alt="" /><b>{HEROES[id].name}</b></button></li>)}</ul>
        {BIOMES.map(({ id, name, says }) => (
          <section key={id} className="rx-biome" style={{ backgroundImage: `url(${backOf('poison')})` }} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const hero = e.dataTransfer.getData('text/plain'); if (free.includes(hero)) onAssign(hero, id); }}>
            <button type="button" disabled={!chosen} onClick={() => onAssign(chosen, id)}><Carved as="h2" size={size}>{name}</Carved><p>{says}</p></button>
            <ul>{Object.keys(book.biomes).filter((hero) => book.biomes[hero] === id).map((hero) => <li key={hero}><button type="button" title={`${HEROES[hero].name}: take back`} onClick={() => onAssign(hero, null)}><img src={picture(HEROES[hero].art)} alt={HEROES[hero].name} /></button></li>)}</ul>
          </section>
        ))}
      </main>
      <footer><Plaque size={isNarrow || isLow ? 17 : 20} onClick={onBack}>Back</Plaque><Plaque color="green" size={size} className="is-main" disabled={free.length > 0} onClick={onStart}>Set out</Plaque></footer>
    </div>
  );
}
