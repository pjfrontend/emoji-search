/**
 * Image fallback for emoji the device cannot draw: Twemoji SVGs (CC-BY 4.0).
 * Sources are tried in order, so one CDN being down or blocked is not fatal.
 * To self-host, copy the SVGs into /public/emoji/ and put './emoji/' first.
 */
export const EMOJI_IMAGE_SOURCES: readonly string[] = [
  'https://cdn.jsdelivr.net/gh/jdecked/twemoji@15.1.0/assets/svg/',
  'https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/svg/',
];

const ZWJ = '\u200d';
const VS16 = /\ufe0f/g;

/**
 * Twemoji file naming: lower-case hex code points joined by "-".
 * The VS16 selector is dropped unless the emoji is a ZWJ sequence (same rule as twemoji.parse).
 *   🇦🇬 -> 1f1e6-1f1ec      ❤️ -> 2764      🏳️‍🌈 -> 1f3f3-fe0f-200d-1f308
 */
export function emojiToFileName(emoji: string): string {
  const normalised = emoji.includes(ZWJ) ? emoji : emoji.replace(VS16, '');
  return Array.from(normalised, (ch) => (ch.codePointAt(0) as number).toString(16)).join('-');
}

/** Every URL worth trying for this emoji, best first. */
export function emojiImageUrls(emoji: string): string[] {
  const file = `${emojiToFileName(emoji)}.svg`;
  return EMOJI_IMAGE_SOURCES.map((base) => `${base}${file}`);
}
