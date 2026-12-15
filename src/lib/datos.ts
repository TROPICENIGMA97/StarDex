import "server-only";
import { cacheLife } from "next/cache";
import * as deezer from "@/conectores/deezer";
import * as wikipedia from "@/conectores/wikipedia";
import { clienteAdmin } from "@/lib/supabase/servidor";
import type { Categoria } from "@/lib/categorias";

// Capa de datos: guarda en caché las respuestas de las APIs para no pedirlas en cada visita.

export async function buscarEstrellas(consulta: string, modo: "titulo" | "pagina" | "ambos" = "ambos") {
  "use cache";
  cacheLife("hours");
  return wikipedia.buscar(consulta, { modo });
}

export async function perfilEstrella(slug: string) {
  "use cache";
  cacheLife("days");
  return wikipedia.obtenerPerfil(slug);
}

export async function musicaDe(nombre: string) {
  "use cache";
  cacheLife("days");
  try {
    return await deezer.obtenerArtistaMusical(nombre);
  } catch {
    return null; // Si Deezer falla, el perfil se muestra sin música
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
