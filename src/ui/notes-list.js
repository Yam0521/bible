import { esc } from './dom.js';
import { getBook } from '../books.js';

export function renderNotesList(el, { notes, onOpen }) {
  if (!notes.length) {
    el.innerHTML = '<p class="empty">No notes yet. Tap a verse, then <b>Note</b>, to write one.</p>';
    return;
  }
  const groups = new Map();
  for (const n of notes) {
    if (!groups.has(n.bookId)) groups.set(n.bookId, []);
    groups.get(n.bookId).push(n);
  }
  el.innerHTML = [...groups].map(([bookId, items]) => `
    <h2 class="group-label">${esc(getBook(bookId).name)}</h2>
    <div class="list-card">
      ${items.map(n => `
        <button type="button" class="list-row note-row" data-key="${esc(n.key)}">
          <span class="grow"><b>${esc(n.ref)}</b><span class="note-text">${esc(n.text)}</span></span>
        </button>`).join('')}
    </div>`).join('');
  el.onclick = e => {
    const row = e.target.closest('[data-key]');
    if (row) onOpen(notes.find(n => n.key === row.dataset.key));
  };
}

export function install(app) {
  app.screens.notes = () => app.openScreen('notes', {
    title: 'My notes',
    render: body => renderNotesList(body, {
      notes: app.notes.listNotes(),
      onOpen: n => { app.closeScreen(); app.goTo(n.bookId, n.chapter, n.verse).then(() => app.actions.explain()); },
    }),
  });
}
