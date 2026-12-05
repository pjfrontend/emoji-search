/**
 * The guarantee behind the flag fix, checked over EVERY emoji in the data on devices that
 * fail in different ways: whatever the device, an emoji is never shown as a broken glyph.
 *
 * The oracle is the fake device's own idea of what it can draw (`platform.draws`), which is
 * independent of the detector under test.
 */
import React from 'react';
import {fireEvent, render} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {Emoji} from '../src/components/Emoji';
import {EMOJI_IMAGE_SOURCES, emojiToFileName} from '../src/emojiImage';
import type {EmojiInfo} from '../src/types/data';
import {useEmojiDataForTest} from './helpers/data';
import {
  fullPlatform,
  isFlagSequence,
  noEmojiPlatform,
  olderPlatform,
  setPlatform,
  windowsPlatform,
} from './helpers/fakeEmojiEngine';
import type {Platform} from './helpers/fakeEmojiEngine';

const all: EmojiInfo[] = Object.values(useEmojiDataForTest().emojis);
const countryFlags = all.filter((e) => e.subgroup === 'country-flag');
const subdivisionFlags = all.filter((e) => e.subgroup === 'subdivision-flag');
const REGIONAL_INDICATORS = /[\u{1F1E6}-\u{1F1FF}]/u;

function renderAll() {
  const {container} = render(
    <>
      {all.map((e) => (
        <div key={e.emoji} data-emoji={e.emoji}>
          <Emoji emoji={e.emoji} />
        </div>
      ))}
    </>
  );
  return Array.from(container.querySelectorAll<HTMLElement>('[data-emoji]')).map((cell) => ({
    emoji: cell.dataset.emoji as string,
    glyph: cell.firstElementChild as HTMLElement,
  }));
}

const isNative = (glyph: HTMLElement) =>
  glyph.tagName === 'SPAN' && !glyph.classList.contains('emoji-glyph-text');

describe('the data', () => {
  it('has the flags this test is about', () => {
    expect(countryFlags.length).toBeGreaterThan(250);
    expect(subdivisionFlags).toHaveLength(3);
    expect(countryFlags.every((e) => isFlagSequence(e.emoji))).toBe(true);
    expect(subdivisionFlags.every((e) => isFlagSequence(e.emoji))).toBe(true);
  });
});

describe('on a device without flag glyphs (e.g. Windows)', () => {
  it('shows every flag as an image of that exact flag, never as letters or a black flag', () => {
    setPlatform(windowsPlatform);
    const cells = renderAll();
    for (const {emoji, glyph} of cells.filter(({emoji}) => isFlagSequence(emoji))) {
      expect(glyph.tagName, emoji).toBe('IMG');
      expect(glyph.getAttribute('src'), emoji).toBe(`${EMOJI_IMAGE_SOURCES[0]}${emojiToFileName(emoji)}.svg`);
      expect(glyph.textContent, emoji).toBe('');
    }
    expect(cells.filter(({glyph}) => glyph.tagName === 'IMG')).toHaveLength(countryFlags.length + subdivisionFlags.length);
  });

  it('keeps drawing every other emoji natively', () => {
    setPlatform(windowsPlatform);
    for (const {emoji, glyph} of renderAll().filter(({emoji}) => !isFlagSequence(emoji))) {
      expect(isNative(glyph), emoji).toBe(true);
      expect(glyph.textContent).toBe(emoji);
    }
  });

  it('shows the code of every flag when no image can be loaded', () => {
    setPlatform(windowsPlatform);
    const flags = renderAll().filter(({emoji}) => isFlagSequence(emoji));
    for (const {glyph} of flags) {
      for (let i = 0; i < EMOJI_IMAGE_SOURCES.length; i++) fireEvent.error(glyph);
    }
    for (const {emoji} of flags) {
      const badge = document.querySelector(`[data-emoji="${emoji}"]`)?.firstElementChild as HTMLElement;
      expect(badge.classList.contains('emoji-glyph-text'), emoji).toBe(true);
      expect(badge.textContent, emoji).toMatch(/^[A-Z]{2}(-[A-Z0-9]+)?$/);
      expect(REGIONAL_INDICATORS.test(badge.textContent as string), emoji).toBe(false);
    }
    const england = flags.find(({emoji}) => emoji.startsWith('🏴'));
    expect(england).toBeDefined();
  });
});

describe.each<[string, Platform]>([
  ['draws everything', fullPlatform],
  ['has no flags', windowsPlatform],
  ['lacks some newer emoji, drawing text stand-ins', olderPlatform(['🫨', '🫷', '🫸', '🩷'])],
  ['has no emoji font at all', noEmojiPlatform],
])('on a device that %s', (_name, platform) => {
  it('never draws an emoji natively unless the device can really draw it', () => {
    setPlatform(platform);
    for (const {emoji, glyph} of renderAll()) {
      if (isNative(glyph)) expect(platform.draws(emoji), emoji).toBe(true);
    }
  });

  it('always ends with something readable, even offline', () => {
    setPlatform(platform);
    const cells = renderAll();
    for (const {glyph} of cells) {
      if (glyph.tagName === 'IMG') for (let i = 0; i < EMOJI_IMAGE_SOURCES.length; i++) fireEvent.error(glyph);
    }
    for (const {emoji} of cells) {
      const glyph = document.querySelector(`[data-emoji="${emoji}"]`)?.firstElementChild as HTMLElement;
      expect(glyph.tagName, emoji).toBe('SPAN');
      expect(glyph.textContent?.trim(), emoji).not.toBe('');
      if (!isNative(glyph)) expect(glyph.getAttribute('aria-label'), emoji).toBeTruthy();
    }
  });
});

describe('when canvas is unavailable', () => {
  it('uses images for everything instead of trusting the glyphs', () => {
    setPlatform(null);
    const cells = renderAll();
    expect(cells.every(({glyph}) => glyph.tagName === 'IMG')).toBe(true);
  });
});
