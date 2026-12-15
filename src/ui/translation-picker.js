import { STORED, ONLINE, bibleGatewayUrl } from '../translations.js';
import { esc, ICONS } from './dom.js';

export function renderTranslationPicker(el, { current, bookId, chapter, onPick }) {
  el.innerHTML = `
    <h2 class="group-label">In the app · free · offline</h2>
    <div class="list-card">
      ${STORED.map(t => `
        <button type="button" class="list-row ${t.id === current ? 'current' : ''}" data-id="${t.id}" ${t.id === current ? 'aria-current="true"' : ''}>
          <span class="abbr">${t.abbr}</span>
          <span class="grow">${esc(t.name)}${t.note ? `<br><span class="muted">${esc(t.note)}</span>` : ''}</span>
          ${t.id === current ? ICONS.check : ''}
        </button>`).join('')}
    </div>
    <h2 class="group-label">Open online · Bible Gateway</h2>
    <div class="list-card">
      ${ONLINE.map(t => `
        <a class="list-row" href="${bibleGatewayUrl(t.abbr, bookId, chapter)}" target="_blank" rel="noopener">
          <span class="abbr plain">${t.abbr}</span>
          <span class="grow">${esc(t.name)}</span>
          ${ICONS.external}
        </a>`).join('')}
    </div>
    <p class="hint">These open the same chapter on the Bible Gateway website and need internet.</p>`;
  el.onclick = e => {
    const b = e.target.closest('button[data-id]');
    if (b) onPick(b.dataset.id);
  };
}

export function install(app) {
  const { state, openScreen, closeScreen, ui } = app;
  // target: 'main' (the reading translation) or 'compare' (the right-hand compare column)
  app.openTranslations = (target = 'main') => {
    const s = state.get();
    const current = target === 'compare' ? (s.compareWith || 'bsb') : s.translation;
    openScreen('translations', {
      title: 'Translation',
      aside: `${app.bookName(s.bookId)} ${s.chapter}`,
      render: body => renderTranslationPicker(body, {
        current, bookId: s.bookId, chapter: s.chapter,
        onPick: id => {
          state.update(target === 'compare' ? { compareWith: id } : { translation: id });
          closeScreen();
          app.showChapter();
        },
      }),
    });
  };
  document.getElementById('translation-btn').onclick = () => app.openTranslations('main');
  ui.translationTarget = 'main';
}
