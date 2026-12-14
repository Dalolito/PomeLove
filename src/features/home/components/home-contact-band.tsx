import { ChatBubbleOvalLeftEllipsisIcon } from '@heroicons/react/24/outline';
import { getButtonClassName } from '@/shared/components/ui/button-styles';
import FacebookLink from '@/shared/contact/components/facebook-link';
import WhatsAppLink from '@/shared/contact/components/whatsapp-link';
import { buildBasicWhatsAppUrl } from '@/shared/contact/whatsapp';
import type { Dictionary } from '@/shared/i18n/dictionary';

type HomeContactBandProps = {
  dict: Dictionary;
};

export default function HomeContactBand({ dict }: HomeContactBandProps) {
  return (
    <section className="bg-ink text-on-dark md:rounded-image rounded-[20px] px-5 py-10 text-center md:px-12 md:py-16">
      <h2 className="font-display text-balance text-[26px] font-bold leading-[1.1] md:text-5xl md:leading-[1.05]">
        {dict.home.contactTitle}
      </h2>
      <p className="text-on-dark-muted mx-auto mt-3 max-w-2xl md:mt-4 md:text-[19px]">
        {dict.home.contactDescription}
      </p>
      {/* stacked with the same width: the column stretches both buttons */}
      <div className="mx-auto mt-6 flex w-full max-w-sm flex-col gap-3 md:mt-8">
        <WhatsAppLink
          href={buildBasicWhatsAppUrl(dict)}
          className={getButtonClassName('on-dark')}
        >
          <ChatBubbleOvalLeftEllipsisIcon
            className="h-6 w-6"
            aria-hidden="true"
          />
          {dict.home.whatsappText}
        </WhatsAppLink>
        <FacebookLink label={dict.home.facebookText} />
      </div>
    </section>
  );
}
