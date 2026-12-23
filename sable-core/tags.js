// sable-core 0.2.0. This is a copy: edit it in the sable-core repository, not here.
// Helper blocks that presets and the Sable extensions put into a reply: the story goes on without them.

/** Names of the blocks every extension leaves out. An extension adds its own on top. */
export const HELPER_TAGS = Object.freeze(['plan', 'think', 'thinking', 'checklist', 'details', 'blocks', 'sable_secrets', 'sable_state']);

/** The text without these blocks, tags and contents. `unclosed`: a block that is never closed takes the rest of the text. */
export function removeBlocks(text, tags = HELPER_TAGS, { to = '', unclosed = false } = {}) {
  const names = tags.join('|');
  const result = String(text ?? '').replace(new RegExp(`<(${names})\\b[^>]*>[\\s\\S]*?<\\/\\1\\s*>`, 'gi'), to);
  return unclosed ? result.replace(new RegExp(`<(?:${names})\\b[^>]*>[\\s\\S]*$`, 'i'), to) : result;
}
