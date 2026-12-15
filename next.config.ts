import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    // La raíz es esta carpeta, aunque haya otro package-lock.json más arriba (por ejemplo en la carpeta de usuario).
    root: path.join(__dirname),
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
      { protocol: "https", hostname: "thumb.wikimedia.org" },
      // Miniaturas de YouTube y pósters de TMDB
      { protocol: "https", hostname: "i.ytimg.com" },
      { protocol: "https", hostname: "image.tmdb.org" },
      { protocol: "https", hostname: "www.themoviedb.org", pathname: "/assets/**" },
      { protocol: "https", hostname: "**.dzcdn.net" },
    ],
  },
};

export default nextConfig;
