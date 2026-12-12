import { notFound, redirect } from 'next/navigation';
import { getAllCategoriesAction } from '@/actions/categoryActions';
import { buildAdminLoginPath } from '@/shared/auth/constants';
import { UnauthorizedError } from '@/shared/auth/session';
import { getDictionary } from '@/shared/i18n/get-dictionary';
import PuppyEditForm from '@/features/puppies/components/admin/puppy-edit-form';
import { getPuppyFormValues } from '@/features/puppies/queries';
import type { PuppyFormValues } from '@/features/puppies/types';
import { toCategoryOptions } from '@/features/puppies/utils';

interface EditPuppyPageProps {
  params: Promise<{
    locale: string;
    id: string;
  }>;
}

export default async function EditPuppyPage({ params }: EditPuppyPageProps) {
  const { locale, id } = await params;
  const dict = await getDictionary(locale);

  const [puppy, categoriesResult] = await Promise.all([
    findPuppyFormValues(id, locale),
    getAllCategoriesAction(),
  ]);

  if (!puppy) {
    notFound();
  }

  const categories = toCategoryOptions(categoriesResult.data || []);

  return (
    <div className="w-full">
      <div className="mb-8 text-center lg:mb-12">
        <h1 className="mb-3 text-3xl font-bold text-gray-800 lg:mb-4 lg:text-4xl">
          {dict.admin.forms?.edit || 'Edit'} {puppy.name}
        </h1>
        <p className="mx-auto max-w-2xl px-4 text-lg text-gray-600">
          {dict.admin.forms?.editDescription ||
            'Update the information for this pet'}
        </p>
      </div>

      <PuppyEditForm
        puppy={puppy}
        dict={dict}
        categories={categories}
        locale={locale}
      />
    </div>
  );
}

// without a session go to the login; a read error shows the 404 as before
async function findPuppyFormValues(
  id: string,
  locale: string
): Promise<PuppyFormValues | null> {
  return getPuppyFormValues(id).catch(error => {
    if (error instanceof UnauthorizedError) {
      redirect(buildAdminLoginPath(locale));
    }
    console.error('Error loading puppy form values:', error);
    return null;
  });
}
