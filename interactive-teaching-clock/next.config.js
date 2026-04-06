const createNextIntlPlugin = require('next-intl/plugin');
const withNextIntl = createNextIntlPlugin('./src/i18n.ts');

const withPWA = require('next-pwa')({
  dest: 'public',
  register: true,
  skipWaiting: true,
  runtimeCaching: [
    {
      // NetworkFirst for HTML pages
      urlPattern: /^https:\/\/your-domain\.com\/.*/,
      handler: 'NetworkFirst',
      options: {
        cacheName: 'itc-pages-v1',
        expiration: { maxEntries: 10, maxAgeSeconds: 24 * 60 * 60 },
      },
    },
    {
      // CacheFirst for static assets (JS, CSS, fonts, icons)
      urlPattern: /\.(?:js|css|woff2?|png|jpg|svg|ico)$/,
      handler: 'CacheFirst',
      options: {
        cacheName: 'itc-static-v1',
        expiration: { maxEntries: 200, maxAgeSeconds: 30 * 24 * 60 * 60 },
      },
    },
  ],
  disable: process.env.NODE_ENV === 'development',
});

const withBundleAnalyzer = process.env.ANALYZE === 'true'
  ? require('@next/bundle-analyzer')({ enabled: true })
  : (config) => config;

/** @type {import('next').NextConfig} */
const nextConfig = {
  // 域名占位符，便于后续替换为实际域名 your-domain.com
  env: {
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || 'https://your-domain.com',
  },
};

module.exports = withBundleAnalyzer(withPWA(withNextIntl(nextConfig)));
