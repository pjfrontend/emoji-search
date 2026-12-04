import React from 'react';
import {Link, useSearchParams} from 'react-router-dom';
import {SelectVersion} from '../components/SelectVersion';
import {SelectGroup} from '../components/SelectGroup';
import {SelectKeyword} from '../components/SelectKeyword';
import {SearchResults} from '../components/SearchResults';
import {useEmojiData} from '../hooks/useEmojiData';
import {useScrollToTop} from '../hooks/useScrollToTop';
import './pages.css';

const SUGGESTIONS = ['happy', 'heart', 'cat', 'food', 'fire', 'party', 'flag'];

export function IndexPage() {
  useScrollToTop();
  const [params] = useSearchParams();
  const query = (params.get('q') ?? '').trim();
  const {emojis} = useEmojiData();

  if (query) return <SearchResults query={query} />;

  return (
    <>
      <section className="hero">
        <h1 className="hero-title">
          Find any <span className="gradient-text">emoji</span>, instantly.
        </h1>
        <p className="hero-sub">
          {Object.keys(emojis).length.toLocaleString()} emojis. Search by keyword above, or
          browse by version and group. Tap one to copy it.
        </p>
        <div className="chips hero-chips">
          {SUGGESTIONS.map((s) => (
            <Link key={s} to={`/?q=${s}`} className="chip chip-accent">
              {s}
            </Link>
          ))}
        </div>
      </section>
      <SelectVersion />
      <SelectGroup />
      <SelectKeyword />
      <footer className="footer">
        Made by{' '}
        <a href="https://github.com/pjfrontend" target="_blank" rel="noreferrer">
          github.com/pjfrontend
        </a>
      </footer>
    </>
  );
}
