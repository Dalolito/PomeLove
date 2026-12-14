import { ChevronDownIcon } from '@heroicons/react/24/outline';
import type { FaqItem } from '@/features/faq/faq-items';

type FaqListProps = {
  items: FaqItem[];
};

// native details/summary: opens and closes without JavaScript
export default function FaqList({ items }: FaqListProps) {
  return (
    <div className="flex flex-col gap-3">
      {items.map(item => (
        <details
          key={item.question}
          className="bg-card border-line rounded-card group border"
        >
          <summary className="hover:text-link flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 transition-colors md:px-6 [&::-webkit-details-marker]:hidden">
            <h2 className="text-pretty text-[17px] font-bold md:text-lg">
              {item.question}
            </h2>
            <ChevronDownIcon
              className="text-muted size-5 shrink-0 transition-transform duration-150 group-open:rotate-180 motion-reduce:transition-none"
              aria-hidden="true"
            />
          </summary>
          <p className="text-muted whitespace-pre-line text-pretty px-5 pb-5 md:px-6">
            {item.answer}
          </p>
        </details>
      ))}
    </div>
  );
}
