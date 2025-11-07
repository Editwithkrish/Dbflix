/** @type {import('next').NextConfig} */
const basePath = process.env.BASE_PATH || '';
const assetPrefix = process.env.ASSET_PREFIX || (basePath ? `${basePath}` : undefined);

const nextConfig = {
  output: 'export',
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: { unoptimized: true },
  basePath: basePath || undefined,
  assetPrefix,
};

module.exports = nextConfig;
