import { esc } from './dom.js';
import { BOOKS } from '../books.js';
import { parseReference, formatReference } from '../reference.js';
import { searchBook } from '../search.js';

const LIMIT = 200;

export function install(app) {
  let run = 0;
  app.screens.search = () => app.openScreen('search', {
    title: 'Search',
    aside: app.state.get().translation.toUpperCase(),
    render: body => {
      body.innerHTML = `
        <form class="search-form" role="search">
          <label class="visually-hidden" for="search-input">Search words or a reference</label>
          <input id="search-input" type="search" placeholder="Words, or a reference like Matt 8:1-4" autocomplete="off" enterkeyhint="search">
        </form>
        <div id="search-status" class="hint" aria-live="polite"></div>
        <div id="search-results" class="list-card" hidden></div>`;
      const input = body.querySelector('#search-input');
      const status = body.querySelector('#search-status');
      const list = body.querySelector('#search-results');
      let timer;
      input.oninput = () => { clearTimeout(timer); timer = setTimeout(() => search(input.value), 350); };
      body.querySelector('form').onsubmit = e => {
        e.preventDefault();
        const ref = parseReference(input.value);
        if (ref) jump(ref); else search(input.value);
      };
      list.onclick = e => {
        const row = e.target.closest('[data-ref]');
        if (row) jump(JSON.parse(row.dataset.ref));
      };
      setTimeout(() => input.focus(), 50);

      function jump(ref) {
        app.closeScreen();
        app.goTo(ref.bookId, ref.chapter, ref.verseStart ?? ref.verse ?? null);
      }

      async function search(query) {
        const id = ++run;
        const ref = parseReference(query);
        const rows = [];
        if (ref) rows.push(`<button type="button" class="list-row" data-ref='${esc(JSON.stringify(ref))}'><span class="grow"><b>Go to ${esc(formatReference(ref))}</b></span></button>`);
        list.innerHTML = rows.join('');
        list.hidden = !rows.length;
        if (query.trim().length < 2 || ref) { status.textContent = ''; return; }
        let found = 0;
        const translation = app.state.get().translation;
        for (const book of BOOKS) {
          if (id !== run) return;
          status.textContent = `Searching… (${book.name})`;
          let data;
          try { data = await app.bible.loadBook(translation, book.id); }
          catch { status.textContent = 'Some books could not be searched offline yet.'; continue; }
          if (id !== run) return;
          for (const r of searchBook(data, query, LIMIT - found)) {
            found++;
            list.insertAdjacentHTML('beforeend', `
              <button type="button" class="list-row note-row" data-ref='${esc(JSON.stringify({ bookId: r.bookId, chapter: r.chapter, verse: r.verse }))}'>
                <span class="grow"><b>${esc(formatReference({ bookId: r.bookId, chapter: r.chapter, verseStart: r.verse, verseEnd: r.verse }))}</b>
                <span class="note-text">${highlight(r.text, query)}</span></span>
              </button>`);
            list.hidden = false;
          }
          if (found >= LIMIT) break;
        }
        status.textContent = found === 0 ? 'No verses found.' : found >= LIMIT ? `Showing the first ${LIMIT} verses.` : `${found} verse${found === 1 ? '' : 's'} found.`;
      }
    },
  });
}

function highlight(text, query) {
  const q = query.trim().replace(/\s+/g, ' ');
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return esc(text);
  if (i > 50) { const cut = text.lastIndexOf(' ', i - 30) + 1; return highlight('…' + text.slice(cut), query); }
  return `${esc(text.slice(0, i))}<mark>${esc(text.slice(i, i + q.length))}</mark>${esc(text.slice(i + q.length))}`;
}
