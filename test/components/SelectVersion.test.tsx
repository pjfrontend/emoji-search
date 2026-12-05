import React from 'react';
import {screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe, expect, it} from 'vitest';
import {SelectVersion} from '../../src/components/SelectVersion';
import {renderAt} from '../helpers/render';

describe('<SelectVersion>', () => {
  it('links each version with a URL-friendly dash', async () => {
    renderAt(<SelectVersion />);
    await userEvent.click(screen.getByRole('link', {name: 'E15.0'}));
    expect(screen.getByTestId('location')).toHaveTextContent('/version/E15-0');
  });
});
