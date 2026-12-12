import { Suspense } from 'react';
import { redirectIfUnauthorized } from '@/shared/auth/session';
import { getDictionary } from '@/shared/i18n/get-dictionary';
import AdminCategoriesContent from '@/features/categories/components/admin/admin-categories-content';
import { listAdminCategories } from '@/features/categories/queries';
import type { CategoryItem } from '@/features/categories/types';

interface AdminCategoriesPageProps {
  params: Promise<{ locale: string }>;
}

export default async function AdminCategoriesPage({
  params,
}: AdminCategoriesPageProps) {
  const { locale } = await params;
  const dict = await getDictionary(locale);

  const categories = await findAdminCategories(locale);

  return (
    <div className="container mx-auto px-4 py-8">
      <Suspense
        fallback={
          <div className="flex items-center justify-center p-8">
            <div className="flex items-center gap-3">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-red-500 border-t-transparent"></div>
              <span className="text-gray-600">
                {dict.admin.categories.loading}
              </span>
            </div>
          </div>
        }
      >
        <AdminCategoriesContent
          initialCategories={categories}
          dict={dict}
          locale={locale}
        />
      </Suspense>
    </div>
  );
}

// without a session go to the login; on a read error keep the empty table
async function findAdminCategories(locale: string): Promise<CategoryItem[]> {
  return listAdminCategories({}).catch(error => {
    redirectIfUnauthorized(error, locale);
    console.error('Error loading admin categories:', error);
    return [];
  });
}
