'use client';

import React from 'react';
import { PuppyDetailData } from '@/features/puppies/types';
import { Dictionary } from '@/shared/i18n/dictionary';
import { trackViewItem } from '@/shared/analytics/tracking';
import PuppyDetailHeader from '@/features/puppies/components/puppy-detail-header';
import PuppyDetailGallery from '@/features/puppies/components/puppy-detail-gallery';
import PuppyDetailInfo from '@/features/puppies/components/puppy-detail-info';
import PuppyDetailParents from '@/features/puppies/components/puppy-detail-parents';
import PuppyDetailContact from '@/features/puppies/components/puppy-detail-contact';

interface PuppyDetailProps {
  puppy: PuppyDetailData;
  dict: Dictionary;
  locale: string;
  className?: string;
}

export default function PuppyDetail({
  puppy,
  dict,
  locale,
  className = '',
}: PuppyDetailProps) {
  React.useEffect(() => {
    if (puppy.id && puppy.name) {
      trackViewItem(puppy.name, puppy.id, puppy.category?.name || 'puppy');
    }
  }, [puppy.id, puppy.name, puppy.category?.name]);

  return (
    <div className={`container mx-auto px-4 py-6 ${className}`}>
      <PuppyDetailHeader
        puppy={puppy}
        dict={dict}
        locale={locale}
        className="mb-6"
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div className="space-y-6">
          <PuppyDetailGallery
            media={puppy.media}
            imageAlt={`${puppy.name} - ${puppy.category?.name || dict.utils.fallbacks.pet}`}
            dict={dict}
          />

          <div className="lg:hidden">
            <PuppyDetailContact puppy={puppy} dict={dict} locale={locale} />
          </div>
        </div>

        <div className="space-y-6">
          <PuppyDetailInfo puppy={puppy} dict={dict} locale={locale} />

          <PuppyDetailParents
            fatherImage={puppy.fatherImage}
            motherImage={puppy.motherImage}
            dict={dict}
          />

          <div className="hidden lg:block">
            <PuppyDetailContact puppy={puppy} dict={dict} locale={locale} />
          </div>
        </div>
      </div>
    </div>
  );
}
