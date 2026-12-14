import { describe, expect, it, vi } from 'vitest';
import { enterFullscreen, toggleFullscreen } from '@/shared/media/fullscreen';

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

describe('toggleFullscreen', () => {
  const buildContainer = (fullscreenElement: unknown) => {
    const ownerDocument = {
      fullscreenElement,
      exitFullscreen: vi.fn().mockResolvedValue(undefined),
    };
    const container = {
      ownerDocument,
      requestFullscreen: vi.fn().mockResolvedValue(undefined),
    };
    ownerDocument.fullscreenElement =
      fullscreenElement === 'self' ? container : fullscreenElement;
    return container;
  };
  const video = {} as HTMLVideoElement;

  it('enters full screen when nothing is full screen', () => {
    const container = buildContainer(null);

    toggleFullscreen(container as unknown as HTMLElement, video);

    expect(container.requestFullscreen).toHaveBeenCalledOnce();
    expect(container.ownerDocument.exitFullscreen).not.toHaveBeenCalled();
  });

  it('leaves full screen when the container is the full screen element', () => {
    const container = buildContainer('self');

    toggleFullscreen(container as unknown as HTMLElement, video);

    expect(container.ownerDocument.exitFullscreen).toHaveBeenCalledOnce();
    expect(container.requestFullscreen).not.toHaveBeenCalled();
  });

  it('enters full screen when another element is full screen', () => {
    const container = buildContainer({});

    toggleFullscreen(container as unknown as HTMLElement, video);

    expect(container.requestFullscreen).toHaveBeenCalledOnce();
  });
});
