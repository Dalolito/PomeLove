import Link from 'next/link';
import { ArrowRightIcon } from '@heroicons/react/24/outline';
import ButtonLink from '@/shared/components/ui/button-link';

export type NotFoundTexts = {
  title: string;
  description: string;
  backHome: string;
  browseCatalog: string;
};

type NotFoundMessageProps = {
  texts: NotFoundTexts;
  locale: string;
};

// shared by the localized and the global not found pages
export default function NotFoundMessage({
  texts,
  locale,
}: NotFoundMessageProps) {
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center px-4 py-16 text-center md:py-24">
      <h1 className="font-display text-balance text-[34px] font-bold leading-[1.02] tracking-[-0.02em] md:text-5xl">
        {texts.title}
      </h1>
      <p className="text-muted mt-4 text-pretty md:text-[19px]">
        {texts.description}
      </p>
      <div className="mt-8 flex flex-col items-center gap-3">
        <ButtonLink href={`/${locale}/catalog`} variant="primary">
          {texts.browseCatalog}
        </ButtonLink>
        <Link
          href={`/${locale}`}
          className="text-link hover:text-link-hover inline-flex min-h-11 items-center gap-1 font-bold transition-colors"
        >
          {texts.backHome}
          <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
