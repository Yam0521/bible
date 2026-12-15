import { getBook } from './books.js';

const PA = 'https://www.preceptaustin.org';

// overrides: { "book:chapter:verse": url | null }  (null = no comment on that verse)
export function preceptAustinUrl(bookId, chapter, verse, overrides = {}) {
  const key = `${bookId}:${chapter}:${verse}`;
  if (key in overrides) return overrides[key];
  return `${PA}/${getBook(bookId).slug}-${chapter}-commentary#${chapter}:${verse}`;
}

export function preceptAustinIndexUrl(bookId) {
  return getBook(bookId).testament === 'NT'
    ? `${PA}/verse-by-verse-comments-entire-new-testament`
    : `${PA}/verse_by_verse#book_${bookId}`;
}

// Grace to You blocks automated reading, so we search their site for the chapter.
export function gtyUrl(bookId, chapter) {
  const q = `site:gty.org "${getBook(bookId).name} ${chapter}"`;
  return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
}

export function desiringGodUrl(bookId, chapter) {
  return `https://www.desiringgod.org/scripture/${getBook(bookId).slug}/${chapter}`;
}

export function summarizePrompt(sourceName, refText, url) {
  return `Summarize ${sourceName}'s comments on ${refText} in simple English: ${url}`;
}
