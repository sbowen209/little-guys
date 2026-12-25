/** One small drawn picture for every number, ability and state, so each is the same wherever it shows. */

/** On a 24 by 24 field: drawn as a line, or filled when it is in FILLED. */
const LINES = {
  speed: 'M4 5l7 7-7 7M12.500 5l7 7-7 7',
  jump: 'M2.500 16C5 5.500 15 4.500 19 13M19.800 7.500 19.200 13.300 13.600 12.300M9 21v-6M15 21v-4',
  turning: 'M5 21V12.500a7 7 0 0 1 14 0V15M14.500 12.500 19 17l4-4.500',
  soar: 'M2.500 8.500h10.700a3 3 0 1 0-2.800-4M2.500 13h16a3 3 0 1 1-2.800 4M2.500 17.500h7a2.300 2.300 0 1 1-2.100 3.200',
  strider: 'M3 7h7M2 12h6M3 17h7M12 5l7 7-7 7',
  strong_finisher: 'M5 22V3M5 4h14.500l-3.500 5 3.500 5H5',
  winged: 'M21 4C14 4 6 5 3 14c3-1 5-1 7 0M10 14c-1 2-1 4 0 6 5-2 9-7 11-16M10 9.500c3 0 5-.5 7.500-2',
  resilient: 'M4 11.500 12 4l8 7.500M4 19.500 12 12l8 7.500',
  dazed: 'M12.300 11.800c1.600-.2 2.300 1.900.9 2.800-2.200 1.400-5.100-.4-5-3 .1-3.300 3.500-5.200 6.500-4.200 3.900 1.300 5.200 5.900 3.100 9.300-2.700 4.300-8.700 5-12.300 1.700C1.900 15.200 1.900 9.300 5 5.900',
  flag: 'M6 22V3h12.500L15.500 8l3 5H6',
  pencil: 'M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19 4 20ZM13.500 7l3.500 3.500',
  again: 'M20 12a8 8 0 1 1-2.600-5.900M20.500 2.500V7.500h-5',
};
const FILLED = {
  headstrong: 'M12 1.800 20.500 5v6.200c0 5.200-3.500 9.200-8.500 11-5-1.800-8.500-5.800-8.500-11V5Zm0 3.300-5.300 2v4.200c0 3.500 2 6.100 5.300 7.500Z',
  super_charged: 'M14.500 1.500 4 13.800h6.300L8.200 22.500 20 9.600h-6.600Z',
  tunneling: 'M2 21V12a10 10 0 0 1 20 0v9h-4.800v-8.500a5.200 5.200 0 0 0-10.400 0V21Z',
};
/** Named after the roll they help. */
const SAME = { corner_demon: 'turning', jumper: 'jump' };

export default function RaceIcon({ of, size = '1em', className = '' }) {
  const id = SAME[of] ?? of;
  return (
    <svg className={`sq-icon ${className}`} viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      {LINES[id]
        ? <path d={LINES[id]} fill="none" stroke="currentColor" strokeWidth="2.700" strokeLinecap="round" strokeLinejoin="round" />
        : <path d={FILLED[id]} fill="currentColor" fillRule="evenodd" />}
    </svg>
  );
}
