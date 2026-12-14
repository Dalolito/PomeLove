import { z } from 'zod';

export const MAX_PUPPY_MEDIA = 10;
const MAX_NAME_LENGTH = 255;
const MAX_DESCRIPTION_LENGTH = 1000;
const MAX_URL_LENGTH = 500;
const MAX_MONTHS = 11;

export function buildCloudinaryUrlSchema(cloudName: string) {
  const allowedPrefix = `https://res.cloudinary.com/${cloudName}/`;
  return z
    .string()
    .max(MAX_URL_LENGTH)
    .refine(url => url.startsWith(allowedPrefix));
}

export function buildPuppySchemas(cloudName: string) {
  const cloudinaryUrl = buildCloudinaryUrlSchema(cloudName);

  // every MediaFile field is declared: zod drops unknown keys, and the
  // repository only saves media with isUploaded === true
  const mediaSchema = z.object({
    id: z.string().max(100),
    url: cloudinaryUrl,
    type: z.enum(['image', 'video']),
    name: z.string().max(MAX_NAME_LENGTH),
    size: z.number().nonnegative(),
    isUploaded: z.literal(true),
  });

  const createPuppySchema = z.object({
    name: z.string().min(1).max(MAX_NAME_LENGTH),
    description_es: z.string().max(MAX_DESCRIPTION_LENGTH),
    description_en: z.string().max(MAX_DESCRIPTION_LENGTH),
    ageYears: z.number().int().nonnegative(),
    ageMonths: z.number().int().min(0).max(MAX_MONTHS),
    gender: z.enum(['male', 'female']),
    categoryId: z.number().int().positive(),
    media: z.array(mediaSchema).max(MAX_PUPPY_MEDIA),
    fatherImage: cloudinaryUrl.nullable(),
    motherImage: cloudinaryUrl.nullable(),
    available: z.boolean().optional(),
  });

  return {
    createPuppySchema,
    updatePuppySchema: createPuppySchema.partial(),
  };
}

export const puppyIdSchema = z.coerce.number().int().positive();

// ids must fit the MySQL INT column
const MAX_ID_DIGITS = 10;
const MAX_MYSQL_INT = 2147483647;

// the [id] of a puppy url: only the canonical form, so /puppy/12abc or /puppy/012
// never open puppy 12 under a second url
export const puppyRouteIdSchema = z
  .string()
  .regex(/^[1-9]\d*$/)
  .max(MAX_ID_DIGITS)
  .refine(id => Number(id) <= MAX_MYSQL_INT)
  .transform(Number);

const categoryIdSchema = z
  .string()
  .regex(/^\d+$/)
  .max(MAX_ID_DIGITS)
  .refine(id => Number(id) <= MAX_MYSQL_INT);

const genderSchema = z.enum(['male', 'female']);

export const catalogFiltersSchema = z.object({
  categoryId: categoryIdSchema.optional(),
  gender: genderSchema.optional(),
  available: z.boolean().optional(),
});

// anyone can edit the url: an invalid or repeated value is dropped, never an error
export const catalogSearchParamsSchema = z
  .object({
    category: categoryIdSchema.transform(Number).optional().catch(undefined),
    gender: genderSchema.optional().catch(undefined),
    availability: z.enum(['available', 'adopted']).optional().catch(undefined),
  })
  .transform(({ category, gender, availability }) => ({
    categoryId: category,
    gender,
    availability,
  }));

export const adminPuppyFiltersSchema = catalogFiltersSchema.extend({
  search: z.string().max(MAX_NAME_LENGTH).optional(),
});
