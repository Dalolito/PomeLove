import { expect, test, type Page } from '@playwright/test';

const ABOUT = '/es/about';
const HERO_VIDEO = 'Reproducir video de POMELOVE KOREA';

// the Playwright Chromium has no H.264, so playback is simulated: play and pause
// flip the paused flag and fire their events, as a real video would
function simulatePlayback(): void {
  const isPaused = new WeakMap<HTMLMediaElement, boolean>();
  Object.defineProperty(HTMLMediaElement.prototype, 'paused', {
    configurable: true,
    get(this: HTMLMediaElement) {
      return isPaused.get(this) ?? true;
    },
  });
  HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
    isPaused.set(this, false);
    this.dispatchEvent(new Event('play'));
    this.dispatchEvent(new Event('playing'));
    return Promise.resolve();
  };
  HTMLMediaElement.prototype.pause = function (this: HTMLMediaElement) {
    if (isPaused.get(this) === false) {
      isPaused.set(this, true);
      this.dispatchEvent(new Event('pause'));
    }
  };
}

async function startHeroVideo(page: Page, width: number): Promise<void> {
  await page.setViewportSize({ width, height: 900 });
  await page.addInitScript(simulatePlayback);
  await page.route('**/*.mp4', route => route.abort());
  await page.goto(ABOUT);
  // a tap before hydration does nothing, so tap again until the player is there
  await expect(async () => {
    await page.getByRole('button', { name: HERO_VIDEO }).click();
    await expect(page.locator('video')).toBeAttached({ timeout: 1000 });
  }).toPass();
}

// a tap on the picture, away from the big button in the middle
async function tapVideo(page: Page): Promise<void> {
  const box = await page.locator('video').boundingBox();
  await page.mouse.click(box!.x + 12, box!.y + box!.height - 12);
}

test('the video starts on the first tap and has no native controls', async ({
  page,
}) => {
  await startHeroVideo(page, 1440);
  await expect(
    page.getByRole('button', { name: 'Pausar video', exact: true })
  ).toBeFocused();
  await expect(page.locator('video')).not.toHaveAttribute('controls');
});

test('one tap on the video pauses it and another resumes it', async ({
  page,
}) => {
  await startHeroVideo(page, 390);
  await expect(
    page.getByRole('button', { name: 'Pausar video', exact: true })
  ).toBeVisible();

  await tapVideo(page);
  await expect(
    page.getByRole('button', { name: 'Reproducir video', exact: true })
  ).toBeVisible();

  await page.waitForTimeout(400);
  await tapVideo(page);
  await expect(
    page.getByRole('button', { name: 'Pausar video', exact: true })
  ).toBeAttached();
});

test('the play button works with the keyboard', async ({ page }) => {
  await startHeroVideo(page, 1440);
  await page.keyboard.press('Space');
  await expect(
    page.getByRole('button', { name: 'Reproducir video', exact: true })
  ).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(
    page.getByRole('button', { name: 'Pausar video', exact: true })
  ).toBeFocused();
});

const isFullscreen = (page: Page) =>
  page.evaluate(() => document.fullscreenElement !== null);

// away from the big button, in the corner of the video (also in full screen)
async function doubleClickVideo(page: Page): Promise<void> {
  const box = await page.locator('video').boundingBox();
  await page.mouse.dblclick(box!.x + 12, box!.y + box!.height - 12);
}

test('a double click opens full screen and another one leaves it, playing', async ({
  page,
}) => {
  await startHeroVideo(page, 1440);

  await doubleClickVideo(page);
  await expect.poll(() => isFullscreen(page)).toBe(true);
  await expect(
    page.getByRole('button', { name: 'Pausar video', exact: true })
  ).toBeAttached();

  // a third click right away would count as a double click with the second
  await page.waitForTimeout(400);
  await doubleClickVideo(page);
  await expect.poll(() => isFullscreen(page)).toBe(false);
  await expect(
    page.getByRole('button', { name: 'Pausar video', exact: true })
  ).toBeAttached();
});

test('there is no full screen button on the phone', async ({ page }) => {
  await startHeroVideo(page, 390);
  await expect(
    page.getByRole('button', { name: 'Ver video en pantalla completa' })
  ).toBeHidden();
});

test('there is a full screen button on desktop', async ({ page }) => {
  await startHeroVideo(page, 1440);
  const button = page.getByRole('button', {
    name: 'Ver video en pantalla completa',
  });
  await expect(button).toBeVisible();
  await button.click();
  await expect.poll(() => isFullscreen(page)).toBe(true);
});
