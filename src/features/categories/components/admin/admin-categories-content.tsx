'use client';

import { useAdminCategoryFilters } from '@/features/categories/hooks/use-admin-category-filters';
import AdminCategoriesFilters from '@/features/categories/components/admin/admin-categories-filters';
import AdminCategoriesTable from '@/features/categories/components/admin/admin-categories-table';
import type { CategoryItem } from '@/features/categories/types';

interface AdminCategoriesContentProps {
  initialCategories: CategoryItem[];
  dict: any;
  locale: string;
}

export default function AdminCategoriesContent({
  initialCategories,
  dict,
  locale,
}: AdminCategoriesContentProps) {
  const {
    filters,
    isLoading: isFiltering,
    hasActiveFilters,
    filteredCategories,
    updateFilter,
    updateSearch,
    clearFilters,
  } = useAdminCategoryFilters({
    initialCategories,
  });

  return (
    <div className="space-y-6">
      <AdminCategoriesFilters
        filters={filters}
        onFilterChange={updateFilter}
        onSearchChange={updateSearch}
        onClearFilters={clearFilters}
        hasActiveFilters={hasActiveFilters}
        dict={dict}
        locale={locale}
      />

      <AdminCategoriesTable
        categories={filteredCategories}
        dict={dict}
        locale={locale}
        loading={isFiltering}
      />
    </div>
  );
}
