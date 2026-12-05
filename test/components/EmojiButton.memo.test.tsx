import React, {useState} from 'react';
import {fireEvent, screen} from '@testing-library/react';
import {describe, expect, it, vi} from 'vitest';
import {EmojiButton} from '../../src/components/EmojiButton';
import {renderAt} from '../helpers/render';

const drawn = vi.hoisted(() => ({count: 0}));
vi.mock('../../src/components/Emoji', async () => {
  const {createElement} = await import('react');
  return {
    Emoji: ({emoji}: {emoji: string}) => {
      drawn.count += 1;
      return createElement('span', null, emoji);
    },
  };
});

function Parent({emoji}: {emoji: string}) {
  const [clicks, setClicks] = useState(0);
  return (
    <>
      <button type="button" onClick={() => setClicks(clicks + 1)}>
        {clicks}
      </button>
      <EmojiButton emoji={emoji} />
    </>
  );
}

describe('<EmojiButton> re-rendering', () => {
  it('does not re-render when its parent re-renders with the same emoji', () => {
    drawn.count = 0;
    renderAt(<Parent emoji="😀" />);
    expect(drawn.count).toBe(1);
    fireEvent.click(screen.getByRole('button', {name: '0'}));
    expect(screen.getByRole('button', {name: '1'})).toBeInTheDocument();
    expect(drawn.count).toBe(1);
  });
});
