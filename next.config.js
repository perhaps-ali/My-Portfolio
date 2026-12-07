/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Next.js 16 requires an explicit allowlist; 90 keeps dashboard screenshots crisp.
    qualities: [75, 90],
  },
}
module.exports = nextConfig
