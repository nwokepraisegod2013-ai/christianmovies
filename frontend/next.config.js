/** @type {import('next').NextConfig} */
const nextConfig = {
  // Required for Docker standalone build (copies only necessary files)
  output: 'standalone',

  reactStrictMode: true,

  images: {
    domains: [
      'res.cloudinary.com',
      'cdn.christianmovies.com',
      'images.christianmovies.com',
      'd2xkm38xd3oq6g.cloudfront.net',
      'placehold.co',
    ],
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
  },

  experimental: {
    serverActions: {
      allowedOrigins: [
        'christianmovies.com',
        'www.christianmovies.com',
        'localhost:3000',
      ],
    },
  },

  // Security headers
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options',        value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options',  value: 'nosniff' },
          { key: 'Referrer-Policy',         value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy',      value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },

  // Proxy /api/* calls to the backend during development
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: '/api/:path*',
          destination: `${process.env.NEXT_PUBLIC_API_URL}/:path*`,
        },
      ],
    };
  },
};

module.exports = nextConfig;