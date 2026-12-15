import { normalizar } from "./deezer";
import { ErrorConector, type Fetcher } from "./tipos";

// TheSportsDB: base de datos deportiva comunitaria con API pública.
// La llave "123" es la gratuita: unas 30 peticiones por minuto, por eso todo se guarda en caché.

const API = "https://www.thesportsdb.com/api/v1/json/123";

export interface Deportista {
  id: string;
  nombre: string;
  deporte?: string;
  equipo?: string;
  posicion?: string;
  bio?: string;
  /** Idioma de la biografía: casi siempre español; si no hay, inglés. */
  idiomaBio?: "es" | "en";
  enlace: string;
}

const DEPORTES: Record<string, string> = {
  Soccer: "Fútbol",
  Tennis: "Tenis",
  Motorsport: "Automovilismo",
  Athletics: "Atletismo",
  Basketball: "Baloncesto",
  Baseball: "Béisbol",
  Golf: "Golf",
  Boxing: "Boxeo",
  Fighting: "Artes marciales mixtas",
  "American Football": "Fútbol americano",
  "Ice Hockey": "Hockey sobre hielo",
  Cycling: "Ciclismo",
  Swimming: "Natación",
  Volleyball: "Voleibol",
  Rugby: "Rugby",
  Cricket: "Críquet",
};

interface JugadorCrudo {
  idPlayer: string;
  strPlayer: string;
  dateBorn?: string | null;
  strSport?: string | null;
  strTeam?: string | null;
  strPosition?: string | null;
  strDescriptionES?: string | null;
  strDescriptionEN?: string | null;
}

async function pedir<T>(ruta: string, fetcher: Fetcher): Promise<T> {
  const res = await fetcher(`${API}${ruta}`);
  if (!res.ok) throw new ErrorConector("TheSportsDB", res.status);
  return (await res.json()) as T;
}

/** Equipos que TheSportsDB marca como "_Retired Tennis", "_Free Agent", etc. no son equipos reales. */
const equipoReal = (e?: string | null) => (e && !e.startsWith("_") ? e : undefined);

/** Párrafos limpios: TheSportsDB usa saltos de Windows y a veces líneas vacías repetidas. */
const limpiarBio = (t?: string | null) => t?.replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n").trim() || undefined;

/**
 * Busca al deportista y confirma que es la misma persona.
 * Con fecha de nacimiento (de Wikidata) debe coincidir exacta; sin ella, el nombre debe ser idéntico y único.
 */
export async function buscarDeportista(
  nombre: string,
  { nacimiento, fetcher = fetch as Fetcher }: { nacimiento?: string; fetcher?: Fetcher } = {},
): Promise<Deportista | null> {
  const limpio = nombre.replace(/\s*\(.*\)\s*$/, "").trim();
  if (!limpio) return null;
  const busqueda = await pedir<{ player: JugadorCrudo[] | null }>(
    `/searchplayers.php?p=${encodeURIComponent(limpio.replace(/ /g, "_"))}`,
    fetcher,
  );
  const candidatos = busqueda.player ?? [];
  const objetivo = normalizar(limpio);
  const mismoNombre = candidatos.filter((p) => normalizar(p.strPlayer) === objetivo);
  const elegido = nacimiento
    ? candidatos.find((p) => p.dateBorn === nacimiento)
    : mismoNombre.length === 1
      ? mismoNombre[0]
      : undefined;
  if (!elegido) return null;

  // La búsqueda trae pocos campos; la ficha completa trae la biografía.
  const ficha = await pedir<{ players: JugadorCrudo[] | null }>(`/lookupplayer.php?id=${elegido.idPlayer}`, fetcher);
  const p = ficha.players?.[0] ?? elegido;
  return {
    id: p.idPlayer,
    nombre: p.strPlayer,
    deporte: p.strSport ? (DEPORTES[p.strSport] ?? p.strSport) : undefined,
    equipo: equipoReal(p.strTeam),
    posicion: p.strPosition || undefined,
    bio: limpiarBio(p.strDescriptionES) ?? limpiarBio(p.strDescriptionEN),
    idiomaBio: limpiarBio(p.strDescriptionES) ? "es" : limpiarBio(p.strDescriptionEN) ? "en" : undefined,
    enlace: `https://www.thesportsdb.com/player/${p.idPlayer}`,
  };
}
