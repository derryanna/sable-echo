// sable-core 0.1.0. This is a copy: edit it in the sable-core repository, not here.
// Which text colour can be read on a background.

/** [r, g, b] (0–255) from '#rrggbb', or null. */
export function hexToRgb(hex) {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(String(hex ?? ''));
  return match ? match.slice(1).map(part => parseInt(part, 16)) : null;
}

/** WCAG 2 relative luminance of '#rrggbb', 0 black … 1 white. Anything that is not a colour counts as black. */
export function luminance(hex) {
  const [r, g, b] = (hexToRgb(hex) ?? [0, 0, 0]).map(value => {
    const channel = value / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Text colour for a background: `dark` or `light`. Without `cut` it is the one with the higher WCAG contrast
 *  against pure black and white; with `cut`, dark is used above that luminance. */
export function inkFor(hex, { dark = '0,0,0', light = '255,255,255', cut } = {}) {
  const value = luminance(hex);
  const useDark = cut === undefined ? (value + 0.05) / 0.05 >= 1.05 / (value + 0.05) : value > cut;
  return useDark ? dark : light;
}
