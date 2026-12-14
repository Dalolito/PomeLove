import Link from 'next/link';
import type { Dictionary } from '@/shared/i18n/dictionary';

type PuppyBreadcrumbProps = {
  locale: string;
  puppyName: string;
  dict: Dictionary;
};

const LINK_CLASS =
  'hover:text-ink inline-flex min-h-11 items-center underline-offset-4 hover:underline';

// the same trail as the BreadcrumbList JSON-LD of the page
export default function PuppyBreadcrumb({
  locale,
  puppyName,
  dict,
}: PuppyBreadcrumbProps) {
  return (
    <nav aria-label={dict.puppyDetail.breadcrumbLabel}>
      <ol className="text-muted flex flex-wrap items-center gap-x-2 text-sm">
        <li>
          <Link href={`/${locale}`} className={LINK_CLASS}>
            {dict.navigation.home}
          </Link>
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden="true">/</span>
          <Link href={`/${locale}/catalog`} className={LINK_CLASS}>
            {dict.navigation.catalog}
          </Link>
        </li>
        <li className="flex min-w-0 items-center gap-2">
          <span aria-hidden="true">/</span>
          <span
            aria-current="page"
            className="text-ink font-medium [overflow-wrap:anywhere]"
          >
            {puppyName}
          </span>
        </li>
      </ol>
    </nav>
  );
}
