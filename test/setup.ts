import '@testing-library/jest-dom/vitest';
import {cleanup} from '@testing-library/react';
import {afterEach, beforeEach, vi} from 'vitest';
import {resetEmojiSupport} from '../src/emojiSupport';
import {fullPlatform, setPlatform} from './helpers/fakeEmojiEngine';

beforeEach(() => {
  // jsdom has no canvas: give every test a device that draws all emoji, unless it says otherwise.
  setPlatform(fullPlatform);
  window.scrollTo = vi.fn();
});

afterEach(() => {
  cleanup();
  resetEmojiSupport();
});
