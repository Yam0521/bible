import { toast } from './dom.js';

export function renderSettings(el, { fontSize, onFontSize, onExport, onImport }) {
  el.innerHTML = `
    <h2 class="group-label">Reading</h2>
    <div class="card">
      <label for="font-size" class="setting-label">Text size <span class="muted" id="font-size-value">${fontSize}px</span></label>
      <input type="range" id="font-size" min="14" max="26" step="1" value="${fontSize}">
      <p class="font-preview" id="font-preview" style="font-size:${fontSize}px">In the beginning was the Word.</p>
    </div>
    <h2 class="group-label">Backup</h2>
    <div class="card backup">
      <p class="hint">Your notes and highlights are saved on this device only. Export a backup now and then, and import it on a new phone.</p>
      <button type="button" class="btn-primary" id="export-notes">Export notes</button>
      <label class="btn-secondary file-btn">Import notes<input type="file" id="import-notes" accept="application/json,.json"></label>
    </div>
    <h2 class="group-label">About</h2>
    <p class="hint">Bible texts: KJV, BSB and ASV (public domain). Commentary: Matthew Henry (public domain). Precept Austin, Grace to You, Desiring God and Bible Gateway are linked, not copied.</p>`;
  const range = el.querySelector('#font-size');
  range.oninput = () => {
    el.querySelector('#font-size-value').textContent = `${range.value}px`;
    el.querySelector('#font-preview').style.fontSize = `${range.value}px`;
    onFontSize(Number(range.value));
  };
  el.querySelector('#export-notes').onclick = onExport;
  el.querySelector('#import-notes').onchange = async e => {
    const file = e.target.files[0];
    if (file) onImport(await file.text());
    e.target.value = '';
  };
}

export function install(app) {
  app.screens.settings = () => app.openScreen('settings', {
    title: 'Settings',
    render: body => renderSettings(body, {
      fontSize: app.state.get().fontSize,
      onFontSize: size => { app.state.update({ fontSize: size }); document.documentElement.style.setProperty('--verse-size', `${size}px`); },
      onExport: () => {
        const blob = new Blob([app.notes.exportJson()], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `bible-notes-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      },
      onImport: json => {
        try {
          const { added, updated } = app.notes.importJson(json);
          toast(`Imported: ${added} new, ${updated} updated`);
          app.drawReader();
        } catch (err) {
          toast(err.message);
        }
      },
    }),
  });
}
