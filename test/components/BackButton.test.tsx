import React from 'react';
import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {MemoryRouter} from 'react-router-dom';
import {describe, expect, it} from 'vitest';
import {BackButton} from '../../src/components/BackButton';
import {LocationDisplay} from '../helpers/render';

describe('<BackButton>', () => {
  it('goes back one step in history', async () => {
    render(
      <MemoryRouter initialEntries={['/first', '/second']} initialIndex={1}>
        <BackButton />
        <LocationDisplay />
      </MemoryRouter>
    );
    expect(screen.getByTestId('location')).toHaveTextContent('/second');
    await userEvent.click(screen.getByRole('button', {name: /back/i}));
    expect(screen.getByTestId('location')).toHaveTextContent('/first');
  });
});
