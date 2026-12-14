import { ChatBubbleOvalLeftEllipsisIcon } from '@heroicons/react/24/outline';
import { getButtonClassName } from '@/shared/components/ui/button-styles';
import FacebookLink from '@/shared/contact/components/facebook-link';
import WhatsAppLink from '@/shared/contact/components/whatsapp-link';

type ContactBandProps = {
  title: string;
  description: string;
  whatsapp: {
    href: string;
    label: string;
    leadLabel?: string;
  };
  facebookLabel: string;
  details?: string;
};

// DESIGN.md §4 "Dark contact band": one per page
export default function ContactBand({
  title,
  description,
  whatsapp,
  facebookLabel,
  details,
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
      {/* stacked with the same width: the column stretches both buttons */}
      <div className="mx-auto mt-6 flex w-full max-w-sm flex-col gap-3 md:mt-8">
        <WhatsAppLink
          href={whatsapp.href}
          leadLabel={whatsapp.leadLabel}
          className={getButtonClassName('on-dark')}
        >
          <ChatBubbleOvalLeftEllipsisIcon
            className="h-6 w-6"
            aria-hidden="true"
          />
          {whatsapp.label}
        </WhatsAppLink>
        <FacebookLink label={facebookLabel} />
      </div>
    </section>
  );
}
