/** A click that stays on this page. With Ctrl, Shift, Alt or Command the browser opens the link somewhere else, and this page should not move too. */
export const plainClick = (act) => (e) => { if (!(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)) act(); };
