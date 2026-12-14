'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import {
  buildCloudinaryVideoPosterUrl,
  buildCloudinaryVideoUrl,
} from '@/shared/media/cloudinary-url';
import {
  UPLOADED_VIDEO_MAIN_POSTER_WIDTH,
  UPLOADED_VIDEO_WIDTH,
} from '@/shared/media/constants';
import PuppyGalleryThumbnail from '@/features/puppies/components/puppy-gallery-thumbnail';
import PuppyImage from '@/features/puppies/components/puppy-image';
import { GALLERY_IMAGE_SIZES } from '@/features/puppies/constants';
import type { PuppyMedia } from '@/features/puppies/types';

export type GalleryItem = PuppyMedia & {
  // the thumbnail button label, already translated: "Ver foto 2"
  thumbnailLabel: string;
};

type PuppyGalleryProps = {
  items: GalleryItem[];
  imageAlt: string;
  label: string;
  videoUnsupported: string;
};

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

const SQUARE_FRAME_CLASS =
  'bg-surface md:rounded-image relative aspect-square overflow-hidden rounded-[20px]';

function getScrollBehavior(): ScrollBehavior {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches ? 'auto' : 'smooth';
}

// scrolls only the thumbnail row, never the page, until the thumbnail is visible
function scrollThumbnailIntoRow(
  row: HTMLElement,
  thumbnail: HTMLElement
): void {
  const left = thumbnail.offsetLeft;
  const right = left + thumbnail.offsetWidth;
  if (left < row.scrollLeft) {
    row.scrollTo({ left, behavior: getScrollBehavior() });
  } else if (right > row.scrollLeft + row.clientWidth) {
    row.scrollTo({
      left: right - row.clientWidth,
      behavior: getScrollBehavior(),
    });
  }
}

export default function PuppyGallery({
  items,
  imageAlt,
  label,
  videoUnsupported,
}: PuppyGalleryProps) {
  // state
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbnailRowRef = useRef<HTMLUListElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  // handlers
  const showItem = (index: number): void => {
    const track = trackRef.current;
    if (!track || index < 0 || index >= items.length) return;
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

  // arrows move between items only while the focus is inside the gallery; a focused
  // video keeps them for seeking
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (event.defaultPrevented) return;
    if (event.target instanceof Element && event.target.closest('video')) {
      return;
    }
    const step =
      event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (step === 0) return;
    event.preventDefault();
    showItem(activeIndex + step);
  };

  // effects
  useEffect(() => {
    trackRef.current
      ?.querySelectorAll<HTMLVideoElement>('video')
      .forEach(video => {
        if (Number(video.dataset.index) !== activeIndex) video.pause();
      });

    const row = thumbnailRowRef.current;
    const thumbnail = row?.children[activeIndex];
    if (row && thumbnail instanceof HTMLElement) {
      scrollThumbnailIntoRow(row, thumbnail);
    }
  }, [activeIndex]);

  // render
  if (items.length === 0) {
    return (
      <div className={SQUARE_FRAME_CLASS}>
        <PuppyImage
          src={null}
          alt={imageAlt}
          sizes={GALLERY_IMAGE_SIZES}
          loadPriority="high"
        />
      </div>
    );
  }

  return (
    <div onKeyDown={handleKeyDown}>
      <div
        ref={trackRef}
        onScroll={handleScroll}
        role="region"
        aria-label={label}
        tabIndex={0}
        className="bg-surface md:rounded-image flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-[20px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((item, index) => (
          <div
            key={item.id}
            className="relative aspect-square w-full shrink-0 snap-center"
          >
            {item.type === 'video' ? (
              <video
                src={buildCloudinaryVideoUrl(item.url, UPLOADED_VIDEO_WIDTH)}
                data-index={index}
                poster={
                  buildCloudinaryVideoPosterUrl(
                    item.url,
                    UPLOADED_VIDEO_MAIN_POSTER_WIDTH
                  ) ?? undefined
                }
                controls
                playsInline
                muted
                preload="metadata"
                className="bg-ink h-full w-full object-contain"
              >
                {videoUnsupported}
              </video>
            ) : (
              <PuppyImage
                src={item.url}
                alt={imageAlt}
                sizes={GALLERY_IMAGE_SIZES}
                loadPriority={index === 0 ? 'high' : 'lazy'}
              />
            )}
          </div>
        ))}
      </div>

      {items.length > 1 && (
        <ul
          ref={thumbnailRowRef}
          className="relative mt-3 flex gap-2 overflow-x-auto p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.map((item, index) => {
            const isActive = index === activeIndex;
            return (
              <li key={item.id} className="shrink-0">
                <button
                  type="button"
                  aria-label={item.thumbnailLabel}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={() => showItem(index)}
                  className={`bg-surface relative block h-16 w-16 overflow-hidden rounded-[14px] transition-[box-shadow] md:h-20 md:w-20 ${
                    isActive
                      ? 'ring-accent ring-[3px]'
                      : 'ring-line hover:ring-control ring-1'
                  }`}
                >
                  <PuppyGalleryThumbnail item={item} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
