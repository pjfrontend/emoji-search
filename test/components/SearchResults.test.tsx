import React from 'react';
import {render, screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {MemoryRouter} from 'react-router-dom';
import {beforeEach, describe, expect, it, vi} from 'vitest';
import {SearchResults} from '../../src/components/SearchResults';

// React defers rendering with a real scheduler we cannot pause, so stand in for it: by default the
// "deferred" query is the current one, and a test can pin it to an older one to see the stale state.
const deferred = vi.hoisted(() => ({override: undefined as string | undefined}));
vi.mock('react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react')>();
  const useDeferredValue = <T,>(value: T) => (deferred.override ?? value) as T;
  return {...actual, default: {...actual.default, useDeferredValue}, useDeferredValue};
});
beforeEach(() => {
  deferred.override = undefined;
});

const ui = (query: string) => (
  <MemoryRouter>
    <SearchResults query={query} />
  </MemoryRouter>
);
const tiles = () => document.querySelectorAll('.emoji-container .emoji-btn');

describe('<SearchResults>', () => {
  it('lists matches with a count', () => {
    render(ui('cat'));
    expect(screen.getByRole('heading', {name: '“cat”'})).toBeInTheDocument();
    expect(tiles().length).toBeGreaterThan(1);
    expect(document.querySelector('.count')).toHaveTextContent(`${tiles().length} emojis`);
  });

  it('says "emoji" for exactly one match', () => {
    render(ui('🐈'));
    expect(document.querySelector('.count')).toHaveTextContent(/^1 emoji$/);
  });

  it('shows the empty state when nothing matches', () => {
    render(ui('qqzzxx'));
    expect(document.querySelector('.count')).toHaveTextContent('0 emojis');
    expect(screen.getByText('Nothing to display')).toBeInTheDocument();
    expect(tiles()).toHaveLength(0);
  });

  it('pages long result lists and restarts the paging for a new query', async () => {
    const {rerender} = render(ui('flag'));
    expect(tiles()).toHaveLength(240);
    const more = screen.getByRole('button', {name: /show more/i});
    const left = Number(/\((\d+) left\)/.exec(more.textContent as string)?.[1]);
    expect(left).toBeGreaterThan(0);

    await userEvent.click(more);
    expect(tiles()).toHaveLength(Math.min(240 + 240, 240 + left));

    rerender(ui('cat'));
    rerender(ui('flag'));
    expect(tiles()).toHaveLength(240);
    expect(within(document.body).getByRole('button', {name: /show more/i})).toBeInTheDocument();
  });

  it('keeps showing the previous results, dimmed, while a new query is still rendering', () => {
    deferred.override = 'cat';
    const {rerender} = render(ui('qqzzxx'));
    const section = document.querySelector('section') as HTMLElement;
    expect(screen.getByRole('heading', {name: '“qqzzxx”'})).toBeInTheDocument(); // what was typed
    expect(tiles().length).toBeGreaterThan(0); // the results of "cat"
    expect(section).toHaveClass('is-stale');
    expect(section).toHaveAttribute('aria-busy', 'true');

    deferred.override = undefined; // rendering caught up
    rerender(ui('qqzzxx'));
    expect(section).not.toHaveClass('is-stale');
    expect(section).toHaveAttribute('aria-busy', 'false');
    expect(tiles()).toHaveLength(0);
  });
});
