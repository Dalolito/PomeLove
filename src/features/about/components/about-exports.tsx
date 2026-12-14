import type { Dictionary } from '@/shared/i18n/dictionary';
import {
  SECTION_LEAD_CLASS,
  SECTION_TITLE_CLASS,
  SUBSECTION_TITLE_CLASS,
} from '@/features/about/constants';

type AboutExportsProps = {
  exports: Dictionary['about']['exports'];
};

export default function AboutExports({ exports }: AboutExportsProps) {
  return (
    <section>
      <div className="mx-auto mb-8 max-w-2xl text-center md:mb-12">
        <h2 className={SECTION_TITLE_CLASS}>{exports.title}</h2>
        <p className={`${SECTION_LEAD_CLASS} text-pretty`}>
          {exports.subtitle}
        </p>
      </div>

      <h3 className={SUBSECTION_TITLE_CLASS}>{exports.processTitle}</h3>
      <ol className="mt-4 grid gap-6 sm:grid-cols-2 md:mt-6 md:grid-cols-4">
        {exports.process.map((step, index) => (
          <li key={step.title} className="flex flex-col gap-3">
            {/* the ordered list already announces the number */}
            <span
              aria-hidden="true"
              className="bg-ink text-on-dark font-display flex size-11 items-center justify-center rounded-full font-bold tabular-nums"
            >
              {index + 1}
            </span>
            <div>
              <p className="font-bold">{step.title}</p>
              <p className="text-muted mt-1 text-pretty">{step.description}</p>
            </div>
          </li>
        ))}
      </ol>

      <h3 className={`${SUBSECTION_TITLE_CLASS} mt-10 md:mt-16`}>
        {exports.countriesTitle}
      </h3>
      <ul className="mt-4 flex flex-wrap gap-2 md:mt-6 md:gap-3">
        {exports.countries.map(country => (
          <li
            key={country}
            className="bg-card border-line inline-flex min-h-11 items-center rounded-full border px-4"
          >
            {country}
          </li>
        ))}
      </ul>
    </section>
  );
}
