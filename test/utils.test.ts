import {afterEach, describe, expect, it, vi} from 'vitest';
import {copyText, prettify} from '../src/utils';

const setClipboard = (writeText?: (t: string) => Promise<void>) =>
  Object.defineProperty(navigator, 'clipboard', {value: writeText && {writeText}, configurable: true});
const setExecCommand = (fn: () => boolean) =>
  Object.defineProperty(document, 'execCommand', {value: fn, configurable: true});

afterEach(() => {
  setClipboard(undefined);
  Reflect.deleteProperty(document, 'execCommand');
});

describe('prettify', () => {
  it('turns hyphens into spaces', () => {
    expect(prettify('face-smiling')).toBe('face smiling');
    expect(prettify('a-b-c')).toBe('a b c');
    expect(prettify('plain')).toBe('plain');
  });
});

describe('copyText', () => {
  it('uses the async clipboard when available', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    setClipboard(writeText);
    await expect(copyText('😀')).resolves.toBe(true);
    expect(writeText).toHaveBeenCalledWith('😀');
  });

  it('falls back to execCommand when the clipboard rejects', async () => {
    setClipboard(vi.fn().mockRejectedValue(new Error('denied')));
    const exec = vi.fn().mockReturnValue(true);
    setExecCommand(exec);
    await expect(copyText('😀')).resolves.toBe(true);
    expect(exec).toHaveBeenCalledWith('copy');
    expect(document.querySelector('textarea')).toBeNull(); // cleaned up
  });

  it('falls back when there is no clipboard at all', async () => {
    setClipboard(undefined);
    setExecCommand(() => true);
    await expect(copyText('x')).resolves.toBe(true);
  });

  it('reports failure when execCommand declines', async () => {
    setClipboard(undefined);
    setExecCommand(() => false);
    await expect(copyText('x')).resolves.toBe(false);
    expect(document.querySelector('textarea')).toBeNull();
  });

  it('reports failure when execCommand throws', async () => {
    setClipboard(undefined);
    setExecCommand(() => {
      throw new Error('nope');
    });
    await expect(copyText('x')).resolves.toBe(false);
    expect(document.querySelector('textarea')).toBeNull();
  });
});
