// The runebook: a column of glyphs, oldest first. The last four spell one of the eight words; SPACE fires
// it and the whole column is spent. Nothing here knows about the world, only about the book.

import { MAX_RUNES, SPELL_WINDOW, WORDS } from './config.js';

export const WORDS_BY_ID = Object.fromEntries(WORDS.map((word) => [word.id, word]));

export function wordOf(glyphs) {
  const spelling = glyphs.join('');
  return WORDS.find((word) => word.spell === spelling) ?? null;
}

export function createSpells(tick) {
  const entries = [];

  // Latest glyph at the head; the oldest falls off the back once the cap is passed.
  function write(glyph) {
    entries.push({ glyph, at: tick() });

    while (entries.length > MAX_RUNES) entries.shift();
  }

  function prune() {
    while (entries.length > 0 && tick() - entries[0].at > SPELL_WINDOW) entries.shift();
  }

  function since(index) {
    if (index < 3) return null;
    return entries.slice(index - 3, index + 1).map((entry) => entry.glyph);
  }

  // Oldest first, each row carrying the word its own last four glyphs spell.
  function list() {
    return entries.map((entry, index) => ({
      glyph: entry.glyph,
      at: entry.at,
      word: since(index) ? wordOf(since(index)) : null,
    }));
  }

  // The word a cast would fire right now, or null.
  function ready() {
    prune();
    if (entries.length < 4) return null;
    return wordOf(entries.slice(-4).map((entry) => entry.glyph));
  }

  // Fire the word and spend the column with it.
  function cast() {
    const word = ready();
    if (word === null) return null;
    entries.length = 0;
    return word;
  }

  return {
    write,
    prune,
    list,
    ready,
    cast,
    reset: () => {
      entries.length = 0;
    },
    size: () => entries.length,
    head: () => entries[entries.length - 1] ?? null,
  };
}
