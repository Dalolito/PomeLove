'use server';

import 'server-only';
import { logValidationIssues } from '@/shared/validation/logValidationIssues';
import { listPuppies } from '@/features/puppies/queries';
import { catalogFiltersSchema } from '@/features/puppies/schemas';
import type { PuppyCardData } from '@/features/puppies/types';

type FilterPuppiesResult =
  | { success: true; puppies: PuppyCardData[] }
  | {
      success: false;
      error: 'validation_failed' | 'GET_FILTERED_PUPPIES_FAILED';
    };

// public read of catalog data: the only action that skips requireAdmin()
export async function filterPuppiesAction(
  filters: unknown
): Promise<FilterPuppiesResult> {
  const parsed = catalogFiltersSchema.safeParse(filters);
  if (!parsed.success) {
    logValidationIssues('filterPuppiesAction', parsed.error);
    return { success: false, error: 'validation_failed' };
  }

  try {
    const puppies = await listPuppies(parsed.data);
    return { success: true, puppies };
  } catch (error) {
    console.error('Error getting filtered puppies:', error);
    return { success: false, error: 'GET_FILTERED_PUPPIES_FAILED' };
  }
}
