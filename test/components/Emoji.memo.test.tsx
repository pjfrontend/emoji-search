import React, {useState} from 'react';
import {fireEvent, render, screen} from '@testing-library/react';
import {describe, expect, it, vi} from 'vitest';
import {Emoji} from '../../src/components/Emoji';
import {isEmojiSupported} from '../../src/emojiSupport';

vi.mock('../../src/emojiSupport', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../src/emojiSupport')>();
  return {...actual, isEmojiSupported: vi.fn(() => true)};
});

function Parent({emoji}: {emoji: string}) {
  const [clicks, setClicks] = useState(0);
  return (
    <>
      <button type="button" onClick={() => setClicks(clicks + 1)}>
        {clicks}
      </button>
      <Emoji emoji={emoji} />
    </>
  );
}

describe('<Emoji> re-rendering', () => {
  it('does not re-render (or re-check the device) when its parent re-renders with the same emoji', () => {
    const {rerender} = render(<Parent emoji="😀" />);
    const checked = vi.mocked(isEmojiSupported).mock.calls.length;
    expect(checked).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('button')).toHaveTextContent('1');
    expect(vi.mocked(isEmojiSupported).mock.calls).toHaveLength(checked);

    rerender(<Parent emoji="🐈" />); // a different emoji does render
    expect(vi.mocked(isEmojiSupported).mock.calls.length).toBeGreaterThan(checked);
  });
});
