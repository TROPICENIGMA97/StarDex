import { ErrorConector, type Fetcher } from "./tipos";

// TMDB (The Movie Database): películas de un actor y sus videos oficiales en YouTube
// (escenas y tráilers subidos por los estudios). Requiere la variable TMDB_TOKEN.
// Aviso obligatorio: "This product uses the TMDB API but is not endorsed or certified by TMDB."

const API = "https://api.themoviedb.org/3";
export const IMAGENES_TMDB = "https://image.tmdb.org/t/p";

export interface Escena {
  /** ID del video en YouTube */
  youtube: string;
  titulo: string;
  tipo: "Escena" | "Tráiler" | "Detrás de cámaras";
  pelicula: string;
  anio?: number;
  poster?: string;
}

interface Pelicula {
  id: number;
  title: string;
  release_date?: string;
  poster_path?: string | null;
  vote_count: number;
  character?: string;
}

interface Video {
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
  iso_639_1?: string;
}

const TIPOS: Record<string, Escena["tipo"]> = { Clip: "Escena", Trailer: "Tráiler", "Behind the Scenes": "Detrás de cámaras" };
// Escenas primero; si una película no tiene, su tráiler.
const ORDEN = ["Clip", "Trailer", "Behind the Scenes"];

async function pedir<T>(ruta: string, token: string, fetcher: Fetcher): Promise<T> {
  const res = await fetcher(`${API}${ruta}`, { headers: { Authorization: `Bearer ${token}`, Accept: "application/json" } });
  if (!res.ok) throw new ErrorConector("TMDB", res.status);
  return (await res.json()) as T;
}

/** El mejor video oficial de YouTube de una película: escena en español, escena en inglés, tráiler… */
export function mejorVideo(videos: Video[]): Video | undefined {
  const validos = videos.filter((v) => v.site === "YouTube" && v.official && TIPOS[v.type]);
  const puntaje = (v: Video) => ORDEN.indexOf(v.type) * 10 + (v.iso_639_1 === "es" ? 0 : 1);
  return validos.sort((a, b) => puntaje(a) - puntaje(b))[0];
}

/**
 * Escenas de las películas más conocidas de un actor, por su ID exacto de TMDB (el que guarda Wikidata).
 * Solo papeles de actuación y solo videos oficiales.
 */
export async function escenasDeActor(
  tmdbId: string,
  { token, limite = 6, fetcher = fetch as Fetcher }: { token: string; limite?: number; fetcher?: Fetcher },
): Promise<Escena[]> {
  if (!/^\d+$/.test(tmdbId)) return [];
  const creditos = await pedir<{ cast: Pelicula[] }>(`/person/${tmdbId}/movie_credits?language=es-MX`, token, fetcher);
  // Las más vistas (más votos) y con fecha de estreno: las que la gente reconoce.
  const peliculas = creditos.cast
    .filter((p) => p.release_date && p.vote_count > 50)
    .sort((a, b) => b.vote_count - a.vote_count)
    .filter((p, i, lista) => lista.findIndex((x) => x.id === p.id) === i)
    .slice(0, limite * 2);

  const escenas: Escena[] = [];
  for (const p of peliculas) {
    if (escenas.length >= limite) break;
    const { results } = await pedir<{ results: Video[] }>(
      `/movie/${p.id}/videos?language=es-MX&include_video_language=es,en,null`,
      token,
      fetcher,
    );
    const v = mejorVideo(results);
    if (!v) continue;
    escenas.push({
      youtube: v.key,
      titulo: v.name,
      tipo: TIPOS[v.type],
      pelicula: p.title,
      anio: p.release_date ? Number(p.release_date.slice(0, 4)) : undefined,
      poster: p.poster_path ? `${IMAGENES_TMDB}/w342${p.poster_path}` : undefined,
    });
  }
  return escenas;
}
