/** For the bar under a fight or a race: a button that was clicked, not pressed with a key, lets go, so Space is Pause again. */
export const letGo = (e) => { if (e.detail > 0) document.activeElement?.blur(); };
