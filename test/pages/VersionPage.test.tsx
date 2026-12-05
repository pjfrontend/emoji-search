import React from 'react';
import {screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {VersionPage} from '../../src/pages/VersionPage';
import {renderAt, renderRoute} from '../helpers/render';

describe('<VersionPage>', () => {
  it('lists the emojis of the version with a count', () => {
    renderRoute('/version/:version', <VersionPage />, '/version/E15-0');
    expect(screen.getByText('Version')).toBeInTheDocument();
    expect(screen.getByRole('heading', {level: 1})).toHaveTextContent('E15.0');
    const tiles = document.querySelectorAll('.emoji-btn');
    expect(tiles.length).toBeGreaterThan(0);
    expect(document.querySelector('.count')).toHaveTextContent(`${tiles.length} emojis`);
    expect(screen.queryByText('Nothing to display')).toBeNull();
    expect(screen.getByRole('link', {name: 'Back to Index'})).toBeInTheDocument();
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it('shows the empty state for an unknown version', () => {
    renderRoute('/version/:version', <VersionPage />, '/version/nope');
    expect(screen.getByText('Nothing to display')).toBeInTheDocument();
    expect(document.querySelector('.count')).toBeNull();
  });

  it('shows the empty state when there is no version in the URL', () => {
    renderAt(<VersionPage />);
    expect(screen.getByText('Nothing to display')).toBeInTheDocument();
    expect(screen.getByRole('heading', {level: 1}).textContent).toBe('');
  });
});
