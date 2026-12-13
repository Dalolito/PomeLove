import { describe, expect, it } from 'vitest';

import {
  buildLocaleNames,
  buildNavItems,
  isNavItemActive,
  type NavItem,
} from '@/shared/components/layout/navigation';
import es from '@/shared/i18n/messages/es.json';

function findItem(items: NavItem[], href: string): NavItem {
  const item = items.find(navItem => navItem.href === href);
  if (!item) {
    throw new Error(`missing nav item ${href}`);
  }
  return item;
}

describe('buildNavItems', () => {
  it('builds the four sections under the locale with translated labels', () => {
    const items = buildNavItems('es', es.navigation);

    expect(items.map(item => [item.href, item.label])).toEqual([
      ['/es', es.navigation.home],
      ['/es/catalog', es.navigation.catalog],
      ['/es/about', es.navigation.about],
      ['/es/faq', es.navigation.faq],
    ]);
  });
});

describe('isNavItemActive', () => {
  const items = buildNavItems('en', es.navigation);
  const home = findItem(items, '/en');
  const catalog = findItem(items, '/en/catalog');
  const about = findItem(items, '/en/about');

  it('matches home only on its exact path', () => {
    expect(isNavItemActive('/en', home)).toBe(true);
    expect(isNavItemActive('/en/catalog', home)).toBe(false);
  });

  it('marks the catalog active on the catalog and on a puppy detail', () => {
    expect(isNavItemActive('/en/catalog', catalog)).toBe(true);
    expect(isNavItemActive('/en/puppy/42', catalog)).toBe(true);
    expect(isNavItemActive('/en/about', catalog)).toBe(false);
  });

  it('does not match a path that only shares the prefix text', () => {
    expect(isNavItemActive('/en/aboutness', about)).toBe(false);
    expect(isNavItemActive('/en/about/team', about)).toBe(true);
  });
});

describe('buildLocaleNames', () => {
  it('maps each locale to its translated name', () => {
    expect(buildLocaleNames(es.navigation)).toEqual({
      es: es.navigation.spanish,
      en: es.navigation.english,
    });
  });
});
