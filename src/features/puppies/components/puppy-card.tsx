import Link from 'next/link';
import type { Dictionary } from '@/shared/i18n/dictionary';
import { addBreakOpportunities } from '@/shared/utils/add-break-opportunities';
import PuppyGenderAgeBand from '@/features/puppies/components/puppy-gender-age-band';
import PuppyImage, {
  type ImageLoadPriority,
} from '@/features/puppies/components/puppy-image';
import PuppyStatus from '@/features/puppies/components/puppy-status';
import { CARD_IMAGE_SIZES } from '@/features/puppies/constants';
import type { PuppyCardData } from '@/features/puppies/types';
import { formatCategoryMinPrice } from '@/features/puppies/utils';

type PuppyCardProps = {
  puppy: PuppyCardData;
  dict: Dictionary;
  locale: string;
  imageLoadPriority?: ImageLoadPriority;
};

export default function PuppyCard({
  puppy,
  dict,
  locale,
  imageLoadPriority = 'lazy',
}: PuppyCardProps) {
  return (
    <Link
      href={`/${locale}/puppy/${puppy.id}`}
      className="border-line bg-card shadow-card md:rounded-card group flex h-full flex-col overflow-hidden rounded-[18px] border transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5"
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

      <div className="flex min-w-0 flex-1 flex-col items-center px-3 pt-3 text-center md:px-5 md:pt-4">
        <PuppyStatus available={puppy.available} dict={dict} />

        <h3 className="font-display mt-1 w-full text-xl font-bold [overflow-wrap:anywhere] md:text-[26px]">
          {puppy.name}
        </h3>

        <PuppyGenderAgeBand
          gender={puppy.gender}
          ageYears={puppy.ageYears}
          ageMonths={puppy.ageMonths}
          dict={dict}
          layout="card"
        />

        <p className="text-muted mt-3 w-full min-w-0 text-[13px] [overflow-wrap:anywhere] md:text-[15px]">
          {addBreakOpportunities(puppy.category.name)}
        </p>

        <div className="mt-auto w-full pt-3">
          <p className="border-line flex flex-col items-center border-t py-3">
            <span className="text-muted text-xs">{dict.catalog.fromPrice}</span>
            <span className="text-base font-bold tabular-nums md:text-[19px]">
              {formatCategoryMinPrice(puppy.category, locale)}
            </span>
          </p>
        </div>
      </div>
    </Link>
  );
}
