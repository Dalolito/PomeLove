import { Dictionary } from '@/shared/i18n/dictionary';
import { replaceText } from '@/shared/i18n/replace-text';
import { formatPrice } from '@/shared/utils/format-price';
import {
  buildWhatsAppUrl,
  openWhatsAppChat,
  openWhatsAppMessage,
} from '@/shared/contact/whatsapp';
import { PLACEHOLDER_IMAGE } from '@/features/puppies/constants';
import type {
  CatalogSearchFilters,
  CategoryOption,
  PuppyCategory,
  PuppySummary,
} from '@/features/puppies/types';

export function formatAge(
  ageYears: number,
  ageMonths: number,
  dict: Dictionary
): string {
  if (ageYears === 0 && ageMonths === 0) {
    return dict.admin.utils.age.lessThanMonth;
  }

  if (ageYears === 0) {
    return ageMonths === 1
      ? dict.admin.utils.age.month
      : replaceText(dict.admin.utils.age.months, { count: ageMonths });
  }

  if (ageYears === 1) {
    if (ageMonths === 0) {
      return dict.admin.utils.age.year;
    } else if (ageMonths === 1) {
      return dict.admin.utils.age.yearAndMonth;
    } else {
      return replaceText(dict.admin.utils.age.yearAndMonths, {
        count: ageMonths,
      });
    }
  }

  if (ageMonths === 0) {
    return replaceText(dict.admin.utils.age.years, { count: ageYears });
  } else if (ageMonths === 1) {
    return replaceText(dict.admin.utils.age.yearsAndMonth, { years: ageYears });
  } else {
    return replaceText(dict.admin.utils.age.yearsAndMonths, {
      years: ageYears,
      months: ageMonths,
    });
  }
}

// the public price: COP on the Spanish site, USD on the English one
export function formatCategoryMinPrice(
  category: Pick<PuppyCategory, 'minPriceCOP' | 'minPriceUSD'>,
  locale: string
): string {
  return locale === 'en'
    ? formatPrice(category.minPriceUSD, 'USD', locale)
    : formatPrice(category.minPriceCOP, 'COP', locale);
}

export function filterPuppies<Puppy extends PuppySummary>(
  puppies: Puppy[],
  filters: CatalogSearchFilters
): Puppy[] {
  return puppies.filter(puppy => matchesCatalogFilters(puppy, filters));
}

function matchesCatalogFilters(
  puppy: PuppySummary,
  { categoryId, gender, availability }: CatalogSearchFilters
): boolean {
  if (categoryId !== undefined && puppy.category.id !== categoryId) {
    return false;
  }
  if (gender && puppy.gender !== gender) {
    return false;
  }
  if (availability === 'available') {
    return puppy.available;
  }
  if (availability === 'adopted') {
    return !puppy.available;
  }
  return true;
}

// the url of the catalog with these filters; links and the no-JS form use the same names
export function buildCatalogHref(
  locale: string,
  { categoryId, gender, availability }: CatalogSearchFilters
): string {
  const params = new URLSearchParams();
  if (categoryId !== undefined) params.set('category', String(categoryId));
  if (gender) params.set('gender', gender);
  if (availability) params.set('availability', availability);

  const query = params.toString();
  return `/${locale}/catalog${query ? `?${query}` : ''}`;
}

export function getLocalizedDescription(
  puppy: {
    description_es: string;
    description_en: string;
  },
  locale: string
): string {
  if (locale === 'es') {
    return puppy.description_es;
  }

  if (locale === 'en') {
    return puppy.description_en;
  }

  // Default to Spanish if locale is not recognized
  return puppy.description_es;
}

// keeps only what the admin selects show, so prices do not reach the client
export function toCategoryOptions(
  categories: CategoryOption[]
): CategoryOption[] {
  return categories.map(({ id, name }) => ({ id, name }));
}

export function validateImageUrl(url: string | null | undefined): string {
  if (
    !url ||
    typeof url !== 'string' ||
    url.trim() === '' ||
    url.includes('undefined') ||
    url.includes('null') ||
    url === 'null' ||
    url === 'undefined'
  ) {
    return PLACEHOLDER_IMAGE;
  }

  const cleanUrl = url.trim();

  if (cleanUrl === '' || cleanUrl === 'null' || cleanUrl === 'undefined') {
    return PLACEHOLDER_IMAGE;
  }

  return cleanUrl;
}

export function openWhatsAppContact(
  puppy: PuppySummary,
  dict: Dictionary,
  locale: string = 'es'
): void {
  try {
    const message = generateWhatsAppMessage(puppy, dict);
    openWhatsAppMessage(message);
  } catch (error) {
    console.error('Error opening WhatsApp:', error);
    openWhatsAppChat();
  }
}

// the chat opens with a message about this puppy, or about similar ones when it has a family
export function buildPuppyWhatsAppUrl(
  puppy: PuppySummary,
  dict: Dictionary
): string {
  return buildWhatsAppUrl(generateWhatsAppMessage(puppy, dict));
}

function generateWhatsAppMessage(
  puppy: PuppySummary,
  dict: Dictionary
): string {
  const messageTemplate = puppy.available
    ? dict.whatsapp?.messageTemplate ||
      dict.whatsapp?.basicMessage ||
      dict.utils.errors.unexpected
    : dict.whatsapp?.messageTemplateUnavailable ||
      dict.whatsapp?.messageTemplate ||
      dict.whatsapp?.basicMessage ||
      dict.utils.errors.unexpected;

  const genderText = dict.admin.forms.gender[puppy.gender] || puppy.gender;

  return replaceText(messageTemplate, {
    puppyName: puppy.name,
    category: puppy.category.name,
    gender: genderText,
  });
}
