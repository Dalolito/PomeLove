import { Puppy } from '@/domain/entities/Puppy';
import { Dictionary } from '@/shared/i18n/dictionary';
import { getFilteredPuppiesAction } from '@/actions/puppyActions';
import PuppyGridComponent from '@/components/puppy/PuppyGridComponent';
import ImagePreloaderComponent from '@/components/ui/ImagePreloaderComponent';

const PRELOADED_IMAGES = 6;

interface PuppyAvailableListComponentProps {
  dict: Dictionary;
  locale: string;
  maxPuppies?: number;
  className?: string;
}

function getFirstImageUrl(puppy: Puppy): string | null {
  const firstImage = puppy.media?.find(media => media.type === 'image');
  const url = firstImage?.url?.trim();
  return url ? url : null;
}

export default async function PuppyAvailableListComponent({
  dict,
  locale,
  maxPuppies = 8,
  className = '',
}: PuppyAvailableListComponentProps) {
  // data
  const result = await getFilteredPuppiesAction({ available: true });

  // render
  if (!result.success || !result.puppies) {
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

  const puppies = result.puppies.slice(0, maxPuppies);
  const priorityImages = puppies
    .slice(0, PRELOADED_IMAGES)
    .map(getFirstImageUrl)
    .filter((url): url is string => url !== null);

  return (
    <>
      <ImagePreloaderComponent images={priorityImages} />
      <PuppyGridComponent
        puppies={puppies}
        dict={dict}
        locale={locale}
        className={className}
      />
    </>
  );
}
