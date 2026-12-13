import type { z } from 'zod';
import type { MediaFile } from '@/shared/media/types';
import type { buildPuppySchemas } from '@/features/puppies/schemas';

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
  selectedCategory: CatalogCategory | null;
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

export type PuppyCategory = CatalogCategory;

export type CatalogAvailability = 'available' | 'adopted';

// the catalog filters read from the url, already validated
export type CatalogSearchFilters = {
  categoryId?: number;
  gender?: Gender;
  availability?: CatalogAvailability;
};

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

// the category shape the admin forms and filters need
export type CategoryOption = {
  id: number;
  name: string;
};

export type AdminPuppyRow = Pick<
  PuppySummary,
  | 'id'
  | 'name'
  | 'gender'
  | 'ageYears'
  | 'ageMonths'
  | 'available'
  | 'description_es'
  | 'description_en'
> & {
  category: { name: string };
  mainImageUrl: string | null;
};

// media keeps the MediaFile shape the upload component and the update schema expect
export type PuppyFormValues = {
  id: string;
  name: string;
  description_es: string;
  description_en: string;
  ageYears: number;
  ageMonths: number;
  gender: Gender;
  categoryId: number;
  media: MediaFile[];
  fatherImage: string | null;
  motherImage: string | null;
  available: boolean;
};

type PuppySchemas = ReturnType<typeof buildPuppySchemas>;

export type CreatePuppyData = z.infer<PuppySchemas['createPuppySchema']>;

export type UpdatePuppyData = z.infer<PuppySchemas['updatePuppySchema']>;

// what the forms send: media may still be uploading until the action filters it
export type PuppyFormSubmission = Omit<CreatePuppyData, 'media'> & {
  media: MediaFile[];
};
