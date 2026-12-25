/** The front page: your mounts on the course, and the way to everything else. */

import { useLayoutEffect, useRef, useState } from 'react';
import { SharedStatus } from '../../SquadBattler/ui/Shared.jsx';
import { OWN_IDS, lookOf, signed, totalOf } from '../rules/circuit.js';
import { ownMount, timeOf } from '../save/saveData.js';
import { PAGES } from '../routes.js';
import Course from './Course.jsx';
import Mount from './Mount.jsx';
import { courseFor } from './course.js';

/** Whom you may meet out there. */
const WILD = ['warhog', 'goraffe', 'tauros'].map((species) => lookOf(species, 'default'));
const DAY = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short' });

/** The course as a picture behind the page, always the wide one. A narrow page shows its middle. */
function Cover() {
  const box = useRef(null);
  const [course, setCourse] = useState(null);
  useLayoutEffect(() => {
    const fit = () => {
      const { clientWidth, clientHeight: height } = box.current;
      const width = Math.max(clientWidth, height * 1.25);
      setCourse({ ...courseFor({ width, height, top: Math.min(150, height * 0.2), bottom: height * 0.12 }), left: (clientWidth - width) / 2 });
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);
  return <div ref={box} className="rc-cover">{course && <div style={{ width: course.width, height: course.height, transform: `translateX(${course.left}px) scale(${course.scale})` }}><Course course={course} still signs={false} /></div>}</div>;
}

function Tile({ page, onGo, title, children }) {
  return <a className="sq-tilecard" href={PAGES[page]} onClick={() => onGo(page)}><strong>{title}</strong>{children}</a>;
}

const Row = ({ mounts, looks }) => (
  <div className={`sq-line sq-line--${looks === 1 ? 'own' : 'foe'}`}>{mounts.map((m) => <Mount key={m.name} racer={m} looks={looks} shown={window.innerHeight * 0.24} style={{ '--size': 1.18 }} />)}</div>
);

export default function HomePage({ device, circuit, onGo, onLeave, cloudStatus }) {
  const mounts = OWN_IDS.map((id) => ownMount(device, id));
  const running = circuit?.running && circuit.done < circuit.races.length;
  return (
    <main className="sq-home rc-home">
      <Cover />
      {/* What the navigation has no room for on a phone. */}
      <div className="sq-home__top"><button type="button" onClick={onLeave}>‹ All games</button><SharedStatus status={cloudStatus} /></div>
      <h1>Mount Racing</h1>
      <div className="sq-faceoff" aria-hidden="true"><Row mounts={mounts} looks={1} /><Row mounts={WILD} looks={-1} /></div>
      <div className="sq-menu rc-menu">
        <section className="sq-next rc-next">
          <div className="sq-next__text">
            <span>{running ? 'A circuit is under way' : 'Race for money'}</span>
            <h2>Wagering circuit</h2>
            <p>Up to three heats against other riders' mounts. Choose who races whom and what to bet on it.</p>
          </div>
          <button type="button" className="sq-btn sq-btn--go" onClick={() => onGo('circuit')}>{running ? `Continue with heat ${circuit.done + 1}` : 'Set up a circuit'}</button>
        </section>
        <Tile page="quick" onGo={onGo} title="Quick heat"><span>Any two mounts, with any dice and abilities</span><span>Nothing at stake</span></Tile>
        <Tile page="stable" onGo={onGo} title="Stable">
          {mounts.map((m) => <span key={m.id} className="rc-tileline"><b>{m.name}</b><span>Lv {m.level}</span><span>{m.record.won}–{m.record.lost}</span></span>)}
          <span>Dice, abilities and records</span>
        </Tile>
        <Tile page="history" onGo={onGo} title="Race history">
          {device.races.slice(0, 3).map(({ id, heats }) => { const total = totalOf(heats); return <span key={id} className="rc-tileline"><b className={total >= 0 ? 'is-won' : 'is-lost'}>{signed(total)}</b><span>{DAY.format(timeOf(id))}</span></span>; })}
          <span>{device.races.length ? `${device.races.length} ${device.races.length === 1 ? 'circuit' : 'circuits'}` : 'Every circuit you run is kept here'}</span>
        </Tile>
      </div>
    </main>
  );
}
