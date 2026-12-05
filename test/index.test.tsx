import {act, screen} from '@testing-library/react';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';

vi.mock('../src/emojiSupport', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../src/emojiSupport')>()),
  warmEmojiSupport: vi.fn(),
}));

async function boot(hash: string) {
  window.location.hash = hash;
  document.body.innerHTML = '<div id="app"></div>';
  vi.resetModules();
  await act(async () => {
    await import('../src/index');
  });
}

beforeEach(() => {
  window.scrollTo = vi.fn();
});

afterEach(() => {
  document.body.innerHTML = '';
  window.location.hash = '';
});

describe('app entry point', () => {
  it('renders the header and the landing page at the root', async () => {
    await boot('#/');
    expect(screen.getByRole('link', {name: 'Emoji Search home'})).toBeInTheDocument();
    expect(await screen.findByText(/Find any/)).toBeInTheDocument();
  });

  it('starts checking the emoji in idle time once the page is up', async () => {
    await boot('#/');
    const {warmEmojiSupport} = await import('../src/emojiSupport');
    expect(warmEmojiSupport).toHaveBeenCalledTimes(1);
    const [items] = vi.mocked(warmEmojiSupport).mock.calls[0];
    expect(items.length).toBeGreaterThan(3000);
    expect(items).toContainEqual(expect.objectContaining({emoji: '😀', since: 'E1.0'}));
  });

  it.each([
    ['#/emoji/😀', 'U\\+1F600'],
    ['#/keyword/cat', 'Keyword'],
    ['#/group/face-smiling', 'Subgroup'],
    ['#/version/E15-0', 'Version'],
    ['#/some/unknown/path', 'Find any'],
  ])('routes %s', async (hash, text) => {
    await boot(hash);
    expect(await screen.findByText(new RegExp(text))).toBeInTheDocument();
  });
});
