import AdminHamburgerMenuComponent from '@/components/admin/layout/AdminHamburgerMenuComponent';
import LanguageButtonComponent from '@/components/layout/LanguageButtonComponent';
import LogoutButton from '@/features/admin-auth/components/logout-button';
import { Dictionary } from '@/shared/i18n/dictionary';
import Link from 'next/link';

interface AdminHeaderProps {
  title: string;
  currentLocale: string;
  dict: Dictionary;
  showLogout?: boolean;
}

export default function AdminHeader({
  title,
  currentLocale,
  dict,
  showLogout = true,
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
            {showLogout && <LogoutButton dict={dict} locale={currentLocale} />}

            <LanguageButtonComponent
              currentLocale={currentLocale}
              dict={dict}
            />

            {showLogout && (
              <AdminHamburgerMenuComponent
                currentLocale={currentLocale}
                dict={dict}
              />
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
