import type { NextConfig } from 'next';
const config: NextConfig = { poweredByHeader: false, devIndicators: false, images: { formats: ['image/avif', 'image/webp'], remotePatterns: [{ protocol: 'https', hostname: 'images.unsplash.com' }] } };
export default config;
