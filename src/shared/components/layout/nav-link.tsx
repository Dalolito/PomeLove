'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  isNavItemActive,
  type NavItem,
} from '@/shared/components/layout/navigation';

type NavLinkProps = {
  item: NavItem;
  className: string;
};

export default function NavLink({ item, className }: NavLinkProps) {
  const pathname = usePathname();
  const isActive = isNavItemActive(pathname, item);

  return (
    <Link
      href={item.href}
      aria-current={isActive ? 'page' : undefined}
      className={`${className} transition-colors ${
        isActive
          ? 'bg-surface text-ink'
          : 'text-muted hover:bg-surface hover:text-ink'
      }`}
    >
      {item.label}
    </Link>
  );
}
