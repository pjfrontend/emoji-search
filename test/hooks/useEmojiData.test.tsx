import {renderHook} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {useEmojiData} from '../../src/hooks/useEmojiData';

describe('useEmojiData', () => {
  it('exposes the emoji, groups, versions, keywords and reverse lookups', () => {
    const {emojis, groups, versions, keywords, reverseLookup} = renderHook(() => useEmojiData()).result.current;
    expect(emojis['😀']).toMatchObject({emoji: '😀', code: '1F600'});
    expect(Object.keys(groups)).toContain('Flags');
    expect(versions).toContain('E15.0');
    expect(keywords).toContain('cat');
    expect(reverseLookup.subgroups['country-flag']).toContain('🇦🇬');
    expect(reverseLookup.versions['E15.0']).toContain('🫨');
    expect(reverseLookup.keywords.cat).toContain('🐈');
  });

  it('returns the same object on every render', () => {
    const {result, rerender} = renderHook(() => useEmojiData());
    const first = result.current;
    rerender();
    expect(result.current).toBe(first);
  });
});
