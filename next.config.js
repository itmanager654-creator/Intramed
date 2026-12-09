/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Same URL style as the old site: /cardiology-devices/
  trailingSlash: true,
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
  async redirects() {
    return [
      { source: '/index.html', destination: '/', permanent: true },
      { source: '/gastroenterology-devices.html', destination: '/gastroenterology-devices/', permanent: true },
      { source: '/cardiology-devices.html', destination: '/cardiology-devices/', permanent: true },
      { source: '/vascular-devices.html', destination: '/vascular-devices/', permanent: true },
      { source: '/urology-devices.html', destination: '/urology-devices/', permanent: true },
      { source: '/gallery.html', destination: '/gallery/', permanent: true },
      { source: '/contact.html', destination: '/contact/', permanent: true },
    ];
  },
};
module.exports = nextConfig;
