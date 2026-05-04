/** @type {import('next').NextConfig} */
const nextConfig = {
  // pdfjs-dist uses syntax SWC minify mishandles in Next 14 (private fields, Promise.withResolvers, etc.)
  swcMinify: false,
};

export default nextConfig;
