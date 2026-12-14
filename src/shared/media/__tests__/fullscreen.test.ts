import { describe, expect, it, vi } from 'vitest';
import { enterFullscreen } from '@/shared/media/fullscreen';

describe('enterFullscreen', () => {
  it('asks for the container to go full screen when the browser can', () => {
    const requestFullscreen = vi.fn().mockResolvedValue(undefined);
    const webkitEnterFullscreen = vi.fn();
    const container = { requestFullscreen } as unknown as HTMLElement;
    const video = { webkitEnterFullscreen } as unknown as HTMLVideoElement;

    enterFullscreen(container, video);

    expect(requestFullscreen).toHaveBeenCalledOnce();
    expect(webkitEnterFullscreen).not.toHaveBeenCalled();
  });

  it('uses the native video full screen on the iPhone', () => {
    const webkitEnterFullscreen = vi.fn();
    const container = {} as HTMLElement;
    const video = { webkitEnterFullscreen } as unknown as HTMLVideoElement;

    enterFullscreen(container, video);

    expect(webkitEnterFullscreen).toHaveBeenCalledOnce();
  });

  it('does nothing when neither exists', () => {
    expect(() =>
      enterFullscreen({} as HTMLElement, {} as HTMLVideoElement)
    ).not.toThrow();
  });
});
