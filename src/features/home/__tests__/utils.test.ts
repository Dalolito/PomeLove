import { describe, expect, it } from 'vitest';
import es from '@/shared/i18n/messages/es.json';
import { buildHomeViewerPhotos } from '@/features/home/utils';

describe('buildHomeViewerPhotos', () => {
  const photos = buildHomeViewerPhotos(es);

  it('has the three hero photos and the eight client photos', () => {
    expect(photos).toHaveLength(11);
  });

  it('never repeats a photo, so every trigger finds its own', () => {
    expect(new Set(photos.map(photo => photo.src)).size).toBe(photos.length);
  });

  it('gives every photo its alt text', () => {
    expect(photos.every(photo => photo.alt.length > 0)).toBe(true);
  });
});
