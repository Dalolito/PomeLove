import type { Dictionary } from '@/shared/i18n/dictionary';
import CatalogFilterSelect from '@/features/puppies/components/catalog-filter-select';
import type {
  CatalogCategory,
  CatalogSearchFilters,
} from '@/features/puppies/types';

type CatalogFilterFieldsProps = {
  idPrefix: string;
  locale: string;
  filters: CatalogSearchFilters;
  categories: CatalogCategory[];
  dict: Dictionary;
};

// a plain GET form: with JavaScript each select navigates on change,
// without it the "apply" button submits the same url
export default function CatalogFilterFields({
  idPrefix,
  locale,
  filters,
  categories,
  dict,
}: CatalogFilterFieldsProps) {
  // derived
  const labels = dict.catalog.filters;
  const categoryOptions = [
    { value: '', label: labels.allCategories },
    ...categories.map(category => ({
      value: String(category.id),
      label: category.name,
    })),
  ];
  const genderOptions = [
    { value: '', label: labels.allGenders },
    { value: 'male', label: dict.admin.forms.gender.male },
    { value: 'female', label: dict.admin.forms.gender.female },
  ];

  // render
  return (
    <form
      method="get"
      action={`/${locale}/catalog`}
      className="grid gap-3 sm:grid-cols-2 md:flex md:items-end"
    >
      {filters.availability && (
        <input type="hidden" name="availability" value={filters.availability} />
      )}
      <div className="md:w-60">
        <CatalogFilterSelect
          id={`${idPrefix}-category`}
          name="category"
          label={labels.category}
          options={categoryOptions}
        />
      </div>
      <div className="md:w-44">
        <CatalogFilterSelect
          id={`${idPrefix}-gender`}
          name="gender"
          label={labels.gender}
          options={genderOptions}
        />
      </div>
      <noscript>
        <button
          type="submit"
          className="bg-ink text-on-dark min-h-11 rounded-full px-5 font-bold"
        >
          {labels.apply}
        </button>
      </noscript>
    </form>
  );
}
