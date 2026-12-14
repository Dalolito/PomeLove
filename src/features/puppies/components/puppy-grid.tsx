import type { Dictionary } from '@/shared/i18n/dictionary';
import PuppyCard from '@/features/puppies/components/puppy-card';
import type { ImageLoadPriority } from '@/features/puppies/components/puppy-card-image';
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
    <ul className="grid grid-cols-2 gap-[10px] sm:grid-cols-[repeat(auto-fill,minmax(230px,1fr))] sm:gap-6">
      {puppies.map((puppy, index) => (
        <li key={puppy.id}>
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
