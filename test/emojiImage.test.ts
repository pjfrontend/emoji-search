import {describe, expect, it} from 'vitest';
import {EMOJI_IMAGE_SOURCES, emojiImageUrls, emojiToFileName} from '../src/emojiImage';
import {useEmojiDataForTest} from './helpers/data';

describe('emojiToFileName', () => {
  it.each([
    ['😀', '1f600'],
    ['🇦🇬', '1f1e6-1f1ec'], // country flag
    ['🏴\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}', '1f3f4-e0067-e0062-e0065-e006e-e0067-e007f'],
    ['❤️', '2764'], // VS16 dropped
    ['1️⃣', '31-20e3'], // keycap
    ['👍🏽', '1f44d-1f3fd'],
    ['🏳️‍🌈', '1f3f3-fe0f-200d-1f308'], // VS16 kept inside ZWJ sequences
    ['👨‍👩‍👧', '1f468-200d-1f469-200d-1f467'],
  ])('%s -> %s', (emoji, file) => {
    expect(emojiToFileName(emoji)).toBe(file);
  });

  it('produces a well-formed file name for every emoji in the data', () => {
    for (const {emoji} of Object.values(useEmojiDataForTest().emojis)) {
      expect(emojiToFileName(emoji)).toMatch(/^[0-9a-f]+(-[0-9a-f]+)*$/);
    }
  });
});

describe('emojiImageUrls', () => {
  it('lists one URL per source, in order, on different hosts', () => {
    const urls = emojiImageUrls('🇦🇬');
    expect(urls).toEqual(EMOJI_IMAGE_SOURCES.map((base) => `${base}1f1e6-1f1ec.svg`));
    expect(urls.length).toBeGreaterThanOrEqual(2);
    expect(new Set(urls.map((u) => new URL(u).host)).size).toBe(urls.length);
  });

  it('serves SVGs over https', () => {
    for (const url of emojiImageUrls('😀')) {
      expect(url).toMatch(/^https:\/\/.+\/1f600\.svg$/);
    }
  });
});
