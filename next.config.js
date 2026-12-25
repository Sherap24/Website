/** @type {import('next').NextConfig} */
const isDev = process.env.NODE_ENV !== 'production';

// Static pages carry no per-request nonce, so Next's inline bootstrap
// scripts and JSON-LD need 'unsafe-inline'. Everything else is same-origin
// except the contact form, which posts to Formspree.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "media-src 'self'",
  `connect-src 'self' https://formspree.io${isDev ? ' ws:' : ''}`,
  "frame-src 'self'",
  "object-src 'self'",
  "worker-src 'self'",
  "manifest-src 'self'",
  "base-uri 'self'",
  "form-action 'self' https://formspree.io",
  "frame-ancestors 'self'",
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
];

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // The NotADegen pages are plain static files in public/notadegen.
  async rewrites() {
    return [
      { source: '/notadegen', destination: '/notadegen/index.html' },
      { source: '/notadegen/live', destination: '/notadegen/live.html' },
      // The live page reads the public forecast record, served from this origin to keep the CSP strict.
      {
        source: '/notadegen/data/:file(season\\.jsonl|upcoming\\.json|scoreboard\\.json|coverage\\.json)',
        destination: 'https://raw.githubusercontent.com/Sherap24/NotADegen/ledger/:file',
      },
    ];
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

module.exports = nextConfig;
