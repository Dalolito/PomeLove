'use client';

import { useMemo, useEffect, useState } from 'react';
import { Puppy } from '@/domain/entities/Puppy';
import { Category } from '@/domain/entities/Category';
import { Dictionary } from '@/shared/i18n/dictionary';
import { useCatalogFilters } from '@/features/puppies/hooks/use-catalog-filters';
import { trackCatalogView } from '@/shared/analytics/tracking';
import CatalogHeader from '@/features/puppies/components/catalog-header';
import CatalogFilters from '@/features/puppies/components/catalog-filters';
import PuppyGrid from '@/features/puppies/components/puppy-grid';

interface CatalogContentProps {
  initialPuppies: Puppy[];
  categories: Category[];
  dict: Dictionary;
  locale: string;
  className?: string;
}

export default function CatalogContent({
  initialPuppies,
  categories,
  dict,
  locale,
  className = '',
}: CatalogContentProps) {
  const [forceUpdate, setForceUpdate] = useState(0);

  const cleanedPuppies = useMemo(() => {
    if (!initialPuppies || !Array.isArray(initialPuppies)) {
      return [];
    }

    return initialPuppies.filter(puppy => puppy && puppy.id);
  }, [initialPuppies]);

  const {
    filters,
    selectedCategory,
    isLoading,
    hasActiveFilters,
    filteredPuppies,
    updateFilter,
    clearFilters,
  } = useCatalogFilters({
    initialPuppies: cleanedPuppies,
    categories,
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      setForceUpdate(prev => prev + 1);
    }, 100);

    return () => clearTimeout(timer);
  }, [cleanedPuppies]);

  useEffect(() => {
    trackCatalogView();
  }, []);

  return (
    <div className={`container mx-auto px-4 py-8 ${className}`}>
      <CatalogHeader
        selectedCategory={selectedCategory}
        totalPuppies={filteredPuppies?.length || 0}
        availablePuppies={
          (filteredPuppies?.filter(puppy => puppy.available) || []).length
        }
        hasActiveFilters={hasActiveFilters}
        dict={dict}
        locale={locale}
        className="mb-8"
      />

      <CatalogFilters
        categories={categories}
        filters={filters}
        onFilterChange={updateFilter}
        onClearFilters={clearFilters}
        hasActiveFilters={hasActiveFilters}
        dict={dict}
        className="mb-8"
      />

      <PuppyGrid
        key={`puppy-grid-${forceUpdate}`}
        puppies={filteredPuppies || []}
        dict={dict}
        locale={locale}
        loading={isLoading}
        className="mt-8"
        isPublic={false}
      />
    </div>
  );
}
