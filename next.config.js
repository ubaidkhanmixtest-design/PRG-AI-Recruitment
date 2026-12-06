/** @type {import('next').NextConfig} */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
module.exports = {
  reactStrictMode: true,
  output: 'export',
  // Only set on subpath deployments (GitHub Pages); empty = root (Netlify).
  ...(basePath ? { basePath, assetPrefix: basePath, trailingSlash: true } : {}),
};
