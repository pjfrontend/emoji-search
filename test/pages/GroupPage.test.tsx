import React from 'react';
import {screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {GroupPage} from '../../src/pages/GroupPage';
import {renderAt, renderRoute} from '../helpers/render';

describe('<GroupPage>', () => {
  it('lists the emojis of the group with a count', () => {
    renderRoute('/group/:subgroup', <GroupPage />, '/group/face-smiling');
    expect(screen.getByText('Subgroup')).toBeInTheDocument();
    expect(screen.getByRole('heading', {level: 1})).toHaveTextContent('face smiling');
    const tiles = document.querySelectorAll('.emoji-btn');
    expect(tiles.length).toBeGreaterThan(0);
    expect(document.querySelector('.count')).toHaveTextContent(`${tiles.length} emojis`);
    expect(screen.queryByText('Nothing to display')).toBeNull();
    expect(screen.getByRole('link', {name: 'Back to Index'})).toBeInTheDocument();
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it('shows the empty state for an unknown group', () => {
    renderRoute('/group/:subgroup', <GroupPage />, '/group/nope');
    expect(screen.getByText('Nothing to display')).toBeInTheDocument();
    expect(document.querySelector('.count')).toBeNull();
  });

  it('shows the empty state when there is no group in the URL', () => {
    renderAt(<GroupPage />);
    expect(screen.getByText('Nothing to display')).toBeInTheDocument();
    expect(screen.getByRole('heading', {level: 1}).textContent).toBe('');
  });
});
