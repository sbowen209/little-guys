/** Small pictures for what a mount rolls and for the menus. What can be on a mount uses the Squad Battler's icons. */

const LINES = {
  speed: 'M4 5l7 7-7 7M12.500 5l7 7-7 7',
  jump: 'M2.500 19.500c3-13 16-13 19 0M8.500 21v-4M15.500 21v-4M7 18.500h10',
  turning: 'M5 21v-8.500a6 6 0 0 1 6-6h8M14.500 1.500l5 5-5 5',
  flag: 'M6 22V3h12.500L15.500 8l3 5H6',
  coin: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM14.800 8.800c-.6-1-1.600-1.500-2.900-1.500-1.500 0-2.700.8-2.700 2.200 0 3.300 5.700 1.500 5.700 4.900 0 1.500-1.300 2.400-3 2.400-1.500 0-2.700-.6-3.200-1.800M12 5.500v13',
  dice: 'M5 3.500h14A1.500 1.500 0 0 1 20.500 5v14a1.500 1.500 0 0 1-1.500 1.500H5A1.500 1.500 0 0 1 3.500 19V5A1.500 1.500 0 0 1 5 3.500ZM8.500 8.500h.01M15.500 8.500h.01M12 12h.01M8.500 15.500h.01M15.500 15.500h.01',
  pencil: 'M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19 4 20ZM13.500 7l3.500 3.500',
  again: 'M20 12a8 8 0 1 1-2.600-5.900M20.500 2.500V7.500h-5',
  history: 'M12 7v5.500l3.500 2M3.800 9.500a8.700 8.700 0 1 1-.3 5M3.500 4.500v5h5',
  stable: 'M3 11L12 4l9 7M5.500 9.500V20h13V9.500M9.500 20v-6.500h5V20',
};

export default function RaceIcon({ of, size = '1em', className = '' }) {
  return (
    <svg className={`sq-icon ${className}`} viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={of === 'dice' ? 2.400 : 2.600} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={LINES[of]} /></svg>
  );
}
