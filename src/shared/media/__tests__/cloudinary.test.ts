import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { v2 as cloudinary } from 'cloudinary';
import {
  getCloudinaryCloudName,
  getCloudinaryCredentials,
} from '@/shared/config/env';
import { prisma } from '@/shared/db/client';
import { deleteMediaByUrls } from '@/shared/media/cloudinary';

vi.mock('cloudinary', () => ({
  v2: { config: vi.fn(), api: { delete_resources: vi.fn() } },
}));

vi.mock('@/shared/config/env', () => ({
  getCloudinaryCloudName: vi.fn(),
  getCloudinaryCredentials: vi.fn(),
}));

vi.mock('@/shared/db/client', () => ({
  prisma: {
    puppyMedia: { findMany: vi.fn() },
    puppy: { findMany: vi.fn() },
  },
}));

const deleteResources = vi.mocked(cloudinary.api.delete_resources);
const cloudNameMock = vi.mocked(getCloudinaryCloudName);
const credentialsMock = vi.mocked(getCloudinaryCredentials);
const findMediaRows = vi.mocked(prisma.puppyMedia.findMany);
const findParentRows = vi.mocked(prisma.puppy.findMany);

const CLOUD = 'dz0bhhsbc';
const BASE = `https://res.cloudinary.com/${CLOUD}`;
const imageUrl = (name: string) =>
  `${BASE}/image/upload/v1/pomelove/${name}.jpg`;
const videoUrl = (name: string) =>
  `${BASE}/video/upload/v1/pomelove/${name}.mp4`;

describe('deleteMediaByUrls', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
    cloudNameMock.mockReturnValue(CLOUD);
    credentialsMock.mockReturnValue({
      cloudName: CLOUD,
      apiKey: 'key',
      apiSecret: 'secret',
    });
    findMediaRows.mockResolvedValue([]);
    findParentRows.mockResolvedValue([]);
    deleteResources.mockResolvedValue({});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('deletes images and videos in one call per type', async () => {
    await deleteMediaByUrls([imageUrl('a'), videoUrl('b'), imageUrl('c')]);

    expect(deleteResources.mock.calls).toEqual([
      [
        ['pomelove/a', 'pomelove/c'],
        { resource_type: 'image', type: 'upload' },
      ],
      [['pomelove/b'], { resource_type: 'video', type: 'upload' }],
    ]);
  });

  it('splits more than 100 ids into batches', async () => {
    const urls = Array.from({ length: 101 }, (_, index) =>
      imageUrl(`p${index}`)
    );

    await deleteMediaByUrls(urls);

    expect(deleteResources).toHaveBeenCalledTimes(2);
    expect(deleteResources.mock.calls[0][0]).toHaveLength(100);
    expect(deleteResources.mock.calls[1][0]).toEqual(['pomelove/p100']);
  });

  it('deletes a repeated url once', async () => {
    await deleteMediaByUrls([imageUrl('a'), imageUrl('a')]);

    expect(deleteResources).toHaveBeenCalledWith(['pomelove/a'], {
      resource_type: 'image',
      type: 'upload',
    });
  });

  it('does nothing for an empty list', async () => {
    await deleteMediaByUrls([]);

    expect(findMediaRows).not.toHaveBeenCalled();
    expect(deleteResources).not.toHaveBeenCalled();
  });

  it('skips urls that are not ours without a warning', async () => {
    await deleteMediaByUrls([
      'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=800',
      'https://res.cloudinary.com/other/image/upload/v1/dog.jpg',
    ]);

    expect(findMediaRows).not.toHaveBeenCalled();
    expect(deleteResources).not.toHaveBeenCalled();
    expect(console.warn).not.toHaveBeenCalled();
  });

  it('warns about a url of our cloud it does not understand', async () => {
    const transformed = `${BASE}/image/upload/c_fill,w_300/v1/dog.jpg`;

    await deleteMediaByUrls([transformed]);

    expect(console.warn).toHaveBeenCalledWith(
      'Cloudinary url not understood, not deleted:',
      transformed
    );
    expect(deleteResources).not.toHaveBeenCalled();
  });

  it('keeps a url another row still uses', async () => {
    findMediaRows.mockResolvedValue([
      { mediaUrl: imageUrl('shared') },
    ] as never);
    findParentRows.mockResolvedValue([
      { fatherImage: imageUrl('father'), motherImage: null },
    ] as never);

    await deleteMediaByUrls([
      imageUrl('shared'),
      imageUrl('father'),
      imageUrl('orphan'),
    ]);

    expect(findMediaRows).toHaveBeenCalledWith({
      where: {
        mediaUrl: {
          in: [imageUrl('shared'), imageUrl('father'), imageUrl('orphan')],
        },
      },
      select: { mediaUrl: true },
    });
    expect(deleteResources).toHaveBeenCalledTimes(1);
    expect(deleteResources).toHaveBeenCalledWith(['pomelove/orphan'], {
      resource_type: 'image',
      type: 'upload',
    });
  });

  it('logs and deletes nothing when the database check fails', async () => {
    findMediaRows.mockRejectedValue(new Error('connection lost'));

    await expect(deleteMediaByUrls([imageUrl('a')])).resolves.toBeUndefined();

    expect(deleteResources).not.toHaveBeenCalled();
    expect(console.error).toHaveBeenCalled();
  });

  it('logs and does not throw without credentials', async () => {
    credentialsMock.mockImplementation(() => {
      throw new Error(
        'Missing required environment variable: CLOUDINARY_API_KEY'
      );
    });

    await expect(deleteMediaByUrls([imageUrl('a')])).resolves.toBeUndefined();

    expect(deleteResources).not.toHaveBeenCalled();
    expect(console.error).toHaveBeenCalled();
  });

  it('logs an SDK error and still deletes the other type', async () => {
    deleteResources.mockRejectedValueOnce(new Error('rate limited'));

    await expect(
      deleteMediaByUrls([imageUrl('a'), videoUrl('b')])
    ).resolves.toBeUndefined();

    expect(deleteResources).toHaveBeenCalledTimes(2);
    expect(console.error).toHaveBeenCalledWith(
      'Error deleting image media from Cloudinary:',
      expect.any(Error)
    );
  });

  it('does nothing without a cloud name', async () => {
    cloudNameMock.mockReturnValue(null);

    await deleteMediaByUrls([imageUrl('a')]);

    expect(findMediaRows).not.toHaveBeenCalled();
    expect(deleteResources).not.toHaveBeenCalled();
  });
});
