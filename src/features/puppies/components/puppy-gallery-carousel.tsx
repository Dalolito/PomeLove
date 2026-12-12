'use client';

import { useState, useEffect, useRef } from 'react';
import { PuppyMedia } from '@/features/puppies/types';
import MediaCarouselImage from '@/shared/media/components/media-carousel-image';
import {
  GALLERY_IMAGE_SIZES,
  GALLERY_IMAGE_WIDTHS,
  GALLERY_MODAL_WIDTHS,
  GALLERY_THUMBNAIL_WIDTHS,
} from '@/features/puppies/constants';

interface PuppyGalleryCarouselProps {
  media: PuppyMedia[];
  imageAlt: string;
  className?: string;
}

export default function PuppyGalleryCarousel({
  media,
  imageAlt,
  className = '',
}: PuppyGalleryCarouselProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (showModal) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [showModal]);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(
        window.innerWidth <= 768 || /Mobi|Android/i.test(navigator.userAgent)
      );
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const validMedia =
    media?.filter(
      item =>
        item &&
        (item.type === 'image' || item.type === 'video') &&
        item.url &&
        typeof item.url === 'string' &&
        item.url.trim() !== '' &&
        item.url !== 'null' &&
        item.url !== 'undefined' &&
        !item.url.includes('undefined') &&
        !item.url.includes('null')
    ) || [];

  const hasMedia = validMedia.length > 0;

  useEffect(() => {
    if (selectedIndex >= validMedia.length && validMedia.length > 0) {
      setSelectedIndex(0);
    }
    // Resetear estado del video cuando cambia el media
    setIsVideoPlaying(false);
  }, [selectedIndex, validMedia.length]);

  if (!hasMedia) {
    return (
      <div
        className={`rounded-lg border border-gray-200 bg-white shadow-sm ${className}`}
      >
        <div className="flex aspect-square items-center justify-center bg-gray-100">
          <MediaCarouselImage
            src="/placeholder-puppy.svg"
            alt={imageAlt}
            priority
          />
        </div>
      </div>
    );
  }

  const nextSlide = () => {
    setSelectedIndex(prev => (prev + 1) % validMedia.length);
  };

  const prevSlide = () => {
    setSelectedIndex(
      prev => (prev - 1 + validMedia.length) % validMedia.length
    );
  };

  const goToSlide = (index: number) => {
    if (index >= 0 && index < validMedia.length) {
      setSelectedIndex(index);
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;

    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (isLeftSwipe && validMedia.length > 1) {
      nextSlide();
    }
    if (isRightSwipe && validMedia.length > 1) {
      prevSlide();
    }

    setTouchStart(null);
    setTouchEnd(null);
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (validMedia.length <= 1) return;

      switch (event.key) {
        case 'ArrowLeft':
          event.preventDefault();
          prevSlide();
          break;
        case 'ArrowRight':
          event.preventDefault();
          nextSlide();
          break;
        case 'Escape':
          setShowModal(false);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [validMedia.length]);

  const getCurrentMedia = () => {
    if (selectedIndex >= 0 && selectedIndex < validMedia.length) {
      return validMedia[selectedIndex];
    }
    return null;
  };

  const handleVideoClick = () => {
    if (currentMedia?.type === 'video' && videoRef.current) {
      const video = videoRef.current;

      if (video.paused) {
        video.muted = true;
        video.playsInline = true;
        video.volume = 0;

        video
          .play()
          .then(() => {
            setIsVideoPlaying(true);
          })
          .catch(error => {
            console.error('Video play failed:', error);
          });
      } else {
        video.pause();
        setIsVideoPlaying(false);
      }
    }
  };

  const currentMedia = getCurrentMedia();

  if (!currentMedia) {
    return (
      <div
        className={`rounded-lg border border-gray-200 bg-white shadow-sm ${className}`}
      >
        <div className="flex aspect-square items-center justify-center bg-gray-100">
          <MediaCarouselImage
            src="/placeholder-puppy.svg"
            alt={imageAlt}
            priority
          />
        </div>
      </div>
    );
  }

  return (
    <>
      <div
        className={`rounded-lg border border-gray-200 bg-white shadow-sm ${className}`}
      >
        <div
          className="relative aspect-square overflow-hidden rounded-t-lg bg-gray-100"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {currentMedia.type === 'video' ? (
            <>
              <video
                ref={videoRef}
                src={currentMedia.url}
                autoPlay={!isMobile} // Solo autoplay en desktop
                muted
                loop
                playsInline
                className="h-full w-full cursor-pointer object-contain"
                onClick={() => {
                  if (isMobile) {
                    handleVideoClick();
                  } else {
                    setShowModal(true);
                  }
                }}
                onPlay={() => setIsVideoPlaying(true)}
                onPause={() => setIsVideoPlaying(false)}
              >
                Tu navegador no soporta el elemento de video.
              </video>

              {/* Overlay de play para móvil cuando el video no se reproduce */}
              {isMobile && !isVideoPlaying && (
                <button
                  className="absolute inset-0 z-30 flex items-center justify-center bg-black bg-opacity-30 opacity-100 transition-opacity duration-300"
                  onClick={handleVideoClick}
                  aria-label="Play video"
                >
                  <div className="rounded-full bg-white bg-opacity-90 p-4">
                    <svg
                      className="h-10 w-10 text-gray-800"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M8 5v10l8-5-8-5z" />
                    </svg>
                  </div>
                </button>
              )}
            </>
          ) : (
            <MediaCarouselImage
              src={currentMedia.url}
              alt={`${imageAlt} ${selectedIndex + 1}`}
              widths={GALLERY_IMAGE_WIDTHS}
              sizes={GALLERY_IMAGE_SIZES}
              // the first media is the LCP image in the server html
              priority={selectedIndex === 0}
              className="cursor-pointer transition-transform duration-200 hover:scale-105"
              onClick={() => setShowModal(true)}
            />
          )}

          {validMedia.length > 1 && (
            <>
              <button
                onClick={prevSlide}
                className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-black bg-opacity-50 p-3 text-white transition-all hover:bg-opacity-70"
                aria-label="Previous"
              >
                <svg
                  className="h-7 w-7"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
              </button>

              <button
                onClick={nextSlide}
                className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-black bg-opacity-50 p-3 text-white transition-all hover:bg-opacity-70"
                aria-label="Next"
              >
                <svg
                  className="h-7 w-7"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </button>
            </>
          )}

          <div className="absolute bottom-2 right-2 rounded-lg bg-black bg-opacity-50 px-2 py-1 text-sm text-white">
            {currentMedia.type === 'video' ? (
              <svg
                className="inline h-4 w-4"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
              </svg>
            ) : (
              <svg
                className="inline h-4 w-4"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z"
                  clipRule="evenodd"
                />
              </svg>
            )}{' '}
            {selectedIndex + 1} / {validMedia.length}
          </div>

          {validMedia.length > 1 && (
            <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1 sm:hidden">
              {validMedia.map((_, index) => (
                <button
                  key={index}
                  onClick={() => goToSlide(index)}
                  className={`h-1.5 w-1.5 rounded-full transition-all ${
                    selectedIndex === index
                      ? 'bg-white'
                      : 'bg-white bg-opacity-50 hover:bg-opacity-75'
                  }`}
                  aria-label={`Go to ${validMedia[index].type} ${index + 1}`}
                />
              ))}
            </div>
          )}
        </div>

        {validMedia.length > 1 && (
          <div className="border-t border-gray-100 p-2">
            <div className="flex justify-center gap-1 overflow-x-auto">
              {validMedia.slice(0, 6).map((mediaItem, index) => (
                <button
                  key={`thumb-${mediaItem.id}-${index}`}
                  onClick={() => goToSlide(index)}
                  className={`relative h-12 w-12 flex-shrink-0 overflow-hidden rounded border-2 transition-all ${
                    selectedIndex === index
                      ? 'border-blue-500 ring-1 ring-blue-200'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {mediaItem.type === 'video' ? (
                    <div className="flex h-full w-full items-center justify-center bg-gray-800 text-white">
                      <svg
                        className="h-4 w-4"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
                      </svg>
                    </div>
                  ) : (
                    <MediaCarouselImage
                      src={mediaItem.url}
                      alt={`${imageAlt} ${index + 1}`}
                      widths={GALLERY_THUMBNAIL_WIDTHS}
                    />
                  )}
                </button>
              ))}
              {validMedia.length > 6 && (
                <div className="flex h-12 w-12 items-center justify-center rounded border-2 border-gray-200 bg-gray-50 text-xs text-gray-500">
                  +{validMedia.length - 6}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {showModal && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black bg-opacity-90"
          style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}
          onClick={() => setShowModal(false)}
        >
          <button
            onClick={() => setShowModal(false)}
            className="absolute right-4 top-4 z-10 text-white hover:text-gray-300"
          >
            <svg
              className="h-8 w-8"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>

          <div className="relative flex h-[90vh] w-[90vw] items-center justify-center p-4">
            {currentMedia.type === 'video' ? (
              <video
                src={currentMedia.url}
                autoPlay={!isMobile}
                muted
                loop
                playsInline
                className="h-full w-full object-contain"
                onClick={event => {
                  if (isMobile) {
                    // Permitir controles nativos en el modal para móvil
                    const video = event.target as HTMLVideoElement;
                    if (video.paused) {
                      video.play();
                    } else {
                      video.pause();
                    }
                  }
                }}
              >
                Tu navegador no soporta el elemento de video.
              </video>
            ) : (
              <MediaCarouselImage
                src={currentMedia.url}
                alt={imageAlt}
                widths={GALLERY_MODAL_WIDTHS}
                className="h-full w-full object-contain"
              />
            )}

            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-lg bg-black bg-opacity-50 px-4 py-2 text-white">
              {currentMedia.type === 'video' ? (
                <svg
                  className="inline h-4 w-4"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
                </svg>
              ) : (
                <svg
                  className="inline h-4 w-4"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z"
                    clipRule="evenodd"
                  />
                </svg>
              )}{' '}
              {selectedIndex + 1} / {validMedia.length}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
