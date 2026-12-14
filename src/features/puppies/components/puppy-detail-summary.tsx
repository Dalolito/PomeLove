import Link from 'next/link';
import {
  ArrowLeftIcon,
  ChatBubbleOvalLeftEllipsisIcon,
} from '@heroicons/react/24/outline';
import { getButtonClassName } from '@/shared/components/ui/button-styles';
import WhatsAppLink from '@/shared/contact/components/whatsapp-link';
import type { Dictionary } from '@/shared/i18n/dictionary';
import { addBreakOpportunities } from '@/shared/utils/add-break-opportunities';
import PuppyDetailDescription from '@/features/puppies/components/puppy-detail-description';
import PuppyGenderAgeBand from '@/features/puppies/components/puppy-gender-age-band';
import PuppyStatus from '@/features/puppies/components/puppy-status';
import type { PuppyDetailData } from '@/features/puppies/types';
import { formatCategoryMinPrice } from '@/features/puppies/utils';

type PuppyDetailSummaryProps = {
  puppy: PuppyDetailData;
  whatsapp: { href: string; label: string };
  description: string;
  dict: Dictionary;
  locale: string;
};

export default function PuppyDetailSummary({
  puppy,
  whatsapp,
  description,
  dict,
  locale,
}: PuppyDetailSummaryProps) {
  return (
    <div className="flex min-w-0 flex-col items-center text-center">
      <PuppyStatus available={puppy.available} dict={dict} />

      <h1 className="font-display mt-2 w-full text-balance text-[34px] font-bold leading-[1.02] tracking-[-0.02em] [overflow-wrap:anywhere] sm:text-[40px] md:text-[48px] lg:text-[56px]">
        {puppy.name}
      </h1>

      <PuppyGenderAgeBand
        gender={puppy.gender}
        ageYears={puppy.ageYears}
        ageMonths={puppy.ageMonths}
        dict={dict}
        layout="detail"
      />

      <p className="text-muted mt-4 w-full min-w-0 [overflow-wrap:anywhere]">
        {addBreakOpportunities(puppy.category.name)}
      </p>

      {description && (
        <PuppyDetailDescription
          description={description}
          title={dict.puppyDetail.description}
          readMore={dict.puppyDetail.readMore}
          readLess={dict.puppyDetail.readLess}
        />
      )}

      <p className="mt-3 flex flex-col items-center">
        <span className="text-muted text-sm">{dict.catalog.fromPrice}</span>
        <span className="font-display text-[30px] font-bold tabular-nums leading-tight">
          {formatCategoryMinPrice(puppy.category, locale)}
        </span>
      </p>

      <div className="mt-6 flex w-full max-w-sm flex-col">
        <WhatsAppLink
          href={whatsapp.href}
          leadLabel={puppy.name}
          className={getButtonClassName('primary')}
        >
          <ChatBubbleOvalLeftEllipsisIcon
            className="h-6 w-6 shrink-0"
            aria-hidden="true"
          />
          {whatsapp.label}
        </WhatsAppLink>
      </div>

      <Link
        href={`/${locale}/catalog`}
        className="text-link hover:text-link-hover mt-3 inline-flex min-h-11 items-center gap-1 font-bold transition-colors"
      >
        <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
        {dict.buttons.back_to_catalog}
      </Link>
    </div>
  );
}
