import { normalizar } from "./deezer";
import { ErrorConector, type Fetcher, conLimite } from "./tipos";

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

// Posiciones en español; las que solo repiten el deporte ("Tennis Player", "Driver") se omiten.
const POSICIONES: Record<string, string> = {
  Goalkeeper: "Portero",
  Defender: "Defensa",
  "Centre-Back": "Defensa central",
  "Left-Back": "Lateral izquierdo",
  "Right-Back": "Lateral derecho",
  Midfielder: "Centrocampista",
  "Defensive Midfield": "Mediocentro defensivo",
  "Central Midfield": "Mediocentro",
  "Attacking Midfield": "Mediapunta",
  "Left Winger": "Extremo izquierdo",
  "Right Winger": "Extremo derecho",
  Forward: "Delantero",
  "Centre-Forward": "Delantero centro",
  Striker: "Delantero",
  "Point Guard": "Base",
  "Shooting Guard": "Escolta",
  "Small Forward": "Alero",
  "Power Forward": "Ala-pívot",
  Center: "Pívot",
  Pitcher: "Lanzador",
  Catcher: "Receptor",
  Quarterback: "Mariscal de campo",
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
  const res = await fetcher(`${API}${ruta}`, conLimite());
  if (!res.ok) throw new ErrorConector("TheSportsDB", res.status);
  return (await res.json()) as T;
}

/** Equipos que TheSportsDB marca como "_Retired Tennis", "_Free Agent", etc. no son equipos reales. */
const equipoReal = (e?: string | null) => (e && !e.startsWith("_") ? e : undefined);

/**
 * Párrafos limpios: TheSportsDB usa saltos de Windows, líneas vacías repetidas
 * y a veces arrastra números de nota de Wikipedia ("desde 2005.11 Juega…").
 */
export const limpiarBio = (t?: string | null) =>
  t
    ?.replace(/\r\n?/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/([a-záéíóúñ)\d])\.(\d{1,3}(?:,\d{1,3})*)(?=\s+[A-ZÁÉÍÓÚÑ¿¡])/g, "$1.")
    .trim() || undefined;

/**
 * Elige la biografía que concuerda con el presente: si juega en un equipo,
 * debe mencionarlo (las traducciones a veces se quedan años atrás). Primero español, luego inglés.
 */
export function elegirBio(es?: string, en?: string, equipo?: string): { bio?: string; idioma?: "es" | "en" } {
  const clave = equipo ? normalizar(equipo).split(" ").slice(0, 2).join(" ") : undefined;
  const alDia = (t?: string) => Boolean(t) && (!clave || normalizar(t!).includes(clave));
  if (alDia(es)) return { bio: es, idioma: "es" };
  if (alDia(en)) return { bio: en, idioma: "en" };
  return {};
}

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
  const equipo = equipoReal(p.strTeam);
  const { bio, idioma } = elegirBio(limpiarBio(p.strDescriptionES), limpiarBio(p.strDescriptionEN), equipo);
  return {
    id: p.idPlayer,
    nombre: p.strPlayer,
    deporte: p.strSport ? (DEPORTES[p.strSport] ?? p.strSport) : undefined,
    equipo,
    posicion: p.strPosition ? POSICIONES[p.strPosition] : undefined,
    bio,
    idiomaBio: idioma,
    enlace: `https://www.thesportsdb.com/player/${p.idPlayer}`,
  };
}
