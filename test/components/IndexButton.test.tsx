import React from 'react';
import {screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe, expect, it} from 'vitest';
import {IndexButton} from '../../src/components/IndexButton';
import {renderAt} from '../helpers/render';

describe('<IndexButton>', () => {
  it('links back to the index', async () => {
    renderAt(<IndexButton />, '/group/x');
    await userEvent.click(screen.getByRole('link', {name: 'Back to Index'}));
    expect(screen.getByTestId('location')).toHaveTextContent(/^\/$/);
  });
});
