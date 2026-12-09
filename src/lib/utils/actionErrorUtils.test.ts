import { describe, expect, it } from 'vitest';

import en from '@/shared/i18n/messages/en.json';
import es from '@/shared/i18n/messages/es.json';
import type { Dictionary } from '@/shared/i18n/dictionary';
import { getActionErrorMessage } from '@/lib/utils/actionErrorUtils';

const FALLBACK = 'fallback message';
const dictionaries = { es: es as Dictionary, en: en as Dictionary };

describe('getActionErrorMessage', () => {
  it.each([
    ['es', 'unauthorized', 'Tu sesión expiró. Inicia sesión de nuevo.'],
    [
      'es',
      'validation_failed',
      'Algunos datos no son válidos. Revisa los campos e inténtalo de nuevo.',
    ],
    [
      'es',
      'server_misconfigured',
      'Error de configuración del servidor. Contacta al administrador del sitio.',
    ],
    ['en', 'unauthorized', 'Your session expired. Please sign in again.'],
    [
      'en',
      'validation_failed',
      'Some fields are not valid. Check them and try again.',
    ],
    [
      'en',
      'server_misconfigured',
      'Server configuration error. Contact the site administrator.',
    ],
  ] as const)('translates %s %s', (locale, code, expected) => {
    expect(getActionErrorMessage(code, dictionaries[locale], FALLBACK)).toBe(
      expected
    );
  });

  it('returns the fallback for an unknown code', () => {
    expect(
      getActionErrorMessage('CREATE_PUPPY_FAILED', dictionaries.es, FALLBACK)
    ).toBe(FALLBACK);
  });

  it('returns the fallback when there is no code', () => {
    expect(getActionErrorMessage(undefined, dictionaries.en, FALLBACK)).toBe(
      FALLBACK
    );
  });
});
