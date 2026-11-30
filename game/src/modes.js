// The five screens a run can sit in. Kept apart so the cards and the boot loop can ask where they are
// without loading the whole run.

export const MODE = Object.freeze({
  title: 'title',
  run: 'run',
  pause: 'pause',
  win: 'win',
  lost: 'lost',
});

export const SCREENS = Object.freeze(Object.values(MODE));
