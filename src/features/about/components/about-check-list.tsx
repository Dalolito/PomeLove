import { CheckCircleIcon } from '@heroicons/react/24/outline';

type AboutCheckListProps = {
  items: { title: string; description?: string }[];
};

export default function AboutCheckList({ items }: AboutCheckListProps) {
  return (
    <ul className="flex flex-col gap-4">
      {items.map(item => (
        <li key={item.title} className="flex gap-3">
          <CheckCircleIcon
            className="text-accent mt-0.5 size-6 shrink-0"
            aria-hidden="true"
          />
          <div>
            <p className="font-bold">{item.title}</p>
            {item.description && (
              <p className="text-muted mt-1 text-pretty">{item.description}</p>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
