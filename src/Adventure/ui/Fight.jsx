import { useEffect } from 'react';
export default function Fight({ run, rush }) { useEffect(() => { const t = setTimeout(rush, 800); return () => clearTimeout(t); }, [rush]); return <p style={{ position: 'absolute', top: 20, left: 20 }}>{run.fight.enemy.name}</p>; }
