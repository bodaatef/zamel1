import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",

  // ==================== EXTERNAL PACKAGES (Server Components) ====================
  serverExternalPackages: ['@prisma/client', 'ioredis', 'bcryptjs', 'sharp', 'socket.io'],

  // ==================== TYPESCRIPT ====================
  typescript: {
    ignoreBuildErrors: true,
  },

  // ==================== ESLINT ====================
  eslint: {
    ignoreDuringBuilds: true,
  },

  // ==================== REACT ====================
  reactStrictMode: false,

  // ==================== TURBOPACK CONFIG (Next.js 16) ====================
  turbopack: {},

  // ==================== HEADERS (Security & Performance) ====================
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        source: '/api/(.*)',
        headers: [
          { key: 'Cache-Control', value: 'no-store, must-revalidate' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
        ],
      },
      {
        source: '/_next/static/(.*)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
    ]
  },

  // ==================== REWRITES & REDIRECTS ====================
  async redirects() {
    return [
      { source: '/home', destination: '/', permanent: true },
    ]
  },

  // ==================== EXPERIMENTAL FEATURES ====================
  experimental: {
    optimizePackageImports: [
      'lucide-react',
      '@radix-ui/react-icons',
      'recharts',
      '@radix-ui/react-dialog',
      '@radix-ui/react-dropdown-menu',
      '@radix-ui/react-tabs',
      '@radix-ui/react-accordion',
      '@radix-ui/react-popover',
    ],
  },

  // ==================== IMAGES ====================
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
    imageSizes: [16, 32, 48, 64, 96, 128, 256],
    minimumCacheTTL: 86400,
    unoptimized: true,
  },

  // ==================== COMPRESS ====================
  compress: true,

  // ==================== POWERED BY ====================
  poweredByHeader: false,

  // ==================== CANONICAL URLS ====================
  trailingSlash: false,
};

export default nextConfig;
