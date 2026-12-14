'use client';

import { useState } from 'react';
import Image from 'next/image';
import { PlayIcon } from '@heroicons/react/24/solid';
import VideoPlayer from '@/shared/media/components/video-player';
import { VIDEO_FIT_CLASS } from '@/shared/media/constants';
import type { VideoFit, VideoPlayerLabels } from '@/shared/media/types';

type CloudinaryVideoProps = {
  src: string;
  posterSrc: string | null;
  label: string;
  labels: VideoPlayerLabels;
  posterSizes: string;
  fit: VideoFit;
};

// a poster with a play button until it is touched: no <video> is in the page
// before that, so the browser downloads no video on load
export default function CloudinaryVideo({
  src,
  posterSrc,
  label,
  labels,
  posterSizes,
  fit,
}: CloudinaryVideoProps) {
  // state
  const [isStarted, setIsStarted] = useState(false);

  // render
  if (isStarted) {
    return (
      <VideoPlayer src={src} posterSrc={posterSrc} labels={labels} fit={fit} />
    );
  }

  // the cell clips overflow, so the focus outline is drawn inside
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
          className={VIDEO_FIT_CLASS[fit]}
        />
      )}
      <span className="bg-ink/40 absolute inset-0 flex items-center justify-center">
        <span className="bg-on-dark text-ink flex size-14 items-center justify-center rounded-full transition-transform duration-150 group-hover:scale-105 motion-reduce:transition-none">
          <PlayIcon className="ml-0.5 h-7 w-7" aria-hidden="true" />
        </span>
      </span>
    </button>
  );
}
