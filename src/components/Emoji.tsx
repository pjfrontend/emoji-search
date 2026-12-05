import React, {memo, useState} from 'react';
import {useEmojiData} from '../hooks/useEmojiData';
import {isEmojiSupported} from '../emojiSupport';
import {emojiImageUrls} from '../emojiImage';
import {fallbackLabel} from '../emojiFallback';
import './components.css';

/**
 * Draws an emoji so it is always right, whatever the device:
 *   1. native text, when the device can really draw it;
 *   2. otherwise a Twemoji image (trying each source in turn);
 *   3. otherwise a text badge (flag code or name) rather than a broken glyph.
 */
export const Emoji = memo(function Emoji({emoji}: {emoji: string}) {
  const {emojis} = useEmojiData();
  const [failed, setFailed] = useState({emoji, count: 0});
  const info = emojis[emoji];

  if (isEmojiSupported(emoji, info?.since)) {
    return <span className="emoji-glyph">{emoji}</span>;
  }

  const urls = emojiImageUrls(emoji);
  // `failed` belongs to one emoji; a different emoji starts again from the first source.
  const attempt = failed.emoji === emoji ? failed.count : 0;

  if (attempt < urls.length) {
    return (
      <img
        className="emoji-glyph emoji-glyph-img"
        src={urls[attempt]}
        alt={emoji}
        draggable={false}
        loading="lazy"
        decoding="async"
        onError={() => setFailed({emoji, count: attempt + 1})}
      />
    );
  }

  const name = info?.keywords.join(' ');
  return (
    <span className="emoji-glyph emoji-glyph-text" role="img" aria-label={name ?? emoji}>
      {fallbackLabel(emoji, name)}
    </span>
  );
});
