import {renderHook} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {useEmojiData} from '../../src/hooks/useEmojiData';
import {useEmojiSearch} from '../../src/hooks/useEmojiSearch';

const search = (query: string) => renderHook(() => useEmojiSearch(query)).result.current;
const {emojis} = renderHook(() => useEmojiData()).result.current;
const keywordsOf = (emoji: string) => emojis[emoji].keywords.map((k) => k.toLowerCase());

describe('useEmojiSearch', () => {
  it('returns nothing for an empty or blank query', () => {
    expect(search('')).toEqual([]);
    expect(search('   ')).toEqual([]);
  });

  it('returns nothing when nothing matches', () => {
    expect(search('qqzzxx')).toEqual([]);
  });

  it('finds an emoji by the character itself, first', () => {
    const results = search('😀');
    expect(results).toHaveLength(1);
    expect(results[0].emoji).toBe('😀');
  });

  it('finds an emoji by its code point, any case', () => {
    expect(search('1f600')[0].emoji).toBe('😀');
    expect(search('1F600')[0].emoji).toBe('😀');
  });

  it('ranks exact keywords above prefixes above substrings', () => {
    const rank = (e: {emoji: string}) => {
      const k = keywordsOf(e.emoji);
      if (k.includes('cat')) return 0;
      if (k.some((w) => w.startsWith('cat'))) return 1;
      return 2;
    };
    const ranks = search('cat').map(rank);
    expect(ranks).toContain(0);
    expect(ranks).toContain(1);
    expect(ranks).toContain(2);
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
  });

  it('matches prefixes', () => {
    const results = search('grinn');
    expect(results.length).toBeGreaterThan(0);
    for (const e of results) expect(keywordsOf(e.emoji).some((k) => k.startsWith('grinn'))).toBe(true);
  });

  it('matches inside a keyword', () => {
    const results = search('rinnin');
    expect(results.length).toBeGreaterThan(0);
    for (const e of results) expect(keywordsOf(e.emoji).some((k) => k.includes('rinnin'))).toBe(true);
  });

  it('falls back to the group and subgroup names, ranked last', () => {
    const results = search('face-smiling');
    expect(results.length).toBeGreaterThan(0);
    for (const e of results) expect(e.subgroup).toBe('face-smiling');
  });

  it('requires every word to match', () => {
    const both = search('cat face');
    expect(both.length).toBeGreaterThan(0);
    for (const e of both) {
      const k = keywordsOf(e.emoji).join(' ') + ` ${e.subgroup} ${e.group}`.toLowerCase();
      expect(k).toContain('cat');
      expect(k).toContain('face');
    }
    expect(search('cat qqzzxx')).toEqual([]);
  });

  it('keeps the data order among equally good matches', () => {
    const order = Object.keys(emojis);
    const exact = search('cat').filter((e) => keywordsOf(e.emoji).includes('cat'));
    const positions = exact.map((e) => order.indexOf(e.emoji));
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });

  it('gives the same list back for the same query', () => {
    const {result, rerender} = renderHook(() => useEmojiSearch('cat'));
    const first = result.current;
    rerender();
    expect(result.current).toBe(first);
  });
});
