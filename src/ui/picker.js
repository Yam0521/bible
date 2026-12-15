import { BOOKS } from '../books.js';
import { esc } from './dom.js';

// "Choose a passage": testament tabs, a book list, and a chapter grid for the open book.
export function renderPicker(el, { testament, openBookId, currentBookId, currentChapter, onTestament, onOpenBook, onChoose }) {
  const books = BOOKS.filter(b => b.testament === testament);
  el.innerHTML = `
    <div class="segmented" role="group" aria-label="Testament">
      <button type="button" data-t="OT" aria-pressed="${testament === 'OT'}">Old Testament</button>
      <button type="button" data-t="NT" aria-pressed="${testament === 'NT'}">New Testament</button>
    </div>
    <div class="book-list">
      ${books.map(b => `
        <button type="button" class="book-row ${b.id === openBookId ? 'open' : ''}" data-book="${b.id}" aria-expanded="${b.id === openBookId}">
          ${esc(b.name)}${b.id === openBookId ? `<span class="muted">${b.chapters} chapter${b.chapters > 1 ? 's' : ''}</span>` : ''}
        </button>
        ${b.id === openBookId ? `<div class="chapter-grid">${Array.from({ length: b.chapters }, (_, i) => {
          const n = i + 1;
          const cur = b.id === currentBookId && n === currentChapter;
          return `<button type="button" class="chapter ${cur ? 'current' : ''}" data-chapter="${n}" ${cur ? 'aria-current="true"' : ''}>${n}</button>`;
        }).join('')}</div>` : ''}`).join('')}
    </div>`;
  el.onclick = e => {
    const t = e.target.closest('[data-t]');
    if (t) return onTestament(t.dataset.t);
    const c = e.target.closest('[data-chapter]');
    if (c) return onChoose(openBookId, Number(c.dataset.chapter));
    const b = e.target.closest('[data-book]');
    if (b) {
      const id = Number(b.dataset.book);
      if (getChapterCount(id) === 1) return onChoose(id, 1);
      onOpenBook(id === openBookId ? null : id);
    }
  };
}

const getChapterCount = id => BOOKS[id - 1].chapters;
