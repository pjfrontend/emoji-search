import React, {useDeferredValue, useEffect, useState} from 'react';
import {useEmojiSearch} from '../hooks/useEmojiSearch';
import {EmojiButton} from './EmojiButton';
import {NothingToDisplay} from './NothingToDisplay';
import './components.css';

const PAGE_SIZE = 240;

export function SearchResults({query}: {query: string}) {
  // Rendering hundreds of tiles is the slow part, so it may lag behind typing: React keeps the
  // box responsive and shows the previous results (dimmed) until the new ones are ready.
  const shown = useDeferredValue(query);
  const stale = shown !== query;
  const results = useEmojiSearch(shown);
  const [limit, setLimit] = useState(PAGE_SIZE);
  useEffect(() => setLimit(PAGE_SIZE), [shown]);

  return (
    <section aria-live="polite" aria-busy={stale} className={stale ? 'is-stale' : undefined}>
      <div className="page-head">
        <p className="eyebrow">Search results</p>
        <h1>“{query}”</h1>
        <span className="count">
          {results.length} {results.length === 1 ? 'emoji' : 'emojis'}
        </span>
      </div>
      {results.length === 0 ? (
        <NothingToDisplay />
      ) : (
        <>
          <div className="emoji-container">
            {results.slice(0, limit).map((e) => (
              <EmojiButton key={e.emoji} emoji={e.emoji} />
            ))}
          </div>
          {results.length > limit && (
            <button
              type="button"
              className="btn btn-ghost show-more"
              onClick={() => setLimit(limit + PAGE_SIZE)}
            >
              Show more ({results.length - limit} left)
            </button>
          )}
        </>
      )}
    </section>
  );
}
