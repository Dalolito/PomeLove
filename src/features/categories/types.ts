import type { z } from 'zod';
import type {
  categorySchema,
  updateCategorySchema,
} from '@/features/categories/schemas';

// every screen that reads categories uses these four fields
export type CategoryItem = {
  id: number;
  name: string;
  minPriceCOP: number;
  minPriceUSD: number;
};

export type CategoryFilters = {
  search?: string;
  sortBy?: 'name' | 'minPriceCOP' | 'minPriceUSD';
  sortOrder?: 'asc' | 'desc';
};

export type CreateCategoryData = z.infer<typeof categorySchema>;

export type UpdateCategoryData = z.infer<typeof updateCategorySchema>;
