import {
  BUSINESS_STATS,
  type BusinessStatLabelKey,
} from '@/shared/config/business-stats';

type StatsGridProps = {
  labels: Record<BusinessStatLabelKey, string>;
};

export default function StatsGrid({ labels }: StatsGridProps) {
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-4 md:gap-x-8">
      {BUSINESS_STATS.map(stat => (
        // the label comes first in the DOM, as <dl> expects; the number shows above it
        <div
          key={stat.labelKey}
          className="border-line flex flex-col-reverse gap-1 border-t pt-4"
        >
          <dt className="text-muted">{labels[stat.labelKey]}</dt>
          <dd className="font-display text-[32px] font-bold tabular-nums leading-none md:text-5xl">
            {stat.value}+
          </dd>
        </div>
      ))}
    </dl>
  );
}
