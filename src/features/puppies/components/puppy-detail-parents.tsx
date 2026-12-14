import type { Dictionary } from '@/shared/i18n/dictionary';
import { replaceText } from '@/shared/i18n/replace-text';
import PuppyImage from '@/features/puppies/components/puppy-image';
import {
  PARENT_IMAGE_SIZES,
  PLACEHOLDER_IMAGE,
} from '@/features/puppies/constants';
import { validateImageUrl } from '@/features/puppies/utils';

type PuppyDetailParentsProps = {
  puppyName: string;
  fatherImage: string | null;
  motherImage: string | null;
  dict: Dictionary;
};

type Parent = {
  imageUrl: string;
  caption: string;
  alt: string;
};

// a parent without a photo is left out; with neither, the section is too
export default function PuppyDetailParents({
  puppyName,
  fatherImage,
  motherImage,
  dict,
}: PuppyDetailParentsProps) {
  // derived
  const labels = dict.puppyDetail;
  const parents: Parent[] = [
    {
      imageUrl: validateImageUrl(fatherImage),
      caption: labels.father,
      alt: replaceText(labels.fatherAlt, { name: puppyName }),
    },
    {
      imageUrl: validateImageUrl(motherImage),
      caption: labels.mother,
      alt: replaceText(labels.motherAlt, { name: puppyName }),
    },
  ].filter(parent => parent.imageUrl !== PLACEHOLDER_IMAGE);

  // render
  if (parents.length === 0) return null;

  return (
    <section className="text-center">
      <h2 className="font-display text-balance text-[26px] font-bold leading-[1.1] md:text-[40px] md:leading-[1.05]">
        {dict.admin.forms.sections.parents}
      </h2>
      <div className="mt-6 flex justify-center gap-3 md:gap-6">
        {parents.map(parent => (
          <figure key={parent.caption} className="w-1/2 max-w-[280px]">
            <div className="bg-surface md:rounded-card relative aspect-square overflow-hidden rounded-[18px]">
              <PuppyImage
                src={parent.imageUrl}
                alt={parent.alt}
                sizes={PARENT_IMAGE_SIZES}
                loadPriority="lazy"
              />
            </div>
            <figcaption className="mt-2 font-bold">{parent.caption}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
