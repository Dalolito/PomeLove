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

// a second double tap leaves full screen; the iPhone native one has its own exit
export function toggleFullscreen(
  container: HTMLElement,
  video: HTMLVideoElement
): void {
  const { ownerDocument } = container;
  if (ownerDocument.fullscreenElement === container) {
    ownerDocument.exitFullscreen().catch(() => {
      // already left (Esc or the system gesture)
    });
    return;
  }
  enterFullscreen(container, video);
}
