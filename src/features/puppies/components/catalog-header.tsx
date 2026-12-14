import type { Dictionary } from '@/shared/i18n/dictionary';

type CatalogHeaderProps = {
  dict: Dictionary;
};

export default function CatalogHeader({ dict }: CatalogHeaderProps) {
  return (
    <header className="text-center">
      <h1 className="font-display text-balance text-[34px] font-bold leading-[1.02] tracking-[-0.02em] sm:text-[40px] md:text-[64px] md:leading-none md:tracking-[-0.03em] lg:text-[76px]">
        {dict.catalog.title}
      </h1>
      <p className="text-muted mx-auto mt-3 max-w-2xl md:mt-4 md:text-[19px]">
        {dict.catalog.subtitle}
      </p>
    </header>
  );
}
