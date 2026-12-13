import Link from 'next/link';
import { ChevronDownIcon, FunnelIcon } from '@heroicons/react/24/outline';
import type { Dictionary } from '@/shared/i18n/dictionary';
import CatalogFilterFields from '@/features/puppies/components/catalog-filter-fields';
import type {
  CatalogAvailability,
  CatalogCategory,
  CatalogSearchFilters,
} from '@/features/puppies/types';
import { buildCatalogHref } from '@/features/puppies/utils';

type CatalogFiltersProps = {
  locale: string;
  filters: CatalogSearchFilters;
  categories: CatalogCategory[];
  dict: Dictionary;
};

const CHIP_CLASS =
  'inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-bold transition-colors';
const CLEAR_LINK_CLASS =
  'inline-flex min-h-11 items-center font-bold text-link transition-colors hover:text-link-hover';

export default function CatalogFilters({
  locale,
  filters,
  categories,
  dict,
}: CatalogFiltersProps) {
  // derived
  const labels = dict.catalog.filters;
  const hasSelectFilters = filters.categoryId !== undefined || !!filters.gender;
  const hasActiveFilters = hasSelectFilters || !!filters.availability;
  const chips: { availability?: CatalogAvailability; label: string }[] = [
    { availability: 'available', label: labels.available },
    { availability: 'adopted', label: labels.unavailable },
    { availability: undefined, label: labels.allAvailability },
  ];
  const fieldsProps = { locale, filters, categories, dict };

  // render
  const availabilityChips = (
    <nav aria-label={labels.availability}>
      <ul className="flex flex-wrap justify-center gap-2">
        {chips.map(chip => {
          const isActive = chip.availability === filters.availability;
          return (
            <li key={chip.label}>
              <Link
                href={buildCatalogHref(locale, {
                  ...filters,
                  availability: chip.availability,
                })}
                scroll={false}
                aria-current={isActive ? 'page' : undefined}
                className={`${CHIP_CLASS} ${
                  isActive
                    ? 'border-ink bg-ink text-on-dark'
                    : 'border-control bg-card text-ink hover:bg-surface'
                }`}
              >
                {chip.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );

  const clearLink = hasActiveFilters && (
    <Link
      href={`/${locale}/catalog`}
      scroll={false}
      className={CLEAR_LINK_CLASS}
    >
      {labels.clearFilters}
    </Link>
  );

  return (
    <>
      <div className="flex flex-col gap-3 md:hidden">
        {availabilityChips}
        <details
          open={hasSelectFilters}
          className="border-line bg-card group rounded-[18px] border"
        >
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-center gap-2 px-4 font-bold [&::-webkit-details-marker]:hidden">
            <FunnelIcon className="h-5 w-5" aria-hidden="true" />
            {labels.title}
            <ChevronDownIcon
              className="h-4 w-4 transition-transform group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <div className="border-line flex flex-col items-center gap-2 border-t p-4">
            <div className="w-full">
              <CatalogFilterFields idPrefix="phone-filters" {...fieldsProps} />
            </div>
            {clearLink}
          </div>
        </details>
      </div>

      <div className="rounded-card border-line bg-card hidden flex-wrap items-end justify-center gap-x-6 gap-y-4 border px-6 py-5 md:flex">
        <p className="self-center font-bold">{labels.title}</p>
        <CatalogFilterFields idPrefix="desktop-filters" {...fieldsProps} />
        <div className="flex flex-col gap-1">
          <span aria-hidden="true" className="text-[13px] font-bold">
            {labels.availability}
          </span>
          {availabilityChips}
        </div>
        {clearLink}
      </div>
    </>
  );
}
