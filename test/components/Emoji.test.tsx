import React from 'react';
import {fireEvent, render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {Emoji} from '../../src/components/Emoji';
import {EMOJI_IMAGE_SOURCES} from '../../src/emojiImage';
import {noEmojiPlatform, setPlatform, windowsPlatform} from '../helpers/fakeEmojiEngine';

describe('<Emoji>', () => {
  it('draws the emoji natively when the device can', () => {
    const {container} = render(<Emoji emoji="🇦🇬" />);
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('span.emoji-glyph')).toHaveTextContent('🇦🇬');
  });

  it('still draws everything else natively on a device without flags', () => {
    setPlatform(windowsPlatform);
    const {container} = render(<Emoji emoji="😀" />);
    expect(container.querySelector('img')).toBeNull();
    expect(container).toHaveTextContent('😀');
  });

  it('shows a flag as an image on a device without flag glyphs', () => {
    setPlatform(windowsPlatform);
    render(<Emoji emoji="🇦🇬" />);
    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('src', `${EMOJI_IMAGE_SOURCES[0]}1f1e6-1f1ec.svg`);
    expect(img).toHaveAttribute('alt', '🇦🇬'); // copy/paste and screen readers still get the emoji
    expect(img).toHaveAttribute('draggable', 'false');
    expect(img).toHaveAttribute('loading', 'lazy');
    expect(document.body).not.toHaveTextContent('AG');
  });

  it('shows England as an image too, not a black flag', () => {
    setPlatform(windowsPlatform);
    render(<Emoji emoji={'🏴\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}'} />);
    expect(screen.getByRole('img').getAttribute('src')).toMatch(/1f3f4-e0067-e0062-e0065-e006e-e0067-e007f\.svg$/);
  });

  it('tries the next image source when one fails', () => {
    setPlatform(windowsPlatform);
    render(<Emoji emoji="🇦🇬" />);
    fireEvent.error(screen.getByRole('img'));
    expect(screen.getByRole('img')).toHaveAttribute('src', `${EMOJI_IMAGE_SOURCES[1]}1f1e6-1f1ec.svg`);
  });

  it('falls back to a readable badge when every image fails', () => {
    setPlatform(windowsPlatform);
    render(<Emoji emoji="🇦🇬" />);
    for (let i = 0; i < EMOJI_IMAGE_SOURCES.length; i++) fireEvent.error(screen.getByRole('img'));
    const badge = screen.getByRole('img');
    expect(badge.tagName).toBe('SPAN');
    expect(badge).toHaveTextContent('AG');
    expect(badge).toHaveClass('emoji-glyph-text');
    expect(badge).toHaveAttribute('aria-label', expect.stringContaining('antigua'));
  });

  it('uses the name for non-flags in the badge', () => {
    setPlatform(noEmojiPlatform);
    render(<Emoji emoji="🫨" />);
    for (let i = 0; i < EMOJI_IMAGE_SOURCES.length; i++) fireEvent.error(screen.getByRole('img'));
    expect(screen.getByRole('img')).toHaveTextContent('shaking face');
  });

  it('copes with an emoji that is not in the data', () => {
    setPlatform(noEmojiPlatform);
    const mystery = '\u{F0000}';
    render(<Emoji emoji={mystery} />);
    for (let i = 0; i < EMOJI_IMAGE_SOURCES.length; i++) fireEvent.error(screen.getByRole('img'));
    const badge = screen.getByRole('img');
    expect(badge).toHaveTextContent(mystery);
    expect(badge).toHaveAttribute('aria-label', mystery);
  });

  it('uses images when canvas is unavailable, rather than trusting the glyph', () => {
    setPlatform(null);
    render(<Emoji emoji="😀" />);
    expect(screen.getByRole('img').tagName).toBe('IMG');
  });

  it('starts again from the first source when the emoji changes after a failure', () => {
    setPlatform(windowsPlatform);
    const {rerender} = render(<Emoji emoji="🇦🇬" />);
    fireEvent.error(screen.getByRole('img'));
    rerender(<Emoji emoji="🇧🇧" />);
    expect(screen.getByRole('img')).toHaveAttribute('src', `${EMOJI_IMAGE_SOURCES[0]}1f1e7-1f1e7.svg`);
  });
});
