// data cache tags: public reads are cached until an admin action revalidates them
export const CACHE_TAGS = {
  puppies: 'puppies',
  categories: 'categories',
} as const;
