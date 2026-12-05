import {afterEach, describe, expect, it, vi} from 'vitest';
import {
  EMOJI_FONT_STACK,
  createCanvasProbe,
  createSupportDetector,
  isEmojiSupported,
  resetEmojiSupport,
  scheduleIdle,
  stripTags,
  visibleParts,
  warmEmojiSupport,
} from '../src/emojiSupport';
import type {GlyphProbe, IdleDeadline} from '../src/emojiSupport';
import {
  fullPlatform,
  noEmojiPlatform,
  olderPlatform,
  probeFor,
  setPlatform,
  windowsPlatform,
} from './helpers/fakeEmojiEngine';

const ENGLAND = '🏴\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}';
const FAMILY = '👨‍👩‍👧';

describe('visibleParts', () => {
  it.each([
    ['😀', ['😀']],
    ['❤️', ['❤️']], // VS16 sticks to its base
    ['🇦🇬', ['🇦', '🇬']],
    ['👍🏽', ['👍', '🏽']],
    [FAMILY, ['👨', '👩', '👧']],
    ['1️⃣', ['1️⃣']], // keycap mark sticks to its base
    [ENGLAND, ['🏴\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}']],
    ['\uFE0F', []], // nothing to attach to
    ['', []],
  ])('%j', (emoji, parts) => {
    expect(visibleParts(emoji)).toEqual(parts);
  });
});

describe('stripTags', () => {
  it('removes tag characters only', () => {
    expect(stripTags(ENGLAND)).toBe('🏴');
    expect(stripTags('😀')).toBe('😀');
  });
});

describe('createSupportDetector with a fake device', () => {
  const detect = (platform: Parameters<typeof probeFor>[0]) =>
    createSupportDetector(probeFor(platform));

  it('says no when there is no probe', () => {
    expect(createSupportDetector(null)('😀')).toBe(false);
  });

  it('accepts everything on a device that draws everything', () => {
    const ok = detect(fullPlatform);
    for (const e of ['😀', '❤️', '1️⃣', '🇦🇬', ENGLAND, FAMILY, '👍🏽', '🏳️‍🌈', '🫨']) {
      expect(ok(e, 'E15.0')).toBe(true);
    }
  });

  it('rejects flags (and only flags) on a Windows-like device', () => {
    const ok = detect(windowsPlatform);
    expect(ok('🇦🇬')).toBe(false); // drawn as the letters "AG"
    expect(ok(ENGLAND)).toBe(false); // drawn as a plain black flag
    expect(ok('😀')).toBe(true);
    expect(ok(FAMILY)).toBe(true);
    expect(ok('👍🏽')).toBe(true);
  });

  it('rejects sequences the device splits into separate glyphs', () => {
    const ok = detect(olderPlatform(['🧑', '🏽']));
    expect(ok(FAMILY)).toBe(true);
    expect(ok('🧑🏽')).toBe(false);
    expect(ok('🧑‍⚖️')).toBe(false);
  });

  it('rejects the missing-glyph box and anything on a device without emoji', () => {
    const ok = detect(noEmojiPlatform);
    expect(ok('😀')).toBe(false);
    expect(ok(FAMILY)).toBe(false);
    expect(ok('🇦🇬')).toBe(false);
  });

  it('rejects a new emoji drawn as a monochrome stand-in, judged by a colourful sample', () => {
    const ok = detect(olderPlatform(['🫨']));
    expect(ok('🫨', 'E15.0')).toBe(false); // stand-in glyph, not tofu
    expect(ok('🫠', 'E14.0')).toBe(true); // the E14 sample is drawn fine
    expect(ok('😀', 'E1.0')).toBe(true); // too old to need a sample
    expect(ok('🙂', undefined)).toBe(true); // version unknown
    expect(ok('🫶', 'E15.1')).toBe(false); // newest sample not newer than E15.1 is E15
  });

  it('judges each version by the newest sample it needs', () => {
    const ok = detect(olderPlatform(['🥲', '🫠', '🫨']));
    expect(ok('🥰', 'E11.0')).toBe(true);
    expect(ok('🥱', 'E12.1')).toBe(true);
    expect(ok('🥲', 'E13.0')).toBe(false);
    expect(ok('🫠', 'E14.0')).toBe(false);
  });

  it('asks about each sample only once, and each emoji only once', () => {
    const probe = probeFor(fullPlatform);
    const colorful = vi.spyOn(probe, 'colorful');
    const width = vi.spyOn(probe, 'width');
    const ok = createSupportDetector(probe);
    ok('🫨', 'E15.0');
    ok('🫷', 'E15.0');
    expect(colorful).toHaveBeenCalledTimes(1);
    ok(FAMILY);
    const calls = width.mock.calls.length;
    ok(FAMILY);
    expect(width.mock.calls.length).toBe(calls);
  });

  it('rejects a joined glyph that is as wide as a row of emoji', () => {
    const probe: GlyphProbe = {
      width: (text) => (text.includes('\u200d') ? 70 : text.includes('\u200c') ? 200 : 40),
      ink: () => 'x',
      colorful: () => true,
    };
    // narrower than its parts apart, but still wider than one emoji
    expect(createSupportDetector(probe)(FAMILY)).toBe(false);
  });

  it('rejects a tag flag drawn wider than the plain flag (tofu tags)', () => {
    const probe: GlyphProbe = {
      width: (text) => (text === ENGLAND ? 100 : 40),
      ink: (text) => (text === ENGLAND ? 'england' : 'flag'),
      colorful: () => true,
    };
    expect(createSupportDetector(probe)(ENGLAND)).toBe(false);
  });

  it('treats an unexpected failure as unsupported, and remembers it', () => {
    const width = vi.fn(() => {
      throw new Error('canvas lost');
    });
    const ok = createSupportDetector({width, ink: () => 'x', colorful: () => true});
    expect(ok(FAMILY)).toBe(false);
    expect(ok(FAMILY)).toBe(false);
    expect(width).toHaveBeenCalledTimes(1);
  });
});

describe('createCanvasProbe', () => {
  it('measures, fingerprints and colour-checks text through a canvas', () => {
    setPlatform(windowsPlatform);
    const probe = createCanvasProbe() as GlyphProbe;
    expect(probe.width('😀')).toBeGreaterThan(0);
    expect(probe.ink('😀')).not.toBe(probe.ink('\u{10FFFF}'));
    expect(probe.colorful('😀')).toBe(true);
    expect(probe.colorful('\u{10FFFF}')).toBe(false); // opaque but grey
    expect(probe.colorful('\uFE0F')).toBe(false); // nothing drawn at all
  });

  it('uses the emoji font stack and accepts an explicit document', () => {
    setPlatform(fullPlatform);
    const create = vi.spyOn(document, 'createElement');
    createCanvasProbe(document);
    expect(create).toHaveBeenCalledWith('canvas');
    const ctx = (HTMLCanvasElement.prototype.getContext as unknown as {mock: {results: {value: {font: string}}[]}})
      .mock.results[0].value;
    expect(ctx.font).toContain(EMOJI_FONT_STACK);
  });

  it('is null when there is no 2D context', () => {
    setPlatform(null);
    expect(createCanvasProbe()).toBeNull();
  });

  it('is null when canvas cannot even be created', () => {
    const doc = {
      createElement: () => {
        throw new Error('no canvas');
      },
    } as unknown as Document;
    expect(createCanvasProbe(doc)).toBeNull();
  });
});

describe('isEmojiSupported', () => {
  it('draws the conclusion from the device, caches it, and can be reset', () => {
    setPlatform(windowsPlatform);
    expect(isEmojiSupported('😀')).toBe(true);
    expect(isEmojiSupported('🇦🇬')).toBe(false);
    const getContext = HTMLCanvasElement.prototype.getContext as unknown as {mock: {calls: unknown[]}};
    expect(getContext.mock.calls).toHaveLength(1); // one probe shared by every call

    setPlatform(fullPlatform); // also resets
    expect(isEmojiSupported('🇦🇬')).toBe(true);

    setPlatform(fullPlatform);
    resetEmojiSupport();
    expect(isEmojiSupported('🇦🇬', 'E2.0')).toBe(true);
  });

  it('falls back to "not supported" when canvas is unavailable', () => {
    setPlatform(null);
    expect(isEmojiSupported('😀')).toBe(false);
  });
});

describe('cost of the single-glyph check', () => {
  it('does not encode pixels for an emoji clearly wider than the missing-glyph box', () => {
    const probe = probeFor(fullPlatform);
    const ink = vi.spyOn(probe, 'ink');
    expect(createSupportDetector(probe)('😀', 'E1.0')).toBe(true);
    expect(ink).toHaveBeenCalledTimes(0);
  });

  it('compares pixels only for an emoji as wide as the box, computing the box once', () => {
    const probe = probeFor(noEmojiPlatform);
    const ink = vi.spyOn(probe, 'ink');
    const ok = createSupportDetector(probe);
    expect(ok('😀')).toBe(false);
    expect(ok('🫨')).toBe(false);
    expect(ink).toHaveBeenCalledTimes(3); // the box once, plus each emoji once
  });

  it('treats an emoji that draws nothing as unsupported, without looking at pixels', () => {
    const ink = vi.fn(() => 'never');
    const ok = createSupportDetector({width: () => 0, ink, colorful: () => true});
    expect(ok('😀')).toBe(false);
    expect(ink).toHaveBeenCalledTimes(0);
  });

  it('still checks the emoji generation after the width shortcut', () => {
    const width = (text: string) => (text === '\u{10FFFF}' ? 24 : 30);
    const ink = () => 'ink';
    expect(createSupportDetector({width, ink, colorful: () => false})('🫨', 'E15.0')).toBe(false);
    expect(createSupportDetector({width, ink, colorful: () => true})('🫨', 'E15.0')).toBe(true);
  });
});

describe('scheduleIdle', () => {
  afterEach(() => {
    vi.useRealTimers();
    Reflect.deleteProperty(window, 'requestIdleCallback');
  });

  it('uses requestIdleCallback where the browser has it', () => {
    const requestIdleCallback = vi.fn();
    Object.defineProperty(window, 'requestIdleCallback', {value: requestIdleCallback, configurable: true});
    const callback = vi.fn();
    scheduleIdle(callback);
    expect(requestIdleCallback).toHaveBeenCalledWith(callback);
  });

  it('otherwise runs a short slice on a timer, whose time runs out', () => {
    vi.useFakeTimers();
    const now = vi.spyOn(performance, 'now');
    now.mockReturnValueOnce(100).mockReturnValueOnce(100).mockReturnValueOnce(200);
    const callback = vi.fn();
    scheduleIdle(callback);
    expect(callback).toHaveBeenCalledTimes(0);
    vi.advanceTimersByTime(1);
    expect(callback).toHaveBeenCalledTimes(1);
    const deadline = callback.mock.calls[0][0] as IdleDeadline;
    expect(deadline.timeRemaining()).toBe(8); // 100 + 8 - 100
    expect(deadline.timeRemaining()).toBe(0); // 100 + 8 - 200, never negative
  });
});

describe('warmEmojiSupport', () => {
  const items = [
    {emoji: '😀', since: 'E1.0'},
    {emoji: '🇦🇬', since: 'E2.0'},
    {emoji: '🫨', since: 'E15.0'},
  ];

  it('does nothing when there is nothing to check', () => {
    const idle = vi.fn();
    warmEmojiSupport([], idle);
    expect(idle).toHaveBeenCalledTimes(0);
  });

  it('checks at least one emoji per slice, more while time lasts, then stops', () => {
    setPlatform(windowsPlatform);
    const queue: ((deadline: IdleDeadline) => void)[] = [];
    warmEmojiSupport(items, (callback) => queue.push(callback));
    expect(queue).toHaveLength(1);

    queue.shift()?.({timeRemaining: () => 0}); // no time: still makes progress
    expect(queue).toHaveLength(1);

    queue.shift()?.({timeRemaining: () => 50}); // plenty: finishes the rest
    expect(queue).toHaveLength(0);
  });

  it('leaves the answers cached, so later lookups do not touch the canvas', () => {
    setPlatform(windowsPlatform);
    warmEmojiSupport(items, (callback) => callback({timeRemaining: () => 50}));
    const getContext = HTMLCanvasElement.prototype.getContext as unknown as {mock: {calls: unknown[]}};
    const before = getContext.mock.calls.length;
    expect(isEmojiSupported('🇦🇬', 'E2.0')).toBe(false);
    expect(isEmojiSupported('😀', 'E1.0')).toBe(true);
    expect(getContext.mock.calls).toHaveLength(before);
  });
});
