'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { PlayIcon } from '@heroicons/react/24/solid';

type CloudinaryVideoProps = {
  src: string;
  posterSrc: string | null;
  label: string;
  unsupportedText: string;
  posterSizes: string;
};

// a poster with a play button until it is touched: no <video> is in the page
// before that, so the browser downloads no video on load
export default function CloudinaryVideo({
  src,
  posterSrc,
  label,
  unsupportedText,
  posterSizes,
}: CloudinaryVideoProps) {
  // state
  const [isStarted, setIsStarted] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  // effects
  // the button is gone after the click, so the focus moves to the player
  useEffect(() => {
    if (!isStarted) return;
    const video = videoRef.current;
    video?.focus();
    video?.play().catch(() => {
      // the controls stay on screen if the browser refuses to play
    });
  }, [isStarted]);

  // render
  // the cell clips overflow, so the focus outline is drawn inside
  if (isStarted) {
    return (
      <video
        ref={videoRef}
        src={src}
        poster={posterSrc ?? undefined}
        controls
        playsInline
        muted
        preload="none"
        className="bg-ink absolute inset-0 h-full w-full object-cover focus-visible:-outline-offset-4"
      >
        {unsupportedText}
      </video>
    );
  }

  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => setIsStarted(true)}
      className="bg-ink group absolute inset-0 h-full w-full cursor-pointer focus-visible:-outline-offset-4"
    >
      {posterSrc && (
        <Image
          src={posterSrc}
          alt=""
          fill
          unoptimized
          sizes={posterSizes}
          className="object-cover"
        />
      )}
      <span className="bg-ink/40 absolute inset-0 flex items-center justify-center">
        <span className="bg-on-dark text-ink flex size-12 items-center justify-center rounded-full transition-transform duration-150 group-hover:scale-105 motion-reduce:transition-none">
          <PlayIcon className="ml-0.5 h-6 w-6" aria-hidden="true" />
        </span>
      </span>
    </button>
  );
}
