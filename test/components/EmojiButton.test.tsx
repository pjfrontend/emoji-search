import React from 'react';
import {screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe, expect, it} from 'vitest';
import {EmojiButton} from '../../src/components/EmojiButton';
import {setPlatform, windowsPlatform} from '../helpers/fakeEmojiEngine';
import {renderAt} from '../helpers/render';

describe('<EmojiButton>', () => {
  it('links to the emoji page, labelled with its keywords', async () => {
    renderAt(<EmojiButton emoji="😀" />);
    const link = screen.getByRole('link');
    expect(link).toHaveTextContent('😀');
    expect(link).toHaveAttribute('title', expect.stringContaining('grinning'));
    expect(link).toHaveAttribute('aria-label', link.getAttribute('title') as string);
    await userEvent.click(link);
    expect(screen.getByTestId('location')).toHaveTextContent('/emoji/😀');
  });

  it('has no label for an emoji that is not in the data', () => {
    renderAt(<EmojiButton emoji={'\u{F0000}'} />);
    expect(screen.getByRole('link')).not.toHaveAttribute('title');
  });

  it('shows a flag image inside the button on a device without flags', () => {
    setPlatform(windowsPlatform);
    renderAt(<EmojiButton emoji="🇧🇧" />);
    expect(screen.getByRole('link').querySelector('img')).toHaveAttribute('src', expect.stringContaining('1f1e7-1f1e7.svg'));
  });
});
