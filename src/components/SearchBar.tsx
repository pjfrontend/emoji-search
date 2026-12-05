import React, {useEffect, useRef, useState} from 'react';
import {useLocation, useNavigate, useSearchParams} from 'react-router-dom';
import './components.css';

/** How long typing must pause before the URL (and so the results) follow the box. */
export const SEARCH_DEBOUNCE_MS = 150;

export function SearchBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const urlQuery = params.get('q') ?? '';
  // The box shows what was typed straight away; the URL follows after a pause.
  const [value, setValue] = useState(urlQuery);
  const inputRef = useRef<HTMLInputElement>(null);
  const onHome = location.pathname === '/';

  // What the URL holds as far as this box knows, and the timer that will put the next value there.
  const urlHolds = useRef(urlQuery);
  const timer = useRef<number | undefined>(undefined);
  // The timer fires later, so it must see the navigate/onHome of that moment, not of when it was set.
  const latest = useRef({navigate, onHome});
  latest.current = {navigate, onHome};

  const pushToUrl = (next: string) => {
    window.clearTimeout(timer.current);
    timer.current = undefined;
    const query = next.trim() ? next : '';
    urlHolds.current = query;
    const search = query ? `?q=${encodeURIComponent(query)}` : '';
    latest.current.navigate({pathname: '/', search}, {replace: latest.current.onHome});
  };

  // Typing: update the box now, the URL once typing pauses.
  const type = (next: string) => {
    setValue(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => pushToUrl(next), SEARCH_DEBOUNCE_MS);
  };

  // Clearing: nothing to wait for.
  const clear = () => {
    setValue('');
    pushToUrl('');
  };

  // The URL changed by something other than this box (back button, logo click, ...):
  // follow it, and drop whatever was still waiting to be pushed.
  useEffect(() => {
    if (urlQuery !== urlHolds.current) {
      window.clearTimeout(timer.current);
      urlHolds.current = urlQuery;
      setValue(urlQuery);
    }
  }, [urlQuery]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Press "/" anywhere to jump to the search box
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <form
      className="search"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        if (timer.current !== undefined) pushToUrl(value); // Enter means "now"
        inputRef.current?.blur(); // dismiss the mobile keyboard
      }}
    >
      <svg className="search-icon" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>
      <input
        ref={inputRef}
        className="search-input"
        type="text"
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
        aria-label="Search emojis by keyword"
        placeholder="Search emojis… try “cat”, “heart”, “party”"
        value={value}
        onChange={(e) => type(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') clear();
        }}
      />
      {value ? (
        <button
          type="button"
          className="search-clear"
          aria-label="Clear search"
          onClick={() => {
            clear();
            inputRef.current?.focus();
          }}
        >
          ✕
        </button>
      ) : (
        <kbd className="search-kbd" aria-hidden="true">
          /
        </kbd>
      )}
    </form>
  );
}
