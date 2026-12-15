import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  // Absensi RFID sementara: halaman HTML statis di public/absen/
  async rewrites() {
    return [
      { source: '/absen', destination: '/absen/tap.html' },
      { source: '/absen/rekap', destination: '/absen/rekap.html' },
    ];
  },
  async headers() {
    return [{ source: '/absen/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex' }] }];
  },
};

export default nextConfig;
