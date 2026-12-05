import {renderHook} from '@testing-library/react';
import {describe, expect, it, vi} from 'vitest';
import {useScrollToTop} from '../../src/hooks/useScrollToTop';

describe('useScrollToTop', () => {
  it('scrolls to the top on mount and whenever the trigger changes', () => {
    const {rerender} = renderHook(({trigger}) => useScrollToTop(trigger), {initialProps: {trigger: 'a' as string | undefined}});
    expect(window.scrollTo).toHaveBeenCalledTimes(1);
    expect(window.scrollTo).toHaveBeenLastCalledWith(0, 0);

    rerender({trigger: 'a'});
    expect(window.scrollTo).toHaveBeenCalledTimes(1); // unchanged

    rerender({trigger: 'b'});
    expect(window.scrollTo).toHaveBeenCalledTimes(2);
  });

  it('works without a trigger', () => {
    renderHook(() => useScrollToTop());
    expect(vi.mocked(window.scrollTo)).toHaveBeenCalledWith(0, 0);
  });
});
