'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import Image from 'next/image';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { replaceText } from '@/shared/i18n/replace-text';
import {
  buildCloudinaryImageUrl,
  isCloudinaryImageUrl,
} from '@/shared/media/cloudinary-url';
import {
  PHOTO_VIEWER_IMAGE_WIDTH,
  PLACEHOLDER_IMAGE_SRC,
} from '@/shared/media/constants';
import type { PhotoViewerLabels, ViewerPhoto } from '@/shared/media/types';
import { getScrollBehavior } from '@/shared/utils/scroll-behavior';

type PhotoViewerProps = {
  photos: ViewerPhoto[];
  startIndex: number;
  labels: PhotoViewerLabels;
  onClose: () => void;
};

const ROUND_BUTTON_CLASS =
  'bg-ink/55 text-on-dark absolute flex size-11 items-center justify-center rounded-full transition-[background-color] duration-150 ease-out hover:bg-ink motion-reduce:transition-none aria-disabled:opacity-40';

// a modal <dialog> over the whole screen: one photo at a time, swiped on the phone
// (scroll snap), arrows and ←/→ on desktop, Esc closes (native). The arrows stay
// enabled at the ends (aria-disabled), so the focus never drops out of the dialog
export default function PhotoViewer({
  photos,
  startIndex,
  labels,
  onClose,
}: PhotoViewerProps) {
  // state
  const dialogRef = useRef<HTMLDialogElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const [activeIndex, setActiveIndex] = useState(startIndex);

  // handlers
  const showPhoto = (index: number): void => {
    const track = trackRef.current;
    if (!track || index < 0 || index >= photos.length) return;
    // the scroll event then updates activeIndex
    track.scrollTo({
      left: index * track.clientWidth,
      behavior: getScrollBehavior(),
    });
  };

  const handleScroll = (): void => {
    const track = trackRef.current;
    if (!track || track.clientWidth === 0) return;
    setActiveIndex(Math.round(track.scrollLeft / track.clientWidth));
  };

  // preventDefault also keeps a gallery around the viewer from moving
  const handleKeyDown = (event: KeyboardEvent<HTMLDialogElement>): void => {
    const step =
      event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (step === 0) return;
    event.preventDefault();
    showPhoto(activeIndex + step);
  };

  // effects
  useEffect(() => {
    dialogRef.current?.showModal();
    const track = trackRef.current;
    if (track) track.scrollLeft = startIndex * track.clientWidth;
  }, [startIndex]);

  // render
  const renderPhoto = (photo: ViewerPhoto, index: number) => {
    const loading = index === startIndex ? 'eager' : 'lazy';
    if (isCloudinaryImageUrl(photo.src)) {
      return (
        <Image
          src={buildCloudinaryImageUrl(photo.src, PHOTO_VIEWER_IMAGE_WIDTH)}
          alt={photo.alt}
          fill
          unoptimized
          loading={loading}
          className="object-contain"
        />
      );
    }
    // a photo of another host is not ours: the placeholder, as on the puppy card
    if (!photo.src.startsWith('/')) {
      return (
        <Image
          src={PLACEHOLDER_IMAGE_SRC}
          alt={photo.alt}
          fill
          unoptimized
          className="object-contain"
        />
      );
    }
    return (
      <Image
        src={photo.src}
        alt={photo.alt}
        fill
        sizes="100vw"
        loading={loading}
        className="object-contain"
      />
    );
  };

  return (
    <dialog
      ref={dialogRef}
      aria-label={labels.label}
      onClose={onClose}
      onKeyDown={handleKeyDown}
      className="bg-ink text-on-dark backdrop:bg-ink fixed inset-0 m-0 h-dvh max-h-none w-dvw max-w-none overflow-hidden p-0"
    >
      <button
        type="button"
        aria-label={labels.close}
        onClick={() => dialogRef.current?.close()}
        className={`${ROUND_BUTTON_CLASS} right-3 top-[calc(0.75rem+env(safe-area-inset-top))] z-10`}
      >
        <XMarkIcon className="h-6 w-6" aria-hidden="true" />
      </button>

      <p
        aria-live="polite"
        className="absolute left-4 top-[calc(1.25rem+env(safe-area-inset-top))] z-10 text-sm font-bold tabular-nums"
      >
        {replaceText(labels.counter, {
          current: activeIndex + 1,
          total: photos.length,
        })}
      </p>

      <ul
        ref={trackRef}
        onScroll={handleScroll}
        className="flex h-full touch-manipulation snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {photos.map((photo, index) => (
          <li
            key={`${index}-${photo.src}`}
            className="h-full w-full shrink-0 snap-center px-2 py-16 md:px-20"
          >
            <div className="relative h-full w-full">
              {renderPhoto(photo, index)}
            </div>
          </li>
        ))}
      </ul>

      <button
        type="button"
        aria-label={labels.previous}
        aria-disabled={activeIndex === 0}
        onClick={() => showPhoto(activeIndex - 1)}
        className={`${ROUND_BUTTON_CLASS} left-4 top-1/2 hidden -translate-y-1/2 md:flex`}
      >
        <ChevronLeftIcon className="h-6 w-6" aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label={labels.next}
        aria-disabled={activeIndex === photos.length - 1}
        onClick={() => showPhoto(activeIndex + 1)}
        className={`${ROUND_BUTTON_CLASS} right-4 top-1/2 hidden -translate-y-1/2 md:flex`}
      >
        <ChevronRightIcon className="h-6 w-6" aria-hidden="true" />
      </button>
    </dialog>
  );
}
