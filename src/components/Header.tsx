import React from 'react';
import {Link} from 'react-router-dom';
import {SearchBar} from './SearchBar';
import './components.css';

export function Header() {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link to="/" className="logo" aria-label="Emoji Search home">
          <span className="logo-text">EM</span>
          <span className="logo-emoji">😀</span>
          <span className="logo-text">JI</span>
          <span className="logo-sub">Search</span>
        </Link>
        <SearchBar />
      </div>
    </header>
  );
}
