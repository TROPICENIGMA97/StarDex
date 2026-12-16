import path from "node:path";
import type { NextConfig } from "next";

// Cabeceras de seguridad básicas para todas las páginas.
const SEGURIDAD = [
  // Nadie puede meter StarDex dentro de otra página (evita el clickjacking)
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  poweredByHeader: false,
  // Nunca publicar los mapas que permiten leer el código original desde el navegador
  productionBrowserSourceMaps: false,
  async headers() {
    return [{ source: "/:path*", headers: SEGURIDAD }];
  },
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
