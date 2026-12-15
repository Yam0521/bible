// Remembers the reader's position and settings on this device.
import { getBook } from './books.js';
import { STORED } from './translations.js';
const KEY = 'bible.state';
const DEFAULTS = { translation: 'kjv', bookId: 40, chapter: 1, fontSize: 18 };

// Anything out of range (a book that doesn't exist, a chapter past the end) goes back to the defaults.
function repair(s) {
  const book = Number.isInteger(s.bookId) ? getBook(s.bookId) : null;
  const fixed = book && Number.isInteger(s.chapter) && s.chapter >= 1 && s.chapter <= book.chapters
    ? s : { ...s, bookId: DEFAULTS.bookId, chapter: DEFAULTS.chapter };
  if (!STORED.some(t => t.id === fixed.translation)) fixed.translation = DEFAULTS.translation;
  if (fixed.compareWith && !STORED.some(t => t.id === fixed.compareWith)) delete fixed.compareWith;
  if (!(fixed.fontSize >= 14 && fixed.fontSize <= 26)) fixed.fontSize = DEFAULTS.fontSize;
  return fixed;
}

export function createState(storage) {
  let current = { ...DEFAULTS };
  try {
    const saved = JSON.parse(storage.getItem(KEY) || '{}');
    if (saved && typeof saved === 'object') current = { ...DEFAULTS, ...saved };
  } catch { /* corrupt or unavailable: use defaults */ }
  current = repair(current);

  return {
    get: () => ({ ...current }),
    update(partial) {
      current = repair({ ...current, ...partial });
      try { storage.setItem(KEY, JSON.stringify(current)); } catch { /* keep in memory only */ }
      return { ...current };
    },
  };
}
