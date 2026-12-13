import Link from 'next/link';
import { buildNavItems } from '@/shared/components/layout/navigation';
import { SOCIAL_FACEBOOK_URL } from '@/shared/config/site';
import WhatsAppLink from '@/shared/contact/components/whatsapp-link';
import { buildBasicWhatsAppUrl } from '@/shared/contact/whatsapp';
import type { Dictionary } from '@/shared/i18n/dictionary';

type FooterProps = {
  locale: string;
  dict: Dictionary;
};

const TEXT_LINK_CLASS =
  'inline-flex min-h-11 items-center font-bold text-link transition-colors hover:text-link-hover';

export default function Footer({ locale, dict }: FooterProps) {
  const currentYear = new Date().getFullYear();
  const navItems = buildNavItems(locale, dict.navigation);

  return (
    <footer className="border-line border-t">
      <div className="mx-auto max-w-[1240px] px-4 py-10 md:px-8 md:py-16">
        <nav aria-label={dict.footer.navigationLabel}>
          <ul className="flex flex-wrap gap-x-6">
            {navItems.map(item => (
              <li key={item.href}>
                <Link href={item.href} className={TEXT_LINK_CLASS}>
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <a
                href={SOCIAL_FACEBOOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={TEXT_LINK_CLASS}
              >
                {dict.home.facebookText}
              </a>
            </li>
          </ul>
        </nav>

        <p
          translate="no"
          className="font-display mt-8 text-balance text-[40px] font-bold leading-none tracking-[-0.02em] md:text-[88px]"
        >
          {dict.header.title}
        </p>

        <p className="text-muted mt-4">
          {dict.header.subtitle} · {dict.footer.location} ·{' '}
          <WhatsAppLink
            href={buildBasicWhatsAppUrl(dict)}
            className="text-link hover:text-link-hover whitespace-nowrap font-bold transition-colors"
          >
            {dict.footer.phone}
          </WhatsAppLink>
        </p>

        <p className="text-muted mt-2 text-sm">
          © {currentYear} {dict.header.title}. {dict.footer.copyright}
        </p>
      </div>
    </footer>
  );
}
