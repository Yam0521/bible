// Loads a translation (one file: data/<translation>.json -> { books: [{ book, chapters }] }) and caches it.
export function createBible(fetchFn = (...a) => fetch(...a)) {
  const cache = new Map();

  function loadTranslation(translation) {
    if (!cache.has(translation)) {
      const url = `data/${translation}.json`;
      const promise = fetchFn(url).then(res => {
        if (!res.ok) throw new Error(`Could not load ${url}`);
        return res.json();
      }).then(d => new Map(d.books.map(b => [b.book, b])));
      promise.catch(() => cache.delete(translation));
      cache.set(translation, promise);
    }
    return cache.get(translation);
  }

  async function loadBook(translation, bookId) {
    const book = (await loadTranslation(translation)).get(bookId);
    if (!book) throw new Error(`Book ${bookId} missing from ${translation}`);
    return book;
  }

  return {
    loadBook,
    async loadChapter(translation, bookId, chapter) {
      return (await loadBook(translation, bookId)).chapters[chapter - 1] || [];
    },
  };
}
