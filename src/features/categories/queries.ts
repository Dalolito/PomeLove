import 'server-only';
import type { Prisma } from '@prisma/client';
import { requireAdmin } from '@/shared/auth/session';
import { prisma } from '@/shared/db/client';
import type {
  CategoryFilters,
  CategoryItem,
} from '@/features/categories/types';

const categorySelect = {
  id: true,
  name: true,
  minPriceCOP: true,
  minPriceUSD: true,
} satisfies Prisma.CategorySelect;

// public: the catalog and the puppy admin selects read it
export async function listCategories(): Promise<CategoryItem[]> {
  return prisma.category.findMany({
    select: categorySelect,
    orderBy: { name: 'asc' },
  });
}

export async function listAdminCategories(
  filters: CategoryFilters
): Promise<CategoryItem[]> {
  await requireAdmin();

  return prisma.category.findMany({
    where: buildCategoryWhere(filters),
    select: categorySelect,
    orderBy: buildCategoryOrderBy(filters),
  });
}

export async function getCategoryFormValues(
  id: string
): Promise<CategoryItem | null> {
  await requireAdmin();

  const categoryId = parseInt(id);
  if (Number.isNaN(categoryId)) return null;

  return prisma.category.findUnique({
    where: { id: categoryId },
    select: categorySelect,
  });
}

// null when the category does not exist, so it is not read as 0 puppies
export async function countCategoryPuppies(id: number): Promise<number | null> {
  await requireAdmin();

  const category = await prisma.category.findUnique({
    where: { id },
    select: { _count: { select: { puppies: true } } },
  });
  return category ? category._count.puppies : null;
}

function buildCategoryWhere(
  filters: CategoryFilters
): Prisma.CategoryWhereInput {
  return filters.search ? { name: { contains: filters.search } } : {};
}

function buildCategoryOrderBy(
  filters: CategoryFilters
): Prisma.CategoryOrderByWithRelationInput {
  if (!filters.sortBy) return { name: 'asc' };
  return { [filters.sortBy]: filters.sortOrder ?? 'asc' };
}
