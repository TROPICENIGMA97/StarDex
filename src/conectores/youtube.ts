import { normalizar } from "./deezer";
import { ErrorConector, type Fetcher, conLimite } from "./tipos";

// YouTube Data API v3: videos de jugadas de un deportista. Requiere YOUTUBE_API_KEY.
// Cada búsqueda gasta 100 de las 10,000 unidades diarias gratuitas: los resultados se guardan en caché por días.

const API = "https://www.googleapis.com/youtube/v3";

export interface VideoYouTube {
  id: string;
  titulo: string;
  canal: string;
  miniatura: string;
}

interface Resultado {
  id: { videoId?: string };
  snippet: { title: string; channelTitle: string; liveBroadcastContent?: string };
}

/** YouTube devuelve los títulos con entidades HTML (&quot; &#39; &amp;). */
export function decodificar(t: string) {
  return t
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

/**
 * Busca jugadas y momentos destacados. Para que concuerde, el título debe nombrar a la persona
 * (su apellido, o su nombre si es de una sola palabra). Solo videos que se pueden ver dentro de otra página.
 */
export async function jugadasDe(
  nombre: string,
  { llave, limite = 6, fetcher = fetch as Fetcher }: { llave: string; limite?: number; fetcher?: Fetcher },
): Promise<VideoYouTube[]> {
  const limpio = nombre.replace(/\s*\(.*\)\s*$/, "").trim();
  if (!limpio) return [];
  const params = new URLSearchParams({
    part: "snippet",
    q: `${limpio} mejores jugadas`,
    type: "video",
    videoEmbeddable: "true",
    videoSyndicated: "true",
    safeSearch: "strict",
    relevanceLanguage: "es",
    maxResults: "15",
    key: llave,
  });
  const res = await fetcher(`${API}/search?${params}`, conLimite());
  if (!res.ok) throw new ErrorConector("YouTube", res.status);
  const { items } = (await res.json()) as { items: Resultado[] };

  const partes = normalizar(limpio).split(" ");
  const clave = partes[partes.length - 1];
  return items
    .filter((v) => v.id.videoId && v.snippet.liveBroadcastContent !== "live")
    .filter((v) => normalizar(decodificar(v.snippet.title)).split(" ").includes(clave))
    .slice(0, limite)
    .map((v) => ({
      id: v.id.videoId!,
      titulo: decodificar(v.snippet.title),
      canal: decodificar(v.snippet.channelTitle),
      miniatura: `https://i.ytimg.com/vi/${v.id.videoId}/hqdefault.jpg`,
    }));
}
