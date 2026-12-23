// sable-core 0.2.0. This is a copy: edit it in the sable-core repository, not here.
// Giving the user a file or a text.

/** Offers a download. `content`: text or a Blob. */
export function downloadFile(document, name, content, { type = 'application/json' } = {}) {
  const win = document.defaultView ?? globalThis;
  const blob = typeof content === 'string' ? new win.Blob([content], { type }) : content;
  const url = win.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url; link.download = name; link.hidden = true;
  document.body.append(link); link.click(); link.remove();
  // Late enough for a slow phone to have started the download.
  win.setTimeout(() => win.URL.revokeObjectURL(url), 5000);
}

/** Puts a text on the clipboard. False when the browser cannot or refuses (plain http, no permission). */
export async function copyText(win, text) {
  try { await win.navigator.clipboard.writeText(text); return true; } catch { return false; }
}
