// sable-core 0.2.0. This is a copy: edit it in the sable-core repository, not here.
// Is a copied-in core still exactly what was copied? Every extension's tests ask this.
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

export const LIST = 'core.json';

/** Fingerprint of a text file. Windows line ends do not count: git may add them on checkout. */
export const fingerprint = text => createHash('sha256').update(text.replaceAll('\r\n', '\n')).digest('hex');

/** The list of a copy ({ version, files: { path: fingerprint } }), or null when there is no copy in `folder`. */
export async function readList(folder) {
  let text;
  try { text = await readFile(join(folder, LIST), 'utf8'); } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
  return JSON.parse(text);
}

/** What is wrong with the copy in `folder`, one line per file; an empty list means it is untouched. */
export async function checkCopy(folder) {
  const list = await readList(folder);
  if (!list) return [`${LIST} is missing`];
  const problems = [];
  for (const [path, expected] of Object.entries(list.files)) {
    let text = null;
    try { text = await readFile(join(folder, path), 'utf8'); } catch { /* reported below */ }
    if (text === null) problems.push(`${path} is missing`);
    else if (fingerprint(text) !== expected) problems.push(`${path} was edited here; edit it in sable-core and copy again`);
  }
  for (const entry of await readdir(folder, { recursive: true, withFileTypes: true })) {
    if (entry.isDirectory()) continue;
    const path = join(entry.parentPath ?? entry.path, entry.name).slice(join(folder, '/').length).replaceAll('\\', '/');
    if (path !== LIST && !Object.hasOwn(list.files, path)) problems.push(`${path} does not belong to the core`);
  }
  return problems;
}
