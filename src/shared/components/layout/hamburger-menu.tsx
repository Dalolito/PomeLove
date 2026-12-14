'use client';

import { useState, type MouseEvent, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { Dialog, DialogPanel, DialogTitle } from '@headlessui/react';
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline';
import NavLink from '@/shared/components/layout/nav-link';
import type { NavItem } from '@/shared/components/layout/navigation';

type HamburgerMenuLabels = {
  title: string;
  open: string;
  close: string;
  navigation: string;
};

type HamburgerMenuProps = {
  items: NavItem[];
  labels: HamburgerMenuLabels;
  logo: ReactNode;
  languageButton: ReactNode;
};

const ROUND_BUTTON_CLASS =
  'inline-flex h-11 w-11 items-center justify-center rounded-full bg-surface text-ink transition-colors hover:bg-line';

export default function HamburgerMenu({
  items,
  labels,
  logo,
  languageButton,
}: HamburgerMenuProps) {
  // data
  const pathname = usePathname();

  // state
  // the page the menu was opened on: a new route closes it on its own
  const [openPathname, setOpenPathname] = useState<string | null>(null);

  // derived
  const isOpen = openPathname === pathname;

  // handlers
  const openMenu = () => setOpenPathname(pathname);
  const closeMenu = () => setOpenPathname(null);
  // any link inside the menu (logo, pages, language) navigates away.
  // capture phase: <Link> prevents the default click, and then the panel
  // skips the onClick handlers given to it
  const closeOnLinkClick = (event: MouseEvent<HTMLElement>) => {
    if (event.target instanceof Element && event.target.closest('a')) {
      closeMenu();
    }
  };

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={openMenu}
        aria-label={labels.open}
        aria-expanded={isOpen}
        className={ROUND_BUTTON_CLASS}
      >
        <Bars3Icon className="h-6 w-6" aria-hidden="true" />
      </button>

      <Dialog
        open={isOpen}
        onClose={closeMenu}
        className="relative z-50 md:hidden"
      >
        <DialogPanel
          onClickCapture={closeOnLinkClick}
          className="bg-ground fixed inset-0 z-50 overflow-y-auto overscroll-contain px-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-3"
        >
          <DialogTitle className="sr-only">{labels.title}</DialogTitle>

          <div className="flex items-center justify-between gap-4">
            {logo}
            <button
              type="button"
              onClick={closeMenu}
              aria-label={labels.close}
              className={ROUND_BUTTON_CLASS}
            >
              <XMarkIcon className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>

          <nav aria-label={labels.navigation} className="mt-8">
            <ul className="flex flex-col gap-2">
              {items.map(item => (
                <li key={item.href}>
                  <NavLink
                    item={item}
                    className="font-display flex min-h-14 items-center rounded-2xl px-4 text-2xl font-bold"
                  />
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-8 px-4">{languageButton}</div>
        </DialogPanel>
      </Dialog>
    </div>
  );
}
