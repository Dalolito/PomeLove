import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getAllCategoriesAction } from '@/actions/categoryActions';
import { buildAdminLoginPath } from '@/shared/auth/constants';
import { UnauthorizedError } from '@/shared/auth/session';
import { getDictionary } from '@/shared/i18n/get-dictionary';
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

  const [puppies, categoriesResult] = await Promise.all([
    findAdminPuppies(locale),
    getAllCategoriesAction(),
  ]);
  const categories = toCategoryOptions(categoriesResult.data || []);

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
          categories={categories}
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
    if (error instanceof UnauthorizedError) {
      redirect(buildAdminLoginPath(locale));
    }
    console.error('Error loading admin puppies:', error);
    return [];
  });
}
