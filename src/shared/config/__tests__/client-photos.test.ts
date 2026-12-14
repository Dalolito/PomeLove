import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { CLIENT_PHOTO_SOURCES } from '@/shared/config/client-photos';

const PUBLIC_DIR = join(process.cwd(), 'public');

describe('CLIENT_PHOTO_SOURCES', () => {
  it.each(Object.entries(CLIENT_PHOTO_SOURCES))(
    '%s points to a file in public',
    (_key, src) => {
      expect(existsSync(join(PUBLIC_DIR, src))).toBe(true);
    }
  );

  it('uses every photo once', () => {
    const sources = Object.values(CLIENT_PHOTO_SOURCES);
    expect(new Set(sources).size).toBe(sources.length);
  });
});
