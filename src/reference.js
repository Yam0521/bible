import { BOOKS, getBook } from './books.js';

// Lookup of every name and alias, normalised (lower case, single spaces, "1cor" -> "1 cor").
const norm = s => s.toLowerCase().replace(/\./g, '').replace(/^([1-3])\s*/, '$1 ').replace(/\s+/g, ' ').trim();
const LOOKUP = new Map();
for (const b of BOOKS) {
  for (const n of [b.name, ...b.aliases]) LOOKUP.set(norm(n), b.id);
}

const PATTERN = /^\s*(.+?)\s+(\d+)(?:\s*:\s*(\d+)(?:\s*-\s*(\d+))?)?\s*$/;

export function parseReference(text) {
  const m = PATTERN.exec(text || '');
  if (!m) return null;
  const bookId = LOOKUP.get(norm(m[1]));
  if (!bookId) return null;
  const chapter = Number(m[2]);
  if (chapter < 1 || chapter > getBook(bookId).chapters) return null;
  if (!m[3]) return { bookId, chapter };
  const verseStart = Number(m[3]);
  const verseEnd = m[4] ? Number(m[4]) : verseStart;
  if (verseStart < 1 || verseEnd < verseStart) return null;
  return { bookId, chapter, verseStart, verseEnd };
}

export function formatReference({ bookId, chapter, verseStart, verseEnd }) {
  const base = `${getBook(bookId).name} ${chapter}`;
  if (!verseStart) return base;
  return verseEnd && verseEnd !== verseStart ? `${base}:${verseStart}-${verseEnd}` : `${base}:${verseStart}`;
}
