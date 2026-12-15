import { normalizar } from "../conectores/deezer";
import type { Equipo } from "../conectores/wikidata";

// Palabras que cambian entre fuentes sin cambiar el equipo: "Inter de Miami" = "Inter Miami CF".
const RELLENO = new Set(["de", "del", "la", "el", "los", "las", "the", "fc", "cf", "f", "c", "club", "football", "futbol", "team", "sc", "ac"]);
const palabras = (n: string) => normalizar(n).split(" ").filter((p) => p && !RELLENO.has(p));

/** Mismo equipo si todas las palabras importantes del nombre más corto están en el otro. */
export function mismoEquipo(a: string, b: string) {
  const [corto, largo] = [palabras(a), palabras(b)].sort((x, y) => x.length - y.length);
  return corto.length > 0 && corto.every((p) => largo.includes(p));
}

/**
 * Wikidata a veces no registra que alguien dejó un equipo. Solo se escribe "hoy" en el equipo
 * que TheSportsDB confirma como actual; los demás sin fecha de salida quedan como "desde …".
 * Si Wikidata todavía no tiene el equipo actual, se agrega al final.
 */
export function equiposConcordantes(equipos: Equipo[], actual?: string): { nombre: string; periodo?: string }[] {
  const esActual = (n: string) => Boolean(actual) && mismoEquipo(n, actual!);
  const lista = equipos.map((e) => {
    let periodo: string | undefined;
    if (e.desde && e.hasta) periodo = e.desde === e.hasta ? String(e.desde) : `${e.desde}–${e.hasta}`;
    else if (e.desde) periodo = esActual(e.nombre) ? `${e.desde}–hoy` : `desde ${e.desde}`;
    else if (e.hasta) periodo = `hasta ${e.hasta}`;
    else if (esActual(e.nombre)) periodo = "actual";
    return { nombre: e.nombre, periodo };
  });
  if (actual && !equipos.some((e) => esActual(e.nombre))) lista.push({ nombre: actual, periodo: "actual" });
  return lista;
}
