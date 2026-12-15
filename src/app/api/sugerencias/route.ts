import { NextResponse, type NextRequest } from "next/server";
import { buscarEstrellas } from "@/lib/datos";

// Sugerencias para el buscador mientras se escribe.
export async function GET(request: NextRequest) {
  // Ningún nombre necesita más de 100 letras; así un texto enorme no llega a Wikipedia.
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 100);
  if (q.length < 2) return NextResponse.json([]);
  try {
    // Mientras se escribe, buscar por el inicio del título; si no hay nada, por el texto de los artículos.
    let resultados = await buscarEstrellas(q, "titulo");
    if (resultados.length === 0) resultados = await buscarEstrellas(q, "pagina");
    return NextResponse.json(resultados.slice(0, 6));
  } catch {
    return NextResponse.json({ error: "Wikipedia no respondió" }, { status: 502 });
  }
}
