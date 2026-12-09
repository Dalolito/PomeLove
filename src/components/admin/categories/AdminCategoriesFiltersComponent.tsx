'use client';

import { CategoryFilters } from '@/lib/types/filters';
import FilterSelect from '@/shared/components/ui/filter-select';
import FilterSearch from '@/shared/components/ui/filter-search';
import SecondaryButton from '@/shared/components/ui/secondary-button';
import { Dictionary } from '@/shared/i18n/dictionary';

interface AdminCategoriesFiltersComponentProps {
  filters: CategoryFilters;
  onFilterChange: (key: keyof CategoryFilters, value: any) => void;
  onSearchChange: (value: string) => void;
  onClearFilters: () => void;
  hasActiveFilters: boolean;
  dict: Dictionary;
  locale: string;
  className?: string;
}

export default function AdminCategoriesFiltersComponent({
  filters,
  onFilterChange,
  onSearchChange,
  onClearFilters,
  hasActiveFilters,
  dict,
  locale,
  className = '',
}: AdminCategoriesFiltersComponentProps) {
  const sortByOptions = [
    {
      value: 'name',
      label: dict.admin.categories.filters?.sortByName || 'Name',
    },
    {
      value: locale === 'es' ? 'minPriceCOP' : 'minPriceUSD',
      label: dict.admin.categories.filters?.sortByPrice || 'Price',
    },
  ];

  const sortOrderOptions = [
    {
      value: 'asc',
      label: dict.admin.categories.filters?.ascending || 'Ascending',
    },
    {
      value: 'desc',
      label: dict.admin.categories.filters?.descending || 'Descending',
    },
  ];

  return (
    <div
      className={`rounded-lg border border-gray-200 bg-white p-4 shadow-sm ${className}`}
    >
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-800">
          {dict.admin.categories.filters?.title || 'Search Filters'}
        </h3>
        {hasActiveFilters && (
          <SecondaryButton
            onClick={onClearFilters}
            size="sm"
            className="text-xs"
          >
            {dict.admin.categories.filters?.clearFilters || 'Clear filters'}
          </SecondaryButton>
        )}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <FilterSearch
          value={filters.search || ''}
          onChange={onSearchChange}
          placeholder={
            dict.admin.categories.filters?.searchPlaceholder ||
            'Search by name...'
          }
          label={dict.admin.categories.filters?.searchLabel || 'Search'}
        />
        <FilterSelect
          value={filters.sortBy || 'name'}
          onChange={value => onFilterChange('sortBy', value)}
          label={dict.admin.categories.filters?.sortBy || 'Sort by'}
          options={sortByOptions}
        />
        <FilterSelect
          value={filters.sortOrder || 'asc'}
          onChange={value => onFilterChange('sortOrder', value)}
          label={dict.admin.categories.filters?.sortOrder || 'Order'}
          options={sortOrderOptions}
        />
      </div>
    </div>
  );
}
