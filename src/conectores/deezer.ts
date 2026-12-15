import { ErrorConector, type ArtistaMusical, type Cancion, type Fetcher, conLimite } from "./tipos";

const API = "https://api.deezer.com";

/** Compara nombres sin acentos, mayúsculas ni signos: "Beyoncé" == "beyonce". */
export function normalizar(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

async function pedir<T>(ruta: string, fetcher: Fetcher): Promise<T> {
  const res = await fetcher(`${API}${ruta}`, conLimite());
  if (!res.ok) throw new ErrorConector("Deezer", res.status);
  const datos = (await res.json()) as T & { error?: { message: string } };
  if (datos.error) throw new ErrorConector("Deezer", 502);
  return datos;
}

/**
 * Busca un artista cuyo nombre coincida con el de la estrella.
 * Solo acepta coincidencia exacta (normalizada) para no mostrar música de otra persona.
 */
export async function buscarArtista(
  nombre: string,
  { fetcher = fetch as Fetcher } = {},
): Promise<{ id: number; nombre: string; foto?: string; fans: number; link: string } | null> {
  // Wikipedia a veces agrega aclaraciones: "Shakira (cantante)"
  const limpio = nombre.replace(/\s*\(.*\)\s*$/, "").trim();
  if (!limpio) return null;
  const datos = await pedir<{
    data: { id: number; name: string; picture_xl?: string; picture_big?: string; nb_fan: number; link: string }[];
  }>(`/search/artist?q=${encodeURIComponent(limpio)}&limit=5`, fetcher);
  const objetivo = normalizar(limpio);
  const a = datos.data.find((x) => normalizar(x.name) === objetivo);
  if (!a) return null;
  return { id: a.id, nombre: a.name, foto: a.picture_xl ?? a.picture_big, fans: a.nb_fan, link: a.link };
}

/** Canciones más populares con su preview oficial de 30 segundos. */
export async function topCanciones(
  artistaId: number,
  { limite = 5, fetcher = fetch as Fetcher } = {},
): Promise<Cancion[]> {
  const datos = await pedir<{
    data: {
      id: number;
      title: string;
      preview: string;
      duration: number;
      link: string;
      album?: { title: string; cover_medium?: string };
    }[];
  }>(`/artist/${artistaId}/top?limit=${limite}`, fetcher);
  return datos.data
    .filter((c) => c.preview)
    .map((c) => ({
      id: c.id,
      titulo: c.title,
      album: c.album?.title,
      portada: c.album?.cover_medium,
      preview: c.preview,
      duracion: c.duration,
      link: c.link,
    }));
}

/** Artista + canciones, o null si la estrella no es músico en Deezer. */
export async function obtenerArtistaMusical(
  nombre: string,
  opciones: { fetcher?: Fetcher } = {},
): Promise<ArtistaMusical | null> {
  const artista = await buscarArtista(nombre, opciones);
  if (!artista) return null;
  const canciones = await topCanciones(artista.id, opciones);
  return { ...artista, canciones };
}

/** Artista por su ID exacto de Deezer (el que guarda Wikidata), con sus canciones. */
export async function obtenerArtistaPorId(
  id: string | number,
  opciones: { fetcher?: Fetcher } = {},
): Promise<ArtistaMusical | null> {
  const fetcher = opciones.fetcher ?? (fetch as Fetcher);
  if (!/^\d+$/.test(String(id))) return null;
  const a = await pedir<{ id: number; name: string; picture_xl?: string; picture_big?: string; nb_fan: number; link: string }>(
    `/artist/${id}`,
    fetcher,
  );
  const canciones = await topCanciones(a.id, opciones);
  return { id: a.id, nombre: a.name, foto: a.picture_xl ?? a.picture_big, fans: a.nb_fan, link: a.link, canciones };
}
