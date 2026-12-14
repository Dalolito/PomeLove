import { expect, test } from '@playwright/test';

// the detail page needs puppy 1, which has a video, in the local database
const PAGES = ['/es', '/es/about', '/es/puppy/1'];
const WIDTHS = [390, 1440];

// a video file, or a photo at the viewer size (Cloudinary w_1600, or a full
// screen width from the Next image optimizer)
const isVideoOrViewerPhoto = (url: string): boolean =>
  /\.(mp4|webm|mov)(\?|$)/.test(url) ||
  url.includes('w_1600') ||
  /\/_next\/image\?.*&w=(1920|2048|3840)\b/.test(url);

for (const width of WIDTHS) {
  for (const path of PAGES) {
    test(`${path} at ${width} px downloads no video and no viewer photo on load`, async ({
      page,
    }) => {
      const requested: string[] = [];
      page.on('request', request => requested.push(request.url()));
      await page.setViewportSize({ width, height: 900 });

      await page.goto(path, { waitUntil: 'networkidle' });

      expect(requested.filter(isVideoOrViewerPhoto)).toEqual([]);
    });
  }
}
