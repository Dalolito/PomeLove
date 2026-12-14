import AdminHamburgerMenu from '@/shared/components/admin/admin-hamburger-menu';
import LanguageButton from '@/shared/components/layout/language-button';
import { buildLocaleNames } from '@/shared/components/layout/navigation';
import { Dictionary } from '@/shared/i18n/dictionary';
import Link from 'next/link';
import type { ReactNode } from 'react';

interface AdminHeaderProps {
  title: string;
  currentLocale: string;
  dict: Dictionary;
  actions?: ReactNode;
  showMenu?: boolean;
}

export default function AdminHeader({
  title,
  currentLocale,
  dict,
  actions,
  showMenu = true,
}: AdminHeaderProps) {
  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white shadow-sm">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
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

          <div className="relative flex items-center gap-3">
            {actions}

            <LanguageButton
              currentLocale={currentLocale}
              label={dict.navigation.languageLabel}
              localeNames={buildLocaleNames(dict.navigation)}
            />

            {showMenu && (
              <AdminHamburgerMenu currentLocale={currentLocale} dict={dict} />
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
