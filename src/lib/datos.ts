import "server-only";
import { cacheLife } from "next/cache";
import * as deezer from "@/conectores/deezer";
import * as thesportsdb from "@/conectores/thesportsdb";
import * as tmdb from "@/conectores/tmdb";
import * as youtube from "@/conectores/youtube";
import * as wikidata from "@/conectores/wikidata";
import * as wikipedia from "@/conectores/wikipedia";
import { clienteAdmin } from "@/lib/supabase/servidor";
import type { Categoria } from "@/lib/categorias";

// Capa de datos: guarda en caché las respuestas de las APIs para no pedirlas en cada visita.

/** Busca por nombre y deja solo a personas (no canciones, películas ni lugares). */
export async function buscarEstrellas(consulta: string, modo: "titulo" | "pagina" | "ambos" = "ambos") {
  "use cache";
  cacheLife("hours");
  const resultados = await wikipedia.buscar(consulta, { modo, limite: 20 });
  return (await wikipedia.soloPersonas(resultados)).slice(0, 12);
}

export async function perfilEstrella(slug: string) {
  "use cache";
  cacheLife("days");
  return wikipedia.obtenerPerfil(slug);
}

/** Música de Deezer: por el ID exacto que guarda Wikidata o, si no lo hay, por nombre. */
export async function musicaDe(nombre: string, deezerId?: string) {
  "use cache";
  cacheLife("days");
  try {
    return deezerId ? await deezer.obtenerArtistaPorId(deezerId) : await deezer.obtenerArtistaMusical(nombre);
  } catch {
    return null; // Si Deezer falla, el perfil se muestra sin música
  }
}

export async function datosWikidata(qid: string) {
  "use cache";
  cacheLife("days");
  try {
    return await wikidata.obtenerDatos(qid);
  } catch {
    return null; // Sin Wikidata el perfil se muestra igual, solo sin la ficha de datos
  }
}

export async function deportista(nombre: string, nacimiento?: string) {
  "use cache";
  cacheLife("days");
  try {
    return await thesportsdb.buscarDeportista(nombre, { nacimiento });
  } catch {
    return null; // La llave gratuita tiene un límite por minuto; si se agota, no se muestra la trayectoria
  }
}

export interface Tendencia {
  slug: string;
  nombre: string;
  descripcion: string | null;
  foto: string | null;
  categoria: Categoria;
  visitas: number;
}

export async function tendencias(limite = 8): Promise<Tendencia[]> {
  "use cache";
  cacheLife("minutes");
  const admin = clienteAdmin();
  if (!admin) return [];
  const { data } = await admin
    .from("estrellas")
    .select("slug, nombre, descripcion, foto, categoria, visitas")
    .order("visitas", { ascending: false })
    .limit(limite);
  return (data as Tendencia[] | null) ?? [];
}

export async function registrarVisita(e: {
  slug: string;
  nombre: string;
  descripcion?: string;
  foto?: string;
  categoria: Categoria;
  deezerId?: number;
}) {
  const admin = clienteAdmin();
  if (!admin) return;
  await admin.rpc("registrar_visita", {
    p_slug: e.slug,
    p_nombre: e.nombre,
    p_descripcion: e.descripcion ?? null,
    p_foto: e.foto ?? null,
    p_categoria: e.categoria,
    p_deezer_id: e.deezerId ?? null,
  });
}

// Los errores (cuota agotada, red caída) no se guardan en caché: así el siguiente visitante vuelve a intentarlo.

async function escenasGuardadas(tmdbId: string, actor?: string) {
  "use cache";
  cacheLife("days");
  return tmdb.escenasDeActor(tmdbId, { token: process.env.TMDB_TOKEN!, actor });
}

/** Escenas oficiales de las películas de un actor (TMDB). Sin TMDB_TOKEN no se muestra nada. */
export async function escenasDe(tmdbId: string, actor?: string) {
  if (!process.env.TMDB_TOKEN) return [];
  try {
    return await escenasGuardadas(tmdbId, actor);
  } catch {
    return [];
  }
}

async function jugadasGuardadas(nombre: string) {
  "use cache";
  cacheLife("days");
  return youtube.jugadasDe(nombre, { llave: process.env.YOUTUBE_API_KEY! });
}

/** Jugadas de un deportista (YouTube). Sin YOUTUBE_API_KEY no se muestra nada. */
export async function jugadasDe(nombre: string) {
  if (!process.env.YOUTUBE_API_KEY) return [];
  try {
    return await jugadasGuardadas(nombre);
  } catch {
    return []; // Cuota diaria agotada o llave inválida: el perfil se muestra sin jugadas
  }
}
