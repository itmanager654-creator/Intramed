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
      // Force HTTPS and one canonical host (www), so bots and users never see a second copy of the site.
      { source: '/:path*', has: [{ type: 'header', key: 'x-forwarded-proto', value: 'http' }], destination: 'https://www.intramedsolution.com/:path*', permanent: true },
      { source: '/:path*', has: [{ type: 'host', value: 'intramedsolution.com' }], destination: 'https://www.intramedsolution.com/:path*', permanent: true },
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
