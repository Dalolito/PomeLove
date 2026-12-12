import { z } from 'zod';

const MAX_NAME_LENGTH = 255;

// z.number() already rejects Infinity and NaN in zod 4
export const categorySchema = z.object({
  name: z.string().min(1).max(MAX_NAME_LENGTH),
  minPriceCOP: z.number().nonnegative(),
  minPriceUSD: z.number().nonnegative(),
});

export const updateCategorySchema = categorySchema.partial();

export const categoryIdSchema = z.number().int().positive();

export const adminCategoryFiltersSchema = z.object({
  search: z.string().max(MAX_NAME_LENGTH).optional(),
  sortBy: z.enum(['name', 'minPriceCOP', 'minPriceUSD']).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
});
