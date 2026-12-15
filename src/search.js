// Finds a word or phrase in one book's data ({ book, chapters: [[verse text]] }).
const normalise = s => s.toLowerCase().replace(/\s+/g, ' ').trim();

export function searchBook(bookData, query, limit = 200) {
  const q = normalise(query || '');
  if (q.length < 2) return [];
  const results = [];
  bookData.chapters.forEach((verses, c) => {
    verses.forEach((text, v) => {
      if (results.length < limit && normalise(text).includes(q)) {
        results.push({ bookId: bookData.book, chapter: c + 1, verse: v + 1, text });
      }
    });
  });
  return results;
}
