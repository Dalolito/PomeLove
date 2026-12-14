import Image from 'next/image';
import StatsGrid from '@/shared/components/ui/stats-grid';
import { CLIENT_PHOTO_SOURCES } from '@/shared/config/client-photos';
import type { Dictionary } from '@/shared/i18n/dictionary';
import PhotoViewerTrigger from '@/shared/media/components/photo-viewer-trigger';
import {
  ABOUT_CLIENT_PHOTOS,
  MOSAIC_SHAPE_CLASS,
  MOSAIC_SHAPE_SIZES,
  SECTION_LEAD_CLASS,
  SECTION_TITLE_CLASS,
  SUBSECTION_TITLE_CLASS,
} from '@/features/about/constants';

type AboutHappyClientsProps = {
  happyClients: Dictionary['about']['happyClients'];
  photoAlts: Dictionary['clientPhotos'];
};

export default function AboutHappyClients({
  happyClients,
  photoAlts,
}: AboutHappyClientsProps) {
  return (
    <section>
      <div className="mx-auto mb-8 max-w-2xl text-center md:mb-12">
        <h2 className={SECTION_TITLE_CLASS}>{happyClients.title}</h2>
        <p className={SECTION_LEAD_CLASS}>{happyClients.subtitle}</p>
      </div>

      <StatsGrid labels={happyClients.stats} />

      <h3 className={`${SUBSECTION_TITLE_CLASS} mt-10 md:mt-16`}>
        {happyClients.photosTitle}
      </h3>
      <ul className="mt-4 grid grid-flow-dense auto-rows-[160px] grid-cols-2 gap-3 md:mt-6 md:auto-rows-[200px] md:grid-cols-5">
        {ABOUT_CLIENT_PHOTOS.map(({ photo, shape }) => (
          <li
            key={photo}
            className={`bg-surface relative overflow-hidden rounded-2xl ${MOSAIC_SHAPE_CLASS[shape]}`}
          >
            <PhotoViewerTrigger src={CLIENT_PHOTO_SOURCES[photo]}>
              <Image
                src={CLIENT_PHOTO_SOURCES[photo]}
                alt={photoAlts[photo]}
                fill
                sizes={MOSAIC_SHAPE_SIZES[shape]}
                className="object-cover"
              />
            </PhotoViewerTrigger>
          </li>
        ))}
      </ul>
    </section>
  );
}
