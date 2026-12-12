import { Dictionary } from '@/shared/i18n/dictionary';
import { listPuppies } from '@/features/puppies/queries';
import { PuppyCardData } from '@/features/puppies/types';
import PuppyGrid from '@/features/puppies/components/puppy-grid';
import ImagePreloader from '@/shared/components/ui/image-preloader';

const PRELOADED_IMAGES = 6;

interface AvailablePuppiesProps {
  dict: Dictionary;
  locale: string;
  maxPuppies?: number;
  className?: string;
}

export default async function AvailablePuppies({
  dict,
  locale,
  maxPuppies = 8,
  className = '',
}: AvailablePuppiesProps) {
  // data
  const availablePuppies = await listAvailablePuppies();

  // render
  if (!availablePuppies) {
    return (
      <div className={`py-12 text-center ${className}`}>
        <div className="mx-auto max-w-sm">
          <div className="mb-4 text-6xl">⚠️</div>
          <h3 className="mb-2 text-lg font-semibold text-gray-900">
            {dict.admin.table.empty.title}
          </h3>
          <p className="text-gray-600">{dict.utils.errors.unexpected}</p>
        </div>
      </div>
    );
  }

  const puppies = availablePuppies.slice(0, maxPuppies);
  const priorityImages = puppies
    .slice(0, PRELOADED_IMAGES)
    .map(puppy => puppy.mainImageUrl)
    .filter((url): url is string => url !== null);

  return (
    <>
      <ImagePreloader images={priorityImages} />
      <PuppyGrid
        puppies={puppies}
        dict={dict}
        locale={locale}
        className={className}
      />
    </>
  );
}

// a failed read shows the error box instead of an empty list
async function listAvailablePuppies(): Promise<PuppyCardData[] | null> {
  try {
    return await listPuppies({ available: true });
  } catch (error) {
    console.error('Error getting available puppies:', error);
    return null;
  }
}
