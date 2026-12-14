import { describe, expect, it } from 'vitest';
import {
  buildPuppySchemas,
  catalogSearchParamsSchema,
  MAX_PUPPY_MEDIA,
  puppyIdSchema,
  puppyRouteIdSchema,
} from '@/features/puppies/schemas';

const CLOUD_NAME = 'test-cloud';
const OUR_URL = `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/v1/pomelove/puppies/a.jpg`;
const { createPuppySchema, updatePuppySchema } = buildPuppySchemas(CLOUD_NAME);

function buildMedia(url = OUR_URL) {
  return {
    id: '1',
    url,
    type: 'image',
    name: 'a.jpg',
    size: 1000,
    isUploaded: true,
  };
}

function buildPuppy(overrides: Record<string, unknown> = {}) {
  return {
    name: 'Luna',
    description_es: 'Cachorra juguetona',
    description_en: 'Playful puppy',
    ageYears: 0,
    ageMonths: 3,
    gender: 'female',
    categoryId: 1,
    media: [buildMedia()],
    fatherImage: OUR_URL,
    motherImage: null,
    available: true,
    ...overrides,
  };
}

describe('createPuppySchema', () => {
  it('accepts a valid puppy and keeps the media fields the repository needs', () => {
    const result = createPuppySchema.safeParse(buildPuppy());

    expect(result.success).toBe(true);
    expect(result.data?.media[0]).toMatchObject({
      url: OUR_URL,
      type: 'image',
      isUploaded: true,
    });
  });

  it('rejects media URLs from another host', () => {
    const otherHostUrl = 'https://evil.example.com/a.jpg';

    expect(
      createPuppySchema.safeParse(buildPuppy({ fatherImage: otherHostUrl }))
        .success
    ).toBe(false);
    expect(
      createPuppySchema.safeParse(
        buildPuppy({ media: [buildMedia(otherHostUrl)] })
      ).success
    ).toBe(false);
  });

  it('rejects URLs from another Cloudinary cloud or without https', () => {
    const otherCloudUrl =
      'https://res.cloudinary.com/other-cloud/image/upload/a.jpg';
    const insecureUrl = OUR_URL.replace('https://', 'http://');
    const lookalikeUrl = `https://res.cloudinary.com/${CLOUD_NAME}-evil/a.jpg`;

    for (const url of [otherCloudUrl, insecureUrl, lookalikeUrl]) {
      expect(
        createPuppySchema.safeParse(buildPuppy({ motherImage: url })).success
      ).toBe(false);
    }
  });

  it('rejects 12 months', () => {
    expect(
      createPuppySchema.safeParse(buildPuppy({ ageMonths: 12 })).success
    ).toBe(false);
  });

  it(`rejects more than ${MAX_PUPPY_MEDIA} media files`, () => {
    const tooManyMedia = Array.from({ length: MAX_PUPPY_MEDIA + 1 }, () =>
      buildMedia()
    );

    expect(
      createPuppySchema.safeParse(buildPuppy({ media: tooManyMedia })).success
    ).toBe(false);
  });

  it('rejects a name longer than the column', () => {
    expect(
      createPuppySchema.safeParse(buildPuppy({ name: 'a'.repeat(300) })).success
    ).toBe(false);
  });

  it('rejects an unknown gender and a negative age', () => {
    expect(
      createPuppySchema.safeParse(buildPuppy({ gender: 'other' })).success
    ).toBe(false);
    expect(
      createPuppySchema.safeParse(buildPuppy({ ageYears: -1 })).success
    ).toBe(false);
  });
});

describe('updatePuppySchema', () => {
  it('accepts a partial update but still validates what is sent', () => {
    expect(updatePuppySchema.safeParse({ available: false }).success).toBe(
      true
    );
    expect(updatePuppySchema.safeParse({ ageMonths: 12 }).success).toBe(false);
  });
});

describe('puppyIdSchema', () => {
  it('accepts numeric ids sent as strings and rejects the rest', () => {
    expect(puppyIdSchema.safeParse('42').data).toBe(42);
    expect(puppyIdSchema.safeParse('abc').success).toBe(false);
    expect(puppyIdSchema.safeParse('0').success).toBe(false);
    expect(puppyIdSchema.safeParse('1.5').success).toBe(false);
  });
});

describe('puppyRouteIdSchema', () => {
  it.each(['1', '12', '2147483647'])('accepts %s', id => {
    expect(puppyRouteIdSchema.safeParse(id).data).toBe(Number(id));
  });

  it.each([
    '12abc',
    '0',
    '-1',
    '012',
    '1e2',
    ' 12',
    '12 ',
    '1.5',
    '',
    '2147483648',
    '99999999999',
  ])('rejects %j', id => {
    expect(puppyRouteIdSchema.safeParse(id).success).toBe(false);
  });
});

describe('catalogSearchParamsSchema', () => {
  it('reads valid filters from the url', () => {
    expect(
      catalogSearchParamsSchema.parse({
        category: '12',
        gender: 'male',
        availability: 'adopted',
      })
    ).toEqual({ categoryId: 12, gender: 'male', availability: 'adopted' });
  });

  it('returns no filters for an empty url', () => {
    expect(catalogSearchParamsSchema.parse({})).toEqual({
      categoryId: undefined,
      gender: undefined,
      availability: undefined,
    });
  });

  it('drops invalid, empty and repeated values and keeps the valid ones', () => {
    expect(
      catalogSearchParamsSchema.parse({
        category: 'abc',
        gender: ['male', 'female'],
        availability: 'available',
        page: '2',
      })
    ).toEqual({
      categoryId: undefined,
      gender: undefined,
      availability: 'available',
    });
    expect(
      catalogSearchParamsSchema.parse({ category: '', gender: 'x' })
    ).toEqual({
      categoryId: undefined,
      gender: undefined,
      availability: undefined,
    });
  });

  it('drops a category id that does not fit the database column', () => {
    expect(
      catalogSearchParamsSchema.parse({ category: '2147483648' }).categoryId
    ).toBeUndefined();
  });
});
