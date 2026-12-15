import { alignVerses, getTranslation } from '../translations.js';
import { getBook } from '../books.js';
import { esc, ICONS } from './dom.js';

export function renderCompare(el, { left, right, leftId, rightId, bookId, chapter, selectedVerse, hasPrev = true, hasNext = true, onPickLeft, onPickRight, onSelect, onPrev, onNext }) {
  const l = getTranslation(leftId), r = getTranslation(rightId);
  el.innerHTML = `
    <h1 class="chapter-title">${esc(getBook(bookId).name)} ${chapter}</h1>
    <div class="compare">
      <div class="compare-row compare-head">
        <span></span>
        <button type="button" class="btn-outline tr-btn" data-side="left"><b>${l.abbr}</b> <span class="muted">${esc(l.name)}</span> ${ICONS.down}</button>
        <button type="button" class="btn-outline tr-btn" data-side="right"><b>${r.abbr}</b> <span class="muted">${esc(r.name)}</span> ${ICONS.down}</button>
      </div>
      ${alignVerses(left, right).map(v => `
        <div class="compare-row verse-row ${v.n === selectedVerse ? 'selected' : ''}" data-verse="${v.n}" tabindex="0" role="button">
          <span class="num">${v.n}</span>
          <p>${esc(v.left)}</p>
          <p>${esc(v.right)}</p>
        </div>`).join('')}
    </div>
    <div class="compare-foot">
      <p class="muted">Verses line up row by row. Tap a verse to open its explanation.</p>
      <span class="spacer"></span>
      <button type="button" class="btn-outline" data-nav="prev" ${hasPrev ? '' : 'disabled'}>‹ Previous</button>
      <button type="button" class="btn-outline" data-nav="next" ${hasNext ? '' : 'disabled'}>Next ›</button>
    </div>`;
  el.onclick = e => {
    const side = e.target.closest('[data-side]');
    if (side) return side.dataset.side === 'left' ? onPickLeft() : onPickRight();
    const nav = e.target.closest('[data-nav]');
    if (nav) return nav.dataset.nav === 'prev' ? onPrev() : onNext();
    const row = e.target.closest('.verse-row');
    if (row) onSelect(Number(row.dataset.verse));
  };
  el.onkeydown = e => {
    const row = e.target.closest('.verse-row');
    if (row && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onSelect(Number(row.dataset.verse)); }
  };
}
