import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  
  // ==================== EXTERNAL PACKAGES (Server Components) ====================
  serverExternalPackages: ['@prisma/client', 'ioredis', 'bcryptjs'],
  
  // ==================== TYPESCRIPT ====================
  typescript: {
    ignoreBuildErrors: process.env.NODE_ENV === 'development',
  },
  
  // ==================== REACT ====================
  reactStrictMode: true,
  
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
    optimizePackageImports: ['lucide-react', '@radix-ui/react-icons', 'recharts'],
  },
  
  // ==================== IMAGES ====================
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
    imageSizes: [16, 32, 48, 64, 96, 128, 256],
    minimumCacheTTL: 60,
  },
  
  // ==================== COMPRESS ====================
  compress: true,
};

export default nextConfig;
