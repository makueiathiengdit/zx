import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const dirname = path.dirname(fileURLToPath(import.meta.url))

const nextConfig: NextConfig = {
  // Self-contained server bundle for Docker / VPS deployments.
  output: 'standalone',
  experimental: {
    // Admin uploads (several product images at once). Each file is size-checked again on the server;
    // the public enquiry form limits its attachment to 4 MB.
    serverActions: { bodySizeLimit: '40mb' },
  },
  // Dev server only: let phones and other machines on the local network (http://192.168.x.x:3000)
  // load the dev scripts. Without this the page renders but stays non-interactive (menu, forms).
  allowedDevOrigins: ['192.168.*.*', '10.*.*.*', '172.*.*.*'],
  // sharp and pg are native/server-only packages: load them from node_modules at runtime.
  serverExternalPackages: ['sharp', 'pg'],
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
        ],
      },
      {
        source: '/admin/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
          { key: 'Cache-Control', value: 'no-store' },
        ],
      },
    ]
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default nextConfig
