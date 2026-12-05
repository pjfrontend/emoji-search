import React from 'react';
import {Emoji} from './Emoji';
import './components.css';

export function NothingToDisplay() {
  return (
    <div className="empty">
      <div className="empty-emoji">
        <Emoji emoji="🔍" />
        <Emoji emoji="🤷" />
      </div>
      <h3 className="empty-title">Nothing to display</h3>
      <p className="empty-text">Try a different keyword, or browse by group from the home page.</p>
    </div>
  );
}
