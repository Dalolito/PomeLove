import type { Dictionary } from '@/shared/i18n/dictionary';
import AboutCheckList from '@/features/about/components/about-check-list';
import {
  SECTION_LEAD_CLASS,
  SECTION_TITLE_CLASS,
  SUBSECTION_TITLE_CLASS,
} from '@/features/about/constants';

type AboutCertificationsProps = {
  certifications: Dictionary['about']['certifications'];
};

export default function AboutCertifications({
  certifications,
}: AboutCertificationsProps) {
  const badges = certifications.badges.map(badge => ({ title: badge }));

  return (
    <section className="grid gap-8 md:grid-cols-2 md:items-center md:gap-12">
      <div>
        <h2 className={SECTION_TITLE_CLASS}>{certifications.title}</h2>
        <p className={`${SECTION_LEAD_CLASS} mb-6 text-pretty md:mb-8`}>
          {certifications.subtitle}
        </p>
        <AboutCheckList items={badges} />
      </div>

      <div className="bg-card border-line rounded-card border p-5 md:p-8">
        <h3 className={SUBSECTION_TITLE_CLASS}>
          {certifications.difference.title}
        </h3>
        <p className="text-muted mt-3 text-pretty md:text-[17px]">
          {certifications.difference.description}
        </p>
      </div>
    </section>
  );
}
