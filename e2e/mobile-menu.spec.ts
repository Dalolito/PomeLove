import { expect, test, type Page } from '@playwright/test';

test.use({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
});

const START_PAGES = ['/es', '/es/catalog', '/es/about'];

const openMenu = async (page: Page) => {
  // a tap before hydration does nothing, so tap again until the panel opens.
  // the dialog root is 0x0 (the panel is fixed), so check its close button
  await expect(async () => {
    await page.getByRole('button', { name: 'Abrir menú' }).tap();
    await expect(page.getByRole('button', { name: 'Cerrar menú' })).toBeVisible(
      { timeout: 1000 }
    );
  }).toPass();
};

const getMenuLinks = (page: Page) => page.getByRole('dialog').getByRole('link');

for (const startPage of START_PAGES) {
  test(`every menu link closes the menu, from ${startPage}`, async ({
    page,
  }) => {
    await page.goto(startPage);
    await openMenu(page);
    const linkCount = await getMenuLinks(page).count();
    expect(linkCount).toBeGreaterThan(0);

    for (let index = 0; index < linkCount; index++) {
      await page.goto(startPage);
      await openMenu(page);
      const link = getMenuLinks(page).nth(index);
      const href = await link.getAttribute('href');

      await link.tap();
      await page.waitForURL(url => url.pathname === href);

      await expect
        .soft(page.getByRole('dialog'), `link ${href}`)
        .toHaveCount(0, { timeout: 2000 });
      // polled: right after the navigation the document may still be swapping
      await expect
        .poll(
          () =>
            page.evaluate(() =>
              [document.documentElement, document.body].map(element =>
                element ? getComputedStyle(element).overflow : 'missing'
              )
            ),
          { message: `scroll after ${href}` }
        )
        .toEqual(['visible', 'visible']);
      await expect
        .poll(
          () =>
            page.evaluate(() => document.activeElement?.isConnected ?? false),
          { message: `focus after ${href}` }
        )
        .toBe(true);
    }
  });
}
