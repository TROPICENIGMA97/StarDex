import type { MetadataRoute } from "next";

// Buscadores sí; la API y los robots que recolectan contenido para entrenar IA, no.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: ["GPTBot", "CCBot", "ClaudeBot", "Google-Extended", "Bytespider", "PerplexityBot", "Amazonbot", "meta-externalagent"], disallow: "/" },
      { userAgent: "*", allow: "/", disallow: ["/api/", "/auth/"] },
    ],
  };
}
