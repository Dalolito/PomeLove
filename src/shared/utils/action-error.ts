import type { Dictionary } from '@/shared/i18n/dictionary';

// codes the admin actions return that have their own translated message
const TRANSLATED_ACTION_ERRORS = [
  'unauthorized',
  'validation_failed',
  'server_misconfigured',
] as const;

type TranslatedActionError = (typeof TRANSLATED_ACTION_ERRORS)[number];

function isTranslatedActionError(
  code: string | undefined
): code is TranslatedActionError {
  return TRANSLATED_ACTION_ERRORS.some(knownCode => knownCode === code);
}

export function getActionErrorMessage(
  code: string | undefined,
  dict: Dictionary,
  fallback: string
): string {
  return isTranslatedActionError(code) ? dict.errors[code] : fallback;
}
