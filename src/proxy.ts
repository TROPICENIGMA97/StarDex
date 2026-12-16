import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { crearLimitador, esRobot, reglaPara } from "@/lib/limite";
import { supabaseConfigurado, supabaseKey, supabaseUrl } from "@/lib/supabase/config";

const revisar = crearLimitador();

/** Frena la copia masiva: scripts sin navegador en la API y demasiadas solicitudes desde una misma IP. */
function frenarCopiaMasiva(request: NextRequest) {
  const ruta = request.nextUrl.pathname;
  const regla = reglaPara(ruta);
  if (!regla) return null;
  // Las precargas que hace Next al mostrar enlaces no son visitas: no cuentan para el límite.
  if (process.env.DEPURAR_LIMITE) console.log("limite", ruta, [...request.headers.keys()].join(","), request.nextUrl.search);
  if (request.headers.get("next-router-prefetch") || request.headers.get("purpose") === "prefetch") return null;
  if (ruta.startsWith("/api/") && esRobot(request.headers.get("user-agent"))) {
    return NextResponse.json({ error: "Acceso automatizado no permitido" }, { status: 403 });
  }
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "desconocida";
  const espera = revisar(`${regla.prefijo}|${ip}`, regla.regla);
  if (espera > 0) {
    return new NextResponse("Demasiadas solicitudes. Espera un momento e inténtalo de nuevo.", {
      status: 429,
      headers: { "Retry-After": String(espera), "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  return null;
}

// Renueva la sesión de Supabase en cada navegación para que no se cierre sola.
export async function proxy(request: NextRequest) {
  const frenado = frenarCopiaMasiva(request);
  if (frenado) return frenado;

  let respuesta = NextResponse.next({ request });
  if (!supabaseConfigurado) return respuesta;

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(lista, headers) {
        lista.forEach(({ name, value }) => request.cookies.set(name, value));
        respuesta = NextResponse.next({ request });
        lista.forEach(({ name, value, options }) => respuesta.cookies.set(name, value, options));
        Object.entries(headers ?? {}).forEach(([k, v]) => respuesta.headers.set(k, v));
      },
    },
  });
  await supabase.auth.getClaims();
  return respuesta;
}

export const config = {
  matcher: [
    {
      source: "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
      // Las precargas que hace Next al mostrar enlaces no son visitas: no pasan por aquí ni cuentan para el límite.
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
