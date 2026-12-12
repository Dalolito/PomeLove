import { getDictionary } from '@/shared/i18n/get-dictionary';
import { listCategories } from '@/features/categories/queries';
import PuppyCreateForm from '@/features/puppies/components/admin/puppy-create-form';
import { toCategoryOptions } from '@/features/puppies/utils';

interface CreatePuppyPageProps {
  params: Promise<{ locale: string }>;
}

export default async function CreatePuppyPage({
  params,
}: CreatePuppyPageProps) {
  const { locale } = await params;
  const dict = await getDictionary(locale);

  const categories = await listCategories().catch(error => {
    console.error('Error getting categories:', error);
    return [];
  });

  return (
    <div className="w-full">
      {/* Header Section*/}
      <div className="mb-8 text-center lg:mb-12">
        <h1 className="mb-3 text-3xl font-bold text-gray-800 lg:mb-4 lg:text-4xl">
          {dict.admin.forms?.create || 'Create'} {dict.admin.puppys || 'Puppy'}
        </h1>
        <p className="mx-auto max-w-2xl px-4 text-lg text-gray-600">
          {dict.admin.forms?.description}
        </p>
      </div>

      {/* Form Section */}
      <PuppyCreateForm
        dict={dict}
        categories={toCategoryOptions(categories)}
        locale={locale}
      />
    </div>
  );
}
