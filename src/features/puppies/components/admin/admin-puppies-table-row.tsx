'use client';

import AdminPuppiesTableButtons from '@/features/puppies/components/admin/admin-puppies-table-buttons';
import MediaImage from '@/shared/media/components/media-image';
import { Dictionary } from '@/shared/i18n/dictionary';
import {
  ADMIN_ROW_IMAGE_WIDTHS,
  PLACEHOLDER_IMAGE,
} from '@/features/puppies/constants';
import type { AdminPuppyRow } from '@/features/puppies/types';
import { formatAge, getLocalizedDescription } from '@/features/puppies/utils';

interface AdminPuppiesTableRowProps {
  puppy: AdminPuppyRow;
  dict: Dictionary;
  locale: string;
  className?: string;
}

export default function AdminPuppiesTableRow({
  puppy,
  dict,
  locale,
  className = '',
}: AdminPuppiesTableRowProps) {
  const formatDate = (date: Date, localeParam: string): string => {
    return new Date(date).toLocaleDateString(
      localeParam === 'es' ? 'es-ES' : 'en-US',
      {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }
    );
  };

  return (
    <tr className={`border-b border-gray-200 hover:bg-gray-50 ${className}`}>
      <td className="px-2 py-3 sm:px-4">
        <div className="h-16 w-16 overflow-hidden rounded-lg bg-gray-100 sm:h-20 sm:w-20">
          <MediaImage
            src={puppy.mainImageUrl ?? PLACEHOLDER_IMAGE}
            alt={puppy.name}
            widths={ADMIN_ROW_IMAGE_WIDTHS}
            className="h-full w-full object-cover"
          />
        </div>
      </td>

      <td className="px-2 py-3 sm:px-4">
        <div className="font-medium text-gray-900">{puppy.name}</div>
        <div className="text-sm text-gray-500">
          {formatAge(puppy.ageYears, puppy.ageMonths, dict)}
        </div>
        <div className="mt-1 flex items-center gap-2 text-xs text-gray-400 sm:hidden">
          <span>{puppy.category.name}</span>
          <span>•</span>
          <span>{dict.admin.forms.gender[puppy.gender]}</span>
          <span>•</span>
          <span>{formatAge(puppy.ageYears, puppy.ageMonths, dict)}</span>
        </div>
      </td>

      <td className="hidden px-2 py-3 sm:table-cell sm:px-4">
        <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800">
          {puppy.category.name}
        </span>
      </td>

      <td className="px-2 py-3 sm:px-4">
        <span className="inline-flex items-center rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-medium text-purple-800">
          {dict.admin.forms.gender[puppy.gender]}
        </span>
      </td>

      <td className="hidden px-2 py-3 text-sm text-gray-900 sm:px-4 md:table-cell">
        {formatAge(puppy.ageYears, puppy.ageMonths, dict)}
      </td>

      <td className="hidden max-w-xs px-2 py-3 sm:px-4 lg:table-cell">
        <div
          className="truncate text-sm text-gray-900"
          title={getLocalizedDescription(puppy, locale)}
        >
          {getLocalizedDescription(puppy, locale)}
        </div>
      </td>

      <td className="px-2 py-3 text-center sm:px-4">
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
            puppy.available
              ? 'bg-green-100 text-green-800'
              : 'bg-red-100 text-red-800'
          }`}
        >
          {puppy.available
            ? dict.admin.table.status.available
            : dict.admin.table.status.unavailable}
        </span>
      </td>

      <td className="px-2 py-3 sm:px-4">
        <AdminPuppiesTableButtons
          puppyId={puppy.id}
          puppyName={puppy.name}
          dict={dict}
          locale={locale}
        />
      </td>
    </tr>
  );
}
