/** An element that does nothing but run one of the loops in loops.js. */

import { useRef } from 'react';
import { useLoop } from './loops.js';

export default function Loop({ as: Tag = 'i', of, n, speed, late, light, ...rest }) {
  const ref = useRef(null);
  useLoop(ref, of, { n, speed, late, light });
  return <Tag ref={ref} {...rest} />;
}
