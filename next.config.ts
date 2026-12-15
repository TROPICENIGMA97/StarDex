import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    // Wikimedia limita (error 429) las fotos que pasan por el optimizador de Next,
    // así que el navegador las carga directo desde su origen.
    unoptimized: true,
    // Fotos oficiales de Wikipedia/Wikimedia y portadas de Deezer
    remotePatterns: [
      { protocol: "https", hostname: "upload.wikimedia.org" },
      { protocol: "https", hostname: "**.dzcdn.net" },
    ],
  },
};

export default nextConfig;
