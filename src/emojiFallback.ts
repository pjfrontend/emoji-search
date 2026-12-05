/**
 * Last-resort text for an emoji that can be neither drawn natively nor fetched as an image
 * (offline, CDNs blocked, or an emoji newer than the image set).
 * It is always readable and never a broken glyph.
 */

const REGIONAL_INDICATOR_A = 0x1f1e6;
const REGIONAL_INDICATOR_Z = 0x1f1ff;
const BLACK_FLAG = 0x1f3f4;
const TAG_BASE = 0xe0000;
const TAG_CANCEL = 0xe007f;

const codePoints = (s: string) => Array.from(s, (ch) => ch.codePointAt(0) as number);

/** 🇦🇬 -> "AG", 🏴󠁧󠁢󠁥󠁮󠁧󠁿 -> "GB-ENG", anything else -> undefined */
export function flagCode(emoji: string): string | undefined {
  const cps = codePoints(emoji);

  const isRegionalPair =
    cps.length === 2 &&
    cps.every((cp) => cp >= REGIONAL_INDICATOR_A && cp <= REGIONAL_INDICATOR_Z);
  if (isRegionalPair) {
    return cps.map((cp) => String.fromCharCode(65 + cp - REGIONAL_INDICATOR_A)).join('');
  }

  const isTagFlag = cps[0] === BLACK_FLAG && cps.length > 2 && cps[cps.length - 1] === TAG_CANCEL;
  if (isTagFlag) {
    const letters = cps
      .slice(1, -1)
      .map((cp) => String.fromCharCode(cp - TAG_BASE))
      .join('')
      .toUpperCase();
    return letters.length > 2 ? `${letters.slice(0, 2)}-${letters.slice(2)}` : letters;
  }

  return undefined;
}

/** Flags show their code; everything else shows its name, or the emoji itself if it has none. */
export function fallbackLabel(emoji: string, name?: string): string {
  return flagCode(emoji) ?? name ?? emoji;
}
