import type { FaqItem } from '@/features/faq/faq-items';

type FaqListProps = {
  items: FaqItem[];
};

// native details/summary: opens and closes without JavaScript
export default function FaqList({ items }: FaqListProps) {
  return (
    <div className="space-y-4">
      {items.map(item => (
        <details
          key={item.question}
          className="group rounded-lg border border-gray-200 bg-white p-5 shadow-sm"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4">
            <h2 className="text-lg font-semibold text-gray-900">
              {item.question}
            </h2>
            <span
              aria-hidden="true"
              className="text-2xl text-red-500 transition-transform group-open:rotate-45"
            >
              +
            </span>
          </summary>
          <p className="mt-4 leading-relaxed text-gray-700">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
