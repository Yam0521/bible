// Notes and highlights, saved on this device, with export/import for backups.
import { formatReference } from './reference.js';

const KEY = 'bible.notes.v1';
const FORMAT = 'bible-app-notes';

const parseKey = key => { const [bookId, chapter, verse] = key.split(':').map(Number); return { bookId, chapter, verse }; };
const order = key => { const k = parseKey(key); return k.bookId * 1e6 + k.chapter * 1e3 + k.verse; };

const KEY_RE = /^\d+:\d+:\d+$/;
const validNote = n => n && typeof n === 'object' && typeof n.text === 'string' && n.text.trim() !== '';
const validHighlight = h => h && typeof h === 'object' && !Array.isArray(h);

function clean(d) {
  const out = { notes: {}, highlights: {} };
  for (const [k, n] of Object.entries(d.notes || {})) if (KEY_RE.test(k) && validNote(n)) out.notes[k] = n;
  for (const [k, h] of Object.entries(d.highlights || {})) if (KEY_RE.test(k) && validHighlight(h)) out.highlights[k] = h;
  return out;
}

export function createNotesStore(storage, now = () => Date.now()) {
  let data = { notes: {}, highlights: {} };
  try {
    const saved = JSON.parse(storage.getItem(KEY) || 'null');
    if (saved?.notes && saved?.highlights) data = clean(saved);
  } catch { /* start empty */ }

  const save = () => { try { storage.setItem(KEY, JSON.stringify(data)); } catch { /* memory only */ } };

  return {
    getNote: key => data.notes[key]?.text ?? '',
    setNote(key, text) {
      const clean = String(text ?? '');
      if (!clean.trim()) delete data.notes[key];
      else if (data.notes[key]?.text !== clean) data.notes[key] = { text: clean, updated: now() };
      save();
    },
    isHighlighted: key => Boolean(data.highlights[key]),
    toggleHighlight(key) {
      if (data.highlights[key]) delete data.highlights[key];
      else data.highlights[key] = { updated: now() };
      save();
    },
    listNotes() {
      return Object.entries(data.notes)
        .sort(([a], [b]) => order(a) - order(b))
        .map(([key, n]) => {
          const k = parseKey(key);
          return { key, ...k, ref: formatReference({ bookId: k.bookId, chapter: k.chapter, verseStart: k.verse, verseEnd: k.verse }), text: n.text, updated: n.updated };
        });
    },
    exportJson: () => JSON.stringify({ format: FORMAT, version: 1, exported: new Date(now()).toISOString(), ...data }, null, 1),
    importJson(json) {
      let incoming;
      try { incoming = JSON.parse(json); } catch { incoming = null; }
      if (incoming?.format !== FORMAT || typeof incoming.notes !== 'object' || typeof incoming.highlights !== 'object') {
        throw new Error('Not a Bible app backup');
      }
      let added = 0, updated = 0;
      const valid = { notes: validNote, highlights: validHighlight };
      for (const [kind, items] of [['notes', incoming.notes], ['highlights', incoming.highlights]]) {
        for (const [key, item] of Object.entries(items || {})) {
          if (!KEY_RE.test(key) || !valid[kind](item)) continue;
          const mine = data[kind][key];
          if (!mine) { data[kind][key] = item; added++; }
          else if ((item.updated ?? 0) > (mine.updated ?? 0) && JSON.stringify(item) !== JSON.stringify(mine)) { data[kind][key] = item; updated++; }
        }
      }
      save();
      return { added, updated };
    },
  };
}
