import Link from 'next/link';
import type { Dictionary } from '@/shared/i18n/dictionary';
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
import { formatCategoryMinPrice } from '@/features/puppies/utils';

type PuppyCardProps = {
  puppy: PuppyCardData;
  dict: Dictionary;
  locale: string;
  imageLoadPriority?: ImageLoadPriority;
};

// five direct children: photo, header, band, category and price.
// with subgrid each one takes the height of the tallest in its grid row
export default function PuppyCard({
  puppy,
  dict,
  locale,
  imageLoadPriority = 'lazy',
}: PuppyCardProps) {
  return (
    <Link
      href={`/${locale}/puppy/${puppy.id}`}
      className={`border-line bg-card shadow-card md:rounded-card group h-full overflow-hidden rounded-[18px] border text-center transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 ${CARD_SUBGRID_CLASS}`}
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
          {puppy.name}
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
    </Link>
  );
}
