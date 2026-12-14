import { ChatBubbleOvalLeftEllipsisIcon } from '@heroicons/react/24/outline';
import { getButtonClassName } from '@/shared/components/ui/button-styles';
import { SOCIAL_FACEBOOK_URL } from '@/shared/config/site';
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
      <div className="mt-6 flex flex-col items-center gap-3 md:mt-8">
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
        <a
          href={SOCIAL_FACEBOOK_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-on-dark hover:text-on-dark-muted inline-flex min-h-11 items-center font-bold underline underline-offset-4 transition-colors"
        >
          {dict.home.facebookText}
        </a>
      </div>
    </section>
  );
}
