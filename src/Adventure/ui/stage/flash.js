/** How red whoever was hurt is, so many milliseconds later: twice, and gone. */
export const flash = (since) => (since <= 0 || since >= 760 ? 0 : 0.85 * Math.sin((Math.PI * (since % 380)) / 380) * (since < 380 ? 1 : 0.7));
