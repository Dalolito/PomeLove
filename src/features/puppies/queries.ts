import 'server-only';
import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import type { Prisma } from '@prisma/client';
import { requireAdmin } from '@/shared/auth/session';
import { prisma } from '@/shared/db/client';
import { CACHE_TAGS } from '@/shared/config/cache-tags';
import { PLACEHOLDER_IMAGE } from '@/features/puppies/constants';
import type {
  AdminPuppyRow,
  Gender,
  PuppyCardData,
  PuppyDetailData,
  PuppyFilters,
  PuppyFormValues,
  PuppySummary,
} from '@/features/puppies/types';
import { validateImageUrl } from '@/features/puppies/utils';

const summarySelect = {
  id: true,
  name: true,
  gender: true,
  ageYears: true,
  ageMonths: true,
  available: true,
  description_es: true,
  description_en: true,
  category: {
    select: { id: true, name: true, minPriceCOP: true, minPriceUSD: true },
  },
} satisfies Prisma.PuppySelect;

const cardSelect = {
  ...summarySelect,
  media: { select: { mediaUrl: true, mediaType: true } },
} satisfies Prisma.PuppySelect;

const detailSelect = {
  ...summarySelect,
  fatherImage: true,
  motherImage: true,
  media: { select: { id: true, mediaUrl: true, mediaType: true } },
} satisfies Prisma.PuppySelect;

const adminRowSelect = {
  ...summarySelect,
  category: { select: { name: true } },
  media: { select: { mediaUrl: true, mediaType: true } },
} satisfies Prisma.PuppySelect;

const formSelect = {
  id: true,
  name: true,
  description_es: true,
  description_en: true,
  ageYears: true,
  ageMonths: true,
  gender: true,
  categoryId: true,
  fatherImage: true,
  motherImage: true,
  available: true,
  media: { select: { id: true, mediaUrl: true, mediaType: true } },
} satisfies Prisma.PuppySelect;

type SummaryRow = Prisma.PuppyGetPayload<{ select: typeof summarySelect }>;
type CardRow = Prisma.PuppyGetPayload<{ select: typeof cardSelect }>;
type DetailRow = Prisma.PuppyGetPayload<{ select: typeof detailSelect }>;
type AdminRow = Prisma.PuppyGetPayload<{ select: typeof adminRowSelect }>;
type FormRow = Prisma.PuppyGetPayload<{ select: typeof formSelect }>;

export async function listPuppies(
  filters: PuppyFilters = {}
): Promise<PuppyCardData[]> {
  const puppies = await prisma.puppy.findMany({
    where: buildPuppyWhere(filters),
    select: cardSelect,
    orderBy: { createdAt: 'desc' },
  });
  return puppies.map(toPuppyCardData);
}

export async function getPuppyDetail(
  id: string
): Promise<PuppyDetailData | null> {
  const puppyId = parseInt(id);
  if (Number.isNaN(puppyId)) return null;

  const puppy = await prisma.puppy.findUnique({
    where: { id: puppyId },
    select: detailSelect,
  });
  return puppy ? toPuppyDetailData(puppy) : null;
}

// for the public pages only, with fixed arguments: the catalog filters in memory,
// so visitor filters cannot fill the data cache
export const listCachedPuppies = unstable_cache(listPuppies, ['puppies-list'], {
  tags: [CACHE_TAGS.puppies],
});

// React cache: generateMetadata and the page share one read per request
export const getCachedPuppyDetail = cache(
  unstable_cache(getPuppyDetail, ['puppy-detail'], {
    tags: [CACHE_TAGS.puppies],
  })
);

export async function listAdminPuppies(
  filters: PuppyFilters
): Promise<AdminPuppyRow[]> {
  await requireAdmin();

  const puppies = await prisma.puppy.findMany({
    where: buildPuppyWhere(filters),
    select: adminRowSelect,
    orderBy: { createdAt: 'desc' },
  });
  return puppies.map(toAdminPuppyRow);
}

export async function getPuppyFormValues(
  id: string
): Promise<PuppyFormValues | null> {
  await requireAdmin();

  const puppyId = parseInt(id);
  if (Number.isNaN(puppyId)) return null;

  const puppy = await prisma.puppy.findUnique({
    where: { id: puppyId },
    select: formSelect,
  });
  return puppy ? toPuppyFormValues(puppy) : null;
}

function buildPuppyWhere(filters: PuppyFilters): Prisma.PuppyWhereInput {
  const where: Prisma.PuppyWhereInput = {};

  if (filters.categoryId) {
    where.categoryId = parseInt(filters.categoryId);
  }
  if (filters.gender && filters.gender !== 'all') {
    where.gender = filters.gender;
  }
  if (filters.available !== undefined && filters.available !== 'all') {
    where.available = filters.available;
  }
  if (filters.search) {
    where.name = { contains: filters.search };
  }

  return where;
}

function toPuppySummary(puppy: SummaryRow): PuppySummary {
  return {
    id: puppy.id.toString(),
    name: puppy.name,
    gender: puppy.gender as Gender,
    ageYears: puppy.ageYears,
    ageMonths: puppy.ageMonths,
    available: puppy.available,
    description_es: puppy.description_es,
    description_en: puppy.description_en,
    category: {
      id: puppy.category.id,
      name: puppy.category.name,
      minPriceCOP: puppy.category.minPriceCOP,
      minPriceUSD: puppy.category.minPriceUSD,
    },
  };
}

function toPuppyCardData(puppy: CardRow): PuppyCardData {
  return {
    ...toPuppySummary(puppy),
    mainImageUrl: findMainImageUrl(puppy.media),
  };
}

function toPuppyDetailData(puppy: DetailRow): PuppyDetailData {
  return {
    ...toPuppySummary(puppy),
    media: puppy.media.map(media => ({
      id: media.id.toString(),
      url: media.mediaUrl,
      type: media.mediaType as 'image' | 'video',
    })),
    fatherImage: puppy.fatherImage,
    motherImage: puppy.motherImage,
  };
}

function toAdminPuppyRow(puppy: AdminRow): AdminPuppyRow {
  return {
    id: puppy.id.toString(),
    name: puppy.name,
    gender: puppy.gender as Gender,
    ageYears: puppy.ageYears,
    ageMonths: puppy.ageMonths,
    available: puppy.available,
    description_es: puppy.description_es,
    description_en: puppy.description_en,
    category: { name: puppy.category.name },
    mainImageUrl: findMainImageUrl(puppy.media),
  };
}

function toPuppyFormValues(puppy: FormRow): PuppyFormValues {
  return {
    id: puppy.id.toString(),
    name: puppy.name,
    description_es: puppy.description_es,
    description_en: puppy.description_en,
    ageYears: puppy.ageYears,
    ageMonths: puppy.ageMonths,
    gender: puppy.gender as Gender,
    categoryId: puppy.categoryId,
    // stored files: already uploaded, the size is unknown
    media: puppy.media.map(media => ({
      id: media.id.toString(),
      url: media.mediaUrl,
      type: media.mediaType as 'image' | 'video',
      name: media.mediaUrl.split('/').pop() || 'Unknown',
      size: 0,
      isUploaded: true,
    })),
    fatherImage: puppy.fatherImage,
    motherImage: puppy.motherImage,
    available: puppy.available,
  };
}

// the first image with a usable url, the same rule the card applied before
function findMainImageUrl(media: CardRow['media']): string | null {
  for (const item of media) {
    if (item.mediaType !== 'image') continue;
    const url = validateImageUrl(item.mediaUrl);
    if (url !== PLACEHOLDER_IMAGE) return url;
  }
  return null;
}
