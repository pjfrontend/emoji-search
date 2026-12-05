import React from 'react';
import {screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe, expect, it} from 'vitest';
import {SelectKeyword} from '../../src/components/SelectKeyword';
import {renderAt} from '../helpers/render';

describe('<SelectKeyword>', () => {
  it('links each keyword and toggles between a short and the full list', async () => {
    renderAt(<SelectKeyword />);
    const chips = document.querySelector('.keyword-chips') as HTMLElement;
    expect(chips).not.toHaveClass('is-open');
    await userEvent.click(screen.getByRole('button', {name: 'Show all keywords'}));
    expect(chips).toHaveClass('is-open');
    await userEvent.click(screen.getByRole('button', {name: 'Show fewer'}));
    expect(chips).not.toHaveClass('is-open');
    await userEvent.click(screen.getByRole('link', {name: 'cat'}));
    expect(screen.getByTestId('location')).toHaveTextContent('/keyword/cat');
  });
});
