'use client';

import { useRef, type MouseEvent } from 'react';

// two taps or clicks closer than this are a double tap
const DOUBLE_TAP_MS = 300;

// every tap runs onTap at once (no waiting to see if a second one comes); the
// second tap of a pair also runs onDoubleTap. A keyboard click (detail 0) is a
// single tap
export function useDoubleTap(
  onTap: () => void,
  onDoubleTap: () => void
): (event: MouseEvent) => void {
  const lastTapRef = useRef(0);

  return (event: MouseEvent): void => {
    const isKeyboard = event.detail === 0;
    const isDouble =
      !isKeyboard && event.timeStamp - lastTapRef.current < DOUBLE_TAP_MS;
    lastTapRef.current = isDouble || isKeyboard ? 0 : event.timeStamp;

    onTap();
    if (isDouble) onDoubleTap();
  };
}
