import ContactBand from '@/shared/contact/components/contact-band';
import WhatsAppContactActions from '@/shared/contact/components/whatsapp-contact-actions';
import WhatsAppStickyBar from '@/shared/contact/components/whatsapp-sticky-bar';
import type { Dictionary } from '@/shared/i18n/dictionary';
import { replaceText } from '@/shared/i18n/replace-text';
import PuppyBreadcrumb from '@/features/puppies/components/puppy-breadcrumb';
import PuppyDetailParents from '@/features/puppies/components/puppy-detail-parents';
import PuppyDetailSummary from '@/features/puppies/components/puppy-detail-summary';
import PuppyGallery, {
  type GalleryItem,
} from '@/features/puppies/components/puppy-gallery';
import PuppyViewTracker from '@/features/puppies/components/puppy-view-tracker';
import type { PuppyDetailData } from '@/features/puppies/types';
import {
  buildPuppyWhatsAppUrl,
  getLocalizedDescription,
} from '@/features/puppies/utils';

type PuppyDetailProps = {
  puppy: PuppyDetailData;
  dict: Dictionary;
  locale: string;
};

// the phone number never wraps in the middle
const NON_BREAKING_SPACE = '\u00a0';
// the analytics category when a puppy has none, as before
const DEFAULT_TRACKING_CATEGORY = 'puppy';

export default function PuppyDetail({ puppy, dict, locale }: PuppyDetailProps) {
  // derived
  const labels = dict.puppyDetail;
  const description = getLocalizedDescription(puppy, locale).trim();
  // every WhatsApp action of this page asks about this puppy
  const whatsapp = {
    href: buildPuppyWhatsAppUrl(puppy, dict),
    label: puppy.available
      ? dict.buttons.ask_about_puppy
      : dict.buttons.ask_about_similar,
  };
  const galleryItems: GalleryItem[] = puppy.media.map((media, index) => ({
    ...media,
    thumbnailLabel: replaceText(
      media.type === 'video'
        ? labels.gallery.viewVideo
        : labels.gallery.viewPhoto,
      { n: index + 1 }
    ),
  }));

  // render
  return (
    <div className="mx-auto max-w-[1240px] px-4 py-4 md:px-8 md:py-8">
      <PuppyViewTracker
        puppyId={puppy.id}
        puppyName={puppy.name}
        categoryName={puppy.category.name || DEFAULT_TRACKING_CATEGORY}
      />

      <PuppyBreadcrumb locale={locale} puppyName={puppy.name} dict={dict} />

      <div className="mt-2 grid gap-8 md:mt-4 md:grid-cols-2 md:items-start md:gap-12">
        <PuppyGallery
          items={galleryItems}
          imageAlt={`${puppy.name} - ${puppy.category.name}`}
          label={replaceText(labels.gallery.label, { name: puppy.name })}
          videoUnsupported={labels.gallery.videoUnsupported}
        />
        <PuppyDetailSummary
          puppy={puppy}
          whatsapp={whatsapp}
          dict={dict}
          locale={locale}
        />
      </div>

      <div className="mt-10 flex flex-col gap-10 md:mt-20 md:gap-20">
        {description && (
          <section className="mx-auto w-full max-w-3xl">
            <h2 className="font-display text-balance text-[26px] font-bold leading-[1.1] md:text-[40px] md:leading-[1.05]">
              {labels.description}
            </h2>
            <p className="mt-4 whitespace-pre-line text-pretty md:text-[17px] md:leading-[1.55]">
              {description}
            </p>
          </section>
        )}

        <PuppyDetailParents
          puppyName={puppy.name}
          fatherImage={puppy.fatherImage}
          motherImage={puppy.motherImage}
          dict={dict}
        />

        <ContactBand
          title={dict.home.contactTitle}
          description={dict.home.contactDescription}
          details={replaceText(labels.contactDetails, {
            location: dict.footer.location,
            phone: dict.footer.phone.replaceAll(' ', NON_BREAKING_SPACE),
          })}
        >
          <WhatsAppContactActions
            whatsapp={{ ...whatsapp, leadLabel: puppy.name }}
            facebookLabel={dict.home.facebookText}
          />
        </ContactBand>
      </div>

      <WhatsAppStickyBar
        href={whatsapp.href}
        label={whatsapp.label}
        leadLabel={puppy.name}
      />
    </div>
  );
}
