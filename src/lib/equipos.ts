import { normalizar } from "../conectores/deezer";
import type { Equipo } from "../conectores/wikidata";

/**
 * Wikidata a veces no registra que alguien dejó un equipo. Si TheSportsDB sabe cuál es el equipo actual,
 * solo ese lleva "hoy", y se agrega al final si Wikidata todavía no lo tiene.
 */
export function equiposConcordantes(equipos: Equipo[], actual?: string): { nombre: string; periodo?: string }[] {
  const clave = (n: string) => normalizar(n).split(" ").slice(0, 2).join(" ");
  const esActual = (n: string) => Boolean(actual) && (clave(n).includes(clave(actual!)) || clave(actual!).includes(clave(n)));
  const lista = equipos.map((e) => {
    let periodo: string | undefined;
    if (e.desde && e.hasta) periodo = e.desde === e.hasta ? String(e.desde) : `${e.desde}–${e.hasta}`;
    else if (e.desde) periodo = !actual || esActual(e.nombre) ? `${e.desde}–hoy` : `desde ${e.desde}`;
    else if (e.hasta) periodo = `hasta ${e.hasta}`;
    return { nombre: e.nombre, periodo };
  });
  if (actual && !equipos.some((e) => esActual(e.nombre))) lista.push({ nombre: actual, periodo: "actual" });
  return lista;
}
