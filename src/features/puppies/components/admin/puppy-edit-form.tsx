'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MediaFile } from '@/shared/media/types';
import PuppyFormBasicInfo from '@/features/puppies/components/admin/puppy-form-basic-info';
import PuppyFormParents from '@/features/puppies/components/admin/puppy-form-parents';
import MediaUpload from '@/shared/media/components/media-upload';
import FormActionButtons from '@/shared/components/admin/form-action-buttons';
import { useAdminActionError } from '@/shared/hooks/use-admin-action-error';
import { getActionErrorMessage } from '@/shared/utils/action-result';
import { updatePuppyAction } from '@/features/puppies/actions';
import type { CategoryOption, PuppyFormValues } from '@/features/puppies/types';

interface PuppyEditFormProps {
  puppy: PuppyFormValues;
  dict: any;
  categories: CategoryOption[];
  locale: string;
  className?: string;
}

export default function PuppyEditForm({
  puppy,
  dict,
  categories,
  locale,
  className = '',
}: PuppyEditFormProps) {
  const router = useRouter();
  const showActionError = useAdminActionError(dict);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string>('');
  const [isInitialized, setIsInitialized] = useState(false);

  const [formData, setFormData] = useState<{
    name: string;
    description_es: string;
    description_en: string;
    ageYears: number;
    ageMonths: number;
    gender: 'male' | 'female';
    categoryId: number | '';
    media: MediaFile[];
    fatherImage: MediaFile | null;
    motherImage: MediaFile | null;
    available: boolean;
  }>({
    name: '',
    description_es: '',
    description_en: '',
    ageYears: 0,
    ageMonths: 0,
    gender: 'male',
    categoryId: '',
    media: [],
    fatherImage: null,
    motherImage: null,
    available: true,
  });

  useEffect(() => {
    if (puppy && !isInitialized) {
      const fatherImageFile: MediaFile | null = puppy.fatherImage
        ? {
            id: 'father-image',
            url: puppy.fatherImage,
            type: 'image',
            name: 'Father Image',
            size: 0,
            isUploaded: true,
          }
        : null;

      const motherImageFile: MediaFile | null = puppy.motherImage
        ? {
            id: 'mother-image',
            url: puppy.motherImage,
            type: 'image',
            name: 'Mother Image',
            size: 0,
            isUploaded: true,
          }
        : null;

      setFormData({
        name: puppy.name,
        description_es: puppy.description_es,
        description_en: puppy.description_en,
        ageYears: puppy.ageYears,
        ageMonths: puppy.ageMonths,
        gender: puppy.gender,
        categoryId: puppy.categoryId,
        media: puppy.media || [],
        fatherImage: fatherImageFile,
        motherImage: motherImageFile,
        available: puppy.available,
      });

      setIsInitialized(true);
    }
  }, [puppy, isInitialized]);

  const handleBasicInfoChange = (
    field:
      | 'name'
      | 'description_es'
      | 'description_en'
      | 'ageYears'
      | 'ageMonths'
      | 'gender'
      | 'categoryId',
    value: string | number
  ) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleMediaChange = useCallback((files: MediaFile[]) => {
    setFormData(prev => ({
      ...prev,
      media: files,
    }));
  }, []);

  const handleParentsChange = useCallback(
    (field: 'fatherImage' | 'motherImage', value: MediaFile | null) => {
      setFormData(prev => ({
        ...prev,
        [field]: value,
      }));
    },
    []
  );

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      const result = await updatePuppyAction(puppy.id, {
        name: formData.name,
        description_es: formData.description_es,
        description_en: formData.description_en,
        ageYears: formData.ageYears,
        ageMonths: formData.ageMonths,
        gender: formData.gender,
        categoryId:
          typeof formData.categoryId === 'number' ? formData.categoryId : 0,
        media: formData.media,
        fatherImage: formData.fatherImage?.url || null,
        motherImage: formData.motherImage?.url || null,
        available: formData.available,
      });

      if (result.ok) {
        router.push(`/${locale}/admin/puppys`);
      } else {
        setError(showActionError(result.code));
      }
    } catch {
      setError(getActionErrorMessage('update_puppy_failed', dict));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    router.push(`/${locale}/admin/puppys`);
  };

  return (
    <div className={`mx-auto max-w-4xl ${className}`}>
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg
                  className="h-5 w-5 text-red-400"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            </div>
          </div>
        )}

        <PuppyFormBasicInfo
          data={{
            name: formData.name,
            description_es: formData.description_es,
            description_en: formData.description_en,
            ageYears: formData.ageYears,
            ageMonths: formData.ageMonths,
            gender: formData.gender,
            categoryId: formData.categoryId,
          }}
          categories={categories}
          dict={dict}
          onChange={handleBasicInfoChange}
        />

        <PuppyFormParents
          data={{
            fatherImage: formData.fatherImage,
            motherImage: formData.motherImage,
          }}
          dict={dict}
          onChange={handleParentsChange}
        />

        <MediaUpload
          dict={dict}
          maxFiles={10}
          initialFiles={formData.media}
          onMediaChange={handleMediaChange}
        />

        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-gray-800">
            {dict.admin.forms.fields?.availability || 'Availability'}
          </h3>
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={formData.available}
              onChange={e =>
                setFormData(prev => ({
                  ...prev,
                  available: e.target.checked,
                }))
              }
              className="h-4 w-4 rounded border-gray-300 text-red-600 focus:ring-red-500"
            />
            <span className="text-sm font-medium text-gray-700">
              {dict.admin.table.status.available}
            </span>
          </label>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <FormActionButtons
            primaryText={dict.admin.forms.save}
            secondaryText={dict.admin.forms.cancel}
            primaryType="submit"
            onSecondaryClick={handleCancel}
            primaryLoading={isSubmitting}
            secondaryDisabled={isSubmitting}
          />
        </div>
      </form>
    </div>
  );
}
