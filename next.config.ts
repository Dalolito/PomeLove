import type { NextConfig } from 'next';

// public/ files have no hash in their name: a week of cache, then revalidate
const PUBLIC_FILE_CACHE_CONTROL =
  'public, max-age=604800, stale-while-revalidate=86400';
const PUBLIC_FILE_PATHS = [
  '/icons/:path*',
  '/media/:path*',
  '/favicon.ico',
  '/apple-touch-icon.png',
  '/icon-192.png',
  '/icon-512.png',
  '/logo-2.png',
  '/placeholder-puppy.svg',
];

// optimized images come from public/ files without a hash in their name: same week as above
const IMAGE_OPTIMIZER_CACHE_SECONDS = 604800;

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: '50mb',
    },
    // trial: removes the render-blocking stylesheet; keep only if Lighthouse FCP/LCP improve
    inlineCss: true,
  },
  images: {
    // next/image only serves local files today; add the exact host when a remote image needs it
    remotePatterns: [],
    formats: ['image/webp', 'image/avif'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: IMAGE_OPTIMIZER_CACHE_SECONDS,
  },
  async headers() {
    return PUBLIC_FILE_PATHS.map(source => ({
      source,
      headers: [{ key: 'Cache-Control', value: PUBLIC_FILE_CACHE_CONTROL }],
    }));
  },
};

export default nextConfig;
