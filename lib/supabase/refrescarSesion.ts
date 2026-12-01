import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { leerConfiguracionDeSupabase } from "./configuracion";

/**
 * Refresca la sesión de Supabase en cada petición (lo llama proxy.ts).
 *
 * Por qué hace falta: el token de acceso caduca. Los Server Components no
 * pueden escribir cookies, así que alguien debe renovarlo antes de que la
 * página se renderice. Aquí se renueva y se copia en la petición (para que la
 * página ya vea el token nuevo) y en la respuesta (para que el navegador lo guarde).
 *
 * No decide permisos: la protección de /cuenta y /admin vive en
 * lib/datos/sesion.ts (exigirUsuario / exigirAdministrador).
 */
export async function refrescarSesion(peticion: NextRequest) {
  const configuracion = leerConfiguracionDeSupabase();
  if (!configuracion) return NextResponse.next({ request: peticion });

  let respuesta = NextResponse.next({ request: peticion });

  const supabase = createServerClient(configuracion.url, configuracion.clavePublicable, {
    cookies: {
      getAll() {
        return peticion.cookies.getAll();
      },
      setAll(cookiesParaGuardar, cabecerasDeCache) {
        cookiesParaGuardar.forEach(({ name, value }) => peticion.cookies.set(name, value));
        respuesta = NextResponse.next({ request: peticion });
        cookiesParaGuardar.forEach(({ name, value, options }) =>
          respuesta.cookies.set(name, value, options),
        );
        Object.entries(cabecerasDeCache).forEach(([nombre, valor]) =>
          respuesta.headers.set(nombre, valor),
        );
      },
    },
  });

  // getClaims valida la firma del token y lo renueva si caducó.
  await supabase.auth.getClaims();

  return respuesta;
}
