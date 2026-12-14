'use client';

import { useState, type ReactNode } from 'react';

type CatalogFilterPanelProps = {
  defaultOpen: boolean;
  summary: ReactNode;
  children: ReactNode;
};

export default function CatalogFilterPanel({
  defaultOpen,
  summary,
  children,
}: CatalogFilterPanelProps) {
  // state
  // React writes `open` only when its value changes: keeping the first value
  // leaves the panel as the user left it while the filters change the url
  const [initialOpen] = useState(defaultOpen);

  // render
  return (
    <details
      open={initialOpen}
      className="border-line bg-card group rounded-[18px] border"
    >
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-center gap-2 px-4 font-bold [&::-webkit-details-marker]:hidden">
        {summary}
      </summary>
      {children}
    </details>
  );
}
