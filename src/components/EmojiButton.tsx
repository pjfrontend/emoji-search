import React, {memo} from 'react';
import {Link} from 'react-router-dom';
import {useEmojiData} from '../hooks/useEmojiData';
import {Emoji} from './Emoji';

// memo: a tile that is in both the old and the new results does not re-render.
export const EmojiButton = memo(function EmojiButton({emoji}: {emoji: string}) {
  const {emojis} = useEmojiData();
  const label = emojis[emoji]?.keywords.join(' ');
  return (
    <Link to={`/emoji/${emoji}`} className="emoji-btn" title={label} aria-label={label}>
      <Emoji emoji={emoji} />
    </Link>
  );
});
