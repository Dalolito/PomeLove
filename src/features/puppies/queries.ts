import 'server-only';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/shared/db/client';
import { PLACEHOLDER_IMAGE } from '@/features/puppies/constants';
import type {
  Gender,
  PuppyCardData,
  PuppyDetailData,
  PuppyFilters,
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
  category: { select: { name: true, minPriceCOP: true, minPriceUSD: true } },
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

type SummaryRow = Prisma.PuppyGetPayload<{ select: typeof summarySelect }>;
type CardRow = Prisma.PuppyGetPayload<{ select: typeof cardSelect }>;
type DetailRow = Prisma.PuppyGetPayload<{ select: typeof detailSelect }>;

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

// the first image with a usable url, the same rule the card applied before
function findMainImageUrl(media: CardRow['media']): string | null {
  for (const item of media) {
    if (item.mediaType !== 'image') continue;
    const url = validateImageUrl(item.mediaUrl);
    if (url !== PLACEHOLDER_IMAGE) return url;
  }
  return null;
}
