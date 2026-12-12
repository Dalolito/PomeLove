import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { requireAdmin, UnauthorizedError } from '@/shared/auth/session';
import { getCloudinary } from '@/shared/media/cloudinary';
import { uploadImageAction, uploadMediaAction } from '@/shared/media/actions';

vi.mock('@/shared/auth/session', async importOriginal => ({
  ...(await importOriginal<typeof import('@/shared/auth/session')>()),
  requireAdmin: vi.fn(),
}));

vi.mock('@/shared/media/cloudinary', () => ({ getCloudinary: vi.fn() }));

const requireAdminMock = vi.mocked(requireAdmin);
const getCloudinaryMock = vi.mocked(getCloudinary);
const upload = vi.fn();

const UPLOADED_URL =
  'https://res.cloudinary.com/demo/image/upload/v1/pomelove/puppies/photo.jpg';

function buildFormData(file: File): FormData {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('type', 'puppies');
  return formData;
}

const photo = () => new File(['photo'], 'photo.jpg', { type: 'image/jpeg' });

beforeEach(() => {
  requireAdminMock.mockReset();
  upload.mockReset();
  upload.mockResolvedValue({ secure_url: UPLOADED_URL });
  getCloudinaryMock.mockReturnValue({
    uploader: { upload },
  } as unknown as ReturnType<typeof getCloudinary>);
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe.each([
  ['uploadMediaAction', uploadMediaAction],
  ['uploadImageAction', uploadImageAction],
])('%s', (_name, action) => {
  it('returns unauthorized without a session and does not upload', async () => {
    requireAdminMock.mockRejectedValue(new UnauthorizedError());

    const result = await action(buildFormData(photo()));

    expect(result).toEqual({ ok: false, code: 'unauthorized' });
    expect(upload).not.toHaveBeenCalled();
  });

  it('returns validation_failed for a file type it does not accept', async () => {
    const text = new File(['text'], 'notes.txt', { type: 'text/plain' });

    const result = await action(buildFormData(text));

    expect(result).toEqual({ ok: false, code: 'validation_failed' });
    expect(upload).not.toHaveBeenCalled();
  });

  it('returns upload_failed when Cloudinary fails', async () => {
    upload.mockRejectedValue(new Error('Cloudinary is down'));

    const result = await action(buildFormData(photo()));

    expect(result).toEqual({ ok: false, code: 'upload_failed' });
  });

  it('returns the uploaded url', async () => {
    const result = await action(buildFormData(photo()));

    expect(result).toEqual({ ok: true, data: { url: UPLOADED_URL } });
    expect(upload).toHaveBeenCalledWith(
      expect.stringMatching(/^data:image\/jpeg;base64,/),
      expect.objectContaining({ folder: 'pomelove/puppies' })
    );
  });
});
