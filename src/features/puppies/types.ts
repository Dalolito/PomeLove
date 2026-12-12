import { Category } from '@/domain/entities/Category';

export type PuppyFilters = {
  categoryId?: string;
  gender?: 'male' | 'female' | 'all';
  available?: boolean | 'all';
  search?: string;
};

export type CatalogFilters = {
  categoryId?: string;
  gender?: 'male' | 'female' | 'all';
  available?: boolean | 'all';
};

export type CatalogFilterState = {
  filters: CatalogFilters;
  selectedCategory: Category | null;
  isLoading: boolean;
  hasActiveFilters: boolean;
};
