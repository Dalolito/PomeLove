import Image from 'next/image';
import type { Dictionary } from '@/shared/i18n/dictionary';
import { replaceText } from '@/shared/i18n/replace-text';
import {
  buildCloudinaryVideoPosterUrl,
  buildCloudinaryVideoUrl,
} from '@/shared/media/cloudinary-url';
import CloudinaryVideo from '@/shared/media/components/cloudinary-video';
import PhotoViewerTrigger from '@/shared/media/components/photo-viewer-trigger';
import AboutCheckList from '@/features/about/components/about-check-list';
import {
  BREEDING_LARGE_SIZES,
  BREEDING_MEDIA,
  BREEDING_SMALL_SIZES,
  type BreedingMediaItem,
  MOSAIC_SHAPE_CLASS,
  SECTION_LEAD_CLASS,
  SECTION_TITLE_CLASS,
  SMALL_VIDEO_WIDTH,
} from '@/features/about/constants';

type AboutBreedingProps = {
  breeding: Dictionary['about']['breeding'];
  videos: Dictionary['about']['videos'];
  videoLabels: Dictionary['media']['video'];
};

export default function AboutBreeding({
  breeding,
  videos,
  videoLabels,
}: AboutBreedingProps) {
  // render
  const renderMedia = (item: BreedingMediaItem) => {
    const sizes =
      item.shape === 'large' ? BREEDING_LARGE_SIZES : BREEDING_SMALL_SIZES;
    if (item.kind === 'photo') {
      return (
        <PhotoViewerTrigger src={item.src}>
          <Image
            src={item.src}
            alt={breeding.photos[item.altKey]}
            fill
            sizes={sizes}
            className="object-cover"
          />
        </PhotoViewerTrigger>
      );
    }
    return (
      <CloudinaryVideo
        src={buildCloudinaryVideoUrl(item.url, SMALL_VIDEO_WIDTH)}
        posterSrc={buildCloudinaryVideoPosterUrl(item.url, SMALL_VIDEO_WIDTH)}
        posterSizes={sizes}
        label={replaceText(videos.playBreeding, { n: item.number })}
        labels={videoLabels}
        fit="cover"
      />
    );
  };

  return (
    <section className="bg-surface grid gap-8 rounded-[20px] p-5 md:grid-cols-2 md:items-center md:gap-12 md:rounded-[28px] md:p-12">
      <div>
        <h2 className={SECTION_TITLE_CLASS}>{breeding.title}</h2>
        <p className={`${SECTION_LEAD_CLASS} mb-6 text-pretty md:mb-8`}>
          {breeding.subtitle}
        </p>
        <AboutCheckList items={breeding.features} />
      </div>

      <ul className="grid grid-flow-dense auto-rows-[140px] grid-cols-2 gap-3 md:auto-rows-[150px] md:grid-cols-3">
        {BREEDING_MEDIA.map(item => (
          <li
            key={item.kind === 'photo' ? item.src : item.url}
            className={`bg-card relative overflow-hidden rounded-2xl ${MOSAIC_SHAPE_CLASS[item.shape]}`}
          >
            {renderMedia(item)}
          </li>
        ))}
      </ul>
    </section>
  );
}
