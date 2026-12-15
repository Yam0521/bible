import { getBook } from './books.js';

export const STORED = [
  { id: 'kjv', abbr: 'KJV', name: 'King James Version' },
  { id: 'bsb', abbr: 'BSB', name: 'Berean Standard Bible', note: 'Modern, easy English' },
  { id: 'asv', abbr: 'ASV', name: 'American Standard Version', note: '1901 · very literal' },
];

export const ONLINE = [
  { abbr: 'NKJV', name: 'New King James Version' },
  { abbr: 'NIV', name: 'New International Version' },
  { abbr: 'ESV', name: 'English Standard Version' },
  { abbr: 'NASB', name: 'New American Standard Bible' },
];

export const getTranslation = id => STORED.find(t => t.id === id) || STORED[0];

export function bibleGatewayUrl(abbr, bookId, chapter) {
  const search = encodeURIComponent(`${getBook(bookId).name} ${chapter}`);
  return `https://www.biblegateway.com/passage/?search=${search}&version=${abbr}`;
}

export function alignVerses(a, b) {
  return Array.from({ length: Math.max(a.length, b.length) }, (_, i) => ({ n: i + 1, left: a[i] ?? '', right: b[i] ?? '' }));
}
