import { describe, expect, it } from 'vitest';

import en from '@/shared/i18n/messages/en.json';
import es from '@/shared/i18n/messages/es.json';

function listKeys(value: unknown, prefix = ''): string[] {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return [prefix];
  }
  return Object.entries(value).flatMap(([key, child]) =>
    listKeys(child, prefix ? `${prefix}.${key}` : key)
  );
}

describe('dictionaries', () => {
  it('have the same keys in es and en', () => {
    expect(listKeys(en).sort()).toEqual(listKeys(es).sort());
  });
});
