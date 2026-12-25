/** @type {import('next').NextConfig} */
if (
  process.env.NODE_ENV === 'production' &&
  !process.env.NEXT_PUBLIC_API_URL?.trim()
) {
  throw new Error(
    'NEXT_PUBLIC_API_URL is required for production builds. Please set it in Vercel Environment Variables.',
  );
}

const nextConfig = {
  reactStrictMode: true,
  experimental: {
    optimizePackageImports: ['lucide-react', '@tanstack/react-query'],
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  webpack: (config, { dev, isServer }) => {
    if (dev && !isServer) {
      // Tránh lỗi ChunkLoadError timeout khi biên dịch lần đầu trên Windows
      config.output = {
        ...config.output,
        chunkLoadTimeout: 300000,
      };
    }
    return config;
  },
};

export default nextConfig;
