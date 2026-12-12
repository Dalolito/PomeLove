import { Suspense } from 'react';
import { getAllPuppiesAction } from '@/actions/puppyActions';
import { getAllCategoriesAction } from '@/actions/categoryActions';
import AdminPuppiesContent from '@/features/puppies/components/admin/admin-puppies-content';
import { getDictionary } from '@/shared/i18n/get-dictionary';

interface AdminPuppiesPageProps {
  params: Promise<{ locale: string }>;
}

export default async function AdminPuppiesPage({
  params,
}: AdminPuppiesPageProps) {
  const { locale } = await params;
  const dict = await getDictionary(locale);

  const [puppiesResult, categoriesResult] = await Promise.all([
    getAllPuppiesAction(),
    getAllCategoriesAction(),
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
          initialPuppies={puppiesResult.puppies || []}
          categories={categoriesResult.data || []}
          dict={dict}
          locale={locale}
        />
      </Suspense>
    </div>
  );
}
