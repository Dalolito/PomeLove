import { expect, test, type Page } from '@playwright/test';

// needs available and adopted puppies in the local database
const CATALOG = '/es/catalog';
const WIDTHS = [390, 1024, 1440];
// children of the card, in subgrid row order
const HEADER = ':scope > :nth-child(2)';
const BAND = ':scope > :nth-child(3)';
const PRICE = ':scope > :nth-child(5)';
const WHATSAPP = ':scope > :nth-child(6)';

const readCardRows = (page: Page) =>
  page.locator('article').evaluateAll(
    (cards, selectors) => {
      const top = (card: Element, selector: string) =>
        Math.round(card.querySelector(selector)!.getBoundingClientRect().top);
      return cards.map(card => ({
        cardTop: Math.round(card.getBoundingClientRect().top),
        bandTop: top(card, selectors.band),
        priceTop: top(card, selectors.price),
        whatsAppTop: top(card, selectors.whatsApp),
        // every card has the WhatsApp button since #51: the status tells them apart
        isAvailable:
          card
            .querySelector(selectors.header)
            ?.textContent?.includes(selectors.availableLabel) ?? false,
      }));
    },
    {
      header: HEADER,
      band: BAND,
      price: PRICE,
      whatsApp: WHATSAPP,
      availableLabel: 'Disponible',
    }
  );

for (const width of WIDTHS) {
  test(`the cards of a row stay aligned at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(CATALOG);
    const cards = await readCardRows(page);
    expect(cards.some(card => card.isAvailable)).toBe(true);
    expect(cards.some(card => !card.isAvailable)).toBe(true);

    const rows = Map.groupBy(cards, card => card.cardTop);
    for (const row of rows.values()) {
      expect(new Set(row.map(card => card.bandTop)).size).toBe(1);
      expect(new Set(row.map(card => card.priceTop)).size).toBe(1);
      expect(new Set(row.map(card => card.whatsAppTop)).size).toBe(1);
    }
  });
}

test('Tab goes to the detail link and then to the WhatsApp button', async ({
  page,
}) => {
  await page.goto(CATALOG);
  const card = page
    .locator('article', { has: page.locator('a[href*="wa.me"]') })
    .first();
  const detailLink = card.locator('h3 a');
  await detailLink.focus();
  await page.keyboard.press('Tab');
  await expect(card.locator('a[href*="wa.me"]')).toBeFocused();
});

test('the WhatsApp button opens WhatsApp and not the detail page', async ({
  page,
  context,
}) => {
  await context.route('https://wa.me/**', route =>
    route.fulfill({ body: 'whatsapp' })
  );
  await page.goto(CATALOG);
  const button = page.locator('article a[href*="wa.me"]').first();

  const [popup] = await Promise.all([
    page.waitForEvent('popup'),
    button.click(),
  ]);
  expect(popup.url()).toContain('https://wa.me/');
  expect(new URL(page.url()).pathname).toBe(CATALOG);
});

test('the rest of the card opens the detail page', async ({ page }) => {
  await page.goto(CATALOG);
  const card = page.locator('article').first();
  const href = await card.locator('h3 a').getAttribute('href');

  // a real click on the photo: the link's ::after covers it, as intended
  const photo = await card.locator('img').first().boundingBox();
  await page.mouse.click(
    photo!.x + photo!.width / 2,
    photo!.y + photo!.height / 2
  );
  await page.waitForURL(url => url.pathname === href);
});
