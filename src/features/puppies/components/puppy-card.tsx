import Link from 'next/link';
import { ChatBubbleOvalLeftEllipsisIcon } from '@heroicons/react/24/outline';
import WhatsAppLink from '@/shared/contact/components/whatsapp-link';
import type { Dictionary } from '@/shared/i18n/dictionary';
import { replaceText } from '@/shared/i18n/replace-text';
import { addBreakOpportunities } from '@/shared/utils/add-break-opportunities';
import PuppyGenderAgeBand from '@/features/puppies/components/puppy-gender-age-band';
import PuppyImage, {
  type ImageLoadPriority,
} from '@/features/puppies/components/puppy-image';
import PuppyStatus from '@/features/puppies/components/puppy-status';
import {
  CARD_IMAGE_SIZES,
  CARD_SUBGRID_CLASS,
} from '@/features/puppies/constants';
import type { PuppyCardData } from '@/features/puppies/types';
import {
  buildPuppyWhatsAppUrl,
  formatCategoryMinPrice,
} from '@/features/puppies/utils';

type PuppyCardProps = {
  puppy: PuppyCardData;
  dict: Dictionary;
  locale: string;
  imageLoadPriority?: ImageLoadPriority;
};

// six rows: photo, header, band, category, price and the WhatsApp button,
// which only available puppies have (the row stays empty for the rest).
// with subgrid each one takes the height of the tallest in its grid row.
// the name links to the detail page and its ::after covers the whole card;
// the WhatsApp button sits above it
export default function PuppyCard({
  puppy,
  dict,
  locale,
  imageLoadPriority = 'lazy',
}: PuppyCardProps) {
  // derived
  const whatsappLabels = dict.catalog.card;

  return (
    <article
      className={`border-line bg-card shadow-card md:rounded-card has-[h3_a:focus-visible]:outline-accent group relative h-full overflow-hidden rounded-[18px] border text-center transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 has-[h3_a:focus-visible]:outline-2 has-[h3_a:focus-visible]:outline-offset-2 ${CARD_SUBGRID_CLASS}`}
    >
      <div className="bg-surface relative aspect-square overflow-hidden">
        <PuppyImage
          src={puppy.mainImageUrl}
          alt={`${puppy.name} - ${puppy.category.name}`}
          sizes={CARD_IMAGE_SIZES}
          loadPriority={imageLoadPriority}
          className="transition-transform duration-200 ease-out group-hover:scale-[1.03]"
        />
      </div>

      <div className="flex min-w-0 flex-col items-center px-3 pb-3 pt-3 md:px-5 md:pt-4">
        <PuppyStatus available={puppy.available} dict={dict} />
        <h3 className="font-display mt-1 w-full text-balance text-[17px] font-bold leading-[1.15] [overflow-wrap:anywhere] md:text-[21px]">
          {/* with :has() the card draws the focus ring; without it the link keeps its own */}
          <Link
            href={`/${locale}/puppy/${puppy.id}`}
            className="after:absolute after:inset-0 after:content-[''] supports-[selector(:has(*))]:focus-visible:outline-none"
          >
            {puppy.name}
          </Link>
        </h3>
      </div>

      <PuppyGenderAgeBand
        gender={puppy.gender}
        ageYears={puppy.ageYears}
        ageMonths={puppy.ageMonths}
        dict={dict}
        layout="card"
      />

      <p className="text-muted min-w-0 px-3 pt-3 text-[12.5px] [overflow-wrap:anywhere] md:px-5 md:text-sm">
        {addBreakOpportunities(puppy.category.name)}
      </p>

      <p className="border-line mx-3 mt-auto flex flex-wrap items-baseline justify-center gap-x-1.5 border-t py-3 md:mx-5">
        <span className="text-muted text-xs">{dict.catalog.fromPrice}</span>
        <span className="text-[15px] font-bold tabular-nums md:text-lg">
          {formatCategoryMinPrice(puppy.category, locale)}
        </span>
      </p>

      {puppy.available && (
        <div className="relative z-10 px-3 pb-3 md:px-5 md:pb-4">
          <WhatsAppLink
            href={buildPuppyWhatsAppUrl(puppy, dict)}
            leadLabel={puppy.name}
            ariaLabel={replaceText(whatsappLabels.whatsappAriaLabel, {
              name: puppy.name,
            })}
            className="border-accent text-accent hover:bg-surface flex min-h-11 w-full items-center justify-center gap-2 rounded-full border-2 px-3 text-sm font-bold transition-colors md:text-[15px]"
          >
            <ChatBubbleOvalLeftEllipsisIcon
              className="h-5 w-5 shrink-0"
              aria-hidden="true"
            />
            <span className="md:hidden">{whatsappLabels.whatsappShort}</span>
            <span className="hidden md:inline">
              {whatsappLabels.whatsappLong}
            </span>
          </WhatsAppLink>
        </div>
      )}
    </article>
  );
}
