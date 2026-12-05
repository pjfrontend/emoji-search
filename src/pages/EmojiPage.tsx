import React, {useState} from 'react';
import {Link, useParams} from 'react-router-dom';
import {useEmojiData} from '../hooks/useEmojiData';
import {useScrollToTop} from '../hooks/useScrollToTop';
import {BackButton} from '../components/BackButton';
import {NothingToDisplay} from '../components/NothingToDisplay';
import {Emoji} from '../components/Emoji';
import {copyText, prettify} from '../utils';
import './pages.css';

export function EmojiPage() {
  const {emoji} = useParams();
  useScrollToTop(emoji);
  const {emojis} = useEmojiData();
  const [copied, setCopied] = useState(false);
  const emojiObj = emojis[emoji || ''];

  if (!emojiObj) {
    return (
      <div>
        <NothingToDisplay />
        <BackButton />
      </div>
    );
  }

  const copy = async () => {
    if (await copyText(emojiObj.emoji)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    }
  };

  return (
    <div key={emoji}>
      <div className="emoji-page card">
        <div className="emoji-focus-container">
          <button type="button" className="emoji-focus" onClick={copy} aria-label="Copy emoji">
            <Emoji emoji={emojiObj.emoji} />
          </button>
          <button
            type="button"
            className={`btn btn-primary${copied ? ' is-copied' : ''}`}
            onClick={copy}
          >
            {copied ? '✓ Copied!' : 'Copy to clipboard'}
          </button>
        </div>
        <dl className="details">
          <div>
            <dt>Code</dt>
            <dd>U+{emojiObj.code}</dd>
          </div>
          <div>
            <dt>Group</dt>
            <dd>{emojiObj.group}</dd>
          </div>
          <div>
            <dt>Subgroup</dt>
            <dd>
              <Link to={`/group/${emojiObj.subgroup}`} className="chip">
                {prettify(emojiObj.subgroup)}
              </Link>
            </dd>
          </div>
          <div>
            <dt>Since version</dt>
            <dd>
              <Link to={`/version/${emojiObj.since}`} className="chip">
                {emojiObj.since}
              </Link>
            </dd>
          </div>
          <div className="details-wide">
            <dt>Keywords</dt>
            <dd className="chips chips-small">
              {emojiObj.keywords.map((x) => (
                <Link key={x} to={`/keyword/${x}`} className="chip">
                  {x}
                </Link>
              ))}
            </dd>
          </div>
        </dl>
      </div>
      <BackButton />
    </div>
  );
}
