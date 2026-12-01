import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { exigirConfiguracionDeSupabase } from "./configuracion";

/**
 * Cliente de Supabase para Server Components, Server Actions y Route Handlers.
 * Usa la sesión de quien hace la petición (cookies), así RLS sabe quién es.
 *
 * Se crea dentro de una función (no a nivel de módulo) para que el build no
 * falle cuando todavía no existen las variables de entorno. Una función que
 * lo use lee cookies(), por lo tanto debe ejecutarse dentro de <Suspense>.
 */
export async function crearClienteDeServidor() {
  const { url, clavePublicable } = exigirConfiguracionDeSupabase();
  const almacenDeCookies = await cookies();

  return createServerClient(url, clavePublicable, {
    cookies: {
      getAll() {
        return almacenDeCookies.getAll();
      },
      setAll(cookiesParaGuardar) {
        try {
          cookiesParaGuardar.forEach(({ name, value, options }) =>
            almacenDeCookies.set(name, value, options),
          );
        } catch {
          // Un Server Component no puede escribir cookies. No importa: el proxy
          // (proxy.ts) ya refresca la sesión en cada petición.
        }
      },
    },
  });
}
