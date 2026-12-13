import Image from 'next/image';
import Link from 'next/link';

type SiteLogoProps = {
  href: string;
  name: string;
  tagline: string;
};

export default function SiteLogo({ href, name, tagline }: SiteLogoProps) {
  return (
    <Link
      href={href}
      translate="no"
      className="flex min-h-11 items-center gap-3 rounded-xl"
    >
      <Image
        src="/logo-2.png"
        alt=""
        width={48}
        height={48}
        sizes="48px"
        className="h-10 w-10 md:h-12 md:w-12"
      />
      <span className="flex flex-col leading-none">
        <span className="font-display text-ink text-xl font-bold md:text-[22px]">
          {name}
        </span>
        <span className="text-accent mt-1 text-[11px] font-bold tracking-[0.24em]">
          {tagline}
        </span>
      </span>
    </Link>
  );
}
