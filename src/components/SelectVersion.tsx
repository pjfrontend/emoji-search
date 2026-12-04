import React from 'react';
import {Link} from 'react-router-dom';
import {useEmojiData} from '../hooks/useEmojiData';
import './components.css';

export function SelectVersion() {
  const {versions} = useEmojiData();
  return (
    <section className="card">
      <h2 className="card-title">Versions</h2>
      <div className="chips">
        {versions.map((v) => (
          <Link key={v} to={`/version/${v.replace('.', '-')}`} className="chip">
            {v}
          </Link>
        ))}
      </div>
    </section>
  );
}
