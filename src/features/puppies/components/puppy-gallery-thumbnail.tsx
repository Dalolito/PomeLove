import Image from 'next/image';
import { PlayIcon } from '@heroicons/react/24/solid';
import { buildCloudinaryVideoPosterUrl } from '@/shared/media/cloudinary-url';
import { UPLOADED_VIDEO_THUMBNAIL_POSTER_WIDTH } from '@/shared/media/constants';
import type { GalleryItem } from '@/features/puppies/components/puppy-gallery';
import PuppyImage from '@/features/puppies/components/puppy-image';
import { GALLERY_THUMBNAIL_SIZES } from '@/features/puppies/constants';

type PuppyGalleryThumbnailProps = {
  item: GalleryItem;
};

// the picture inside a thumbnail button; the button carries the label
export default function PuppyGalleryThumbnail({
  item,
}: PuppyGalleryThumbnailProps) {
  if (item.type === 'image') {
    return (
      <PuppyImage
        src={item.url}
        alt=""
        sizes={GALLERY_THUMBNAIL_SIZES}
        loadPriority="lazy"
      />
    );
  }

  const posterUrl = buildCloudinaryVideoPosterUrl(
    item.url,
    UPLOADED_VIDEO_THUMBNAIL_POSTER_WIDTH
  );
  return (
    <>
      {posterUrl && (
        // already sized by Cloudinary, so the Next optimizer is skipped
        <Image
          src={posterUrl}
          alt=""
          fill
          unoptimized
          className="object-cover"
        />
      )}
      <span className="bg-ink/55 text-on-dark absolute inset-0 flex items-center justify-center">
        <PlayIcon className="h-7 w-7" aria-hidden="true" />
      </span>
    </>
  );
}
