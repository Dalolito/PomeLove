import Link from 'next/link';
import { CalendarIcon } from '@heroicons/react/24/outline';
import type { Dictionary } from '@/shared/i18n/dictionary';
import { addBreakOpportunities } from '@/shared/utils/add-break-opportunities';
import FemaleIcon from '@/features/puppies/components/female-icon';
import MaleIcon from '@/features/puppies/components/male-icon';
import PuppyImage, {
  type ImageLoadPriority,
} from '@/features/puppies/components/puppy-image';
import { CARD_IMAGE_SIZES } from '@/features/puppies/constants';
import type { PuppyCardData } from '@/features/puppies/types';
import { formatAge, formatCategoryMinPrice } from '@/features/puppies/utils';

type PuppyCardProps = {
  puppy: PuppyCardData;
  dict: Dictionary;
  locale: string;
  imageLoadPriority?: ImageLoadPriority;
};

// phone: icon beside the text; from md each half is narrow, so the icon goes on top
const BAND_ROW_CLASS =
  'flex min-h-10 items-center justify-center gap-2 px-2 py-1 text-[15px] font-bold md:min-h-14 md:flex-col md:gap-1 md:py-2 md:text-base';

export default function PuppyCard({
  puppy,
  dict,
  locale,
  imageLoadPriority = 'lazy',
}: PuppyCardProps) {
  // derived
  const GenderIcon = puppy.gender === 'male' ? MaleIcon : FemaleIcon;
  const status = puppy.available
    ? {
        label: dict.admin.table.status.available,
        textClass: 'text-available',
        dotClass: 'bg-available-dot',
      }
    : {
        label: dict.admin.table.status.unavailable,
        textClass: 'text-muted',
        dotClass: 'bg-adopted-dot',
      };

  // render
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
        <p
          className={`flex items-center gap-1.5 text-[13px] font-bold ${status.textClass}`}
        >
          <span
            aria-hidden="true"
            className={`h-2 w-2 rounded-full ${status.dotClass}`}
          />
          {status.label}
        </p>

        <h3 className="font-display mt-1 w-full text-xl font-bold [overflow-wrap:anywhere] md:text-[26px]">
          {puppy.name}
        </h3>

        <div className="border-line bg-surface -mx-3 mt-3 grid self-stretch border-y md:-mx-5 md:grid-cols-2">
          <p className={BAND_ROW_CLASS}>
            <GenderIcon className="h-5 w-5 shrink-0" />
            <span className="text-balance">
              {dict.admin.forms.gender[puppy.gender]}
            </span>
          </p>
          <p
            className={`${BAND_ROW_CLASS} border-line-strong border-t md:border-l md:border-t-0`}
          >
            <CalendarIcon className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="text-balance">
              {formatAge(puppy.ageYears, puppy.ageMonths, dict)}
            </span>
          </p>
        </div>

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
