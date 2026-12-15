import { NextResponse, type NextRequest } from "next/server";
import { clienteServidor } from "@/lib/supabase/servidor";

export async function POST(request: NextRequest) {
  const supabase = await clienteServidor();
  await supabase?.auth.signOut();
  return NextResponse.redirect(new URL("/", request.url), { status: 303 });
}

// Abrir /auth/salir en el navegador no cierra la sesión (eso solo lo hace el botón); lleva al inicio.
export function GET(request: NextRequest) {
  return NextResponse.redirect(new URL("/", request.url));
}
