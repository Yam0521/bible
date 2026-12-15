import { getBook } from './books.js';

// The chapter before or after this one, or null at the start of Genesis / end of Revelation.
export function stepChapter(bookId, chapter, dir) {
  let b = bookId, c = chapter + dir;
  if (c < 1) { b -= 1; if (b < 1) return null; c = getBook(b).chapters; }
  else if (c > getBook(b).chapters) { b += 1; if (b > 66) return null; c = 1; }
  return { bookId: b, chapter: c };
}
