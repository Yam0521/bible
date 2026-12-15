// Matthew Henry's commentary (public domain), from the Free Use Bible API (bible.helloao.org).
// Bundled files (data/henry/NN.json) are used when present; otherwise each chapter is fetched once
// and kept offline by the service worker.
import { formatReference } from './reference.js';

const USFM = 'GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV'.split(' ');

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const textOf = item => (typeof item === 'string' ? item : item?.text ?? '');

export const henryApiUrl = (bookId, chapter) =>
  `https://bible.helloao.org/api/c/matthew-henry/${USFM[bookId - 1]}/${chapter}.json`;

// One section per commented verse, running until the verse before the next comment.
export function apiChapterToSections(api) {
  const ch = api.chapter.number;
  const items = api.chapter.content.filter(i => i.type === 'verse' && Array.isArray(i.content));
  return items.map((item, i) => ({
    chapter: ch,
    verseStart: item.number,
    verseEnd: i + 1 < items.length ? items[i + 1].number - 1 : api.numberOfVerses,
    html: item.content.map(textOf).filter(Boolean).map(t => `<p>${esc(t)}</p>`).join(''),
  }));
}

export function createHenry(fetchFn = (...a) => fetch(...a)) {
  const books = new Map();      // bookId -> Promise<sections | null>   (bundled files)
  const chapters = new Map();   // "book:chapter" -> Promise<sections>  (API)

  const getJson = async url => {
    const res = await fetchFn(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  };

  function bundled(bookId) {
    if (!books.has(bookId)) {
      books.set(bookId, getJson(`data/henry/${String(bookId).padStart(2, '0')}.json`)
        .then(d => d.sections).catch(() => null));
    }
    return books.get(bookId);
  }

  function online(bookId, chapter) {
    const key = `${bookId}:${chapter}`;
    if (!chapters.has(key)) {
      const p = getJson(henryApiUrl(bookId, chapter)).then(apiChapterToSections);
      p.catch(() => chapters.delete(key));
      chapters.set(key, p);
    }
    return chapters.get(key);
  }

  return {
    async henryFor(bookId, chapter, verse) {
      let sections;
      try {
        sections = (await bundled(bookId)) ?? await online(bookId, chapter);
      } catch {
        return { status: 'unavailable' };
      }
      const s = sections.find(x => x.chapter === chapter && verse >= x.verseStart && verse <= x.verseEnd);
      if (!s) return { status: 'none' };
      return { status: 'ok', html: s.html, rangeLabel: formatReference({ bookId, chapter, verseStart: s.verseStart, verseEnd: s.verseEnd }) };
    },
  };
}

export const bookCode = id => USFM[id - 1];
