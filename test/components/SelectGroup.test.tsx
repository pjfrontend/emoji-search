import React from 'react';
import {screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe, expect, it} from 'vitest';
import {SelectGroup} from '../../src/components/SelectGroup';
import {renderAt} from '../helpers/render';

describe('<SelectGroup>', () => {
  it('lists every group with its subgroups as links', async () => {
    renderAt(<SelectGroup />);
    expect(screen.getByRole('heading', {name: 'Groups'})).toBeInTheDocument();
    expect(screen.getByRole('heading', {name: 'Flags'})).toBeInTheDocument();
    await userEvent.click(screen.getByRole('link', {name: 'country flag'}));
    expect(screen.getByTestId('location')).toHaveTextContent('/group/country-flag');
  });
});
