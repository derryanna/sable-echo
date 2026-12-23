// sable-core 0.1.0. This is a copy: edit it in the sable-core repository, not here.
// Background pictures: is the address safe for CSS, and making a file small enough to live in the settings.

// No quotes, parentheses, backslashes, angle brackets or whitespace: the address goes into CSS url("…").
const HTTP_IMAGE = /^https?:\/\/[^\s"'()\\<>]+$/i;

/** A checker for one extension: returns the trimmed address when it is safe inside CSS url("…") and at most
 *  `maxLength` characters, else null. `types`: the picture kinds allowed as base64 data. */
export function createImageCheck({ maxLength, types = ['png', 'jpeg', 'webp'] }) {
  const dataImage = new RegExp(`^data:image/(?:${types.join('|')});base64,[A-Za-z0-9+/]+={0,2}$`);
  let last;
  return value => {
    if (typeof value !== 'string') return null;
    // One-entry memo: previews check the same (possibly large) picture on every slider tick.
    if (value === last) return value;
    const url = value.trim();
    if (!url || url.length > maxLength || !(dataImage.test(url) || HTTP_IMAGE.test(url))) return null;
    if (url === value) last = value;
    return url;
  };
}

/** Size that fits within max × max with the same aspect ratio; never upscales, never below 1 px. */
export function fitWithin(width, height, max = 1280) {
  const scale = Math.min(1, max / Math.max(width, height, 1));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

/** Draws a decoded picture on `canvas`, long side at most `maxSide`, and returns a JPEG data URL.
 *  JPEG has no transparency, so `fill` goes under the picture. */
export function downscaleImage(image, { canvas, fill, maxSide = 1280, quality = 0.82 }) {
  const { width, height } = fitWithin(image.naturalWidth || image.width, image.naturalHeight || image.height, maxSide);
  canvas.width = width; canvas.height = height;
  const context = canvas.getContext('2d');
  context.fillStyle = fill; context.fillRect(0, 0, width, height);
  context.imageSmoothingQuality = 'high';
  context.drawImage(image, 0, 0, width, height);
  return canvas.toDataURL('image/jpeg', quality);
}

/** Browser only: a picture file as a shrunk JPEG data URL. `steps` are [long side, quality] pairs, tried in order
 *  until the result has at most `maxLength` characters; null when none does. Rejects when the file is no picture. */
export async function encodeImageFile(file, { document = globalThis.document, fill, steps = [[1280, 0.82]], maxLength = Infinity }) {
  const bitmap = await document.defaultView.createImageBitmap(file);
  try {
    for (const [maxSide, quality] of steps) {
      const url = downscaleImage(bitmap, { canvas: document.createElement('canvas'), fill, maxSide, quality });
      if (url.length <= maxLength) return url;
    }
    return null;
  } finally { bitmap.close?.(); }
}
