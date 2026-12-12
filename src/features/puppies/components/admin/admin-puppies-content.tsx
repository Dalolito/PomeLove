'use client';

import { Puppy } from '@/domain/entities/Puppy';
import { Category } from '@/domain/entities/Category';
import { useAdminPuppyFilters } from '@/features/puppies/hooks/use-admin-puppy-filters';
import AdminPuppiesFilters from '@/features/puppies/components/admin/admin-puppies-filters';
import AdminPuppiesTable from '@/features/puppies/components/admin/admin-puppies-table';

interface AdminPuppiesContentProps {
  initialPuppies: Puppy[];
  categories: Category[];
  dict: any;
  locale: string;
}

export default function AdminPuppiesContent({
  initialPuppies,
  categories,
  dict,
  locale,
}: AdminPuppiesContentProps) {
  const {
    filters,
    isLoading: isFiltering,
    hasActiveFilters,
    filteredPuppies,
    updateFilter,
    updateSearch,
    clearFilters,
  } = useAdminPuppyFilters({
    initialPuppies,
  });

  return (
    <div className="space-y-6">
      <AdminPuppiesFilters
        categories={categories}
        filters={filters}
        onFilterChange={updateFilter}
        onSearchChange={updateSearch}
        onClearFilters={clearFilters}
        hasActiveFilters={hasActiveFilters}
        dict={dict}
      />

      <AdminPuppiesTable
        puppies={filteredPuppies}
        dict={dict}
        locale={locale}
        isFiltering={isFiltering}
        hasActiveFilters={hasActiveFilters}
      />
    </div>
  );
}
