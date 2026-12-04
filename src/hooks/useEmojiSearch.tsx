import {useMemo} from 'react';
import {useEmojiData} from './useEmojiData';
import {EmojiInfo} from '../types/data';

function scoreToken(e: EmojiInfo, token: string): number {
  const keywords = e.keywords.map((k) => k.toLowerCase());
  if (e.emoji === token || e.code.toLowerCase() === token) return 100;
  if (keywords.includes(token)) return 10;
  if (keywords.some((k) => k.startsWith(token))) return 6;
  if (keywords.some((k) => k.includes(token))) return 3;
  if (`${e.subgroup} ${e.group}`.toLowerCase().includes(token)) return 1;
  return 0;
}

/** Every word typed must match; exact keyword hits rank above partial ones. */
export function useEmojiSearch(query: string): EmojiInfo[] {
  const {emojis} = useEmojiData();
  return useMemo(() => {
    const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (tokens.length === 0) return [];
    return Object.values<EmojiInfo>(emojis)
      .map((e, order) => {
        const scores = tokens.map((t) => scoreToken(e, t));
        const score = scores.every((s) => s > 0) ? scores.reduce((a, b) => a + b, 0) : 0;
        return {e, score, order};
      })
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score || a.order - b.order)
      .map((r) => r.e);
  }, [emojis, query]);
}
