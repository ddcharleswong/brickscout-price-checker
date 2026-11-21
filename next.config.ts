import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // The deploy build restores the two Vinext routes from snapshots.
  output: process.env.ZOEBRICK_USE_STATIC_SNAPSHOTS === '1' ? undefined : 'export',
};

export default nextConfig;
