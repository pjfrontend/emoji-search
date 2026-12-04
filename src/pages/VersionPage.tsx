import React from 'react';
import {useParams} from 'react-router-dom';
import {useEmojiData} from '../hooks/useEmojiData';
import {EmojiButton} from '../components/EmojiButton';
import {useScrollToTop} from '../hooks/useScrollToTop';
import {NothingToDisplay} from '../components/NothingToDisplay';
import {IndexButton} from '../components/IndexButton';
import './pages.css';

export function VersionPage() {
  const {version} = useParams();
  useScrollToTop(version);
  const sanitisedVersion = version?.replace('-', '.') || '';
  const {reverseLookup} = useEmojiData();
  const list = reverseLookup.versions[sanitisedVersion];
  return (
    <div key={version}>
      <div className="page-head">
        <p className="eyebrow">Version</p>
        <h1>{sanitisedVersion}</h1>
        {list && <span className="count">{list.length} emojis</span>}
      </div>
      <div className="emoji-container">
        {list?.map((e) => (
          <EmojiButton key={e} emoji={e} />
        ))}
      </div>
      {!list && <NothingToDisplay />}
      <IndexButton />
    </div>
  );
}
