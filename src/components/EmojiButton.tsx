import React from 'react';
import {Link} from 'react-router-dom';
import {useEmojiData} from '../hooks/useEmojiData';

export function EmojiButton({emoji}: {emoji: string}) {
  const {emojis} = useEmojiData();
  const label = emojis[emoji]?.keywords.join(' ');
  return (
    <Link to={`/emoji/${emoji}`} className="emoji-btn" title={label} aria-label={label}>
      {emoji}
    </Link>
  );
}
