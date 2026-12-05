import React from 'react';
import {act, fireEvent, screen} from '@testing-library/react';
import {Link} from 'react-router-dom';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {BackButton} from '../../src/components/BackButton';
import {SEARCH_DEBOUNCE_MS, SearchBar} from '../../src/components/SearchBar';
import {renderAt} from '../helpers/render';

const box = () => screen.getByRole('textbox', {name: /search emojis/i});
const type = (value: string) => fireEvent.change(box(), {target: {value}});
const wait = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });
const url = () => screen.getByTestId('location');

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe('<SearchBar>', () => {
  it('starts with the query from the URL', () => {
    renderAt(<SearchBar />, '/?q=dog');
    expect(box()).toHaveValue('dog');
  });

  describe('typing', () => {
    it('shows the text at once but only updates the URL once typing pauses', () => {
      renderAt(<SearchBar />, '/group/x');
      type('c');
      expect(box()).toHaveValue('c');
      expect(url()).toHaveTextContent('/group/x');
      wait(SEARCH_DEBOUNCE_MS - 1);
      expect(url()).toHaveTextContent('/group/x');
      wait(1);
      expect(url()).toHaveTextContent('/?q=c');
    });

    it('waits again after every keystroke and only searches for the last text', () => {
      renderAt(<SearchBar />);
      type('c');
      wait(100);
      type('ca');
      wait(100);
      expect(url()).toHaveTextContent(/^\/$/); // the first timer was replaced, not left running
      type('cat');
      wait(SEARCH_DEBOUNCE_MS);
      expect(url()).toHaveTextContent('/?q=cat');
    });

    it('encodes the query', () => {
      renderAt(<SearchBar />);
      type('a&b');
      wait(SEARCH_DEBOUNCE_MS);
      expect(url()).toHaveTextContent('/?q=a&b'); // the display decodes it
      expect(box()).toHaveValue('a&b');
    });

    it('treats a blank query as no query, but leaves what was typed in the box', () => {
      renderAt(<SearchBar />, '/?q=cat');
      type('  ');
      wait(SEARCH_DEBOUNCE_MS);
      expect(url()).toHaveTextContent(/^\/$/);
      expect(box()).toHaveValue('  ');
    });

    it('does not fight what is typed after the URL has caught up', () => {
      renderAt(<SearchBar />);
      type('cat');
      wait(SEARCH_DEBOUNCE_MS);
      type('cats');
      expect(box()).toHaveValue('cats');
      wait(SEARCH_DEBOUNCE_MS);
      expect(url()).toHaveTextContent('/?q=cats');
    });

    it('replaces the history entry on the home page, so back skips the keystrokes', () => {
      renderAt(
        <>
          <SearchBar />
          <BackButton />
        </>,
        '/group/x'
      );
      type('c');
      wait(SEARCH_DEBOUNCE_MS); // from another page: a new entry
      type('ca');
      wait(SEARCH_DEBOUNCE_MS); // already home: replaces it
      expect(url()).toHaveTextContent('/?q=ca');
      fireEvent.click(screen.getByRole('button', {name: /back/i}));
      expect(url()).toHaveTextContent('/group/x');
    });
  });

  describe('clearing', () => {
    it('shows the "/" hint when empty and a clear button otherwise', () => {
      renderAt(<SearchBar />);
      expect(screen.queryByRole('button', {name: 'Clear search'})).toBeNull();
      expect(document.querySelector('.search-kbd')).toBeInTheDocument();
      type('x');
      expect(document.querySelector('.search-kbd')).toBeNull();
      expect(screen.getByRole('button', {name: 'Clear search'})).toBeInTheDocument();
    });

    it('is immediate with the clear button, and cancels what was waiting', () => {
      renderAt(<SearchBar />, '/?q=cat');
      type('catx');
      fireEvent.click(screen.getByRole('button', {name: 'Clear search'}));
      expect(box()).toHaveValue('');
      expect(box()).toHaveFocus();
      expect(url()).toHaveTextContent(/^\/$/);
      wait(1000);
      expect(url()).toHaveTextContent(/^\/$/); // the typed text never arrives
    });

    it('is immediate with Escape, and other keys do nothing', () => {
      renderAt(<SearchBar />, '/?q=cat');
      fireEvent.keyDown(box(), {key: 'a'});
      expect(box()).toHaveValue('cat');
      fireEvent.keyDown(box(), {key: 'Escape'});
      expect(box()).toHaveValue('');
      expect(url()).toHaveTextContent(/^\/$/);
    });
  });

  describe('submitting', () => {
    it('searches at once for what is waiting, and closes the mobile keyboard', () => {
      renderAt(<SearchBar />);
      box().focus();
      type('dog');
      fireEvent.submit(screen.getByRole('search'));
      expect(url()).toHaveTextContent('/?q=dog');
      expect(box()).not.toHaveFocus();
    });

    it('only closes the keyboard when nothing is waiting', () => {
      renderAt(<SearchBar />, '/?q=dog');
      box().focus();
      fireEvent.submit(screen.getByRole('search'));
      expect(url()).toHaveTextContent('/?q=dog');
      expect(box()).not.toHaveFocus();
    });
  });

  describe('when the URL changes elsewhere', () => {
    it('follows it and drops what was waiting', () => {
      renderAt(
        <>
          <SearchBar />
          <Link to="/?q=back">go</Link>
        </>
      );
      type('typing');
      fireEvent.click(screen.getByRole('link', {name: 'go'}));
      expect(box()).toHaveValue('back');
      wait(1000);
      expect(url()).toHaveTextContent('/?q=back');
      expect(box()).toHaveValue('back');
    });

    it('stops a pending search when the bar goes away', () => {
      const clearTimeout = vi.spyOn(window, 'clearTimeout');
      const {unmount} = renderAt(<SearchBar />);
      type('x');
      clearTimeout.mockClear();
      unmount();
      expect(clearTimeout).toHaveBeenCalled();
      wait(1000); // nothing fires into a gone component
    });
  });

  describe('"/" shortcut', () => {
    it('focuses the box from anywhere', () => {
      renderAt(<SearchBar />);
      let notCancelled = true;
      act(() => {
        notCancelled = fireEvent.keyDown(document.body, {key: '/'});
      });
      expect(notCancelled).toBe(false); // preventDefault, so "/" is not typed
      expect(box()).toHaveFocus();
    });

    it('leaves "/" alone while typing in the box', () => {
      renderAt(<SearchBar />);
      box().focus();
      expect(fireEvent.keyDown(box(), {key: '/'})).toBe(true);
    });

    it('leaves "/" alone in a textarea', () => {
      renderAt(<SearchBar />);
      const area = document.body.appendChild(document.createElement('textarea'));
      area.focus();
      expect(fireEvent.keyDown(area, {key: '/'})).toBe(true);
      expect(box()).not.toHaveFocus();
      area.remove();
    });

    it('ignores other keys', () => {
      renderAt(<SearchBar />);
      expect(fireEvent.keyDown(document.body, {key: 'a'})).toBe(true);
      expect(box()).not.toHaveFocus();
    });

    it('stops listening once unmounted', () => {
      const {unmount} = renderAt(<SearchBar />);
      unmount();
      expect(fireEvent.keyDown(document.body, {key: '/'})).toBe(true);
    });
  });
});
