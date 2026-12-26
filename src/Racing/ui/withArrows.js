/** Arrow keys in a row of choices go to the next one and choose it, as they do between radio buttons. For onKeyDown of a radiogroup. */
export const withArrows = (e) => {
  const way = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (!way || e.target.getAttribute('role') !== 'radio') return;
  e.preventDefault();
  const all = [...e.currentTarget.querySelectorAll('[role="radio"]')];
  const next = all[(all.indexOf(e.target) + way + all.length) % all.length];
  next.focus();
  next.click();
};
