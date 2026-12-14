'use client';

import { useEffect, useRef } from 'react';
import { ArrowsPointingOutIcon } from '@heroicons/react/24/outline';
import { PauseIcon, PlayIcon } from '@heroicons/react/24/solid';
import { enterFullscreen, toggleFullscreen } from '@/shared/media/fullscreen';
import { VIDEO_FIT_CLASS } from '@/shared/media/constants';
import type { VideoFit, VideoPlayerLabels } from '@/shared/media/types';
import { useDoubleTap } from '@/shared/media/use-double-tap';
import { useVideoPlayback } from '@/shared/media/use-video-playback';

type VideoPlayerProps = {
  src: string;
  posterSrc: string | null;
  labels: VideoPlayerLabels;
  fit: VideoFit;
};

// a muted video with one big play/pause button and no native controls; a double
// tap (or the corner button on desktop) opens it full screen
export default function VideoPlayer({
  src,
  posterSrc,
  labels,
  fit,
}: VideoPlayerProps) {
  // state
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const { status, isWaiting, isButtonVisible, toggle, videoEvents } =
    useVideoPlayback(videoRef);

  // derived
  const isPlaying = status === 'playing';

  // handlers
  const openFullscreen = (): void => {
    if (containerRef.current && videoRef.current) {
      enterFullscreen(containerRef.current, videoRef.current);
    }
  };
  const switchFullscreen = (): void => {
    if (containerRef.current && videoRef.current) {
      toggleFullscreen(containerRef.current, videoRef.current);
    }
  };
  // the second tap undoes what the first one did before entering or leaving
  // full screen
  const handleTap = useDoubleTap(toggle, switchFullscreen);

  // effects
  // the poster button is gone, so the focus moves to the player button
  useEffect(() => {
    buttonRef.current?.focus({ preventScroll: true });
  }, []);

  // render
  return (
    <div
      ref={containerRef}
      className="bg-ink absolute inset-0 touch-manipulation [-webkit-tap-highlight-color:transparent] [&:fullscreen_video]:object-contain"
    >
      {/* the big button below is the keyboard control; a tap on the picture is a shortcut */}
      <video
        ref={videoRef}
        src={src}
        poster={posterSrc ?? undefined}
        playsInline
        muted
        preload="auto"
        onClick={handleTap}
        {...videoEvents}
        className={`h-full w-full cursor-pointer ${VIDEO_FIT_CLASS[fit]}`}
      >
        {labels.unsupported}
      </video>

      <button
        ref={buttonRef}
        type="button"
        aria-label={isPlaying ? labels.pause : labels.play}
        onClick={handleTap}
        className={`bg-on-dark text-ink absolute left-1/2 top-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full transition-[opacity,scale] duration-200 ease-out hover:scale-105 focus-visible:opacity-100 motion-reduce:transition-none ${
          isButtonVisible ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {isWaiting ? (
          <span
            aria-hidden="true"
            className="border-ink size-6 animate-spin rounded-full border-2 border-t-transparent motion-reduce:animate-none"
          />
        ) : isPlaying ? (
          <PauseIcon className="h-7 w-7" aria-hidden="true" />
        ) : (
          <PlayIcon className="ml-0.5 h-7 w-7" aria-hidden="true" />
        )}
      </button>
      <span role="status" className="sr-only">
        {isWaiting ? labels.loading : ''}
      </span>

      <button
        type="button"
        aria-label={labels.fullscreen}
        onClick={openFullscreen}
        className="bg-ink/55 text-on-dark md:pointer-fine:flex hover:bg-ink absolute right-2 top-2 hidden size-11 items-center justify-center rounded-full transition-[background-color] duration-150 ease-out motion-reduce:transition-none [:fullscreen_&]:hidden"
      >
        <ArrowsPointingOutIcon className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  );
}
