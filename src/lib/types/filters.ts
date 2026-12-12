export interface CategoryFilters {
  search?: string;
  sortBy?: 'name' | 'minPriceCOP' | 'minPriceUSD';
  sortOrder?: 'asc' | 'desc';
}

export interface CategoryFilterState {
  filters: CategoryFilters;
  isLoading: boolean;
  hasActiveFilters: boolean;
}

export interface FilterOption {
  value: string;
  label: string;
}
