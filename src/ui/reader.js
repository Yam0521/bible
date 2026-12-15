import { esc } from './dom.js';
import { getBook } from '../books.js';
import { stepChapter } from '../navigation.js';

// Renders a chapter. Tapping a verse calls onSelect(verseNumber).
export function renderReader(el, { verses, bookId, chapter, selectedVerse, highlighted = () => false, onSelect, onPrev, onNext }) {
  const book = getBook(bookId);
  const prev = !!stepChapter(bookId, chapter, -1);
  const next = !!stepChapter(bookId, chapter, 1);
  el.innerHTML = `
    <h1 class="chapter-title">${esc(book.name)} ${chapter}</h1>
    <div class="verses">
      ${verses.map((t, i) => {
        const n = i + 1;
        const cls = ['verse', n === selectedVerse ? 'selected' : '', highlighted(n) ? 'highlighted' : ''].join(' ');
        return `<p class="${cls}" data-verse="${n}" tabindex="0" role="button" aria-pressed="${n === selectedVerse}"><sup>${n}</sup>${esc(t)}</p>`;
      }).join('')}
    </div>
    <nav class="chapter-nav" aria-label="Chapters">
      <button type="button" class="btn-outline" data-nav="prev" ${prev ? '' : 'disabled'}>‹ Previous</button>
      <button type="button" class="btn-outline" data-nav="next" ${next ? '' : 'disabled'}>Next ›</button>
    </nav>`;
  el.onclick = e => {
    const nav = e.target.closest('[data-nav]');
    if (nav) return nav.dataset.nav === 'prev' ? onPrev() : onNext();
    const v = e.target.closest('.verse');
    if (v) onSelect(Number(v.dataset.verse));
  };
  el.onkeydown = e => {
    const v = e.target.closest('.verse');
    if (v && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onSelect(Number(v.dataset.verse)); }
  };
}

// The bar shown after a verse is tapped.
export function renderActionBar(el, { visible, highlighted, onAction }) {
  el.hidden = !visible;
  if (!visible) return;
  el.innerHTML = `
    <button type="button" class="action primary" data-action="explain">Explain</button>
    <button type="button" class="action" data-action="highlight">${highlighted ? 'Unhighlight' : 'Highlight'}</button>
    <button type="button" class="action" data-action="note">Note</button>
    <button type="button" class="action" data-action="copy">Copy</button>`;
  el.onclick = e => {
    const b = e.target.closest('[data-action]');
    if (b) onAction(b.dataset.action);
  };
}
