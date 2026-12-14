'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';

export type PlaybackStatus = 'playing' | 'paused' | 'ended';

// while playing, the play/pause button shows for this long after a tap
const CONTROLS_VISIBLE_MS = 1500;

type VideoPlayback = {
  status: PlaybackStatus;
  isWaiting: boolean;
  isButtonVisible: boolean;
  toggle: () => void;
  videoEvents: {
    onPlay: () => void;
    onPause: () => void;
    onEnded: () => void;
    onWaiting: () => void;
    onPlaying: () => void;
  };
};

// the player starts on mount, so it begins waiting for data
export function useVideoPlayback(
  videoRef: RefObject<HTMLVideoElement | null>
): VideoPlayback {
  // state
  const [status, setStatus] = useState<PlaybackStatus>('paused');
  const [isWaiting, setIsWaiting] = useState(true);
  const [isControlsVisible, setIsControlsVisible] = useState(true);
  const hideTimerRef = useRef<number | undefined>(undefined);

  // handlers
  const revealControls = (): void => {
    setIsControlsVisible(true);
    window.clearTimeout(hideTimerRef.current);
    hideTimerRef.current = window.setTimeout(
      () => setIsControlsVisible(false),
      CONTROLS_VISIBLE_MS
    );
  };

  const play = (video: HTMLVideoElement): void => {
    video.play().catch(() => {
      // refused or failed: the play button stays on screen
      setIsWaiting(false);
    });
  };

  const toggle = (): void => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      play(video);
    } else {
      video.pause();
    }
    revealControls();
  };

  // effects
  useEffect(() => {
    const video = videoRef.current;
    if (video) play(video);
    return () => window.clearTimeout(hideTimerRef.current);
  }, [videoRef]);

  // render
  return {
    status,
    isWaiting,
    isButtonVisible: status !== 'playing' || isControlsVisible,
    toggle,
    videoEvents: {
      onPlay: () => {
        setStatus('playing');
        revealControls();
      },
      onPause: () => setStatus('paused'),
      // a finished video fires pause first, then ended
      onEnded: () => setStatus('ended'),
      onWaiting: () => setIsWaiting(true),
      onPlaying: () => setIsWaiting(false),
    },
  };
}
