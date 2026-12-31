/**
 * @file Runes.jsx
 * @description The Runes tab: what we save for, a builder, our runes, and all runewords. What we own and save for is in data/saved.js.
 * Only a helper: it changes nothing in the games.
 */
import { useRef, useState } from 'react';
import './ui/runes.css';
import Builder from './ui/Builder.jsx';
import Recipes from './ui/Recipes.jsx';
import Stash from './ui/Stash.jsx';
import Targets from './ui/Targets.jsx';
import { useRunes } from './ui/useRunes.js';

/** On a page of its own, or `isInside`: as a tab of the Swamp Redux, which has its own title and way back. */
export default function Runes({ onBack, isInside = false }) {
  const mine = useRunes();
  const [row, setRow] = useState([]);
  const builder = useRef(null);
  const build = (word) => {
    setRow(word.runes);
    const isCalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    builder.current?.scrollIntoView({ block: 'nearest', behavior: isCalm ? 'auto' : 'smooth' });
  };
  const Page = isInside ? 'div' : 'main';
  return (
    <Page className={`rn-root${isInside ? ' is-inside' : ''}`}>
      {!isInside && (
        <header className="rn-top">
          <button type="button" className="is-quiet" onClick={onBack}>← Menu</button>
          <h1>Runes</h1>
        </header>
      )}
      <Targets owned={mine.owned} targets={mine.targets} onToggle={mine.toggle} onBuild={build} />
      <div className="rn-bench">
        <Builder row={row} setRow={setRow} owned={mine.owned} onBuild={build} place={builder} />
        <Stash owned={mine.owned} add={mine.add} row={row} setRow={setRow} isChanged={mine.isChanged} putBack={mine.putBack} />
      </div>
      <Recipes owned={mine.owned} targets={mine.targets} onToggle={mine.toggle} onBuild={build} />
    </Page>
  );
}
