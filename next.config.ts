// next.config.ts
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Do not generate browser source maps in production
  productionBrowserSourceMaps: false,

  // Webpack config (used only when we run with --webpack)
  webpack(config, { dev }) {
    if (dev) {
      // Turn off source maps in dev to avoid noisy source-map errors
      config.devtool = false;
    }
    return config;
  },
};

export default nextConfig;
