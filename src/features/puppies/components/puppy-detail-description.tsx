import { isLongDescription } from '@/features/puppies/utils';

type PuppyDetailDescriptionProps = {
  description: string;
  title: string;
  readMore: string;
  readLess: string;
};

// written out in full so Tailwind finds them
const FOLDED_TEXT_CLASS =
  'supports-[selector(:has(*))]:line-clamp-6 group-has-[details[open]]/description:line-clamp-none';
const TOGGLE_CLASS = 'group hidden supports-[selector(:has(*))]:block';

// a long text folds to six lines with a native <details> as the toggle, so it needs no
// JavaScript and the text is in the page once. Opening it is a :has() rule; browsers
// without :has() get the whole text and no toggle, so nothing stays hidden
export default function PuppyDetailDescription({
  description,
  title,
  readMore,
  readLess,
}: PuppyDetailDescriptionProps) {
  const isLong = isLongDescription(description);

  return (
    <section className="bg-card border-line rounded-card group/description mt-4 w-full border p-4 text-left md:p-5">
      <h2 className="font-bold">{title}</h2>
      <p
        className={`text-muted mt-2 whitespace-pre-line text-pretty [overflow-wrap:anywhere] ${isLong ? FOLDED_TEXT_CLASS : ''}`}
      >
        {description}
      </p>
      {isLong && (
        <details className={TOGGLE_CLASS}>
          <summary className="text-link hover:text-link-hover mt-1 inline-flex min-h-11 cursor-pointer list-none items-center font-bold transition-colors [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">{readMore}</span>
            <span className="hidden group-open:inline">{readLess}</span>
          </summary>
        </details>
      )}
    </section>
  );
}
