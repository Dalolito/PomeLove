'use client';

import type { Dictionary } from '@/shared/i18n/dictionary';
import { logoutAction } from '@/features/admin-auth/actions';

type LogoutButtonProps = {
  dict: Dictionary;
  locale: string;
  className?: string;
};

export default function LogoutButton({
  dict,
  locale,
  className = '',
}: LogoutButtonProps) {
  // handlers
  const handleLogout = async () => {
    if (confirm(dict.admin.auth.logout.confirm)) {
      await logoutAction(locale);
    }
  };

  // render
  return (
    <button
      onClick={handleLogout}
      className={`rounded-lg bg-red-500 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-red-600 ${className}`}
      title={dict.admin.auth.logout.button}
    >
      {dict.admin.auth.logout.button}
    </button>
  );
}
