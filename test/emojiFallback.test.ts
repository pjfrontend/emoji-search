import {describe, expect, it} from 'vitest';
import {fallbackLabel, flagCode} from '../src/emojiFallback';

const ENGLAND = '🏴\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}';

describe('flagCode', () => {
  it('reads the two letters of a country flag', () => {
    expect(flagCode('🇦🇬')).toBe('AG');
    expect(flagCode('🇸🇯')).toBe('SJ');
  });

  it('reads region and subdivision from a tag flag', () => {
    expect(flagCode(ENGLAND)).toBe('GB-ENG');
  });

  it('returns a tag flag with a short code as is', () => {
    expect(flagCode('🏴\u{E0067}\u{E0062}\u{E007F}')).toBe('GB');
  });

  it('is undefined for anything that is not a flag', () => {
    expect(flagCode('😀')).toBeUndefined();
    expect(flagCode('😀😀')).toBeUndefined(); // two code points, not regional indicators
    expect(flagCode('🇦')).toBeUndefined(); // lone regional indicator
    expect(flagCode('🏴')).toBeUndefined(); // plain black flag
    expect(flagCode('🏴🏴🏴')).toBeUndefined(); // not terminated by the tag cancel
    expect(flagCode('🏳️‍🌈')).toBeUndefined(); // first code point is not the black flag
  });
});

describe('fallbackLabel', () => {
  it('prefers the flag code', () => {
    expect(fallbackLabel('🇦🇬', 'flag antigua')).toBe('AG');
  });

  it('then the name', () => {
    expect(fallbackLabel('🫨', 'shaking face')).toBe('shaking face');
  });

  it('then the emoji itself', () => {
    expect(fallbackLabel('🫨')).toBe('🫨');
  });
});
