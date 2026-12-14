import type { ReactNode } from 'react';

type ContactBandProps = {
  title: string;
  description: string;
  details?: string;
  children: ReactNode;
};

// DESIGN.md §4 "Dark contact band": one per page; children are its buttons
export default function ContactBand({
  title,
  description,
  details,
  children,
}: ContactBandProps) {
  return (
    <section className="bg-ink text-on-dark md:rounded-image rounded-[20px] px-5 py-10 text-center md:px-12 md:py-16">
      <h2 className="font-display text-balance text-[26px] font-bold leading-[1.1] md:text-5xl md:leading-[1.05]">
        {title}
      </h2>
      <p className="text-on-dark-muted mx-auto mt-3 max-w-2xl md:mt-4 md:text-[19px]">
        {description}
      </p>
      {details && (
        <p className="text-on-dark-muted mt-2 font-bold tabular-nums">
          {details}
        </p>
      )}
      {/* stacked with the same width: the column stretches every button */}
      <div className="mx-auto mt-6 flex w-full max-w-sm flex-col gap-3 md:mt-8">
        {children}
      </div>
    </section>
  );
}
