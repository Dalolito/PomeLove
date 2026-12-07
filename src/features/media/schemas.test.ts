import { describe, expect, it } from 'vitest';
import {
  BYTES_PER_MB,
  getMaxUploadSizeMb,
  MAX_IMAGE_SIZE_MB,
  MAX_VIDEO_SIZE_MB,
} from '@/features/media/constants';
import { uploadSchema } from '@/features/media/schemas';

// a real File of that many bytes, without allocating it
function buildFile(type: string, sizeMb: number): File {
  const file = new File(['x'], 'upload', { type });
  Object.defineProperty(file, 'size', { value: sizeMb * BYTES_PER_MB });
  return file;
}

describe('getMaxUploadSizeMb', () => {
  it('gives images a smaller limit than videos', () => {
    expect(getMaxUploadSizeMb('image/jpeg')).toBe(MAX_IMAGE_SIZE_MB);
    expect(getMaxUploadSizeMb('video/mp4')).toBe(MAX_VIDEO_SIZE_MB);
  });
});

describe('uploadSchema', () => {
  it('accepts an image within its limit and defaults the type to puppies', () => {
    const result = uploadSchema.safeParse({ file: buildFile('image/png', 9) });

    expect(result.success).toBe(true);
    expect(result.data?.type).toBe('puppies');
  });

  it('rejects an image over the image limit', () => {
    expect(
      uploadSchema.safeParse({ file: buildFile('image/jpeg', 11) }).success
    ).toBe(false);
  });

  it('accepts a video over the image limit but within the video limit', () => {
    expect(
      uploadSchema.safeParse({
        file: buildFile('video/mp4', 40),
        type: 'parents',
      }).success
    ).toBe(true);
    expect(
      uploadSchema.safeParse({ file: buildFile('video/mp4', 51) }).success
    ).toBe(false);
  });

  it('rejects a MIME type outside the list, an unknown type and a missing file', () => {
    expect(
      uploadSchema.safeParse({ file: buildFile('application/pdf', 1) }).success
    ).toBe(false);
    expect(
      uploadSchema.safeParse({ file: buildFile('image/png', 1), type: 'other' })
        .success
    ).toBe(false);
    expect(uploadSchema.safeParse({ file: null }).success).toBe(false);
  });
});
