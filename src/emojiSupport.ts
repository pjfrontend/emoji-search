/**
 * Works out whether *this device* can really draw a given emoji.
 *
 * Why this exists: platforms fail in different, silent ways.
 *  - Windows has no country-flag glyphs, so 🇦🇬 shows up as the letters "AG".
 *  - Windows also draws England/Scotland/Wales (🏴 + tag characters) as a plain black flag.
 *  - Older OS versions draw ZWJ sequences / skin tones as several glyphs side by side,
 *    and brand-new emoji as an empty "tofu" box.
 *
 * None of those throw, and CSS cannot see them, so we ask a <canvas> how the string
 * is drawn and compare it with how its parts are drawn. When in doubt (no canvas, a
 * probe that throws, ...) we answer "not supported", because the caller's fallback
 * (an image) is correct on every device, whereas trusting a broken glyph is not.
 *
 * Known limit: a lone emoji from before Unicode 11 that the emoji font lacks, but a plain
 * text font happens to cover, is accepted as drawn (it is recognisable, just monochrome).
 */

/** Keep in sync with `--emoji-font` in index.css (a test enforces this). */
export const EMOJI_FONT_STACK =
  "'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', 'Twemoji Mozilla', sans-serif";

/** Draws and measures text, whatever is behind it (a canvas in the browser). */
export interface GlyphProbe {
  /** Advance width of `text` in px. */
  width(text: string): number;
  /** Fingerprint of the pixels `text` is drawn as. Equal strings = identical drawing. */
  ink(text: string): string;
  /** Is `text` drawn in colour? (Colour emoji are; text-font stand-ins and tofu are not.) */
  colorful(text: string): boolean;
}

/** `since` is the emoji's Unicode version from the data, e.g. "E15.0". */
export type SupportDetector = (emoji: string, since?: string) => boolean;

const FONT_PX = 32;
const CANVAS_PX = 64;
/** A code point that no font covers, so it always draws as the platform's "missing glyph". */
const MISSING_GLYPH = '\u{10FFFF}';
/** A joined glyph must be clearly narrower than its parts drawn side by side. */
const SPLIT_RATIO = 0.8;
/** ...and about as wide as a single emoji, never a row of several glyphs. */
const SINGLE_GLYPH_RATIO = 1.25;
/** Length of one warm-up slice when the browser has no requestIdleCallback. */
const FALLBACK_SLICE_MS = 8;
/** Two advance widths this close (px) may be the same glyph: only then are pixels compared. */
const WIDTH_EPSILON = 1;
/** A pixel counts as "colour" when it is mostly opaque and its channels differ this much. */
const ALPHA_MIN = 128;
const CHROMA_MIN = 40;
/** Tolerance when comparing a tag flag's width with the plain black flag's. */
const WIDTH_TOLERANCE = 1.1;

const ZWJ = 0x200d;
const KEYCAP = 0x20e3;
/** Zero-width non-joiner: stops a device from fusing neighbouring emoji into one glyph. */
const ZWNJ = '\u200c';

/**
 * One single-code-point, always-colourful emoji per Unicode release that added any.
 * If a device cannot draw the sample it cannot draw anything newer either.
 */
const VERSION_SAMPLES: ReadonlyArray<{version: number; sample: string}> = [
  {version: 11, sample: '🥰'},
  {version: 12, sample: '🥱'},
  {version: 13, sample: '🥲'},
  {version: 14, sample: '🫠'},
  {version: 15, sample: '🫨'},
];

/** "E15.1" -> 15.1 */
const versionNumber = (since: string) => parseFloat(since.slice(1));

/** The newest sample that is not newer than `since`, if any. */
function sampleFor(since: string | undefined): string | undefined {
  if (since === undefined) return undefined;
  const wanted = versionNumber(since);
  return VERSION_SAMPLES.filter((s) => s.version <= wanted).pop()?.sample;
}

const isVariationSelector = (cp: number) => cp === 0xfe0e || cp === 0xfe0f;
const isTag = (cp: number) => cp >= 0xe0020 && cp <= 0xe007f;

/**
 * The pieces a device would draw separately if it could not join them:
 * 👨‍👩‍👧 -> [👨, 👩, 👧], 👍🏽 -> [👍, 🏽], 🇦🇬 -> [🇦, 🇬], ❤️ -> [❤️].
 * Joiners, variation selectors, keycap marks and tag characters never form a piece of their own.
 */
export function visibleParts(emoji: string): string[] {
  const parts: string[] = [];
  for (const ch of emoji) {
    const cp = ch.codePointAt(0) as number;
    if (cp === ZWJ) continue;
    if (isVariationSelector(cp) || cp === KEYCAP || isTag(cp)) {
      if (parts.length > 0) parts[parts.length - 1] += ch;
    } else {
      parts.push(ch);
    }
  }
  return parts;
}

/** 🏴 + tag characters (England, Scotland, Wales) -> plain 🏴 */
export function stripTags(emoji: string): string {
  return Array.from(emoji)
    .filter((ch) => !isTag(ch.codePointAt(0) as number))
    .join('');
}

export function createSupportDetector(probe: GlyphProbe | null): SupportDetector {
  if (!probe) return () => false;

  const cache = new Map<string, boolean>();
  const sampleCache = new Map<string, boolean>();
  let missingWidth: number | undefined;
  let missingInk: string | undefined;

  const sampleIsColorful = (sample: string): boolean => {
    let colorful = sampleCache.get(sample);
    if (colorful === undefined) {
      colorful = probe.colorful(sample);
      sampleCache.set(sample, colorful);
    }
    return colorful;
  };

  const check = (emoji: string, since: string | undefined): boolean => {
    const parts = visibleParts(emoji);
    if (parts.length === 0) return false;

    // Several pieces: supported only if the device fused them into one glyph, i.e. clearly
    // narrower than the very same pieces forced apart, and about as wide as one emoji.
    if (parts.length > 1) {
      const joined = probe.width(emoji);
      const apart = probe.width(parts.join(ZWNJ));
      const widest = Math.max(...parts.map((part) => probe.width(part)));
      return joined < apart * SPLIT_RATIO && joined <= widest * SINGLE_GLYPH_RATIO;
    }

    // Tag flag: an unsupported one looks exactly like (or wider than) the plain 🏴.
    const bare = stripTags(emoji);
    if (bare !== emoji) {
      return (
        probe.ink(emoji) !== probe.ink(bare) &&
        probe.width(emoji) <= probe.width(bare) * WIDTH_TOLERANCE
      );
    }

    // Single glyph: not the "missing glyph" box, and the device draws its Unicode generation.
    // Measuring is cheap but encoding pixels is not, so the box is only ruled out by pixels
    // when this emoji is exactly as wide as the box (most emoji are not).
    const width = probe.width(emoji);
    if (width === 0) return false; // nothing was drawn
    missingWidth ??= probe.width(MISSING_GLYPH);
    if (Math.abs(width - missingWidth) <= WIDTH_EPSILON) {
      missingInk ??= probe.ink(MISSING_GLYPH);
      if (probe.ink(emoji) === missingInk) return false;
    }
    const sample = sampleFor(since);
    return sample === undefined || sampleIsColorful(sample);
  };

  return (emoji, since) => {
    let result = cache.get(emoji);
    if (result === undefined) {
      try {
        result = check(emoji, since);
      } catch {
        result = false;
      }
      cache.set(emoji, result);
    }
    return result;
  };
}

/** A probe backed by a 2D canvas, or `null` when canvas is unavailable or blocked. */
export function createCanvasProbe(doc?: Document): GlyphProbe | null {
  try {
    const canvas = (doc ?? document).createElement('canvas');
    canvas.width = CANVAS_PX;
    canvas.height = CANVAS_PX;
    const ctx = canvas.getContext('2d', {willReadFrequently: true});
    if (!ctx) return null;
    ctx.font = `${FONT_PX}px ${EMOJI_FONT_STACK}`;
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#000';
    const draw = (text: string) => {
      ctx.clearRect(0, 0, CANVAS_PX, CANVAS_PX);
      ctx.fillText(text, 8, 44);
    };
    return {
      width: (text) => ctx.measureText(text).width,
      ink: (text) => {
        draw(text);
        return canvas.toDataURL();
      },
      colorful: (text) => {
        draw(text);
        const {data} = ctx.getImageData(0, 0, CANVAS_PX, CANVAS_PX);
        for (let i = 0; i < data.length; i += 4) {
          const spread = Math.max(data[i], data[i + 1], data[i + 2]) - Math.min(data[i], data[i + 1], data[i + 2]);
          if (data[i + 3] > ALPHA_MIN && spread > CHROMA_MIN) return true;
        }
        return false;
      },
    };
  } catch {
    return null;
  }
}

let detector: SupportDetector | undefined;

/** Can this device draw `emoji` properly? Answers are cached per emoji. */
export function isEmojiSupported(emoji: string, since?: string): boolean {
  detector ??= createSupportDetector(createCanvasProbe());
  return detector(emoji, since);
}

/** Forget the detector and its cache (tests, or after fonts change). */
export function resetEmojiSupport(): void {
  detector = undefined;
}

/** What `requestIdleCallback` hands its callback. */
export interface IdleDeadline {
  timeRemaining(): number;
}
export type IdleScheduler = (callback: (deadline: IdleDeadline) => void) => void;

/** requestIdleCallback where it exists (not Safari); otherwise short slices on a timer. */
export const scheduleIdle: IdleScheduler = (callback) => {
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(callback);
  } else {
    window.setTimeout(() => {
      const end = performance.now() + FALLBACK_SLICE_MS;
      callback({timeRemaining: () => Math.max(0, end - performance.now())});
    }, 1);
  }
};

/**
 * Checks every emoji in idle time so that the first search for it does not pay for it:
 * measuring a glyph for the first time is the slow part, and it is the same work every time.
 * Always checks at least one emoji per slice, so it cannot stall.
 */
export function warmEmojiSupport(
  items: readonly {emoji: string; since: string}[],
  idle: IdleScheduler = scheduleIdle
): void {
  let next = 0;
  const work = (deadline: IdleDeadline) => {
    do {
      isEmojiSupported(items[next].emoji, items[next].since);
      next += 1;
    } while (next < items.length && deadline.timeRemaining() > 1);
    if (next < items.length) idle(work);
  };
  if (items.length > 0) idle(work);
}
