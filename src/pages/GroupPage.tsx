import React from 'react';
import {useParams} from 'react-router-dom';
import {useEmojiData} from '../hooks/useEmojiData';
import {EmojiButton} from '../components/EmojiButton';
import {useScrollToTop} from '../hooks/useScrollToTop';
import {NothingToDisplay} from '../components/NothingToDisplay';
import {IndexButton} from '../components/IndexButton';
import {prettify} from '../utils';
import './pages.css';

export function GroupPage() {
  const {subgroup} = useParams();
  useScrollToTop(subgroup);
  const {reverseLookup} = useEmojiData();
  const safeList = reverseLookup.subgroups[subgroup || ''];
  return (
    <div key={subgroup}>
      <div className="page-head">
        <p className="eyebrow">Subgroup</p>
        <h1>{prettify(subgroup || '')}</h1>
        {safeList && <span className="count">{safeList.length} emojis</span>}
      </div>
      <div className="emoji-container">
        {safeList?.map((e) => (
          <EmojiButton key={e} emoji={e} />
        ))}
      </div>
      {!safeList && <NothingToDisplay />}
      <IndexButton />
    </div>
  );
}
