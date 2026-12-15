export type Categoria = "musica" | "cine" | "deporte" | "literatura" | "ciencia" | "tecnologia" | "arte" | "otro";

export const CATEGORIAS: Record<Categoria, { nombre: string; color: string; lema: string }> = {
  musica: { nombre: "Música", color: "#ff8fc7", lema: "Voces y canciones que te acompañan" },
  cine: { nombre: "Cine y TV", color: "#ffc567", lema: "Historias contadas en pantalla" },
  deporte: { nombre: "Deporte", color: "#6fe3b8", lema: "Disciplina convertida en hazañas" },
  literatura: { nombre: "Literatura", color: "#ff9d7a", lema: "Mundos escritos página a página" },
  ciencia: { nombre: "Ciencia", color: "#7cc8ff", lema: "Preguntas que cambiaron lo que sabemos" },
  tecnologia: { nombre: "Tecnología", color: "#c98bff", lema: "Ideas que hoy usas sin notarlo" },
  arte: { nombre: "Arte y cultura", color: "#d4e86a", lema: "Miradas que se volvieron imágenes" },
  otro: { nombre: "Personaje", color: "#8a8fb8", lema: "" },
};

// Palabras que aparecen en la descripción corta de Wikipedia ("futbolista argentino", "escritora mexicana"…)
const PISTAS: [Categoria, RegExp][] = [
  ["musica", /cantante|cantautor|m[uú]sic|compositor|rapero|pianista|guitarrista|banda|grupo musical|dj\b/],
  ["deporte", /futbol|tenista|deportista|atleta|beisbol|basquet|baloncest|boxeador|piloto|nadador|ciclista|jugador|luchador|golfista|gimnasta|velocista|corredor|maratonista|saltador|lanzador|nadadora?|clavadista|judoka|karateka|taekwondoka|esgrimista|patinador|surfista|remero|jinete|halterista|ajedrecista|entrenador de f[uú]tbol|arquero|portero/],
  ["cine", /actor|actriz|director|cineasta|productor|guionista|comediante|presentador/],
  ["literatura", /escritor|novelista|poeta|poetisa|ensayista|dramaturg|cuentista|periodista|narrador|cronista/],
  ["ciencia", /cient[ií]fic|f[ií]sic|qu[ií]mic|bi[oó]log|matem[aá]tic|investigador|astr[oó]nom|m[eé]dic|ge[oó]log|naturalista|et[oó]log|primat[oó]log|antrop[oó]log|bot[aá]nic|zo[oó]log/],
  ["tecnologia", /programador|inform[aá]tic|computaci[oó]n|ingenier|inventor|empresari[oa] (de )?tecnolog|desarrollador/],
  ["arte", /pintor|escultor|artista|fot[oó]graf|arquitect|dise[nñ]ador|bailar[ií]n|core[oó]graf/],
];

/**
 * Adivina la categoría por la descripción de Wikipedia.
 * Que Deezer tenga un artista con el mismo nombre solo cuenta cuando la descripción no dice nada:
 * así un futbolista llamado igual que un cantante desconocido sigue siendo futbolista.
 */
export function inferirCategoria(descripcion: string | undefined, esMusico: boolean): Categoria {
  const texto = (descripcion ?? "").toLowerCase();
  // Gana la profesión que aparece primero: "pintora y escritora" es pintora antes que escritora.
  let mejor: { categoria: Categoria; posicion: number } | null = null;
  for (const [categoria, patron] of PISTAS) {
    const posicion = texto.search(patron);
    if (posicion >= 0 && (!mejor || posicion < mejor.posicion)) mejor = { categoria, posicion };
  }
  return mejor?.categoria ?? (esMusico ? "musica" : "otro");
}

/** Áreas donde es normal tener discografía (actores o artistas que también cantan). */
const PUEDEN_CANTAR: Categoria[] = ["musica", "cine", "arte", "otro"];

/** Fans mínimos en Deezer para creer que un homónimo es la misma persona cuando no es músico de profesión. */
export const FANS_MINIMOS = 10_000;

/** Decide si se muestra la música encontrada en Deezer para esta persona. */
export function mostrarMusica(base: Categoria, fans: number | undefined) {
  if (!PUEDEN_CANTAR.includes(base) || fans === undefined) return false;
  return base === "musica" || fans >= FANS_MINIMOS;
}

export function puedeTenerMusica(base: Categoria) {
  return PUEDEN_CANTAR.includes(base);
}
