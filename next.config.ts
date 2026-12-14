const isProduction = process.env.NODE_ENV === "production"

// V0 trade-off: Next.js App Router injects inline scripts for hydration, so
// 'unsafe-inline' is required in production. Development additionally needs
// 'unsafe-eval' for hot reload / fast refresh.
// A nonce-based CSP enforced via middleware is the stronger option to adopt
// in Phase 12.
const scriptSrc = isProduction
  ? ["'self'", "'unsafe-inline'"]
  : ["'self'", "'unsafe-inline'", "'unsafe-eval'"]

const contentSecurityPolicy = [
  "default-src 'self'",
  "img-src 'self' data: blob:",
  "style-src 'self' 'unsafe-inline'",
  `script-src ${scriptSrc.join(" ")}`,
  "connect-src 'self'",
  "font-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ")

const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value: contentSecurityPolicy,
  },
  {
    key: "X-Frame-Options",
    value: "DENY",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  ...(isProduction
    ? [
        {
          key: "Strict-Transport-Security",
          value: "max-age=31536000; includeSubDomains",
        },
      ]
    : []),
]

const nextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: 6 * 1024 * 1024, // 6 MB: room for a 5 MB image plus text
    },
  },
  async redirects() {
    return [
      {
        source: "/join",
        destination: "/register",
        permanent: true,
      },
    ]
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ]
  },
}

export default nextConfig
