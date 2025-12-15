import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  distDir: '.next-dev',
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
