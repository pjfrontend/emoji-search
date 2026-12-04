import React from 'react';
import {Link} from 'react-router-dom';
import {useEmojiData} from '../hooks/useEmojiData';
import {prettify} from '../utils';
import './components.css';

export function SelectGroup() {
  const {groups} = useEmojiData();
  return (
    <section className="card">
      <h2 className="card-title">Groups</h2>
      <div className="group-grid">
        {Object.keys(groups).map((g) => (
          <div key={g} className="group-card">
            <h3 className="group-title">{g}</h3>
            <div className="chips">
              {groups[g].map((s) => (
                <Link key={s} to={`/group/${s}`} className="chip">
                  {prettify(s)}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
