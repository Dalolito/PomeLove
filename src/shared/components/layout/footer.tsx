import Link from 'next/link';
import { ChatBubbleOvalLeftEllipsisIcon } from '@heroicons/react/24/outline';
import { getButtonClassName } from '@/shared/components/ui/button-styles';
import LanguageButton from '@/shared/components/layout/language-button';
import {
  buildLocaleNames,
  buildNavItems,
} from '@/shared/components/layout/navigation';
import SiteLogo from '@/shared/components/layout/site-logo';
import FacebookLink from '@/shared/contact/components/facebook-link';
import WhatsAppLink from '@/shared/contact/components/whatsapp-link';
import { buildBasicWhatsAppUrl } from '@/shared/contact/whatsapp';
import type { Dictionary } from '@/shared/i18n/dictionary';

type FooterProps = {
  locale: string;
  dict: Dictionary;
};

const NAV_LINK_CLASS =
  'inline-flex min-h-11 items-center font-medium text-ink underline-offset-4 hover:underline';

export default function Footer({ locale, dict }: FooterProps) {
  // derived
  const { navigation } = dict;
  const currentYear = new Date().getFullYear();
  const navItems = buildNavItems(locale, navigation);

  // render
  return (
    <footer className="bg-surface">
      <div className="mx-auto max-w-[1240px] px-4 md:px-8">
        {/* the logo column takes the spare room; links and buttons keep their width */}
        <div className="grid justify-items-center gap-8 pt-10 text-center md:grid-cols-[1fr_auto_auto] md:items-start md:justify-items-start md:gap-12 md:pt-14 md:text-left">
          <div className="flex flex-col items-center gap-3 md:items-start">
            <SiteLogo
              href={`/${locale}`}
              name={dict.header.logoName}
              tagline={dict.header.logoTagline}
            />
            {/* one line on the phone, two lines from md */}
            <p className="text-muted">
              <span className="md:block">{dict.header.subtitle}</span>
              <span aria-hidden="true" className="md:hidden">
                {' · '}
              </span>
              <span className="md:block">{dict.footer.location}</span>
            </p>
          </div>

          <nav aria-label={dict.footer.navigationLabel}>
            <ul className="grid grid-cols-2 gap-x-8 md:grid-cols-1">
              {navItems.map(item => (
                <li key={item.href}>
                  <Link href={item.href} className={NAV_LINK_CLASS}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* the column stretches both buttons to the width of the widest */}
          <div className="flex w-full max-w-xs flex-col gap-3 md:w-auto md:max-w-none">
            {/* the phone already has the sticky WhatsApp bar */}
            <div className="hidden flex-col md:flex">
              <WhatsAppLink
                href={buildBasicWhatsAppUrl(dict)}
                className={getButtonClassName('primary')}
              >
                <ChatBubbleOvalLeftEllipsisIcon
                  className="h-6 w-6"
                  aria-hidden="true"
                />
                {dict.home.whatsappText}
              </WhatsAppLink>
            </div>
            <FacebookLink label={dict.home.facebookText} />
          </div>
        </div>

        <div className="border-line text-muted mt-10 flex flex-col items-center gap-3 border-t py-5 text-center text-sm md:flex-row md:justify-between md:text-left">
          <p>
            © {currentYear} <span translate="no">{dict.header.title}</span>.{' '}
            {dict.footer.copyright}
          </p>
          <div className="hidden md:block">
            <LanguageButton
              currentLocale={locale}
              label={navigation.languageLabel}
              localeNames={buildLocaleNames(navigation)}
            />
          </div>
        </div>
      </div>
    </footer>
  );
}
