import { CalendarIcon } from '@heroicons/react/24/outline';
import type { Dictionary } from '@/shared/i18n/dictionary';
import FemaleIcon from '@/features/puppies/components/female-icon';
import MaleIcon from '@/features/puppies/components/male-icon';
import type { Gender } from '@/features/puppies/types';
import { formatAge } from '@/features/puppies/utils';

// card: two rows on the phone, two halves from md, edge to edge with only the inner divider;
// detail: always two halves, in its own rounded box
type BandLayout = 'card' | 'detail';

type PuppyGenderAgeBandProps = {
  gender: Gender;
  ageYears: number;
  ageMonths: number;
  dict: Dictionary;
  layout: BandLayout;
};

const BAND_CLASS: Record<BandLayout, string> = {
  card: 'bg-surface grid md:grid-cols-2',
  detail:
    'border-line bg-surface mt-4 grid w-full grid-cols-2 overflow-hidden rounded-[14px] border',
};

// card from md: each half is narrow, so the icon goes on top
const ROW_CLASS: Record<BandLayout, string> = {
  card: 'flex min-h-10 items-center justify-center gap-2 px-2 py-1 text-sm font-semibold md:min-h-14 md:flex-col md:gap-1 md:py-2 md:text-[15px]',
  detail:
    'flex min-h-14 items-center justify-center gap-2 px-3 py-2 text-[15px] font-semibold md:text-base',
};

const SECOND_ROW_CLASS: Record<BandLayout, string> = {
  card: 'border-line-strong border-t md:border-l md:border-t-0',
  detail: 'border-line-strong border-l',
};

export default function PuppyGenderAgeBand({
  gender,
  ageYears,
  ageMonths,
  dict,
  layout,
}: PuppyGenderAgeBandProps) {
  const GenderIcon = gender === 'male' ? MaleIcon : FemaleIcon;

  return (
    <div className={BAND_CLASS[layout]}>
      <p className={ROW_CLASS[layout]}>
        <GenderIcon className="text-accent h-5 w-5 shrink-0" />
        <span className="text-balance">{dict.admin.forms.gender[gender]}</span>
      </p>
      <p className={`${ROW_CLASS[layout]} ${SECOND_ROW_CLASS[layout]}`}>
        <CalendarIcon
          className="text-accent h-5 w-5 shrink-0"
          aria-hidden="true"
        />
        <span className="text-balance">
          {formatAge(ageYears, ageMonths, dict)}
        </span>
      </p>
    </div>
  );
}
