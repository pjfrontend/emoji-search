import {renderHook} from '@testing-library/react';
import {useEmojiData} from '../../src/hooks/useEmojiData';

/** The app's real emoji data, for tests that sweep over every emoji. */
export function useEmojiDataForTest() {
  return renderHook(() => useEmojiData()).result.current;
}
