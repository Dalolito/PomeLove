'use client';

import { memo, useMemo, useCallback } from 'react';
import { PuppyCardData } from '@/features/puppies/types';
import { Dictionary } from '@/shared/i18n/dictionary';
import PuppyCard from '@/features/puppies/components/puppy-card';
import PuppyCardSkeleton from '@/features/puppies/components/puppy-card-skeleton';
import type { ImageLoadPriority } from '@/features/puppies/components/puppy-card-image';

// cards in the first row on the widest grid (4 columns)
const FIRST_ROW_CARDS = 4;

// the first photo is the LCP; the rest of the first row loads normally
function getImageLoadPriority(index: number): ImageLoadPriority {
  if (index === 0) return 'high';
  return index < FIRST_ROW_CARDS ? 'auto' : 'lazy';
}

interface PuppyGridProps {
  puppies: PuppyCardData[];
  dict: Dictionary;
  locale: string;
  loading?: boolean;
  className?: string;
  isPublic?: boolean;
}

function PuppyGrid({
  puppies,
  dict,
  locale,
  loading = false,
  className = '',
  isPublic = false,
}: PuppyGridProps) {
  const validPuppies = useMemo(() => {
    if (!puppies || !Array.isArray(puppies)) {
      return [];
    }

    return puppies.filter(puppy => {
      if (!puppy || !puppy.id) {
        return false;
      }
      if (isPublic && !puppy.available) {
        return false;
      }
      return true;
    });
  }, [puppies, isPublic]);

  const handleCardError = useCallback((puppyId: string, error: any) => {
    console.error(`Error rendering puppy card ${puppyId}:`, error);
  }, []);

  if (loading) {
    return (
      <div
        className={`grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${className}`}
      >
        {Array.from({ length: 8 }).map((_, index) => (
          <PuppyCardSkeleton key={`skeleton-${index}`} />
        ))}
      </div>
    );
  }

  if (validPuppies.length === 0) {
    return (
      <div className={`py-12 text-center ${className}`}>
        <div className="mx-auto max-w-sm">
          <div className="mb-4 text-6xl">🐕</div>
          <h3 className="mb-2 text-lg font-semibold text-gray-900">
            {isPublic ? dict.catalog.empty.title : dict.admin.table.empty.title}
          </h3>
          <p className="text-gray-600">
            {isPublic
              ? dict.catalog.empty.description
              : dict.admin.table.empty.description}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${className}`}
    >
      {validPuppies.map((puppy, index) => {
        try {
          return (
            <PuppyCard
              key={`puppy-${puppy.id}-${index}`}
              puppy={puppy}
              dict={dict}
              locale={locale}
              imageLoadPriority={getImageLoadPriority(index)}
            />
          );
        } catch (error) {
          handleCardError(puppy.id || 'unknown', error);
          return null;
        }
      })}
    </div>
  );
}

export default memo(PuppyGrid);
