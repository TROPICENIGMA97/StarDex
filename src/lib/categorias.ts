export type Categoria = "musica" | "cine" | "deporte" | "literatura" | "ciencia" | "tecnologia" | "arte" | "otro";

export const CATEGORIAS: Record<Categoria, { nombre: string; emoji: string; color: string }> = {
  musica: { nombre: "Música", emoji: "🎵", color: "from-fuchsia-500 to-pink-500" },
  cine: { nombre: "Cine y TV", emoji: "🎬", color: "from-amber-400 to-orange-500" },
  deporte: { nombre: "Deporte", emoji: "⚽", color: "from-emerald-400 to-teal-500" },
  literatura: { nombre: "Literatura", emoji: "📚", color: "from-rose-400 to-red-500" },
  ciencia: { nombre: "Ciencia", emoji: "🔬", color: "from-sky-400 to-cyan-500" },
  tecnologia: { nombre: "Tecnología", emoji: "💻", color: "from-indigo-400 to-violet-500" },
  arte: { nombre: "Arte y cultura", emoji: "🎨", color: "from-lime-400 to-green-500" },
  otro: { nombre: "Personaje", emoji: "⭐", color: "from-slate-400 to-slate-500" },
};

// Palabras que aparecen en la descripción corta de Wikipedia ("futbolista argentino", "escritora mexicana"…)
const PISTAS: [Categoria, RegExp][] = [
  ["musica", /cantante|cantautor|m[uú]sic|compositor|rapero|pianista|guitarrista|banda|grupo musical|dj\b/],
  ["deporte", /futbol|tenista|deportista|atleta|beisbol|basquet|baloncest|boxeador|piloto|nadador|ciclista|jugador|luchador|golfista|gimnasta/],
  ["cine", /actor|actriz|director|cineasta|productor|guionista|comediante|presentador/],
  ["literatura", /escritor|novelista|poeta|poetisa|ensayista|dramaturgo|cuentista/],
  ["ciencia", /cient[ií]fic|f[ií]sic|qu[ií]mic|bi[oó]log|matem[aá]tic|investigador|astr[oó]nom|m[eé]dic|ge[oó]log|naturalista/],
  ["tecnologia", /programador|inform[aá]tic|computaci[oó]n|ingenier|inventor|empresari[oa] (de )?tecnolog|desarrollador/],
  ["arte", /pintor|escultor|artista|fot[oó]graf|arquitect|dise[nñ]ador|bailar[ií]n|core[oó]graf/],
];

/** Adivina la categoría. Si Deezer encontró al artista, es música. */
export function inferirCategoria(descripcion: string | undefined, esMusico: boolean): Categoria {
  if (esMusico) return "musica";
  const texto = (descripcion ?? "").toLowerCase();
  for (const [categoria, patron] of PISTAS) if (patron.test(texto)) return categoria;
  return "otro";
}
