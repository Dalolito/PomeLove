import type { Dictionary } from '@/shared/i18n/dictionary';
import { listCachedPuppies } from '@/features/puppies/queries';
import type { PuppyCardData } from '@/features/puppies/types';
import PuppyGrid from '@/features/puppies/components/puppy-grid';

type AvailablePuppiesProps = {
  dict: Dictionary;
  locale: string;
  maxPuppies: number;
  isBelowTheFold?: boolean;
};

export default async function AvailablePuppies({
  dict,
  locale,
  maxPuppies,
  isBelowTheFold = false,
}: AvailablePuppiesProps) {
  // data
  const availablePuppies = await listAvailablePuppies();

  // render
  if (!availablePuppies) {
    return (
      <div className="mx-auto max-w-sm py-12 text-center">
        <h3 className="font-display text-xl font-bold">
          {dict.home.availableError.title}
        </h3>
        <p className="text-muted mt-2">
          {dict.home.availableError.description}
        </p>
      </div>
    );
  }

  return (
    <PuppyGrid
      puppies={availablePuppies.slice(0, maxPuppies)}
      dict={dict}
      locale={locale}
      isBelowTheFold={isBelowTheFold}
    />
  );
}

// a failed read shows the error box instead of an empty list
async function listAvailablePuppies(): Promise<PuppyCardData[] | null> {
  try {
    return await listCachedPuppies({ available: true });
  } catch (error) {
    console.error('Error getting available puppies:', error);
    return null;
  }
}
