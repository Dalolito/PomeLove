import { notFound } from 'next/navigation';
import { redirectIfUnauthorized } from '@/shared/auth/session';
import { getDictionary } from '@/shared/i18n/get-dictionary';
import CategoryEditForm from '@/features/categories/components/admin/category-edit-form';
import { getCategoryFormValues } from '@/features/categories/queries';
import type { CategoryItem } from '@/features/categories/types';

interface EditCategoryPageProps {
  params: Promise<{
    locale: string;
    id: string;
  }>;
}

export default async function EditCategoryPage({
  params,
}: EditCategoryPageProps) {
  const { locale, id } = await params;
  const dict = await getDictionary(locale);

  const category = await findCategoryFormValues(id, locale);

  if (!category) {
    notFound();
  }

  return (
    <div className="w-full">
      <div className="mb-8 text-center lg:mb-12">
        <h1 className="mb-3 text-3xl font-bold text-gray-800 lg:mb-4 lg:text-4xl">
          {dict.admin.forms?.edit || 'Edit'} {category.name}
        </h1>
        <p className="mx-auto max-w-2xl px-4 text-lg text-gray-600">
          {dict.admin.categories?.editDescription ||
            'Update the category information'}
        </p>
      </div>

      <CategoryEditForm category={category} dict={dict} locale={locale} />
    </div>
  );
}

// without a session go to the login; a read error shows the 404 as before
async function findCategoryFormValues(
  id: string,
  locale: string
): Promise<CategoryItem | null> {
  return getCategoryFormValues(id).catch(error => {
    redirectIfUnauthorized(error, locale);
    console.error('Error loading category form values:', error);
    return null;
  });
}
