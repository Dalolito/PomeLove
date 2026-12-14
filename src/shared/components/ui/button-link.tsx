import Link from 'next/link';
import type { ReactNode } from 'react';
import {
  getButtonClassName,
  type ButtonVariant,
} from '@/shared/components/ui/button-styles';

type ButtonLinkProps = {
  href: string;
  variant: ButtonVariant;
  children: ReactNode;
};

export default function ButtonLink({
  href,
  variant,
  children,
}: ButtonLinkProps) {
  return (
    <Link href={href} className={getButtonClassName(variant)}>
      {children}
    </Link>
  );
}
