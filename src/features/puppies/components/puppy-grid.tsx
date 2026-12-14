import type { Dictionary } from '@/shared/i18n/dictionary';
import PuppyCard from '@/features/puppies/components/puppy-card';
import type { ImageLoadPriority } from '@/features/puppies/components/puppy-image';
import { CARD_SUBGRID_CLASS } from '@/features/puppies/constants';
import type { PuppyCardData } from '@/features/puppies/types';

// cards in the first row on the widest grid (4 columns)
const FIRST_ROW_CARDS = 4;

// the first photo is the LCP; the rest of the first row loads normally.
// below the fold (home) another image is the LCP, so every photo waits
function getImageLoadPriority(
  index: number,
  isBelowTheFold: boolean
): ImageLoadPriority {
  if (isBelowTheFold) return 'lazy';
  if (index === 0) return 'high';
  return index < FIRST_ROW_CARDS ? 'auto' : 'lazy';
}

type PuppyGridProps = {
  puppies: PuppyCardData[];
  dict: Dictionary;
  locale: string;
  isBelowTheFold?: boolean;
};

export default function PuppyGrid({
  puppies,
  dict,
  locale,
  isBelowTheFold = false,
}: PuppyGridProps) {
  if (puppies.length === 0) {
    return (
      <div className="mx-auto max-w-sm py-12 text-center">
        <h3 className="font-display text-xl font-bold">
          {dict.catalog.empty.title}
        </h3>
        <p className="text-muted mt-2">{dict.catalog.empty.description}</p>
      </div>
    );
  }

  return (
    // no row gap: it would fall between the five rows inside each card.
    // the bottom padding of each item separates the card rows instead
    <ul className="-mb-[10px] grid grid-cols-2 gap-x-[10px] sm:-mb-6 sm:grid-cols-[repeat(auto-fill,minmax(230px,1fr))] sm:gap-x-6">
      {puppies.map((puppy, index) => (
        <li
          key={puppy.id}
          className={`pb-[10px] sm:pb-6 ${CARD_SUBGRID_CLASS}`}
        >
          <PuppyCard
            puppy={puppy}
            dict={dict}
            locale={locale}
            imageLoadPriority={getImageLoadPriority(index, isBelowTheFold)}
          />
        </li>
      ))}
    </ul>
  );
}
