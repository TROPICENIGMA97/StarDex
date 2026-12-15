import { describe, expect, it, vi } from "vitest";
import * as wikipedia from "../src/conectores/wikipedia";
import * as deezer from "../src/conectores/deezer";
import type { Fetcher } from "../src/conectores/tipos";

function fetchFalso(respuestas: Record<string, { status?: number; body: unknown }>) {
  return vi.fn(async (url: string) => {
    const clave = Object.keys(respuestas).find((k) => url.includes(k));
    if (!clave) throw new Error(`URL inesperada: ${url}`);
    const r = respuestas[clave];
    return new Response(JSON.stringify(r.body), { status: r.status ?? 200 });
  }) as unknown as Fetcher & ReturnType<typeof vi.fn>;
}

describe("Wikipedia", () => {
  it("busca y adapta resultados", async () => {
    const fetcher = fetchFalso({
      "search/page": {
        body: {
          pages: [
            { key: "Frida_Kahlo", title: "Frida Kahlo", description: "pintora mexicana", thumbnail: { url: "//upload.wikimedia.org/f.jpg" } },
            { key: "Kahlo", title: "Kahlo", description: null, thumbnail: null },
          ],
        },
      },
    });
    const r = await wikipedia.buscar("frida", { fetcher, modo: "pagina" });
    expect(r[0]).toEqual({ slug: "Frida_Kahlo", nombre: "Frida Kahlo", descripcion: "pintora mexicana", foto: "https://upload.wikimedia.org/f.jpg" });
    expect(r[1].foto).toBeUndefined();
    expect(fetcher.mock.calls[0][0]).toContain("q=frida");
  });

  it("combina búsqueda por título y por texto sin repetir", async () => {
    const fetcher = fetchFalso({
      "search/title": { body: { pages: [{ key: "Bad_Bunny", title: "Bad Bunny" }] } },
      "search/page": { body: { pages: [{ key: "Bun_B", title: "Bun B" }, { key: "Bad_Bunny", title: "Bad Bunny" }] } },
    });
    const r = await wikipedia.buscar("bad bun", { fetcher });
    expect(r.map((x) => x.slug)).toEqual(["Bad_Bunny", "Bun_B"]);
  });

  it("no busca con texto vacío", async () => {
    const fetcher = fetchFalso({});
    expect(await wikipedia.buscar("   ", { fetcher })).toEqual([]);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("obtiene el perfil con foto original", async () => {
    const fetcher = fetchFalso({
      "page/summary/Lionel_Messi": {
        body: {
          type: "standard",
          title: "Lionel Messi",
          titles: { canonical: "Lionel_Messi" },
          description: "futbolista argentino",
          extract: "Lionel Andrés Messi es un futbolista…",
          thumbnail: { source: "https://upload.wikimedia.org/t.jpg" },
          originalimage: { source: "https://upload.wikimedia.org/o.jpg" },
          content_urls: { desktop: { page: "https://es.wikipedia.org/wiki/Lionel_Messi" } },
        },
      },
    });
    const p = await wikipedia.obtenerPerfil("Lionel_Messi", { fetcher });
    expect(p?.foto).toBe("https://upload.wikimedia.org/o.jpg");
    expect(p?.fuente).toBe("Wikipedia");
  });

  it("devuelve null en desambiguación o 404", async () => {
    const desamb = fetchFalso({ summary: { body: { type: "disambiguation", title: "X", extract: "", content_urls: { desktop: { page: "" } } } } });
    expect(await wikipedia.obtenerPerfil("X", { fetcher: desamb })).toBeNull();
    const noExiste = fetchFalso({ summary: { status: 404, body: {} } });
    expect(await wikipedia.obtenerPerfil("Nadie", { fetcher: noExiste })).toBeNull();
  });

  it("lanza error si Wikipedia falla", async () => {
    const caido = fetchFalso({ summary: { status: 503, body: {} } });
    await expect(wikipedia.obtenerPerfil("X", { fetcher: caido })).rejects.toThrow("Wikipedia respondió 503");
  });
});

describe("Deezer", () => {
  it("normaliza acentos y mayúsculas", () => {
    expect(deezer.normalizar("Beyoncé")).toBe("beyonce");
    expect(deezer.normalizar("  AC/DC ")).toBe("ac dc");
  });

  it("solo acepta al artista con el mismo nombre", async () => {
    const fetcher = fetchFalso({
      "search/artist": {
        body: {
          data: [
            { id: 1, name: "Shakira Tribute Band", nb_fan: 10, link: "l1" },
            { id: 2, name: "Shakira", nb_fan: 1000, link: "l2", picture_xl: "foto.jpg" },
          ],
        },
      },
    });
    const a = await deezer.buscarArtista("Shakira (cantante)", { fetcher });
    expect(a).toEqual({ id: 2, nombre: "Shakira", foto: "foto.jpg", fans: 1000, link: "l2" });
    expect(fetcher.mock.calls[0][0]).toContain("q=Shakira&");
  });

  it("devuelve null si no es músico", async () => {
    const fetcher = fetchFalso({ "search/artist": { body: { data: [{ id: 9, name: "Messi Band", nb_fan: 1, link: "" }] } } });
    expect(await deezer.obtenerArtistaMusical("Lionel Messi", { fetcher })).toBeNull();
  });

  it("trae las canciones con preview y descarta las que no tienen", async () => {
    const fetcher = fetchFalso({
      "search/artist": { body: { data: [{ id: 5, name: "Natalia Lafourcade", nb_fan: 50, link: "l" }] } },
      "/artist/5/top": {
        body: {
          data: [
            { id: 11, title: "Hasta la Raíz", preview: "https://cdnt-preview.dzcdn.net/a.mp3", duration: 210, link: "t1", album: { title: "Hasta la Raíz", cover_medium: "c.jpg" } },
            { id: 12, title: "Sin preview", preview: "", duration: 100, link: "t2" },
          ],
        },
      },
    });
    const a = await deezer.obtenerArtistaMusical("Natalia Lafourcade", { fetcher });
    expect(a?.canciones).toHaveLength(1);
    expect(a?.canciones[0]).toMatchObject({ titulo: "Hasta la Raíz", portada: "c.jpg", duracion: 210 });
  });

  it("trata el error de Deezer en el cuerpo como fallo", async () => {
    const fetcher = fetchFalso({ "search/artist": { body: { error: { message: "Quota" } } } });
    await expect(deezer.buscarArtista("X", { fetcher })).rejects.toThrow("Deezer");
  });
});

describe("fotos nítidas de Wikimedia", () => {
  const miniatura =
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b8/Foto_(x).jpg/330px-Foto_(x).jpg?utm_source=es.wikipedia.org";
  it("cambia el ancho de la miniatura sin tocar el resto de la dirección", async () => {
    const { cambiarAncho } = await import("../src/conectores/wikipedia");
    expect(cambiarAncho(miniatura, 960)).toBe(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b8/Foto_(x).jpg/960px-Foto_(x).jpg?utm_source=es.wikipedia.org",
    );
    expect(cambiarAncho(undefined, 960)).toBeUndefined();
  });
  it("usa la original si es pequeña y una miniatura de 960 px si es enorme", async () => {
    const { fotoNitida } = await import("../src/conectores/wikipedia");
    expect(fotoNitida(miniatura, { source: "orig.jpg", width: 500 })).toBe("orig.jpg");
    expect(fotoNitida(miniatura, { source: "orig.jpg", width: 3333 })).toContain("/960px-");
    expect(fotoNitida(undefined, { source: "orig.jpg", width: 3333 })).toBe("orig.jpg");
    expect(fotoNitida(undefined, undefined)).toBeUndefined();
  });
});

describe("nombre del perfil", () => {
  it("quita la aclaración entre paréntesis de Wikipedia", async () => {
    const fetcher = (async () =>
      new Response(
        JSON.stringify({
          type: "standard",
          title: "Rosalía (cantante)",
          extract: "Cantante española.",
          content_urls: { desktop: { page: "https://es.wikipedia.org/wiki/Rosal%C3%ADa_(cantante)" } },
        }),
      )) as typeof fetch;
    const p = await wikipedia.obtenerPerfil("Rosalía_(cantante)", { fetcher });
    expect(p?.nombre).toBe("Rosalía");
  });
});

describe("búsquedas muy largas", () => {
  it("recorta a 100 letras antes de preguntar a Wikipedia", async () => {
    const urls: string[] = [];
    const fetcher = (async (url: string) => {
      urls.push(url);
      return new Response(JSON.stringify({ pages: [] }));
    }) as typeof fetch;
    await wikipedia.buscar("a".repeat(5000), { fetcher, modo: "titulo" });
    expect(decodeURIComponent(urls[0]).match(/q=(a+)/)?.[1].length).toBe(100);
  });
});
