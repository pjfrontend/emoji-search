import React, {useState} from 'react';
import {Link} from 'react-router-dom';
import {useEmojiData} from '../hooks/useEmojiData';
import './components.css';

export function SelectKeyword() {
  const {keywords} = useEmojiData();
  const [open, setOpen] = useState(false);
  return (
    <section className="card">
      <h2 className="card-title">
        Keywords <span className="card-count">{keywords.length}</span>
      </h2>
      <div className={`chips chips-small keyword-chips${open ? ' is-open' : ''}`}>
        {keywords.map((kw) => (
          <Link key={kw} to={`/keyword/${kw}`} className="chip">
            {kw}
          </Link>
        ))}
      </div>
      <button type="button" className="btn btn-ghost" onClick={() => setOpen(!open)}>
        {open ? 'Show fewer' : 'Show all keywords'}
      </button>
    </section>
  );
}
