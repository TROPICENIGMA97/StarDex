import { describe, expect, it, vi } from "vitest";
import * as tmdb from "../src/conectores/tmdb";
import * as youtube from "../src/conectores/youtube";
import type { Fetcher } from "../src/conectores/tipos";

function fetchFalso(respuestas: [string, unknown, number?][]) {
  return vi.fn(async (url: string) => {
    const r = respuestas.find(([clave]) => url.includes(clave));
    if (!r) throw new Error(`URL inesperada: ${url}`);
    return new Response(JSON.stringify(r[1]), { status: r[2] ?? 200 });
  }) as unknown as Fetcher & ReturnType<typeof vi.fn>;
}

describe("TMDB", () => {
  it("sin saber el personaje prefiere el tráiler oficial en español y descarta videos no oficiales", () => {
    const v = tmdb.mejorVideo([
      { key: "fan", name: "Fan edit", site: "YouTube", type: "Clip", official: false, iso_639_1: "es" },
      { key: "tr", name: "Tráiler", site: "YouTube", type: "Trailer", official: true, iso_639_1: "es" },
      { key: "en", name: "Clip EN", site: "YouTube", type: "Clip", official: true, iso_639_1: "en" },
      { key: "es", name: "Escena", site: "YouTube", type: "Clip", official: true, iso_639_1: "es" },
      { key: "vim", name: "Vimeo", site: "Vimeo", type: "Clip", official: true, iso_639_1: "es" },
    ]);
    expect(v?.key).toBe("tr");
  });

  it("prefiere la escena que nombra a su personaje; si no hay, el tráiler", () => {
    const videos = [
      { key: "otra", name: "Official Clip Nuns", site: "YouTube", type: "Clip", official: true, iso_639_1: "en" },
      { key: "tr", name: "Tráiler oficial", site: "YouTube", type: "Trailer", official: true, iso_639_1: "es" },
      { key: "suya", name: "Clip: Santanico dances", site: "YouTube", type: "Clip", official: true, iso_639_1: "en" },
    ];
    expect(tmdb.mejorVideo(videos, tmdb.palabrasClave("Salma Hayek", "Santanico Pandemonium"))?.key).toBe("suya");
    expect(tmdb.mejorVideo(videos, tmdb.palabrasClave("Salma Hayek", "Sonia Kincaid"))?.key).toBe("tr");
    expect(tmdb.palabrasClave("Salma Hayek", "The Voice (voice)")).toEqual(["hayek"]);
  });

  it("toma las películas más vistas del actor y un video por película", async () => {
    const fetcher = fetchFalso([
      [
        "/person/21037/movie_credits",
        {
          cast: [
            { id: 1, title: "Poco vista", release_date: "2001-01-01", vote_count: 10 },
            { id: 2, title: "Desperado", release_date: "1995-08-25", vote_count: 3000, poster_path: "/d.jpg" },
            { id: 3, title: "Frida", release_date: "2002-08-29", vote_count: 2000 },
            { id: 2, title: "Desperado", release_date: "1995-08-25", vote_count: 3000 },
          ],
        },
      ],
      ["/movie/2/videos", { results: [{ key: "abc", name: "Bar scene", site: "YouTube", type: "Clip", official: true }] }],
      ["/movie/3/videos", { results: [] }],
    ]);
    const e = await tmdb.escenasDeActor("21037", { token: "x", fetcher });
    expect(e).toEqual([
      { youtube: "abc", titulo: "Bar scene", tipo: "Escena", pelicula: "Desperado", anio: 1995, poster: "https://image.tmdb.org/t/p/w342/d.jpg" },
    ]);
    expect(fetcher.mock.calls[0][1].headers.Authorization).toBe("Bearer x");
  });
});

describe("YouTube", () => {
  it("solo deja videos cuyo título nombra al deportista", async () => {
    const fetcher = fetchFalso([
      [
        "/search?",
        {
          items: [
            { id: { videoId: "a1" }, snippet: { title: "Messi &quot;mejores&quot; jugadas", channelTitle: "FC Barcelona" } },
            { id: { videoId: "b2" }, snippet: { title: "Top 10 goles del año", channelTitle: "X" } },
            { id: { videoId: "c3" }, snippet: { title: "MESSI en vivo", channelTitle: "Y", liveBroadcastContent: "live" } },
            { id: {}, snippet: { title: "Canal de Messi", channelTitle: "Z" } },
          ],
        },
      ],
    ]);
    const v = await youtube.jugadasDe("Lionel Messi", { llave: "k", fetcher });
    expect(v).toEqual([
      { id: "a1", titulo: 'Messi "mejores" jugadas', canal: "FC Barcelona", miniatura: "https://i.ytimg.com/vi/a1/hqdefault.jpg" },
    ]);
    const url = fetcher.mock.calls[0][0] as string;
    expect(url).toContain("videoEmbeddable=true");
    expect(url).toContain("key=k");
  });

  it("falla con aviso si se acabó la cuota", async () => {
    const fetcher = fetchFalso([["/search?", {}, 403]]);
    await expect(youtube.jugadasDe("Messi", { llave: "k", fetcher })).rejects.toThrow("YouTube");
  });
});
