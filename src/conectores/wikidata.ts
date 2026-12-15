import { ErrorConector, type Fetcher, conLimite } from "./tipos";

// Wikidata: datos estructurados (CC0) de la misma persona del artículo de Wikipedia.
// Sirve para mostrar datos clave y, sobre todo, para saber su ID exacto en otras fuentes
// (Deezer, TMDB, YouTube) y no confundirla con alguien que se llama igual.

const API = "https://www.wikidata.org/w/api.php";
const HEADERS = {
  "User-Agent": "StarDex/0.1 (https://github.com/TROPICENIGMA97/StarDex)",
  "Api-User-Agent": "StarDex/0.1 (https://github.com/TROPICENIGMA97/StarDex)",
};

export interface FechaWikidata {
  /** AAAA-MM-DD (con 01 cuando no se sabe el mes o el día) */
  iso: string;
  /** 9 = año, 10 = mes, 11 = día */
  precision: number;
}

export interface Equipo {
  nombre: string;
  desde?: number;
  hasta?: number;
}

export interface DatosWikidata {
  qid: string;
  /** "instancia de" ser humano (Q5): StarDex solo muestra perfiles de personas */
  esPersona: boolean;
  nacimiento?: FechaWikidata;
  fallecimiento?: FechaWikidata;
  lugarNacimiento?: string;
  nacionalidades: string[];
  ocupaciones: string[];
  premios: string[];
  premiosTotal: number;
  equipos: Equipo[];
  posiciones: string[];
  /** Estatura en metros */
  estatura?: number;
  ids: { deezer?: string; tmdb?: string; youtube?: string; imdb?: string };
}

interface Snak {
  datavalue?: { value: unknown };
}
interface Declaracion {
  rank: "preferred" | "normal" | "deprecated";
  mainsnak: Snak;
  qualifiers?: Record<string, Snak[]>;
}
type Declaraciones = Record<string, Declaracion[]>;

/** Todas las declaraciones válidas (nunca las obsoletas). Para listas: equipos, premios, nacionalidades… */
function validas(declaraciones: Declaraciones, propiedad: string): Declaracion[] {
  return (declaraciones[propiedad] ?? []).filter((d) => d.rank !== "deprecated" && d.mainsnak.datavalue);
}

/** Para datos de un solo valor (fecha de nacimiento, lugar…): la "preferida" si la hay. */
function vigentes(declaraciones: Declaraciones, propiedad: string): Declaracion[] {
  const todas = validas(declaraciones, propiedad);
  const preferidas = todas.filter((d) => d.rank === "preferred");
  return preferidas.length ? preferidas : todas;
}

const valor = (s?: Snak) => s?.datavalue?.value;
const idDe = (s?: Snak) => (valor(s) as { id?: string } | undefined)?.id;
const texto = (s?: Snak) => (typeof valor(s) === "string" ? (valor(s) as string) : undefined);

export function leerFecha(s?: Snak): FechaWikidata | undefined {
  const v = valor(s) as { time?: string; precision?: number } | undefined;
  const m = v?.time?.match(/^\+(\d{4})-(\d{2})-(\d{2})/); // solo fechas después de Cristo
  if (!m || !v?.precision || v.precision < 9) return undefined;
  const [, a, mes, dia] = m;
  return { iso: `${a}-${mes === "00" ? "01" : mes}-${dia === "00" ? "01" : dia}`, precision: Math.min(v.precision, 11) };
}

function anio(s?: Snak) {
  const f = leerFecha(s);
  return f ? Number(f.iso.slice(0, 4)) : undefined;
}

function leerEstatura(s?: Snak) {
  const v = valor(s) as { amount?: string; unit?: string } | undefined;
  if (!v?.amount) return undefined;
  const n = Number(v.amount);
  if (v.unit?.endsWith("/Q11573")) return n; // metros
  if (v.unit?.endsWith("/Q174728")) return n / 100; // centímetros
  return undefined;
}

async function pedir<T>(params: Record<string, string>, fetcher: Fetcher): Promise<T> {
  const url = `${API}?${new URLSearchParams({ format: "json", ...params })}`;
  const res = await fetcher(url, conLimite({ headers: HEADERS }));
  if (!res.ok) throw new ErrorConector("Wikidata", res.status);
  return (await res.json()) as T;
}

/** Nombres en español (o inglés si no hay) de varias entidades a la vez. */
async function etiquetas(ids: string[], fetcher: Fetcher): Promise<Record<string, string>> {
  const unicos = [...new Set(ids)];
  const nombres: Record<string, string> = {};
  for (let i = 0; i < unicos.length; i += 50) {
    const datos = await pedir<{ entities: Record<string, { labels?: Record<string, { value: string }> }> }>(
      { action: "wbgetentities", ids: unicos.slice(i, i + 50).join("|"), props: "labels", languages: "es|en", languagefallback: "1" },
      fetcher,
    );
    for (const [id, e] of Object.entries(datos.entities)) {
      const nombre = e.labels?.es?.value ?? e.labels?.en?.value;
      if (nombre) nombres[id] = nombre;
    }
  }
  return nombres;
}

const MAX_PREMIOS = 8;

/** Datos clave de una persona por su ID de Wikidata (por ejemplo Q615). */
export async function obtenerDatos(qid: string, { fetcher = fetch as Fetcher } = {}): Promise<DatosWikidata | null> {
  if (!/^Q\d+$/.test(qid)) return null;
  const datos = await pedir<{ entities: Record<string, { claims?: Declaraciones; missing?: string }> }>(
    { action: "wbgetentities", ids: qid, props: "claims" },
    fetcher,
  );
  const entidad = datos.entities[qid];
  if (!entidad || "missing" in entidad || !entidad.claims) return null;
  const c = entidad.claims;

  const lugar = idDe(vigentes(c, "P19")[0]?.mainsnak);
  const nacionalidades = validas(c, "P27").map((d) => idDe(d.mainsnak)).filter(Boolean) as string[];
  const ocupaciones = validas(c, "P106").map((d) => idDe(d.mainsnak)).filter(Boolean) as string[];
  const todosPremios = validas(c, "P166").map((d) => idDe(d.mainsnak)).filter(Boolean) as string[];
  const premios = [...new Set(todosPremios)];
  const posiciones = validas(c, "P413").map((d) => idDe(d.mainsnak)).filter(Boolean) as string[];
  const equiposCrudos = validas(c, "P54")
    .map((d) => ({ id: idDe(d.mainsnak), desde: anio(d.qualifiers?.P580?.[0]), hasta: anio(d.qualifiers?.P582?.[0]) }))
    .filter((e): e is { id: string; desde: number | undefined; hasta: number | undefined } => Boolean(e.id));

  const nombres = await etiquetas(
    [lugar, ...nacionalidades, ...ocupaciones, ...premios.slice(0, MAX_PREMIOS), ...posiciones, ...equiposCrudos.map((e) => e.id)].filter(
      Boolean,
    ) as string[],
    fetcher,
  );
  const nombrar = (ids: string[]) => [...new Set(ids.map((id) => nombres[id]).filter(Boolean))];

  return {
    qid,
    esPersona: validas(c, "P31").some((d) => idDe(d.mainsnak) === "Q5"),
    nacimiento: leerFecha(vigentes(c, "P569")[0]?.mainsnak),
    fallecimiento: leerFecha(vigentes(c, "P570")[0]?.mainsnak),
    lugarNacimiento: lugar ? nombres[lugar] : undefined,
    nacionalidades: nombrar(nacionalidades),
    ocupaciones: nombrar(ocupaciones),
    premios: nombrar(premios.slice(0, MAX_PREMIOS)),
    premiosTotal: premios.length,
    equipos: equiposCrudos
      .filter((e) => nombres[e.id])
      .map((e) => ({ nombre: nombres[e.id], desde: e.desde, hasta: e.hasta }))
      .sort((a, b) => (a.desde ?? 9999) - (b.desde ?? 9999)),
    posiciones: nombrar(posiciones),
    estatura: leerEstatura(vigentes(c, "P2048")[0]?.mainsnak),
    ids: {
      deezer: texto(vigentes(c, "P2722")[0]?.mainsnak),
      tmdb: texto(vigentes(c, "P4985")[0]?.mainsnak),
      youtube: texto(vigentes(c, "P2397")[0]?.mainsnak),
      imdb: texto(vigentes(c, "P345")[0]?.mainsnak),
    },
  };
}

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

/** "24 de junio de 1987", "junio de 1987" o "1987", según lo que se sepa. */
export function formatearFecha(f: FechaWikidata) {
  const [a, m, d] = f.iso.split("-").map(Number);
  if (f.precision >= 11) return `${d} de ${MESES[m - 1]} de ${a}`;
  if (f.precision === 10) return `${MESES[m - 1]} de ${a}`;
  return String(a);
}

/** Edad cumplida en una fecha. Solo si se conoce el día exacto de nacimiento. */
export function edad(nacimiento: FechaWikidata, hasta: Date) {
  if (nacimiento.precision < 11) return undefined;
  const [a, m, d] = nacimiento.iso.split("-").map(Number);
  let anios = hasta.getUTCFullYear() - a;
  if (hasta.getUTCMonth() + 1 < m || (hasta.getUTCMonth() + 1 === m && hasta.getUTCDate() < d)) anios--;
  return anios;
}
