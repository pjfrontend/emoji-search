import React from 'react';
import {screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe, expect, it} from 'vitest';
import {IndexPage} from '../../src/pages/IndexPage';
import {renderAt} from '../helpers/render';

describe('<IndexPage>', () => {
  it('shows the landing page with the browse sections', () => {
    renderAt(<IndexPage />);
    expect(screen.getByRole('heading', {level: 1})).toHaveTextContent('Find any emoji, instantly.');
    expect(screen.getByText(/emojis\. Search by keyword/)).toHaveTextContent(/^[\d,]{5,} emojis/);
    expect(screen.getByRole('heading', {name: 'Versions'})).toBeInTheDocument();
    expect(screen.getByRole('heading', {name: 'Groups'})).toBeInTheDocument();
    expect(screen.getByRole('heading', {name: /Keywords/})).toBeInTheDocument();
    expect(screen.getByRole('link', {name: 'github.com/pjfrontend'})).toHaveAttribute('target', '_blank');
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it('offers suggestions that run a search', async () => {
    renderAt(<IndexPage />);
    await userEvent.click(screen.getByRole('link', {name: 'happy'}));
    expect(screen.getByTestId('location')).toHaveTextContent('/?q=happy');
  });

  it('shows search results when there is a query', () => {
    renderAt(<IndexPage />, '/?q=cat');
    expect(screen.getByRole('heading', {name: '“cat”'})).toBeInTheDocument();
    expect(screen.queryByText(/Find any/)).toBeNull();
  });

  it('treats a blank query as none', () => {
    renderAt(<IndexPage />, '/?q=%20%20');
    expect(screen.getByRole('heading', {level: 1})).toHaveTextContent('Find any');
  });
});
