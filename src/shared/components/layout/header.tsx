import HamburgerMenu from '@/shared/components/layout/hamburger-menu';
import LanguageButton from '@/shared/components/layout/language-button';
import NavLink from '@/shared/components/layout/nav-link';
import {
  buildLocaleNames,
  buildNavItems,
} from '@/shared/components/layout/navigation';
import SiteLogo from '@/shared/components/layout/site-logo';
import type { Dictionary } from '@/shared/i18n/dictionary';

type HeaderProps = {
  locale: string;
  dict: Dictionary;
};

export default function Header({ locale, dict }: HeaderProps) {
  const { navigation } = dict;
  const navItems = buildNavItems(locale, navigation);

  const logo = (
    <SiteLogo
      href={`/${locale}`}
      name={dict.header.logoName}
      tagline={dict.header.logoTagline}
    />
  );
  const languageButton = (
    <LanguageButton
      currentLocale={locale}
      label={navigation.languageLabel}
      localeNames={buildLocaleNames(navigation)}
    />
  );

  return (
    <header className="border-line border-b">
      <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-4 px-4 py-3 md:px-8 md:py-4">
        {logo}

        <div className="hidden items-center gap-4 md:flex">
          <nav aria-label={navigation.mainLabel}>
            <ul className="flex items-center gap-1">
              {navItems.map(item => (
                <li key={item.href}>
                  <NavLink
                    item={item}
                    className="inline-flex min-h-11 items-center rounded-full px-4 font-medium"
                  />
                </li>
              ))}
            </ul>
          </nav>
          {languageButton}
        </div>

        <HamburgerMenu
          items={navItems}
          labels={{
            title: navigation.menu,
            open: navigation.openMenu,
            close: navigation.closeMenu,
            navigation: navigation.mainLabel,
          }}
          logo={logo}
          languageButton={languageButton}
        />
      </div>
    </header>
  );
}
