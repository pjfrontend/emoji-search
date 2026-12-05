/**
 * A stand-in for a device's emoji rendering, installed behind <canvas> so the real
 * detector runs unchanged in jsdom. It models what real platforms do, independently of
 * the detector's logic:
 *  - a string the font can draw as one emoji becomes ONE glyph;
 *  - otherwise every code point is drawn on its own (joiners are invisible);
 *  - an unsupported regional indicator is drawn as a plain letter (Windows: "AG");
 *  - an unsupported single emoji is a "tofu" box, or a monochrome text-font stand-in.
 * Real-browser behaviour of the same assumptions was checked separately in Chromium
 * with emoji fonts that lack flags / newer emoji.
 */
import {vi} from 'vitest';
import {resetEmojiSupport} from '../../src/emojiSupport';
import type {GlyphProbe} from '../../src/emojiSupport';

export interface Platform {
  /** Can the OS emoji font draw this whole string as a single emoji glyph? */
  draws(text: string): boolean;
  /** How an unsupported single code point looks. */
  standIn: 'tofu' | 'mono';
}

interface Glyph {
  ink: string;
  width: number;
  colorful: boolean;
}

const EMOJI_WIDTH = 40;
const NARROW_WIDTH = 24;

const isRegionalIndicator = (cp: number) => cp >= 0x1f1e6 && cp <= 0x1f1ff;
const isTag = (cp: number) => cp >= 0xe0020 && cp <= 0xe007f;
const isInvisible = (cp: number) =>
  [0x200c, 0x200d, 0xfe0e, 0xfe0f, 0x20e3].includes(cp) || isTag(cp);
const codePoint = (ch: string) => ch.codePointAt(0) as number;

export const isFlagSequence = (text: string) => {
  const cps = Array.from(text, codePoint);
  return (
    (cps.length === 2 && cps.every(isRegionalIndicator)) ||
    (cps[0] === 0x1f3f4 && cps.some(isTag))
  );
};

/** Draws everything (macOS, iOS, Android, Linux with Noto). */
export const fullPlatform: Platform = {draws: () => true, standIn: 'tofu'};

/** Windows: every emoji except country and subdivision flags. */
export const windowsPlatform: Platform = {
  draws: (text) => !isFlagSequence(text),
  standIn: 'tofu',
};

/** An older OS: lacks the given emoji (and anything built from them); draws them as text-font stand-ins. */
export const olderPlatform = (missing: string[]): Platform => ({
  draws: (text) => !Array.from(text).some((ch) => missing.includes(ch)),
  standIn: 'mono',
});

/** A device with no emoji font at all. */
export const noEmojiPlatform: Platform = {draws: () => false, standIn: 'tofu'};

export function shape(text: string, platform: Platform): Glyph[] {
  const chars = Array.from(text);
  // A zero-width non-joiner stops a font from fusing a sequence, as in real shaping engines.
  if (chars.length > 1 && !chars.includes('\u200c') && platform.draws(text)) {
    return [{ink: `emoji:${text}`, width: EMOJI_WIDTH, colorful: true}];
  }
  const glyphs: Glyph[] = [];
  // Where the font draws flags, it also draws a lone regional indicator as a full-size boxed letter.
  const letterWidth = platform.draws('\u{1F1E6}\u{1F1EC}') ? EMOJI_WIDTH : NARROW_WIDTH;
  for (const ch of chars) {
    const cp = codePoint(ch);
    if (isInvisible(cp)) continue;
    if (isRegionalIndicator(cp)) {
      glyphs.push({ink: `letter:${cp}`, width: letterWidth, colorful: false});
    } else if (cp !== 0x10ffff && platform.draws(ch)) {
      glyphs.push({ink: `emoji:${ch}`, width: EMOJI_WIDTH, colorful: true});
    } else if (cp !== 0x10ffff && platform.standIn === 'mono') {
      glyphs.push({ink: `mono:${ch}`, width: NARROW_WIDTH, colorful: false});
    } else {
      glyphs.push({ink: 'tofu', width: NARROW_WIDTH, colorful: false});
    }
  }
  return glyphs;
}

/** A GlyphProbe over a platform, without any canvas. */
export function probeFor(platform: Platform): GlyphProbe {
  return {
    width: (text) => shape(text, platform).reduce((sum, g) => sum + g.width, 0),
    ink: (text) => shape(text, platform).map((g) => g.ink).join('|'),
    colorful: (text) => shape(text, platform).some((g) => g.colorful),
  };
}

/** Makes `<canvas>` behave as `platform`, and forgets anything detected before. */
export function setPlatform(platform: Platform | null): void {
  resetEmojiSupport();
  let drawn = '';
  const ctx = {
    font: '',
    textBaseline: '',
    fillStyle: '',
    measureText: (text: string) => ({width: probeFor(platform as Platform).width(text)}),
    clearRect: () => {
      drawn = '';
    },
    fillText: (text: string) => {
      drawn = text;
    },
    getImageData: () => {
      const glyphs = shape(drawn, platform as Platform);
      const first = glyphs.length > 0 ? (glyphs[0].colorful ? [200, 50, 50] : [0, 0, 0]) : [0, 0, 0];
      // pixel 0: the ink (opaque), pixel 1: untouched (transparent)
      return {data: Uint8ClampedArray.from([...first, glyphs.length > 0 ? 255 : 0, 0, 0, 0, 0])};
    },
  };
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
    (() => (platform ? ctx : null)) as never
  );
  vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockImplementation(
    () => `data:${probeFor(platform as Platform).ink(drawn)}`
  );
}
