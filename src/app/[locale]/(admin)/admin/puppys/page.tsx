import { Suspense } from 'react';
import { redirectIfUnauthorized } from '@/shared/auth/session';
import { getDictionary } from '@/shared/i18n/get-dictionary';
import { listCategories } from '@/features/categories/queries';
import AdminPuppiesContent from '@/features/puppies/components/admin/admin-puppies-content';
import { listAdminPuppies } from '@/features/puppies/queries';
import type { AdminPuppyRow } from '@/features/puppies/types';
import { toCategoryOptions } from '@/features/puppies/utils';

interface AdminPuppiesPageProps {
  params: Promise<{ locale: string }>;
}

export default async function AdminPuppiesPage({
  params,
}: AdminPuppiesPageProps) {
  const { locale } = await params;
  const dict = await getDictionary(locale);

  const [puppies, categories] = await Promise.all([
    findAdminPuppies(locale),
    listCategories().catch(error => {
      console.error('Error getting categories:', error);
      return [];
    }),
  ]);

  return (
    <div className="container mx-auto px-4 py-8">
      <Suspense
        fallback={
          <div className="flex items-center justify-center p-8">
            <div className="flex items-center gap-3">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-red-500 border-t-transparent"></div>
              <span className="text-gray-600">{dict.admin.table.loading}</span>
            </div>
          </div>
        }
      >
        <AdminPuppiesContent
          initialPuppies={puppies}
          categories={toCategoryOptions(categories)}
          dict={dict}
          locale={locale}
        />
      </Suspense>
    </div>
  );
}

// without a session go to the login; on a read error keep the empty table
async function findAdminPuppies(locale: string): Promise<AdminPuppyRow[]> {
  return listAdminPuppies({}).catch(error => {
    redirectIfUnauthorized(error, locale);
    console.error('Error loading admin puppies:', error);
    return [];
  });
}
