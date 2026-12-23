// sable-core 0.2.0. This is a copy: edit it in the sable-core repository, not here.
// An API key belongs to the address it was typed for.

/** The host of an address, '' when it has none. `base`: what a relative address is relative to. */
export function hostName(address, base) {
  try { return address ? new URL(address, base).host : ''; } catch { return ''; }
}

/**
 * The key to keep after a change of settings. `previous` and `next`: { host, key }.
 * '' when the address moved to another host and the key is still the old one, so the new host never gets it.
 */
export const keyAfterMove = (previous, next) => (previous.host && previous.host !== next.host && next.key === previous.key ? '' : next.key);
