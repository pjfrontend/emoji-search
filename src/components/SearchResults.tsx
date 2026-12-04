import React, {useEffect, useState} from 'react';
import {useEmojiSearch} from '../hooks/useEmojiSearch';
import {EmojiButton} from './EmojiButton';
import {NothingToDisplay} from './NothingToDisplay';
import './components.css';

const PAGE_SIZE = 240;

export function SearchResults({query}: {query: string}) {
  const results = useEmojiSearch(query);
  const [limit, setLimit] = useState(PAGE_SIZE);
  useEffect(() => setLimit(PAGE_SIZE), [query]);

  return (
    <section aria-live="polite">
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
