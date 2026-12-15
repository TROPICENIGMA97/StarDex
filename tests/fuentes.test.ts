import { describe, expect, it, vi } from "vitest";
import * as thesportsdb from "../src/conectores/thesportsdb";
import * as wikidata from "../src/conectores/wikidata";
import type { Fetcher } from "../src/conectores/tipos";

function fetchFalso(respuestas: [string, unknown, number?][]) {
  return vi.fn(async (url: string) => {
    const r = respuestas.find(([clave]) => url.includes(clave));
    if (!r) throw new Error(`URL inesperada: ${url}`);
    return new Response(JSON.stringify(r[1]), { status: r[2] ?? 200 });
  }) as unknown as Fetcher & ReturnType<typeof vi.fn>;
}

const item = (id: string, rank = "normal", qualifiers?: object) => ({
  rank,
  mainsnak: { datavalue: { value: { id } } },
  qualifiers,
});
const fecha = (time: string, precision = 11) => ({ rank: "normal", mainsnak: { datavalue: { value: { time, precision } } } });
const cadena = (v: string) => ({ rank: "normal", mainsnak: { datavalue: { value: v } } });

describe("Wikidata", () => {
  const claims = {
    P31: [item("Q5")],
    P569: [fecha("+1987-06-24T00:00:00Z")],
    P19: [item("Q52535")],
    P27: [item("Q414"), item("Q29")],
    P106: [item("Q937857"), item("Q99", "deprecated")],
    P166: [item("Q1"), item("Q2"), item("Q1")],
    P54: [
      item("Q10467", "normal", { P580: [{ datavalue: { value: { time: "+2004-00-00T00:00:00Z", precision: 9 } } }], P582: [{ datavalue: { value: { time: "+2021-00-00T00:00:00Z", precision: 9 } } }] }),
      item("Q2346842", "preferred", { P580: [{ datavalue: { value: { time: "+2023-00-00T00:00:00Z", precision: 9 } } }] }),
    ],
    P2048: [{ rank: "normal", mainsnak: { datavalue: { value: { amount: "+169", unit: "http://www.wikidata.org/entity/Q174728" } } } }],
    P4985: [cadena("1127406")],
  };
  const etiquetas = {
    Q52535: "Rosario",
    Q414: "Argentina",
    Q29: "España",
    Q937857: "futbolista",
    Q99: "obsoleto",
    Q1: "Balón de Oro",
    Q2: "Bota de Oro",
    Q10467: "FC Barcelona",
    Q2346842: "Inter Miami CF",
  };

  it("arma la ficha con nombres en español y sin datos obsoletos", async () => {
    const fetcher = fetchFalso([
      ["props=claims", { entities: { Q615: { claims } } }],
      [
        "props=labels",
        { entities: Object.fromEntries(Object.entries(etiquetas).map(([id, v]) => [id, { labels: { es: { value: v } } }])) },
      ],
    ]);
    const d = await wikidata.obtenerDatos("Q615", { fetcher });
    expect(d?.nacimiento).toEqual({ iso: "1987-06-24", precision: 11 });
    expect(d?.lugarNacimiento).toBe("Rosario");
    expect(d?.nacionalidades).toEqual(["Argentina", "España"]);
    expect(d?.ocupaciones).toEqual(["futbolista"]);
    expect(d?.premios).toEqual(["Balón de Oro", "Bota de Oro"]);
    expect(d?.premiosTotal).toBe(2);
    expect(d?.equipos).toEqual([
      { nombre: "FC Barcelona", desde: 2004, hasta: 2021 },
      { nombre: "Inter Miami CF", desde: 2023, hasta: undefined },
    ]);
    expect(d?.estatura).toBeCloseTo(1.69);
    expect(d?.ids.tmdb).toBe("1127406");
    expect(d?.ids.deezer).toBeUndefined();
    expect(d?.esPersona).toBe(true);
  });

  it("rechaza IDs inválidos sin hacer peticiones", async () => {
    const fetcher = fetchFalso([]);
    expect(await wikidata.obtenerDatos("Messi", { fetcher })).toBeNull();
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("formatea fechas según su precisión y calcula la edad", () => {
    expect(wikidata.formatearFecha({ iso: "1987-06-24", precision: 11 })).toBe("24 de junio de 1987");
    expect(wikidata.formatearFecha({ iso: "1954-07-01", precision: 10 })).toBe("julio de 1954");
    expect(wikidata.formatearFecha({ iso: "1600-01-01", precision: 9 })).toBe("1600");
    const nac = { iso: "1987-06-24", precision: 11 };
    expect(wikidata.edad(nac, new Date("2026-06-23T12:00:00Z"))).toBe(38);
    expect(wikidata.edad(nac, new Date("2026-06-24T12:00:00Z"))).toBe(39);
    expect(wikidata.edad({ iso: "1987-01-01", precision: 9 }, new Date())).toBeUndefined();
  });
});

describe("TheSportsDB", () => {
  const busqueda = {
    player: [
      { idPlayer: "1", strPlayer: "Lionel Messi", dateBorn: "1987-06-24" },
      { idPlayer: "2", strPlayer: "Lionel Messi", dateBorn: "2001-01-01" },
    ],
  };
  const ficha = {
    players: [
      {
        idPlayer: "1",
        strPlayer: "Lionel Messi",
        strSport: "Soccer",
        strTeam: "Inter Miami",
        strPosition: "Right Winger",
        strDescriptionES: "Juega en el Inter Miami.\r\n\r\n\r\nSegundo párrafo.",
      },
    ],
  };

  it("elige al deportista cuya fecha de nacimiento coincide con Wikidata", async () => {
    const fetcher = fetchFalso([
      ["searchplayers", busqueda],
      ["lookupplayer.php?id=1", ficha],
    ]);
    const d = await thesportsdb.buscarDeportista("Lionel Messi", { nacimiento: "1987-06-24", fetcher });
    expect(d).toMatchObject({ id: "1", deporte: "Fútbol", equipo: "Inter Miami", idiomaBio: "es" });
    expect(d?.bio).toBe("Juega en el Inter Miami.\n\nSegundo párrafo.");
  });

  it("descarta la biografía desactualizada y usa la que menciona el equipo actual", () => {
    const viejaEs = "Juega como delantero en el F. C. Barcelona.";
    const en = "He plays for Inter Miami.";
    expect(thesportsdb.elegirBio(viejaEs, en, "Inter Miami")).toEqual({ bio: en, idioma: "en" });
    expect(thesportsdb.elegirBio(viejaEs, undefined, "Inter Miami")).toEqual({});
    expect(thesportsdb.elegirBio(viejaEs, en, undefined)).toEqual({ bio: viejaEs, idioma: "es" });
  });

  it("quita números de notas pegados al punto", () => {
    expect(thesportsdb.limpiarBio("nacionalidad española desde 2005.11 Juega como delantero.")).toBe(
      "nacionalidad española desde 2005. Juega como delantero.",
    );
    expect(thesportsdb.limpiarBio("Mide 1.69 metros.")).toBe("Mide 1.69 metros.");
  });

  it("no adivina si hay dos con el mismo nombre y no sabemos la fecha", async () => {
    const fetcher = fetchFalso([["searchplayers", busqueda]]);
    expect(await thesportsdb.buscarDeportista("Lionel Messi", { fetcher })).toBeNull();
  });

  it("ignora equipos ficticios como _Retired Tennis", async () => {
    const fetcher = fetchFalso([
      ["searchplayers", { player: [{ idPlayer: "9", strPlayer: "Serena Williams", dateBorn: "1981-09-26" }] }],
      ["lookupplayer", { players: [{ idPlayer: "9", strPlayer: "Serena Williams", strSport: "Tennis", strTeam: "_Retired Tennis" }] }],
    ]);
    const d = await thesportsdb.buscarDeportista("Serena Williams", { nacimiento: "1981-09-26", fetcher });
    expect(d?.equipo).toBeUndefined();
    expect(d?.deporte).toBe("Tenis");
  });

  it("avisa cuando se agota el límite de la llave gratuita", async () => {
    const fetcher = fetchFalso([["searchplayers", {}, 429]]);
    await expect(thesportsdb.buscarDeportista("X", { fetcher })).rejects.toThrow("TheSportsDB");
  });
});

describe("equipos que concuerdan", () => {
  it("solo el equipo actual lleva 'hoy' y se agrega si Wikidata no lo tiene", async () => {
    const { equiposConcordantes } = await import("../src/lib/equipos");
    expect(equiposConcordantes([{ nombre: "Red Bull Racing", desde: 2021 }], "Cadillac Formula 1 Team")).toEqual([
      { nombre: "Red Bull Racing", periodo: "desde 2021" },
      { nombre: "Cadillac Formula 1 Team", periodo: "actual" },
    ]);
    expect(equiposConcordantes([{ nombre: "Inter Miami CF", desde: 2023 }], "Inter Miami")).toEqual([
      { nombre: "Inter Miami CF", periodo: "2023–hoy" },
    ]);
    expect(equiposConcordantes([{ nombre: "Inter de Miami", desde: 2023 }], "Inter Miami")).toEqual([
      { nombre: "Inter de Miami", periodo: "2023–hoy" },
    ]);
    // Sin equipo actual confirmado (retirada) nunca dice "hoy"
    expect(equiposConcordantes([{ nombre: "Equipo de Fed Cup de Estados Unidos", desde: 1999 }])).toEqual([
      { nombre: "Equipo de Fed Cup de Estados Unidos", periodo: "desde 1999" },
    ]);
    expect(equiposConcordantes([{ nombre: "Central Coast Mariners", desde: 2018, hasta: 2018 }])).toEqual([
      { nombre: "Central Coast Mariners", periodo: "2018" },
    ]);
  });
});

describe("solo personas en la búsqueda", () => {
  const resultados = [
    { slug: "Natalia_Lafourcade", nombre: "Natalia Lafourcade" },
    { slug: "Natalia_Lafourcade_(álbum)", nombre: "Natalia Lafourcade (álbum)" },
    { slug: "México", nombre: "México" },
  ];

  it("deja fuera álbumes, canciones y países", async () => {
    const { soloPersonas } = await import("../src/conectores/wikipedia");
    const fetcher = fetchFalso([
      [
        "prop=pageprops",
        {
          query: {
            pages: {
              "1": { title: "Natalia Lafourcade", pageprops: { wikibase_item: "Q100" } },
              "2": { title: "Natalia Lafourcade (álbum)", pageprops: { wikibase_item: "Q200" } },
              "3": { title: "México", pageprops: { wikibase_item: "Q96" } },
            },
          },
        },
      ],
      ["query.wikidata.org/sparql", { results: { bindings: [{ item: { value: "http://www.wikidata.org/entity/Q100" } }] } }],
    ]);
    expect((await soloPersonas(resultados, { fetcher })).map((r) => r.slug)).toEqual(["Natalia_Lafourcade"]);
  });

  it("si Wikidata falla, no deja al usuario sin resultados", async () => {
    const { soloPersonas } = await import("../src/conectores/wikipedia");
    const fetcher = fetchFalso([["prop=pageprops", {}, 503]]);
    expect(await soloPersonas(resultados, { fetcher })).toHaveLength(3);
  });
});
