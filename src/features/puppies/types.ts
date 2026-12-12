import { Category } from '@/domain/entities/Category';

export type Gender = 'male' | 'female';

export type PuppyFilters = {
  categoryId?: string;
  gender?: Gender | 'all';
  available?: boolean | 'all';
  search?: string;
};

export type CatalogFilters = {
  categoryId?: string;
  gender?: Gender | 'all';
  available?: boolean | 'all';
};

export type CatalogFilterState = {
  filters: CatalogFilters;
  selectedCategory: Category | null;
  isLoading: boolean;
  hasActiveFilters: boolean;
};

// the category shape the catalog needs, not an import from categories
export type CatalogCategory = {
  id: number;
  name: string;
  minPriceCOP: number;
  minPriceUSD: number;
};

export type PuppyCategory = Omit<CatalogCategory, 'id'>;

// fields shared by the card and the detail
export type PuppySummary = {
  id: string;
  name: string;
  gender: Gender;
  ageYears: number;
  ageMonths: number;
  available: boolean;
  description_es: string;
  description_en: string;
  category: PuppyCategory;
};

export type PuppyCardData = PuppySummary & {
  mainImageUrl: string | null;
};

export type PuppyMedia = {
  id: string;
  url: string;
  type: 'image' | 'video';
};

export type PuppyDetailData = PuppySummary & {
  media: PuppyMedia[];
  fatherImage: string | null;
  motherImage: string | null;
};
