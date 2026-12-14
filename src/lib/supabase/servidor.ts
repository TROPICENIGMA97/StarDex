import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { supabaseConfigurado, supabaseKey, supabaseUrl } from "./config";

/** Cliente con la sesión del usuario (lee cookies: usar dentro de <Suspense>). */
export async function clienteServidor() {
  if (!supabaseConfigurado) return null;
  const almacen = await cookies();
  return createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll: () => almacen.getAll(),
      setAll(lista) {
        try {
          lista.forEach(({ name, value, options }) => almacen.set(name, value, options));
        } catch {
          // En Server Components no se pueden escribir cookies; el proxy las renueva.
        }
      },
    },
  });
}

/** Cliente con permisos de servidor para guardar estrellas. Nunca llega al navegador. */
export function clienteAdmin() {
  const llave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !llave) return null;
  return createClient(supabaseUrl, llave, { auth: { persistSession: false } });
}
