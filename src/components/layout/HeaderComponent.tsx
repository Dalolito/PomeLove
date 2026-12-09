import Link from 'next/link';
import HamburgerMenuComponent from '@/components/layout/HamburgerMenuComponent';
import LanguageButtonComponent from '@/components/layout/LanguageButtonComponent';

import { Dictionary } from '@/shared/i18n/dictionary';

interface HeaderProps {
  title: string;
  currentLocale: string;
  dict: Dictionary;
}

export default function Header({ title, currentLocale, dict }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white shadow-sm">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo and title */}
          <Link
            href={`/${currentLocale}`}
            className="flex items-center gap-2 transition-opacity hover:opacity-80"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-red-500 to-orange-500">
              <span className="text-sm font-bold text-white">P</span>
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-800">
              {title}
            </span>
          </Link>

          {/* Navigation */}
          <div className="relative flex items-center gap-3">
            {/* Language switcher */}
            <LanguageButtonComponent
              currentLocale={currentLocale}
              dict={dict}
            />

            {/* Hamburger menu */}
            <HamburgerMenuComponent currentLocale={currentLocale} dict={dict} />
          </div>
        </div>
      </div>
    </header>
  );
}
