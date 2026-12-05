import React from 'react';
import {fireEvent, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {EmojiPage} from '../../src/pages/EmojiPage';
import {setPlatform, windowsPlatform} from '../helpers/fakeEmojiEngine';
import {renderAt, renderRoute} from '../helpers/render';

const open = (emoji: string) => renderRoute('/emoji/:emoji', <EmojiPage />, `/emoji/${emoji}`);
const setClipboard = (value?: {writeText: () => Promise<void>}) =>
  Object.defineProperty(navigator, 'clipboard', {value, configurable: true});

afterEach(() => {
  setClipboard(undefined);
  Reflect.deleteProperty(document, 'execCommand');
});

describe('<EmojiPage>', () => {
  it('shows the emoji and its details', async () => {
    open('😀');
    expect(screen.getByRole('button', {name: 'Copy emoji'})).toHaveTextContent('😀');
    expect(screen.getByText('U+1F600')).toBeInTheDocument();
    expect(screen.getByText('Smileys & Emotion')).toBeInTheDocument();
    expect(screen.getByRole('link', {name: 'face smiling'})).toBeInTheDocument();
    expect(screen.getByRole('link', {name: 'E1.0'})).toBeInTheDocument();
    await userEvent.click(screen.getByRole('link', {name: 'grinning'}));
    expect(screen.getByTestId('location')).toHaveTextContent('/keyword/grinning');
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it('shows a flag as an image on a device without flag glyphs', () => {
    setPlatform(windowsPlatform);
    open('🇦🇬');
    const focus = screen.getByRole('button', {name: 'Copy emoji'});
    expect(focus.querySelector('img')).toHaveAttribute('src', expect.stringContaining('1f1e6-1f1ec.svg'));
    expect(focus).not.toHaveTextContent('AG');
  });

  it('copies the emoji (not the image) and confirms briefly', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    setClipboard({writeText});
    setPlatform(windowsPlatform);
    open('🇦🇬');
    await userEvent.click(screen.getByRole('button', {name: 'Copy emoji'}));
    expect(writeText).toHaveBeenCalledWith('🇦🇬');
    expect(await screen.findByRole('button', {name: '✓ Copied!'})).toHaveClass('is-copied');
    await waitFor(
      () => expect(screen.getByRole('button', {name: 'Copy to clipboard'})).not.toHaveClass('is-copied'),
      {timeout: 3000}
    );
  });

  it('copies from the main button too', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    setClipboard({writeText});
    open('😀');
    await userEvent.click(screen.getByRole('button', {name: 'Copy to clipboard'}));
    expect(writeText).toHaveBeenCalledWith('😀');
  });

  it('does not claim success when copying fails', async () => {
    const exec = vi.fn().mockReturnValue(false);
    Object.defineProperty(document, 'execCommand', {value: exec, configurable: true});
    open('😀');
    fireEvent.click(screen.getByRole('button', {name: 'Copy to clipboard'}));
    await waitFor(() => expect(exec).toHaveBeenCalled());
    expect(screen.getByRole('button', {name: 'Copy to clipboard'})).not.toHaveClass('is-copied');
  });

  it('shows the empty state for an unknown emoji', () => {
    open('nope');
    expect(screen.getByText('Nothing to display')).toBeInTheDocument();
    expect(screen.getByRole('button', {name: /back/i})).toBeInTheDocument();
  });

  it('shows the empty state when there is no emoji in the URL', () => {
    renderAt(<EmojiPage />);
    expect(screen.getByText('Nothing to display')).toBeInTheDocument();
  });
});
