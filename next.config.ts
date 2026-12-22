import createMDX from '@next/mdx';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  typedRoutes: true,
  // Vercel's bot check only exists on Vercel. The form asks this before it loads the check.
  env: { ON_VERCEL: process.env.VERCEL ?? '' },
  images: { qualities: [60, 75] },
  outputFileTracingIncludes: { '/**/opengraph-image*': ['./src/assets/*.woff', './src/assets/*.png'] },
  headers: async () => [
    {
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        { key: 'Content-Security-Policy', value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self'; form-action 'self'" },
      ],
    },
    {
      // Scripts that visitors write run in this worker. It may evaluate code, and it may not reach the network.
      source: '/sandbox-worker.js',
      headers: [{ key: 'Content-Security-Policy', value: "default-src 'none'; script-src 'unsafe-eval'" }],
    },
  ],
};

export default createMDX()(nextConfig);
