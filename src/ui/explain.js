import { esc, ICONS } from './dom.js';

// The explanation for one verse: Matthew Henry, three teaching websites, and the reader's notes.
// henry: { status: 'loading' | 'ok' | 'none' | 'unavailable', html?, rangeLabel? }
// sources: [{ id, name, sub, url, indexUrl? }]  (url null = no comment for this verse)
export function renderExplain(el, { refText, verseText, translation, henry, sources, noteText, pinVerse, onClose, onSummarize, onNoteChange }) {
  el.innerHTML = `
    ${pinVerse ? '' : `
    <div class="explain-head">
      <div><div class="eyebrow">Explanation</div><h2>${esc(refText)}</h2></div>
      <button type="button" class="icon-btn" data-close aria-label="Close explanation">${ICONS.close}</button>
    </div>`}
    ${pinVerse ? `<div class="pinned"><p class="verse selected">${esc(verseText)}</p></div>` : ''}
    <div class="explain-body">
      <section class="card henry">${henryCard(henry)}</section>
      <section class="card sources">
        ${sources.map(s => `
          <div class="source-row">
            <div class="grow">
              <h3>${esc(s.name)}</h3>
              <div class="sub">${s.url ? esc(s.sub) : 'No comment for this verse'}${s.indexUrl ? ` · <a href="${esc(s.indexUrl)}" target="_blank" rel="noopener">All books</a>` : ''}</div>
            </div>
            ${s.url ? `
              <a class="btn-secondary" href="${esc(s.url)}" target="_blank" rel="noopener">Open</a>
              <button type="button" class="btn-primary" data-summarize="${s.id}" aria-label="Summarize ${esc(s.name)} in Claude"><span class="long">Summarize in Claude</span><span class="short">Summarize</span></button>` : ''}
          </div>`).join('')}
      </section>
      <p class="hint">Summarize opens your phone's Share menu. Choose Claude to get a simple summary.</p>
      <section class="card notes">
        <label for="verse-note"><h3>My notes</h3></label>
        <textarea id="verse-note" placeholder="Write your thoughts on this verse…">${esc(noteText)}</textarea>
      </section>
    </div>`;
  el.querySelector('[data-close]')?.addEventListener('click', onClose);
  el.querySelectorAll('[data-summarize]').forEach(b =>
    b.addEventListener('click', () => onSummarize(sources.find(s => s.id === b.dataset.summarize))));
  wireHenry(el);
  const note = el.querySelector('#verse-note');
  let timer;
  const flush = () => { clearTimeout(timer); onNoteChange(note.value); };
  note.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(flush, 400); });
  note.addEventListener('blur', flush);
  el.flushNote = flush;
}

// Replace only the Matthew Henry card, so the note box (and the keyboard) stay as they are.
export function updateHenry(el, henry) {
  const card = el.querySelector('.henry');
  if (!card) return;
  card.innerHTML = henryCard(henry);
  wireHenry(el);
}

function wireHenry(el) {
  const more = el.querySelector('[data-more]');
  more?.addEventListener('click', () => { el.querySelector('.henry-text').classList.add('open'); more.remove(); });
}

function henryCard(henry) {
  return `<div class="card-head"><h3>Matthew Henry</h3><span class="muted">${henry.rangeLabel ? esc(henry.rangeLabel) : 'Commentary'}</span></div>
    ${henryBody(henry)}`;
}

function henryBody(henry) {
  if (henry.status === 'loading') return '<p class="muted">Loading…</p>';
  if (henry.status === 'none') return '<p class="henry-text">No Matthew Henry comment for this verse.</p>';
  if (henry.status === 'unavailable') return '<p class="henry-text">Connect to the internet once to load Matthew Henry for this chapter. After that it works offline.</p>';
  const long = henry.html.length > 450;
  return `<div class="henry-text ${long ? '' : 'open'}">${henry.html}</div>${long ? '<button type="button" class="link-btn" data-more>Read more</button>' : ''}`;
}

import { formatReference } from '../reference.js';
import { preceptAustinUrl, preceptAustinIndexUrl, gtyUrl, desiringGodUrl, summarizePrompt } from '../links.js';
import { shareOrCopy } from '../share.js';
import { toast } from './dom.js';
import { getBook } from '../books.js';

export function install(app) {
  const { state, ui } = app;
  let overrides = {};
  fetch('data/pa-overrides.json').then(r => r.json()).then(o => { overrides = o; }).catch(() => {});
  const panel = document.getElementById('explain-panel');
  ui.explainOpen = false;

  const noteKey = () => { const s = state.get(); return `${s.bookId}:${s.chapter}:${ui.selectedVerse}`; };

  let drawId = 0;
  async function draw(target, pinVerse) {
    const id = String(++drawId);
    const s = state.get();
    const v = ui.selectedVerse;
    if (v == null) return;
    const refText = formatReference({ bookId: s.bookId, chapter: s.chapter, verseStart: v, verseEnd: v });
    const sources = [
      { id: 'pa', name: 'Precept Austin', sub: 'Verse-by-verse comments',
        url: preceptAustinUrl(s.bookId, s.chapter, v, overrides), indexUrl: preceptAustinIndexUrl(s.bookId) },
      { id: 'gty', name: 'Grace to You', sub: 'John MacArthur sermons', url: gtyUrl(s.bookId, s.chapter) },
      { id: 'dg', name: 'Desiring God', sub: `John Piper · ${getBook(s.bookId).name} ${s.chapter}`, url: desiringGodUrl(s.bookId, s.chapter) },
    ];
    const props = {
      refText, pinVerse, translation: s.translation.toUpperCase(), verseText: ui.verses[v - 1] || '',
      sources, noteText: app.getNote(noteKey()),
      onClose: close,
      onSummarize: async src => {
        const result = await shareOrCopy({ text: summarizePrompt(src.name, refText, src.url) });
        if (result === 'copied') toast('Copied, paste it into Claude');
        if (result === 'failed') toast('Could not share or copy on this device');
      },
      onNoteChange: text => { app.setNote(noteKey(), text); },
    };
    renderExplain(target, { ...props, henry: { status: 'loading' } });
    target.dataset.explain = id;
    app.flushNote = () => target.flushNote?.();
    const henry = await app.henryFor(s.bookId, s.chapter, v);
    // Only update if this explanation is still the one on screen.
    if (target.dataset.explain !== id) return;
    if (target === panel ? !ui.explainOpen : ui.screen !== 'explain') return;
    updateHenry(target, henry);
  }

  function open() {
    if (ui.selectedVerse == null) return;
    if (app.isTablet()) {
      ui.explainOpen = true;
      panel.hidden = false;
      draw(panel, false);
      app.drawReader();
    } else {
      const s = state.get();
      app.openScreen('explain', {
        title: formatReference({ bookId: s.bookId, chapter: s.chapter, verseStart: ui.selectedVerse, verseEnd: ui.selectedVerse }),
        aside: s.translation.toUpperCase(), surface: true,
        render: body => draw(body, true),
      });
    }
  }

  function close() {
    panel.flushNote?.();
    panel.dataset.explain = '';
    ui.explainOpen = false;
    panel.hidden = true;
    app.drawReader();
  }

  app.actions.explain = open;
  const previous = app.onVerseChange;
  app.onVerseChange = () => {
    previous?.();
    if (!ui.explainOpen) return;
    if (ui.selectedVerse == null || ui.mode === 'compare') close();
    else draw(panel, false);
  };
}
