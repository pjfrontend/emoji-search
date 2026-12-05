import React from 'react';
import {screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {KeywordPage} from '../../src/pages/KeywordPage';
import {renderAt, renderRoute} from '../helpers/render';

describe('<KeywordPage>', () => {
  it('lists the emojis of the keyword with a count', () => {
    renderRoute('/keyword/:keyword', <KeywordPage />, '/keyword/cat');
    expect(screen.getByText('Keyword')).toBeInTheDocument();
    expect(screen.getByRole('heading', {level: 1})).toHaveTextContent('cat');
    const tiles = document.querySelectorAll('.emoji-btn');
    expect(tiles.length).toBeGreaterThan(0);
    expect(document.querySelector('.count')).toHaveTextContent(`${tiles.length} emojis`);
    expect(screen.queryByText('Nothing to display')).toBeNull();
    expect(screen.getByRole('link', {name: 'Back to Index'})).toBeInTheDocument();
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it('shows the empty state for an unknown keyword', () => {
    renderRoute('/keyword/:keyword', <KeywordPage />, '/keyword/nope');
    expect(screen.getByText('Nothing to display')).toBeInTheDocument();
    expect(document.querySelector('.count')).toBeNull();
  });

  it('shows the empty state when there is no keyword in the URL', () => {
    renderAt(<KeywordPage />);
    expect(screen.getByText('Nothing to display')).toBeInTheDocument();
    expect(screen.getByRole('heading', {level: 1}).textContent).toBe('');
  });
});
