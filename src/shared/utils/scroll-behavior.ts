const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

// smooth scrolling, unless the visitor asked for less motion
export function getScrollBehavior(): ScrollBehavior {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches ? 'auto' : 'smooth';
}
