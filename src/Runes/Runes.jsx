/**
 * @file Runes.jsx
 * @description The page of Sigils at The Farm: what we save for, a builder, our Sigils, and all runewords. Sigils are the runes of Diablo 2 under our own name (the owner), so on screen
 * they are always called Sigils, and only what they make is called a runeword. They are counted in the store of the Adventure, where every one a run brings home goes. What a runeword
 * does in our games is not decided, so nothing here changes anything in them.
 */
import { useRef, useState } from 'react';
import './ui/runes.css';
import Builder from './ui/Builder.jsx';
import Recipes from './ui/Recipes.jsx';
import Stash from './ui/Stash.jsx';
import Targets from './ui/Targets.jsx';
import { useTargets } from './ui/useTargets.js';

/** `owned` is { El: 1, ... }, and `onAdd(name, by)` makes it more or less. */
export default function Runes({ owned, onAdd }) {
  const { targets, toggle } = useTargets();
  const [row, setRow] = useState([]);
  const builder = useRef(null);
  const build = (word) => {
    setRow(word.runes);
    const isCalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    builder.current?.scrollIntoView({ block: 'nearest', behavior: isCalm ? 'auto' : 'smooth' });
  };
  return (
    <div className="rn-root">
      <Targets owned={owned} targets={targets} onToggle={toggle} onBuild={build} />
      <div className="rn-bench">
        <Builder row={row} setRow={setRow} owned={owned} onBuild={build} place={builder} />
        <Stash owned={owned} add={onAdd} row={row} setRow={setRow} />
      </div>
      <Recipes owned={owned} targets={targets} onToggle={toggle} onBuild={build} />
    </div>
  );
}
