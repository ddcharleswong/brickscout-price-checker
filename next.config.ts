import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // The deploy build renders the two Vinext routes without a listener.
  output: process.env.ZOEBRICK_USE_STATIC_SNAPSHOTS === '1' ? undefined : 'export',
};

export default nextConfig;
