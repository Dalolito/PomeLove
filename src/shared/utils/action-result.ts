import type { Dictionary } from '@/shared/i18n/dictionary';

// every code a server action can return; each one has its text in errors.<code>
export const ACTION_ERROR_CODES = [
  'unauthorized',
  'validation_failed',
  'server_misconfigured',
  'unexpected',
  'invalid_credentials',
  'too_many_attempts',
  'filter_puppies_failed',
  'create_puppy_failed',
  'update_puppy_failed',
  'delete_puppy_failed',
  'filter_categories_failed',
  'count_category_puppies_failed',
  'create_category_failed',
  'update_category_failed',
  'delete_category_failed',
  'upload_failed',
] as const;

export type ActionErrorCode = (typeof ACTION_ERROR_CODES)[number];

export type ActionFailure<Code extends ActionErrorCode = ActionErrorCode> = {
  ok: false;
  code: Code;
};

export type ActionResult<
  Data,
  Code extends ActionErrorCode = ActionErrorCode,
> = { ok: true; data: Data } | ActionFailure<Code>;

export function isActionErrorCode(value: unknown): value is ActionErrorCode {
  return ACTION_ERROR_CODES.some(code => code === value);
}

export function getActionErrorMessage(
  code: ActionErrorCode,
  dict: Dictionary
): string {
  return dict.errors[code];
}
