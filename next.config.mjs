/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
      // using only local public/ images, no remote patterns required
      unoptimized: false
    },
    experimental: {
      serverActions: {
        bodySizeLimit: '2mb'
      }
    }
  };
export default nextConfig;
  