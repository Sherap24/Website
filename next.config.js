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
  // The museum guide runs a small language model on the server. Its files have to travel with that one function.
  serverExternalPackages: ['onnxruntime-web'],
  outputFileTracingIncludes: {
    '/api/guide': ['./models/guide/**', './node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.{mjs,wasm}'],
  },
  outputFileTracingExcludes: {
    '/api/guide': ['./node_modules/onnxruntime-web/dist/*.{jsep,jspi,asyncify}.*', './public/**'],
  },
  // The NotADegen pages are plain static files in public/notadegen.
  async rewrites() {
    return [
      { source: '/notadegen', destination: '/notadegen/index.html' },
      { source: '/notadegen/live', destination: '/notadegen/live.html' },
      { source: '/notadegen/fpl', destination: '/notadegen/fpl.html' },
      // The live and FPL pages read public data files, served from this origin to keep the CSP strict.
      {
        source: '/notadegen/data/:file(season\\.jsonl|upcoming\\.json|scoreboard\\.json|coverage\\.json|importance\\.json|past\\.json|forecasts\\.csv)',
        destination: 'https://raw.githubusercontent.com/Sherap24/NotADegen/ledger/:file',
      },
      {
        source: '/notadegen/data/ledger/fixtures.json',
        destination: 'https://raw.githubusercontent.com/Sherap24/NotADegen/ledger/fixtures.json',
      },
      {
        source: '/notadegen/data/fpl-picks/picks.json',
        destination: 'https://raw.githubusercontent.com/Sherap24/NotADegen/fpl-picks/picks.json',
      },
    ];
  },
  // The museum used to be the résumé page. Old links to /resume still get the résumé.
  async redirects() {
    return [
      { source: '/cv', destination: '/museum', permanent: true },
      { source: '/resume', destination: '/resume.pdf', permanent: false },
    ];
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

module.exports = nextConfig;
