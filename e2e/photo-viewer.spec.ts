import { expect, test, type Page } from '@playwright/test';

// the triggers work once the page is hydrated, hence networkidle.
// the detail test needs puppy 1 with four photos in the local database (db:seed)
const OPEN_PHOTO = /^Ver foto en grande/;

const viewer = (page: Page) =>
  page.getByRole('dialog', { name: 'Visor de fotos' });

const isPageScrollLocked = (page: Page) =>
  page.evaluate(
    () => getComputedStyle(document.documentElement).overflow === 'hidden'
  );

test('about: the viewer opens on the tapped photo, pages and closes', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/es/about', { waitUntil: 'networkidle' });
  // hero main, hero small, then the first photo of the client mosaic
  const trigger = page.getByRole('button', { name: OPEN_PHOTO }).nth(2);
  await trigger.click();

  await expect(viewer(page)).toBeVisible();
  await expect(viewer(page)).toContainText('3 / 17');
  expect(await isPageScrollLocked(page)).toBe(true);

  await page.getByRole('button', { name: 'Foto siguiente' }).click();
  await expect(viewer(page)).toContainText('4 / 17');
  await page.keyboard.press('ArrowRight');
  await expect(viewer(page)).toContainText('5 / 17');
  await page.keyboard.press('ArrowLeft');
  await expect(viewer(page)).toContainText('4 / 17');
  await page.getByRole('button', { name: 'Foto anterior' }).click();
  await expect(viewer(page)).toContainText('3 / 17');

  await page.keyboard.press('Escape');
  await expect(viewer(page)).toBeHidden();
  await expect(trigger).toBeFocused();
  expect(await isPageScrollLocked(page)).toBe(false);
});

test('no photo of the viewer is a priority image', async ({ page }) => {
  await page.goto('/es/about', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: OPEN_PHOTO }).first().click();
  await expect(viewer(page)).toBeVisible();
  await expect(viewer(page).locator('img[fetchpriority="high"]')).toHaveCount(
    0
  );
});

test('home: a photo of the client strip opens the viewer on the phone', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/es', { waitUntil: 'networkidle' });
  // the three hero photos come first
  const trigger = page.getByRole('button', { name: OPEN_PHOTO }).nth(3);
  await trigger.click();

  await expect(viewer(page)).toContainText('4 / 11');
  await expect(
    page.getByRole('button', { name: 'Foto siguiente' })
  ).toBeHidden();
  await page.getByRole('button', { name: 'Cerrar visor' }).click();
  await expect(viewer(page)).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('detail: the main photo opens the viewer with the puppy photos only', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/es/puppy/1', { waitUntil: 'networkidle' });
  const trigger = page.getByRole('button', { name: OPEN_PHOTO }).first();
  await trigger.click();

  await expect(viewer(page)).toContainText('1 / 4');
  await page.keyboard.press('ArrowRight');
  await expect(viewer(page)).toContainText('2 / 4');
  // the gallery behind does not move with the viewer arrows
  await expect(
    page.getByRole('button', { name: 'Ver foto 1' })
  ).toHaveAttribute('aria-current', 'true');

  await page.keyboard.press('Escape');
  await expect(viewer(page)).toBeHidden();
  await expect(trigger).toBeFocused();
});
