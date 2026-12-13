'use client';

import { useOptimistic, useTransition, type ChangeEvent } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

type FilterOption = {
  value: string;
  label: string;
};

type CatalogFilterSelectProps = {
  id: string;
  name: string;
  label: string;
  options: FilterOption[];
};

// the url holds the value: back, forward and "clear" update it without remounting,
// so the keyboard focus stays on the select while the page navigates
export default function CatalogFilterSelect({
  id,
  name,
  label,
  options,
}: CatalogFilterSelectProps) {
  // data
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // state
  const [value, setOptimisticValue] = useOptimistic(
    searchParams.get(name) ?? ''
  );
  const [, startTransition] = useTransition();

  // handlers
  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const nextValue = event.target.value;
    const params = new URLSearchParams(searchParams);
    if (nextValue) {
      params.set(name, nextValue);
    } else {
      params.delete(name);
    }
    const query = params.toString();

    startTransition(() => {
      setOptimisticValue(nextValue);
      router.push(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    });
  };

  // render
  return (
    <div className="flex min-w-0 flex-col gap-1 text-left">
      <label htmlFor={id} className="text-[13px] font-bold">
        {label}
      </label>
      <select
        id={id}
        name={name}
        value={value}
        onChange={handleChange}
        className="border-control bg-card text-ink h-11 w-full min-w-0 rounded-[14px] border px-3"
      >
        {options.map(option => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
