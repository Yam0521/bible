// Opens Android's Share menu (where the Claude app appears); falls back to copying.
// fallbackCopy(text) -> boolean is used when the clipboard API is blocked.
export async function shareOrCopy({ text }, nav = globalThis.navigator, fallbackCopy = legacyCopy) {
  if (nav?.share) {
    try {
      await nav.share({ text });
      return 'shared';
    } catch { /* closed or failed: copy instead */ }
  }
  try {
    await nav.clipboard.writeText(text);
    return 'copied';
  } catch {
    return fallbackCopy(text) ? 'copied' : 'failed';
  }
}

function legacyCopy(text) {
  if (typeof document === 'undefined') return false;
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
  document.body.append(area);
  area.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { ok = false; }
  area.remove();
  return ok;
}
