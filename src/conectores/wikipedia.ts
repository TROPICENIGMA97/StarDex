import { ErrorConector, type Fetcher, type PerfilEstrella, type ResultadoBusqueda } from "./tipos";

// Wikipedia pide identificar la app en cada petición.
const HEADERS = {
  "User-Agent": "StarDex/0.1 (https://github.com/TROPICENIGMA97/StarDex)",
  "Api-User-Agent": "StarDex/0.1 (https://github.com/TROPICENIGMA97/StarDex)",
};

const base = (idioma: string) => `https://${idioma}.wikipedia.org`;

function asegurarHttps(url?: string) {
  if (!url) return undefined;
  return url.startsWith("//") ? `https:${url}` : url;
}

/** Busca personas o temas por nombre. */
export async function buscar(
  consulta: string,
  { idioma = "es", limite = 12, fetcher = fetch as Fetcher } = {},
): Promise<ResultadoBusqueda[]> {
  const q = consulta.trim();
  if (!q) return [];
  const url = `${base(idioma)}/w/rest.php/v1/search/page?q=${encodeURIComponent(q)}&limit=${limite}`;
  const res = await fetcher(url, { headers: HEADERS });
  if (!res.ok) throw new ErrorConector("Wikipedia", res.status);
  const datos = (await res.json()) as {
    pages: { key: string; title: string; description?: string | null; thumbnail?: { url: string } | null }[];
  };
  return datos.pages.map((p) => ({
    slug: p.key,
    nombre: p.title,
    descripcion: p.description ?? undefined,
    foto: asegurarHttps(p.thumbnail?.url),
  }));
}

/** Resumen de la biografía. Devuelve null si no existe o es una página de desambiguación. */
export async function obtenerPerfil(
  slug: string,
  { idioma = "es", fetcher = fetch as Fetcher } = {},
): Promise<PerfilEstrella | null> {
  const url = `${base(idioma)}/api/rest_v1/page/summary/${encodeURIComponent(slug)}`;
  const res = await fetcher(url, { headers: HEADERS });
  if (res.status === 404) return null;
  if (!res.ok) throw new ErrorConector("Wikipedia", res.status);
  const p = (await res.json()) as {
    type: string;
    title: string;
    titles?: { canonical: string };
    description?: string;
    extract: string;
    thumbnail?: { source: string };
    originalimage?: { source: string };
    content_urls: { desktop: { page: string } };
  };
  if (p.type === "disambiguation") return null;
  return {
    slug: p.titles?.canonical ?? slug,
    nombre: p.title,
    descripcion: p.description,
    bio: p.extract,
    foto: p.originalimage?.source ?? p.thumbnail?.source,
    urlFuente: p.content_urls.desktop.page,
    fuente: "Wikipedia",
  };
}
