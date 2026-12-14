import { describe, expect, it } from 'vitest';
import {
  buildCloudinaryImageUrl,
  buildCloudinarySrcSet,
  buildCloudinaryVideoPosterUrl,
  buildCloudinaryVideoUrl,
  cloudinaryImageLoader,
  isCloudinaryImageUrl,
  isOwnCloudinaryUrl,
  parseCloudinaryUrl,
  roundUpToImageWidth,
} from '@/shared/media/cloudinary-url';

const CLOUD = 'dz0bhhsbc';
const BASE = `https://res.cloudinary.com/${CLOUD}`;

describe('parseCloudinaryUrl', () => {
  // copied from pomeloves.com (puppy 3): the upload repeats the folder
  it.each([
    [
      'a gallery photo',
      `${BASE}/image/upload/v1756313792/pomelove/puppies/pomelove/puppies/1756313792397_icq4qywcot.jpg`,
      'image',
      'pomelove/puppies/pomelove/puppies/1756313792397_icq4qywcot',
    ],
    [
      'a gallery video',
      `${BASE}/video/upload/v1756313800/pomelove/puppies/pomelove/puppies/1756313799951_bebvy05awao.mp4`,
      'video',
      'pomelove/puppies/pomelove/puppies/1756313799951_bebvy05awao',
    ],
    [
      'a parent photo',
      `${BASE}/image/upload/v1756313808/pomelove/parents/pomelove/parents/1756313808462_ik4tkrqllo.jpg`,
      'image',
      'pomelove/parents/pomelove/parents/1756313808462_ik4tkrqllo',
    ],
  ])('reads %s from production', (_, url, resourceType, publicId) => {
    expect(parseCloudinaryUrl(url, CLOUD)).toEqual({ resourceType, publicId });
  });

  it.each([
    [
      'an image with a version',
      `${BASE}/image/upload/v123/dog.jpg`,
      'image',
      'dog',
    ],
    [
      'an image without a version',
      `${BASE}/image/upload/dog.png`,
      'image',
      'dog',
    ],
    [
      'a video without a version',
      `${BASE}/video/upload/clip.mp4`,
      'video',
      'clip',
    ],
    [
      'nested folders',
      `${BASE}/image/upload/v1/a/b/c/dog.webp`,
      'image',
      'a/b/c/dog',
    ],
    [
      'a duplicated folder',
      `${BASE}/image/upload/pomelove/image/pomelove/image/1_x.jpg`,
      'image',
      'pomelove/image/pomelove/image/1_x',
    ],
    [
      'a dot inside the name',
      `${BASE}/image/upload/v1/dog.final.jpg`,
      'image',
      'dog.final',
    ],
  ])('reads %s', (_, url, resourceType, publicId) => {
    expect(parseCloudinaryUrl(url, CLOUD)).toEqual({ resourceType, publicId });
  });

  it.each([
    [
      'another cloud',
      'https://res.cloudinary.com/other/image/upload/v1/dog.jpg',
    ],
    [
      'an Unsplash photo from the seed',
      'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=800',
    ],
    ['a broken url', 'not a url'],
    ['an empty string', ''],
    [
      'plain http',
      `http://res.cloudinary.com/${CLOUD}/image/upload/v1/dog.jpg`,
    ],
    ['a raw file', `${BASE}/raw/upload/v1/file.pdf`],
    ['a private asset', `${BASE}/image/private/v1/dog.jpg`],
    ['a fetched remote image', `${BASE}/image/fetch/https://x.test/dog.jpg`],
    ['a transformation', `${BASE}/image/upload/c_fill,w_300/v1/dog.jpg`],
    ['a single transformation', `${BASE}/image/upload/q_auto/dog.jpg`],
    ['a missing extension', `${BASE}/image/upload/v1/dog`],
    ['a query string', `${BASE}/image/upload/v1/dog.jpg?x=1`],
    ['a hash', `${BASE}/image/upload/v1/dog.jpg#top`],
    ['an encoded character', `${BASE}/image/upload/v1/my%20dog.jpg`],
    ['an empty segment', `${BASE}/image/upload/v1//dog.jpg`],
    ['a dot segment', `${BASE}/image/upload/v1/../dog.jpg`],
    ['a version alone', `${BASE}/image/upload/v1`],
    ['nothing after upload', `${BASE}/image/upload/`],
  ])('returns null for %s', (_, url) => {
    expect(parseCloudinaryUrl(url, CLOUD)).toBeNull();
  });
});

describe('isOwnCloudinaryUrl', () => {
  it('accepts urls of our cloud only', () => {
    expect(
      isOwnCloudinaryUrl(`${BASE}/image/upload/q_auto/dog.jpg`, CLOUD)
    ).toBe(true);
    expect(
      isOwnCloudinaryUrl(
        'https://res.cloudinary.com/other/image/upload/a.jpg',
        CLOUD
      )
    ).toBe(false);
    expect(
      isOwnCloudinaryUrl(
        `https://res.cloudinary.com/${CLOUD}x/image/upload/a.jpg`,
        CLOUD
      )
    ).toBe(false);
    expect(
      isOwnCloudinaryUrl('https://images.unsplash.com/photo-1.jpg', CLOUD)
    ).toBe(false);
  });
});

describe('buildCloudinaryImageUrl', () => {
  const photo = `${BASE}/image/upload/v1756313792/pomelove/puppies/pomelove/puppies/1756313792397_icq4qywcot.jpg`;

  it('adds the size transformation to a Cloudinary image', () => {
    expect(buildCloudinaryImageUrl(photo, 800)).toBe(
      `${BASE}/image/upload/f_auto,q_auto,c_limit,w_800/v1756313792/pomelove/puppies/pomelove/puppies/1756313792397_icq4qywcot.jpg`
    );
  });

  it('transforms an image without a version segment', () => {
    expect(buildCloudinaryImageUrl(`${BASE}/image/upload/a/b.jpg`, 400)).toBe(
      `${BASE}/image/upload/f_auto,q_auto,c_limit,w_400/a/b.jpg`
    );
  });

  it.each([
    [
      'a Cloudinary video',
      `${BASE}/video/upload/v1756313800/pomelove/puppies/1756313799951_bebvy05awao.mp4`,
    ],
    [
      'an already transformed image',
      `${BASE}/image/upload/c_fill,w_300/v1/a/b.jpg`,
    ],
    [
      'an Unsplash photo',
      'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=400&h=300&fit=crop',
    ],
    ['the placeholder', '/placeholder-puppy.svg'],
    ['a local file', '/media/carousel-1/img-1.jpeg'],
    ['an empty string', ''],
  ])('returns %s unchanged', (_label, url) => {
    expect(buildCloudinaryImageUrl(url, 800)).toBe(url);
  });
});

describe('buildCloudinarySrcSet', () => {
  it('lists one transformed url per width', () => {
    expect(
      buildCloudinarySrcSet(`${BASE}/image/upload/v1/a.jpg`, [400, 800])
    ).toBe(
      `${BASE}/image/upload/f_auto,q_auto,c_limit,w_400/v1/a.jpg 400w, ` +
        `${BASE}/image/upload/f_auto,q_auto,c_limit,w_800/v1/a.jpg 800w`
    );
  });

  it('returns undefined for a url that is not a Cloudinary image', () => {
    expect(buildCloudinarySrcSet('/placeholder-puppy.svg', [400, 800])).toBe(
      undefined
    );
  });
});

describe('roundUpToImageWidth', () => {
  it.each([
    [16, 320],
    [320, 320],
    [321, 480],
    [640, 640],
    [750, 960],
    [960, 960],
  ])('rounds %i up to %i', (width, expected) => {
    expect(roundUpToImageWidth(width)).toBe(expected);
  });

  it('caps widths above the list at the largest one', () => {
    expect(roundUpToImageWidth(3840)).toBe(960);
  });
});

describe('cloudinaryImageLoader', () => {
  const photo = `${BASE}/image/upload/v1/a.jpg`;

  it('asks Cloudinary for the rounded width', () => {
    expect(cloudinaryImageLoader({ src: photo, width: 750 })).toBe(
      `${BASE}/image/upload/f_auto,q_auto,c_limit,w_960/v1/a.jpg`
    );
  });

  it('gives every requested width one of four urls', () => {
    const widths = [16, 32, 48, 64, 96, 128, 256, 384, 640, 750, 828, 1080];
    const urls = new Set(
      widths.map(width => cloudinaryImageLoader({ src: photo, width }))
    );

    expect(urls.size).toBeLessThanOrEqual(4);
  });
});

describe('isCloudinaryImageUrl', () => {
  it('accepts a Cloudinary image and rejects anything else', () => {
    expect(isCloudinaryImageUrl(`${BASE}/image/upload/v1/a.jpg`)).toBe(true);
    expect(isCloudinaryImageUrl(`${BASE}/video/upload/v1/a.mp4`)).toBe(false);
    expect(isCloudinaryImageUrl('/placeholder-puppy.svg')).toBe(false);
  });
});

describe('buildCloudinaryVideoPosterUrl', () => {
  const video = `${BASE}/video/upload/v1756313800/pomelove/puppies/1756313799951_bebvy05awao.mp4`;

  it('asks for the first frame as a jpg at the rounded width', () => {
    expect(buildCloudinaryVideoPosterUrl(video, 750)).toBe(
      `${BASE}/video/upload/so_0,f_auto,q_auto,c_limit,w_960/v1756313800/pomelove/puppies/1756313799951_bebvy05awao.jpg`
    );
  });

  it('gives every requested width one of four urls', () => {
    const widths = [64, 80, 96, 160, 320, 600, 750, 1200, 2000];
    const urls = new Set(
      widths.map(width => buildCloudinaryVideoPosterUrl(video, width))
    );

    expect(urls.size).toBeLessThanOrEqual(4);
  });

  it.each([
    ['a Cloudinary image', `${BASE}/image/upload/v1/a.jpg`],
    ['an already transformed video', `${BASE}/video/upload/so_2/v1/a.mp4`],
    ['a video without an extension', `${BASE}/video/upload/v1/a`],
    ['a video on another host', 'https://cdn.test/luna.mp4'],
    ['the placeholder', '/placeholder-puppy.svg'],
  ])('returns null for %s', (_label, url) => {
    expect(buildCloudinaryVideoPosterUrl(url, 320)).toBeNull();
  });
});

describe('buildCloudinaryVideoUrl', () => {
  const video = `${BASE}/video/upload/v1756313800/pomelove/about/kennel.mp4`;

  it('asks for the video without audio, in the best format and quality at the rounded width', () => {
    expect(buildCloudinaryVideoUrl(video, 300)).toBe(
      `${BASE}/video/upload/ac_none,f_auto,q_auto,c_limit,w_320/v1756313800/pomelove/about/kennel.mp4`
    );
  });

  it('never asks for more than 960 px', () => {
    expect(buildCloudinaryVideoUrl(video, 2000)).toContain('w_960/');
  });

  it('keeps a url without a version', () => {
    expect(
      buildCloudinaryVideoUrl(
        `${BASE}/video/upload/pomelove/about/kennel.mp4`,
        480
      )
    ).toBe(
      `${BASE}/video/upload/ac_none,f_auto,q_auto,c_limit,w_480/pomelove/about/kennel.mp4`
    );
  });

  it.each([
    ['an image', `${BASE}/image/upload/v1/pomelove/puppies/a.jpg`],
    [
      'a transformed video',
      `${BASE}/video/upload/w_300/v1/pomelove/about/kennel.mp4`,
    ],
    ['another host', 'https://example.com/video/upload/v1/kennel.mp4'],
    ['a local file', '/media/carousel-2/video-1.mp4'],
  ])('leaves %s as it is', (_case, url) => {
    expect(buildCloudinaryVideoUrl(url, 480)).toBe(url);
  });
});
