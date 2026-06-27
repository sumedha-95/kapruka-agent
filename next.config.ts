import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'www.kapruka.com' },
      { protocol: 'https', hostname: 'static2.kapruka.com' },
      { protocol: 'https', hostname: 'images.kapruka.com' },
      { protocol: 'https', hostname: 'cdn.kapruka.com' },
    ],
  },
};

export default nextConfig;
