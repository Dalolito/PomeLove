import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { revalidatePath, revalidateTag } from 'next/cache';
import { requireAdmin, UnauthorizedError } from '@/shared/auth/session';
import { prisma } from '@/shared/db/client';
import {
  deleteMediaByUrls,
  getCloudinaryCloudName,
} from '@/shared/media/cloudinary';
import {
  createPuppyAction,
  deletePuppyAction,
  filterAdminPuppiesAction,
  filterPuppiesAction,
  updatePuppyAction,
} from '@/features/puppies/actions';
import {
  listAdminPuppies,
  listCachedPuppies,
  listPuppies,
} from '@/features/puppies/queries';
import type {
  AdminPuppyRow,
  PuppyCardData,
  PuppyFormSubmission,
} from '@/features/puppies/types';

vi.mock('@/features/puppies/queries', () => ({
  listPuppies: vi.fn(),
  listCachedPuppies: vi.fn(),
  listAdminPuppies: vi.fn(),
}));

vi.mock('@/shared/auth/session', async importOriginal => ({
  ...(await importOriginal<typeof import('@/shared/auth/session')>()),
  requireAdmin: vi.fn(),
}));

vi.mock('@/shared/media/cloudinary', () => ({
  getCloudinaryCloudName: vi.fn(),
  deleteMediaByUrls: vi.fn(),
}));

vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
}));

// the transaction runs its callback with the same mocked client
vi.mock('@/shared/db/client', () => {
  const client = {
    puppy: {
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      findUnique: vi.fn(),
    },
    puppyMedia: { createMany: vi.fn(), deleteMany: vi.fn() },
    $transaction: vi.fn(),
  };
  client.$transaction.mockImplementation(
    (callback: (tx: typeof client) => unknown) => callback(client)
  );
  return { prisma: client };
});

const listPuppiesMock = vi.mocked(listPuppies);
const listAdminPuppiesMock = vi.mocked(listAdminPuppies);
const requireAdminMock = vi.mocked(requireAdmin);
const cloudNameMock = vi.mocked(getCloudinaryCloudName);
const revalidatePathMock = vi.mocked(revalidatePath);
const revalidateTagMock = vi.mocked(revalidateTag);
const listCachedPuppiesMock = vi.mocked(listCachedPuppies);
const createPuppy = vi.mocked(prisma.puppy.create);
const updatePuppy = vi.mocked(prisma.puppy.update);
const deletePuppy = vi.mocked(prisma.puppy.delete);
const createMedia = vi.mocked(prisma.puppyMedia.createMany);
const deleteMedia = vi.mocked(prisma.puppyMedia.deleteMany);
const findStoredMedia = vi.mocked(prisma.puppy.findUnique);
const deleteMediaByUrlsMock = vi.mocked(deleteMediaByUrls);

const CLOUD = 'https://res.cloudinary.com/demo';

function buildSubmission(
  overrides: Partial<PuppyFormSubmission> = {}
): PuppyFormSubmission {
  return {
    name: 'Luna',
    description_es: 'Cachorra juguetona',
    description_en: 'Playful puppy',
    ageYears: 0,
    ageMonths: 3,
    gender: 'female',
    categoryId: 2,
    media: [
      {
        id: 'a',
        url: `${CLOUD}/luna.jpg`,
        type: 'image',
        name: 'luna.jpg',
        size: 1200,
        isUploaded: true,
      },
      {
        id: 'b',
        url: `${CLOUD}/uploading.jpg`,
        type: 'image',
        name: 'uploading.jpg',
        size: 900,
        isUploaded: false,
      },
    ],
    fatherImage: `${CLOUD}/father.jpg`,
    motherImage: null,
    ...overrides,
  };
}

const SAVED_COLUMNS = {
  name: 'Luna',
  description_es: 'Cachorra juguetona',
  description_en: 'Playful puppy',
  ageYears: 0,
  ageMonths: 3,
  gender: 'female',
  categoryId: 2,
  fatherImage: `${CLOUD}/father.jpg`,
  motherImage: null,
};

function setUpAdminSession() {
  vi.clearAllMocks();
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
  requireAdminMock.mockResolvedValue(undefined);
  cloudNameMock.mockReturnValue('demo');
}

function expectNoWrites() {
  expect(createPuppy).not.toHaveBeenCalled();
  expect(updatePuppy).not.toHaveBeenCalled();
  expect(deletePuppy).not.toHaveBeenCalled();
  expect(createMedia).not.toHaveBeenCalled();
  expect(deleteMedia).not.toHaveBeenCalled();
  expect(revalidatePathMock).not.toHaveBeenCalled();
  expect(revalidateTagMock).not.toHaveBeenCalled();
}

const PUPPY: PuppyCardData = {
  id: '7',
  name: 'Luna',
  gender: 'female',
  ageYears: 0,
  ageMonths: 3,
  available: true,
  description_es: 'Cachorra juguetona',
  description_en: 'Playful puppy',
  category: {
    id: 3,
    name: 'Pomerania',
    minPriceCOP: 5000000,
    minPriceUSD: 1200,
  },
  mainImageUrl: 'https://cdn.test/luna.jpg',
};

describe('filterPuppiesAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    ['an unknown gender', { gender: 'other' }],
    ['a non numeric categoryId', { categoryId: 'abc' }],
    ['a categoryId longer than 10 digits', { categoryId: '12345678901' }],
    ['a categoryId above the MySQL INT', { categoryId: '9999999999' }],
    ['a string availability', { available: 'true' }],
    ['a value that is not an object', null],
  ])('rejects %s without reading the database', async (_, filters) => {
    const result = await filterPuppiesAction(filters);

    expect(result).toEqual({ ok: false, code: 'validation_failed' });
    expect(listPuppiesMock).not.toHaveBeenCalled();
  });

  it('accepts the largest MySQL INT as categoryId', async () => {
    listPuppiesMock.mockResolvedValue([]);

    const result = await filterPuppiesAction({ categoryId: '2147483647' });

    expect(result).toEqual({ ok: true, data: [] });
  });

  it('returns only the card DTOs for valid filters', async () => {
    listPuppiesMock.mockResolvedValue([PUPPY]);

    const result = await filterPuppiesAction({
      categoryId: '3',
      gender: 'female',
      available: true,
    });

    expect(result).toEqual({ ok: true, data: [PUPPY] });
    expect(listPuppiesMock).toHaveBeenCalledWith({
      categoryId: '3',
      gender: 'female',
      available: true,
    });
  });

  // any caller can send a new filter combination: a cached read would add a
  // data cache entry for each one
  it('reads the database directly, never the data cache', async () => {
    listPuppiesMock.mockResolvedValue([]);

    await filterPuppiesAction({ categoryId: '2147483647' });

    expect(listPuppiesMock).toHaveBeenCalledTimes(1);
    expect(listCachedPuppiesMock).not.toHaveBeenCalled();
  });

  it('drops keys the catalog does not send', async () => {
    listPuppiesMock.mockResolvedValue([]);

    await filterPuppiesAction({ search: 'Lu' });

    expect(listPuppiesMock).toHaveBeenCalledWith({});
  });

  it('returns an error code when the read fails', async () => {
    listPuppiesMock.mockRejectedValue(new Error('connection lost'));

    const result = await filterPuppiesAction({});

    expect(result).toEqual({
      ok: false,
      code: 'filter_puppies_failed',
    });
  });
});

describe('filterAdminPuppiesAction', () => {
  const ROW: AdminPuppyRow = {
    id: '7',
    name: 'Luna',
    gender: 'female',
    ageYears: 0,
    ageMonths: 3,
    available: true,
    description_es: 'Cachorra juguetona',
    description_en: 'Playful puppy',
    category: { name: 'Pomerania' },
    mainImageUrl: null,
  };

  beforeEach(setUpAdminSession);

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('rejects a request without a session before reading', async () => {
    requireAdminMock.mockRejectedValue(new UnauthorizedError());

    const result = await filterAdminPuppiesAction({ search: 'Lu' });

    expect(result).toEqual({ ok: false, code: 'unauthorized' });
    expect(listAdminPuppiesMock).not.toHaveBeenCalled();
  });

  it.each([
    ['an unknown gender', { gender: 'other' }],
    ['the "all" gender', { gender: 'all' }],
    ['a categoryId above the MySQL INT', { categoryId: '9999999999' }],
    ['a search longer than a name', { search: 'x'.repeat(256) }],
    ['a value that is not an object', null],
  ])('rejects %s without reading', async (_, filters) => {
    const result = await filterAdminPuppiesAction(filters);

    expect(result).toEqual({ ok: false, code: 'validation_failed' });
    expect(listAdminPuppiesMock).not.toHaveBeenCalled();
  });

  it('returns the admin rows for valid filters', async () => {
    listAdminPuppiesMock.mockResolvedValue([ROW]);

    const result = await filterAdminPuppiesAction({
      categoryId: '3',
      gender: 'female',
      available: true,
      search: 'Lu',
      extra: 'dropped',
    });

    expect(result).toEqual({ ok: true, data: [ROW] });
    expect(listAdminPuppiesMock).toHaveBeenCalledWith({
      categoryId: '3',
      gender: 'female',
      available: true,
      search: 'Lu',
    });
  });

  it('returns an error code when the read fails', async () => {
    listAdminPuppiesMock.mockRejectedValue(new Error('connection lost'));

    const result = await filterAdminPuppiesAction({});

    expect(result).toEqual({
      ok: false,
      code: 'filter_puppies_failed',
    });
  });
});

describe('createPuppyAction', () => {
  beforeEach(setUpAdminSession);

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('rejects a request without a session before writing', async () => {
    requireAdminMock.mockRejectedValue(new UnauthorizedError());

    const result = await createPuppyAction(buildSubmission());

    expect(result).toEqual({ ok: false, code: 'unauthorized' });
    expectNoWrites();
  });

  it('fails closed when the Cloudinary cloud name is missing', async () => {
    cloudNameMock.mockReturnValue(null);

    const result = await createPuppyAction(buildSubmission());

    expect(result).toEqual({ ok: false, code: 'server_misconfigured' });
    expectNoWrites();
  });

  it.each([
    ['an empty name', buildSubmission({ name: '' })],
    [
      'a parent image outside Cloudinary',
      buildSubmission({ fatherImage: 'https://evil.test/father.jpg' }),
    ],
    ['a missing category', buildSubmission({ categoryId: 0 })],
  ])('rejects %s without writing', async (_, submission) => {
    const result = await createPuppyAction(submission);

    expect(result).toEqual({ ok: false, code: 'validation_failed' });
    expectNoWrites();
  });

  it('saves the puppy and only its uploaded media', async () => {
    createPuppy.mockResolvedValue({ id: 41 } as never);

    const result = await createPuppyAction(buildSubmission());

    expect(result).toEqual({ ok: true, data: { id: '41' } });
    expect(createPuppy).toHaveBeenCalledWith({
      data: { ...SAVED_COLUMNS, available: true },
      select: { id: true },
    });
    expect(createMedia).toHaveBeenCalledWith({
      data: [
        { puppyId: 41, mediaUrl: `${CLOUD}/luna.jpg`, mediaType: 'image' },
      ],
    });
    expect(revalidatePathMock).toHaveBeenCalledWith(
      '/[locale]/admin/puppys',
      'page'
    );
    expect(revalidateTagMock.mock.calls).toEqual([['puppies']]);
  });

  it('skips the media insert when nothing was uploaded', async () => {
    createPuppy.mockResolvedValue({ id: 41 } as never);

    await createPuppyAction(buildSubmission({ media: [], available: false }));

    expect(createPuppy).toHaveBeenCalledWith({
      data: { ...SAVED_COLUMNS, available: false },
      select: { id: true },
    });
    expect(createMedia).not.toHaveBeenCalled();
  });

  it('returns an error code when the write fails', async () => {
    createPuppy.mockRejectedValue(new Error('connection lost'));

    const result = await createPuppyAction(buildSubmission());

    expect(result).toEqual({ ok: false, code: 'create_puppy_failed' });
    expect(revalidatePathMock).not.toHaveBeenCalled();
    expect(revalidateTagMock).not.toHaveBeenCalled();
  });
});

describe('updatePuppyAction', () => {
  beforeEach(setUpAdminSession);

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('rejects a request without a session before writing', async () => {
    requireAdminMock.mockRejectedValue(new UnauthorizedError());

    const result = await updatePuppyAction('7', buildSubmission());

    expect(result).toEqual({ ok: false, code: 'unauthorized' });
    expectNoWrites();
  });

  it.each([
    ['a non numeric id', 'abc', buildSubmission()],
    ['an empty name', '7', buildSubmission({ name: '' })],
    [
      'media outside Cloudinary',
      '7',
      buildSubmission({
        media: [
          {
            id: 'a',
            url: 'https://evil.test/luna.jpg',
            type: 'image',
            name: 'luna.jpg',
            size: 1,
            isUploaded: true,
          },
        ],
      }),
    ],
  ])('rejects %s without writing', async (_, id, submission) => {
    const result = await updatePuppyAction(id, submission);

    expect(result).toEqual({ ok: false, code: 'validation_failed' });
    expectNoWrites();
  });

  it('updates the puppy and replaces its media with the uploaded files', async () => {
    const result = await updatePuppyAction(
      '7',
      buildSubmission({ available: false })
    );

    expect(result).toEqual({ ok: true, data: { id: '7' } });
    expect(updatePuppy).toHaveBeenCalledWith({
      where: { id: 7 },
      data: { ...SAVED_COLUMNS, available: false },
      select: { id: true },
    });
    expect(deleteMedia).toHaveBeenCalledWith({ where: { puppyId: 7 } });
    expect(createMedia).toHaveBeenCalledWith({
      data: [{ puppyId: 7, mediaUrl: `${CLOUD}/luna.jpg`, mediaType: 'image' }],
    });
    expect(revalidatePathMock.mock.calls).toEqual([
      ['/[locale]/admin/puppys', 'page'],
      ['/[locale]/admin/puppys/7', 'page'],
      ['/[locale]/admin/puppys/7/edit', 'page'],
    ]);
    expect(revalidateTagMock.mock.calls).toEqual([['puppies']]);
  });

  it('keeps the stored media when the update does not send media', async () => {
    await updatePuppyAction('7', { available: true });

    expect(updatePuppy).toHaveBeenCalledWith({
      where: { id: 7 },
      data: { available: true },
      select: { id: true },
    });
    expect(deleteMedia).not.toHaveBeenCalled();
    expect(createMedia).not.toHaveBeenCalled();
  });

  it('returns an error code when the write fails', async () => {
    updatePuppy.mockRejectedValue(new Error('record not found'));

    const result = await updatePuppyAction('7', buildSubmission());

    expect(result).toEqual({ ok: false, code: 'update_puppy_failed' });
    expect(revalidatePathMock).not.toHaveBeenCalled();
    expect(revalidateTagMock).not.toHaveBeenCalled();
  });
});

describe('deletePuppyAction', () => {
  beforeEach(setUpAdminSession);

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('rejects a request without a session before writing', async () => {
    requireAdminMock.mockRejectedValue(new UnauthorizedError());

    const result = await deletePuppyAction('7');

    expect(result).toEqual({ ok: false, code: 'unauthorized' });
    expectNoWrites();
  });

  it.each([['abc'], ['0'], ['-3']])(
    'rejects the id %s without writing',
    async id => {
      const result = await deletePuppyAction(id);

      expect(result).toEqual({ ok: false, code: 'validation_failed' });
      expectNoWrites();
    }
  );

  it('deletes the puppy', async () => {
    const result = await deletePuppyAction('7');

    expect(result).toEqual({ ok: true, data: null });
    expect(deletePuppy).toHaveBeenCalledWith({ where: { id: 7 } });
    expect(revalidatePathMock).toHaveBeenCalledWith(
      '/[locale]/admin/puppys',
      'page'
    );
    expect(revalidateTagMock.mock.calls).toEqual([['puppies']]);
  });

  it('returns an error code when the delete fails', async () => {
    deletePuppy.mockRejectedValue(new Error('record not found'));

    const result = await deletePuppyAction('7');

    expect(result).toEqual({ ok: false, code: 'delete_puppy_failed' });
    expect(revalidatePathMock).not.toHaveBeenCalled();
    expect(revalidateTagMock).not.toHaveBeenCalled();
  });
});

describe('Cloudinary cleanup', () => {
  const STORED = {
    fatherImage: `${CLOUD}/father.jpg`,
    motherImage: `${CLOUD}/mother.jpg`,
    media: [
      { mediaUrl: `${CLOUD}/luna.jpg` },
      { mediaUrl: `${CLOUD}/old.jpg` },
      { mediaUrl: `${CLOUD}/old.mp4` },
    ],
  };

  beforeEach(() => {
    setUpAdminSession();
    // earlier tests leave these rejecting; clearAllMocks keeps implementations
    updatePuppy.mockReset();
    deletePuppy.mockReset();
    findStoredMedia.mockResolvedValue(STORED as never);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('deletes every url of a deleted puppy after the delete', async () => {
    await deletePuppyAction('7');

    expect(findStoredMedia).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 7 } })
    );
    expect(deleteMediaByUrlsMock).toHaveBeenCalledWith([
      `${CLOUD}/luna.jpg`,
      `${CLOUD}/old.jpg`,
      `${CLOUD}/old.mp4`,
      `${CLOUD}/father.jpg`,
      `${CLOUD}/mother.jpg`,
    ]);
    expect(deletePuppy.mock.invocationCallOrder[0]).toBeLessThan(
      deleteMediaByUrlsMock.mock.invocationCallOrder[0]
    );
  });

  it('does not touch Cloudinary when the delete fails', async () => {
    deletePuppy.mockRejectedValue(new Error('connection lost'));

    const result = await deletePuppyAction('7');

    expect(result).toEqual({ ok: false, code: 'delete_puppy_failed' });
    expect(deleteMediaByUrlsMock).not.toHaveBeenCalled();
  });

  it('deletes only the media removed by an update, after the save', async () => {
    await updatePuppyAction(
      '7',
      buildSubmission({
        fatherImage: STORED.fatherImage,
        motherImage: STORED.motherImage,
      })
    );

    expect(deleteMediaByUrlsMock).toHaveBeenCalledWith([
      `${CLOUD}/old.jpg`,
      `${CLOUD}/old.mp4`,
    ]);
    expect(createMedia.mock.invocationCallOrder[0]).toBeLessThan(
      deleteMediaByUrlsMock.mock.invocationCallOrder[0]
    );
  });

  it('keeps the stored media when the update does not send media', async () => {
    await updatePuppyAction('7', { name: 'Luna' });

    expect(deleteMediaByUrlsMock).toHaveBeenCalledWith([]);
  });

  it('deletes the old parent images when they change or are removed', async () => {
    await updatePuppyAction('7', {
      fatherImage: `${CLOUD}/new-father.jpg`,
      motherImage: null,
    });

    expect(deleteMediaByUrlsMock).toHaveBeenCalledWith([
      `${CLOUD}/father.jpg`,
      `${CLOUD}/mother.jpg`,
    ]);
  });

  it('does not touch Cloudinary when the update fails', async () => {
    updatePuppy.mockRejectedValue(new Error('connection lost'));

    const result = await updatePuppyAction('7', buildSubmission());

    expect(result).toEqual({ ok: false, code: 'update_puppy_failed' });
    expect(deleteMediaByUrlsMock).not.toHaveBeenCalled();
  });

  it('does not touch Cloudinary for invalid input', async () => {
    await updatePuppyAction('7', buildSubmission({ name: '' }));
    await deletePuppyAction('abc');

    expect(findStoredMedia).not.toHaveBeenCalled();
    expect(deleteMediaByUrlsMock).not.toHaveBeenCalled();
  });
});
