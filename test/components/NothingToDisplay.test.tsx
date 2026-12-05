import React from 'react';
import {render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {NothingToDisplay} from '../../src/components/NothingToDisplay';

describe('<NothingToDisplay>', () => {
  it('explains the empty state with its emoji', () => {
    render(<NothingToDisplay />);
    expect(screen.getByRole('heading', {name: 'Nothing to display'})).toBeInTheDocument();
    expect(screen.getByText(/different keyword/)).toBeInTheDocument();
    expect(document.querySelector('.empty-emoji')).toHaveTextContent('🔍🤷');
  });
});
