'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import {
  buildCloudinaryVideoPosterUrl,
  buildCloudinaryVideoUrl,
} from '@/shared/media/cloudinary-url';
import CloudinaryVideo from '@/shared/media/components/cloudinary-video';
import PhotoViewerGroup from '@/shared/media/components/photo-viewer-group';
import PhotoViewerTrigger from '@/shared/media/components/photo-viewer-trigger';
import {
  UPLOADED_VIDEO_MAIN_POSTER_WIDTH,
  UPLOADED_VIDEO_WIDTH,
} from '@/shared/media/constants';
import type {
  PhotoViewerLabels,
  VideoPlayerLabels,
  ViewerPhoto,
} from '@/shared/media/types';
import { getScrollBehavior } from '@/shared/utils/scroll-behavior';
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
  videoLabels: VideoPlayerLabels;
  photoViewerLabels: PhotoViewerLabels;
};

const SQUARE_FRAME_CLASS =
  'bg-surface md:rounded-image relative aspect-square overflow-hidden rounded-[20px]';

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
  videoLabels,
  photoViewerLabels,
}: PuppyGalleryProps) {
  // state
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbnailRowRef = useRef<HTMLUListElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  // derived
  // the viewer pages through the photos only, never the videos
  const viewerPhotos: ViewerPhoto[] = items
    .filter(item => item.type === 'image')
    .map(item => ({ src: item.url, alt: imageAlt }));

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

  // arrows move between items only while the focus is inside the gallery
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (event.defaultPrevented) return;
    const step =
      event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (step === 0) return;
    event.preventDefault();
    showItem(activeIndex + step);
  };

  // effects
  useEffect(() => {
    const cells = Array.from(trackRef.current?.children ?? []);
    cells.forEach((cell, index) => {
      if (index !== activeIndex) cell.querySelector('video')?.pause();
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
    <PhotoViewerGroup photos={viewerPhotos} labels={photoViewerLabels}>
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
                <CloudinaryVideo
                  src={buildCloudinaryVideoUrl(item.url, UPLOADED_VIDEO_WIDTH)}
                  posterSrc={buildCloudinaryVideoPosterUrl(
                    item.url,
                    UPLOADED_VIDEO_MAIN_POSTER_WIDTH
                  )}
                  posterSizes={GALLERY_IMAGE_SIZES}
                  label={item.thumbnailLabel}
                  labels={videoLabels}
                  fit="contain"
                />
              ) : (
                <PhotoViewerTrigger src={item.url}>
                  <PuppyImage
                    src={item.url}
                    alt={imageAlt}
                    sizes={GALLERY_IMAGE_SIZES}
                    loadPriority={index === 0 ? 'high' : 'lazy'}
                  />
                </PhotoViewerTrigger>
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
    </PhotoViewerGroup>
  );
}
