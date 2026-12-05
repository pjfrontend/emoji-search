import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {describe, expect, it} from 'vitest';
import {EMOJI_FONT_STACK} from '../src/emojiSupport';

const read = (rel: string) => fs.readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8');
const normalise = (s: string) => s.replace(/\s+/g, ' ').replace(/"/g, "'").trim();

describe('emoji font stack', () => {
  it('is the same in the canvas detector and in the CSS that draws the emoji', () => {
    // If these drift apart, the detector would judge a different font than the page uses.
    const css = read('../src/index.css');
    const declared = /--emoji-font:\s*([^;]+);/.exec(css)?.[1];
    expect(declared).toBeDefined();
    expect(normalise(declared as string)).toBe(normalise(EMOJI_FONT_STACK));
  });

  it('is applied to native emoji glyphs', () => {
    const css = read('../src/components/components.css');
    expect(/\.emoji-glyph\s*\{[^}]*font-family:\s*var\(--emoji-font\)/.test(css)).toBe(true);
  });
});
