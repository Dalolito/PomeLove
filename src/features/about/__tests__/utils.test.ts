import { describe, expect, it } from 'vitest';
import es from '@/shared/i18n/messages/es.json';
import { buildAboutViewerPhotos } from '@/features/about/utils';

describe('buildAboutViewerPhotos', () => {
  const photos = buildAboutViewerPhotos(es);

  it('has the two hero photos, the ten client photos and the five breeding photos', () => {
    expect(photos).toHaveLength(17);
  });

  it('never repeats a photo, so every trigger finds its own', () => {
    expect(new Set(photos.map(photo => photo.src)).size).toBe(photos.length);
  });

  it('gives every photo its alt text', () => {
    expect(photos.every(photo => photo.alt.length > 0)).toBe(true);
  });
});
