import { getBook } from './books.js';
import { stepChapter } from './navigation.js';
import { parseReference, formatReference } from './reference.js';
import { createBible } from './bible.js';
import { createState } from './state.js';
import { ICONS, $, toast } from './ui/dom.js';
import { renderReader, renderActionBar } from './ui/reader.js';
import { renderPicker } from './ui/picker.js';
import { renderCompare } from './ui/compare.js';
import { install as installTranslations } from './ui/translation-picker.js';
import { install as installExplain } from './ui/explain.js';
import { createHenry } from './henry.js';
import { createNotesStore } from './notes.js';
import { install as installNotesList } from './ui/notes-list.js';
import { install as installSettings } from './ui/settings.js';
import { install as installSearch } from './ui/search.js';

const bible = createBible();
const state = createState(window.localStorage);
const ui = { mode: 'read', compareVerses: [], selectedVerse: null, verses: [], pickerTestament: null, pickerOpenBook: null, screen: null };

// Replace icon placeholders (<span class="i-name">) with inline SVG.
function paintIcons(root = document) {
  for (const [name, svg] of Object.entries(ICONS)) {
    root.querySelectorAll(`.i-${name}`).forEach(el => { el.outerHTML = svg; });
  }
}

const isTablet = () => window.matchMedia('(min-width: 900px)').matches;
const abbr = id => id.toUpperCase();

async function showChapter() {
  const s = state.get();
  document.documentElement.style.setProperty('--verse-size', `${s.fontSize}px`);
  $('#passage-label').textContent = `${getBook(s.bookId).name} ${s.chapter}`;
  $('#translation-label').textContent = abbr(s.translation);
  try {
    ui.verses = await bible.loadChapter(s.translation, s.bookId, s.chapter);
  } catch {
    if (s.translation !== 'kjv') {
      toast(`${abbr(s.translation)} couldn’t load here, so showing the KJV`);
      state.update({ translation: 'kjv' });
      return showChapter();
    }
    ui.verses = [];
    $('#reader').innerHTML = '<p class="muted">This chapter couldn’t be loaded. Connect to the internet once and try again.</p>';
    return;
  }
  try {
    ui.compareVerses = ui.mode === 'compare' ? await bible.loadChapter(s.compareWith || 'bsb', s.bookId, s.chapter) : [];
  } catch {
    ui.compareVerses = [];
    toast('The second translation couldn’t load here');
  }
  drawReader();
}

function drawReader() {
  const s = state.get();
  document.querySelectorAll('#view-switch [data-mode]').forEach(b =>
    b.setAttribute('aria-pressed', String(b.dataset.mode === ui.mode)));
  if (ui.mode === 'compare') {
    $('#action-bar').hidden = true;
    $('#explain-panel').hidden = true;
    ui.explainOpen = false;
    return renderCompare($('#reader'), {
      left: ui.verses, right: ui.compareVerses, leftId: s.translation, rightId: s.compareWith || 'bsb',
      bookId: s.bookId, chapter: s.chapter, selectedVerse: ui.selectedVerse,
      onPickLeft: () => app.openTranslations('main'),
      onPickRight: () => app.openTranslations('compare'),
      onSelect: v => { setMode('read'); selectVerse(v); app.actions.explain?.(); },
      hasPrev: !!stepChapter(s.bookId, s.chapter, -1), hasNext: !!stepChapter(s.bookId, s.chapter, 1),
      onPrev: () => step(-1), onNext: () => step(1),
    });
  }
  renderReader($('#reader'), {
    verses: ui.verses, bookId: s.bookId, chapter: s.chapter, selectedVerse: ui.selectedVerse,
    highlighted: app.isHighlighted,
    onSelect: v => selectVerse(ui.selectedVerse === v ? null : v),
    onPrev: () => step(-1),
    onNext: () => step(1),
  });
  renderActionBar($('#action-bar'), {
    visible: ui.selectedVerse != null && !ui.screen,
    highlighted: ui.selectedVerse != null && app.isHighlighted(ui.selectedVerse),
    onAction: action => app.actions[action]?.(),
  });
}

function setMode(mode) {
  if (mode === ui.mode) return;
  ui.mode = mode;
  document.body.classList.toggle('comparing', mode === 'compare');
  showChapter();
}

function selectVerse(v) {
  ui.selectedVerse = v;
  drawReader();
  app.onVerseChange?.();
}

export function goTo(bookId, chapter, verse = null) {
  state.update({ bookId, chapter });
  ui.selectedVerse = verse;
  $('#reader').scrollTop = 0;
  return showChapter().then(() => {
    if (verse) $(`.verse[data-verse="${verse}"]`)?.scrollIntoView({ block: 'center' });
    app.onVerseChange?.();
  });
}

function step(dir) {
  const { bookId, chapter } = state.get();
  const next = stepChapter(bookId, chapter, dir);
  if (next) goTo(next.bookId, next.chapter);
}

// Full-screen views (side sheets on the tablet).
function openScreen(name, { title, aside = '', surface = false, render }) {
  app.flushNote?.();
  if (!ui.screen) history.pushState({ screen: true }, '');
  ui.screen = name;
  const el = $('#screen');
  $('#screen-body').dataset.explain = '';
  el.hidden = false;
  el.classList.toggle('surface', surface);
  $('#screen-title').textContent = title;
  $('#screen-aside').textContent = aside;
  render($('#screen-body'));
  paintIcons(el);
  document.querySelectorAll('.tabs [data-go]').forEach(b =>
    b.toggleAttribute('aria-current', b.dataset.go === name));
  drawReader();
}

// The Android Back button closes an open screen (popstate). Closing with X just clears the history mark.
function closeScreen() {
  if (!ui.screen) return;
  hideScreen();
  if (history.state?.screen) history.replaceState(null, '');
}

function hideScreen() {
  app.flushNote?.();
  $('#screen-body').dataset.explain = '';
  ui.screen = null;
  $('#screen').hidden = true;
  document.querySelectorAll('.tabs [data-go]').forEach(b =>
    b.toggleAttribute('aria-current', b.dataset.go === 'read'));
  drawReader();
}

function openPicker() {
  const s = state.get();
  ui.pickerTestament = getBook(s.bookId).testament;
  ui.pickerOpenBook = s.bookId;
  const draw = body => renderPicker(body, {
    testament: ui.pickerTestament, openBookId: ui.pickerOpenBook,
    currentBookId: s.bookId, currentChapter: s.chapter,
    onTestament: t => { ui.pickerTestament = t; ui.pickerOpenBook = null; draw(body); },
    onOpenBook: id => { ui.pickerOpenBook = id; draw(body); body.querySelector('.book-row.open')?.scrollIntoView({ block: 'start' }); },
    onChoose: (b, c) => { closeScreen(); goTo(b, c); },
  });
  openScreen('books', { title: 'Choose a passage', render: draw });
  $('#screen-body .book-row.open')?.scrollIntoView({ block: 'start' });
}

// Extension points filled in by later features.
export const app = {
  state, bible, ui, setMode, bookName: id => getBook(id).name, openScreen, closeScreen, goTo, drawReader, showChapter, isTablet,
  notes: createNotesStore(window.localStorage),
  verseKey: v => { const s = state.get(); return `${s.bookId}:${s.chapter}:${v}`; },
  isHighlighted: v => app.notes.isHighlighted(app.verseKey(v)),
  getNote: key => app.notes.getNote(key),
  setNote: (key, text) => app.notes.setNote(key, text),
  henryFor: createHenry().henryFor,
  onVerseChange: null,
  screens: { read: closeScreen },
  actions: {
    highlight: () => { app.notes.toggleHighlight(app.verseKey(ui.selectedVerse)); drawReader(); },
    note: async () => {
      await app.actions.explain();
      setTimeout(() => document.getElementById('verse-note')?.focus(), 50);
    },
    copy: async () => {
      const s = state.get();
      const v = ui.selectedVerse;
      const ref = formatReference({ bookId: s.bookId, chapter: s.chapter, verseStart: v, verseEnd: v });
      const text = `${ui.verses[v - 1]} — ${ref} ${abbr(s.translation)}`;
      try { await navigator.clipboard.writeText(text); toast('Verse copied'); }
      catch { toast('Could not copy on this device'); }
    },
  },
};

function start() {
  installTranslations(app);
  installExplain(app);
  installNotesList(app);
  installSettings(app);
  installSearch(app);
  paintIcons();
  $('#view-switch').hidden = false;
  $('#view-switch').onclick = e => { const b = e.target.closest('[data-mode]'); if (b) setMode(b.dataset.mode); };
  window.matchMedia('(min-width: 900px)').addEventListener('change', e => { if (!e.matches) setMode('read'); });
  $('#passage-btn').onclick = openPicker;
  $('#screen-close').onclick = closeScreen;
  document.addEventListener('click', e => {
    const go = e.target.closest('[data-go]');
    if (go) app.screens[go.dataset.go]?.();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && ui.screen) closeScreen(); });
  window.addEventListener('popstate', () => { if (ui.screen) hideScreen(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') app.flushNote?.(); });
  window.addEventListener('pagehide', () => app.flushNote?.());

  const ref = parseReference(new URLSearchParams(location.search).get('ref') || '');
  if (ref) goTo(ref.bookId, ref.chapter, ref.verseStart ?? null);
  else showChapter();
}

start();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => { /* offline support unavailable */ });
}
