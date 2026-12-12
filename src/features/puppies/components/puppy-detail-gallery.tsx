'use client';

import { MediaFile } from '@/shared/media/types';
import { Dictionary } from '@/shared/i18n/dictionary';
import PuppyGalleryCarousel from '@/features/puppies/components/puppy-gallery-carousel';

interface PuppyDetailGalleryProps {
  media: MediaFile[];
  imageAlt: string;
  dict: Dictionary;
  className?: string;
}

export default function PuppyDetailGallery({
  media,
  imageAlt,
  dict,
  className = '',
}: PuppyDetailGalleryProps) {
  return (
    <PuppyGalleryCarousel
      media={media}
      imageAlt={imageAlt}
      className={className}
    />
  );
}
