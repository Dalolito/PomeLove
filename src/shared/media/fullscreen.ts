type WebkitVideoElement = HTMLVideoElement & {
  webkitEnterFullscreen?: () => void;
};

// the container goes full screen, so the player buttons stay on top; the iPhone
// has no element full screen, only the video's own native one
export function enterFullscreen(
  container: HTMLElement,
  video: HTMLVideoElement
): void {
  if (typeof container.requestFullscreen === 'function') {
    container.requestFullscreen().catch(() => {
      // the browser refused (no user gesture): the video keeps playing inline
    });
    return;
  }
  (video as WebkitVideoElement).webkitEnterFullscreen?.();
}
