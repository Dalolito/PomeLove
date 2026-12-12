'use client';

import { useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import type { Dictionary } from '@/shared/i18n/dictionary';
import {
  getActionErrorMessage,
  isActionErrorCode,
} from '@/shared/utils/action-result';
import { toLocale } from '@/shared/i18n/locales';
import { SESSION_EXPIRED_REASON } from '@/shared/auth/constants';

// sends the admin back to the login when an action reports the session is gone
export function useRedirectOnUnauthorized() {
  const router = useRouter();
  const params = useParams<{ locale?: string }>();
  const locale = toLocale(params?.locale);

  return useCallback(
    (code: string | undefined): boolean => {
      if (code !== 'unauthorized') return false;

      router.replace(`/${locale}/admin-login?reason=${SESSION_EXPIRED_REASON}`);
      return true;
    },
    [locale, router]
  );
}

// one place for every admin form: redirects on unauthorized and returns the
// translated message for the action error code
export function useAdminActionError(dict: Dictionary) {
  const redirectOnUnauthorized = useRedirectOnUnauthorized();

  return useCallback(
    (code: string | undefined, fallback?: string): string => {
      redirectOnUnauthorized(code);
      if (isActionErrorCode(code)) return getActionErrorMessage(code, dict);
      return fallback ?? getActionErrorMessage('unexpected', dict);
    },
    [dict, redirectOnUnauthorized]
  );
}
