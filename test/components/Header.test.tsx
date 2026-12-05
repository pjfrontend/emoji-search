import React from 'react';
import {screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe, expect, it} from 'vitest';
import {Header} from '../../src/components/Header';
import {renderAt} from '../helpers/render';

describe('<Header>', () => {
  it('has a logo that goes home, and the search box', async () => {
    renderAt(<Header />, '/group/x');
    const logo = screen.getByRole('link', {name: 'Emoji Search home'});
    expect(logo).toHaveTextContent('😀');
    expect(screen.getByRole('search')).toBeInTheDocument();
    await userEvent.click(logo);
    expect(screen.getByTestId('location')).toHaveTextContent(/^\/$/);
  });
});
