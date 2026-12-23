// sable-core 0.2.0. This is a copy: edit it in the sable-core repository, not here.
// The theme file that Trackers and Echo share: { format: 'sable-theme', version: 1, visual }.

export const THEME_FORMAT = 'sable-theme';

const isObject = value => !!value && typeof value === 'object' && !Array.isArray(value);

/** Theme file text. The caller passes its already normalised visual settings. */
export function writeTheme(visual) {
  return `${JSON.stringify({ format: THEME_FORMAT, version: 1, visual }, null, 2)}\n`;
}

/** The visual settings in a theme file (a wrapped export or a bare object), or null when the text is not JSON or has
 *  none of the `keys` the extension knows. Nothing is cleaned or dropped here, so that each extension can still
 *  migrate old keys: the result must go through its own normaliser. */
export function readTheme(text, keys) {
  let data;
  const source = String(text ?? '');
  try { data = JSON.parse(source.charCodeAt(0) === 0xfeff ? source.slice(1) : source); } catch { return null; }
  const visual = isObject(data) && isObject(data.visual) ? data.visual : data;
  return isObject(visual) && keys.some(key => Object.hasOwn(visual, key)) ? visual : null;
}
