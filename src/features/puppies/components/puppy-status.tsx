import type { Dictionary } from '@/shared/i18n/dictionary';

type PuppyStatusProps = {
  available: boolean;
  dict: Dictionary;
};

// the dot is never alone: the translated label always goes with it
export default function PuppyStatus({ available, dict }: PuppyStatusProps) {
  const status = available
    ? {
        label: dict.admin.table.status.available,
        textClass: 'text-available',
        dotClass: 'bg-available-dot',
      }
    : {
        label: dict.admin.table.status.unavailable,
        textClass: 'text-muted',
        dotClass: 'bg-adopted-dot',
      };

  return (
    <p
      className={`flex items-center gap-1.5 text-[13px] font-bold ${status.textClass}`}
    >
      <span
        aria-hidden="true"
        className={`h-2 w-2 rounded-full ${status.dotClass}`}
      />
      {status.label}
    </p>
  );
}
