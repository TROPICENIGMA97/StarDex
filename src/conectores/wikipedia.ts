import { ErrorConector, type Fetcher, type PerfilEstrella, type ResultadoBusqueda, conLimite } from "./tipos";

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

/**
 * Wikimedia sirve miniaturas en anchos fijos (60, 120, 250, 330, 500, 960, 1280 px…).
 * Cambia el ancho de una miniatura: .../thumb/a/ab/Foto.jpg/60px-Foto.jpg → .../960px-Foto.jpg
 */
export function cambiarAncho(url: string | undefined, ancho: number) {
  if (!url) return undefined;
  return url.replace(/\/(\d+)px-([^/?]+)(\?[^/]*)?$/, `/${ancho}px-$2$3`);
}

/**
 * Elige una foto nítida pero ligera: la original si ya es pequeña,
 * o una miniatura de `ancho` px si la original es enorme.
 */
export function fotoNitida(
  miniatura: string | undefined,
  original: { source: string; width?: number } | undefined,
  ancho = 960,
) {
  const grande = cambiarAncho(miniatura, ancho);
  // Si no sabemos el tamaño o la miniatura no tiene el formato esperado, la original es lo más seguro.
  if (original && (!original.width || original.width <= ancho || !grande || grande === miniatura)) return original.source;
  return grande ?? original?.source;
}

type PaginaBuscada = { key: string; title: string; description?: string | null; thumbnail?: { url: string } | null };

async function pedirBusqueda(tipo: "title" | "page", q: string, idioma: string, limite: number, fetcher: Fetcher) {
  const url = `${base(idioma)}/w/rest.php/v1/search/${tipo}?q=${encodeURIComponent(q)}&limit=${limite}`;
  const res = await fetcher(url, conLimite({ headers: HEADERS }));
  if (!res.ok) throw new ErrorConector("Wikipedia", res.status);
  return ((await res.json()) as { pages: PaginaBuscada[] }).pages;
}

/**
 * Busca personas o temas por nombre.
 * - "titulo": por el inicio del título; sirve para nombres a medio escribir ("bad bun" → Bad Bunny).
 * - "pagina": por el texto de los artículos; encuentra apodos o nombres sueltos.
 * - "ambos": títulos primero y luego texto, sin repetir.
 */
export async function buscar(
  consulta: string,
  { idioma = "es", limite = 12, modo = "ambos" as "titulo" | "pagina" | "ambos", fetcher = fetch as Fetcher } = {},
): Promise<ResultadoBusqueda[]> {
  const q = consulta.trim();
  if (!q) return [];
  const [porTitulo, porPagina] = await Promise.all([
    modo === "pagina" ? [] : pedirBusqueda("title", q, idioma, limite, fetcher),
    modo === "titulo" ? [] : pedirBusqueda("page", q, idioma, limite, fetcher),
  ]);
  const vistos = new Set<string>();
  const unicos = [...porTitulo, ...porPagina].filter((p) => !vistos.has(p.key) && vistos.add(p.key));
  return unicos.slice(0, limite).map((p) => ({
    slug: p.key,
    nombre: p.title,
    descripcion: p.description ?? undefined,
    // La búsqueda trae miniaturas de 60 px; 120 px se ve nítida en las sugerencias.
    foto: cambiarAncho(asegurarHttps(p.thumbnail?.url), 120),
  }));
}

/** Resumen de la biografía. Devuelve null si no existe o es una página de desambiguación. */
export async function obtenerPerfil(
  slug: string,
  { idioma = "es", fetcher = fetch as Fetcher } = {},
): Promise<PerfilEstrella | null> {
  const url = `${base(idioma)}/api/rest_v1/page/summary/${encodeURIComponent(slug)}`;
  const res = await fetcher(url, conLimite({ headers: HEADERS }));
  if (res.status === 404) return null;
  if (!res.ok) throw new ErrorConector("Wikipedia", res.status);
  const p = (await res.json()) as {
    type: string;
    title: string;
    wikibase_item?: string;
    titles?: { canonical: string };
    description?: string;
    extract: string;
    thumbnail?: { source: string };
    originalimage?: { source: string; width?: number };
    content_urls: { desktop: { page: string } };
  };
  if (p.type === "disambiguation") return null;
  return {
    slug: p.titles?.canonical ?? slug,
    // "Rosalía (cantante)" → "Rosalía": la aclaración solo sirve para distinguir páginas en Wikipedia.
    nombre: p.title.replace(/\s*\([^)]*\)\s*$/, "") || p.title,
    descripcion: p.description,
    bio: p.extract,
    foto: fotoNitida(p.thumbnail?.source, p.originalimage),
    urlFuente: p.content_urls.desktop.page,
    qid: p.wikibase_item,
    fuente: "Wikipedia",
  };
}
