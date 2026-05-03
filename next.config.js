/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'plus.unsplash.com' },
      { protocol: 'https', hostname: 'res.cloudinary.com' },
    ],
  },
  experimental: {
    serverComponentsExternalPackages: ['@prisma/client', 'bcryptjs'],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              // Scripts : Stripe JS + inline Next.js
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://js.stripe.com",
              // Frames : Stripe Elements s'affiche dans une iframe
              "frame-src 'self' https://js.stripe.com https://hooks.stripe.com",
              // Fetch/XHR : Stripe API + webhooks
              "connect-src 'self' https://api.stripe.com https://hooks.stripe.com",
              // Images Stripe (logos CB, etc.)
              "img-src 'self' data: blob: https://*.stripe.com https://images.unsplash.com https://plus.unsplash.com https://res.cloudinary.com",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' data: https://fonts.gstatic.com",
            ].join('; '),
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
