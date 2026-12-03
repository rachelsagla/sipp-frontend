import type { NextConfig } from "next";

const nextConfig: NextConfig = {

  cacheComponents: true,
  partialPrefetching: true,

  // Hanya validasi "instant navigation" pada halaman yang secara eksplisit memintanya (dev saja)
  experimental: {
    instantInsights: {
      validationLevel: 'manual-warning',
    },
  },

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },


  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '8000',
        pathname: '/storage/**',
      },

    ],
  },
};

export default nextConfig;
