import { describe, expect, it } from 'vitest';

import en from '@/shared/i18n/messages/en.json';
import es from '@/shared/i18n/messages/es.json';
import type { Dictionary } from '@/shared/i18n/dictionary';
import {
  ACTION_ERROR_CODES,
  getActionErrorMessage,
  isActionErrorCode,
} from '@/shared/utils/action-result';

const dictionaries = { es: es as Dictionary, en: en as Dictionary };

describe('ACTION_ERROR_CODES', () => {
  it.each(['es', 'en'] as const)(
    'matches the errors keys of the %s dictionary',
    locale => {
      expect([...ACTION_ERROR_CODES].sort()).toEqual(
        Object.keys(dictionaries[locale].errors).sort()
      );
    }
  );

  it('uses snake_case codes', () => {
    for (const code of ACTION_ERROR_CODES) {
      expect(code).toMatch(/^[a-z]+(_[a-z]+)*$/);
    }
  });
});

describe('getActionErrorMessage', () => {
  it.each(
    ACTION_ERROR_CODES.flatMap(code => [
      ['es', code] as const,
      ['en', code] as const,
    ])
  )('translates %s %s', (locale, code) => {
    const message = getActionErrorMessage(code, dictionaries[locale]);
    expect(message).toBe(dictionaries[locale].errors[code]);
    expect(message.trim()).not.toBe('');
  });

  it.each([
    ['es', 'unauthorized', 'Tu sesión expiró. Inicia sesión de nuevo.'],
    ['en', 'create_puppy_failed', 'Error creating pet'],
    ['es', 'upload_failed', 'Error al subir el archivo'],
  ] as const)('returns the %s text of %s', (locale, code, expected) => {
    expect(getActionErrorMessage(code, dictionaries[locale])).toBe(expected);
  });
});

describe('isActionErrorCode', () => {
  it('accepts a known code', () => {
    expect(isActionErrorCode('validation_failed')).toBe(true);
  });

  it.each([['CREATE_PUPPY_FAILED'], ['unknown'], [undefined]])(
    'rejects %s',
    value => {
      expect(isActionErrorCode(value)).toBe(false);
    }
  );
});
