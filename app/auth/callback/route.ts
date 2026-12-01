import { NextResponse, type NextRequest } from "next/server";
import { CAMPOS_DE_AUTENTICACION } from "@/lib/dominio/camposDeFormulario";
import { RUTAS, rutaSeguraODefecto } from "@/lib/dominio/rutas";
import { crearClienteDeServidor } from "@/lib/supabase/servidor";

/**
 * Aquí vuelve la persona después de elegir su cuenta de Google. Llega con un
 * código de un solo uso que se cambia por la sesión (queda en las cookies).
 * Si algo falla, o la persona canceló, vuelve al inicio de sesión.
 */
export async function GET(peticion: NextRequest) {
  const { searchParams, origin } = peticion.nextUrl;
  const codigo = searchParams.get("code");
  // El destino viene de la URL: solo se acepta una ruta interna (evita redirigir a otro sitio).
  const destino = rutaSeguraODefecto(searchParams.get(CAMPOS_DE_AUTENTICACION.SIGUIENTE));

  if (codigo) {
    const supabase = await crearClienteDeServidor();
    const { error } = await supabase.auth.exchangeCodeForSession(codigo);
    if (!error) return NextResponse.redirect(new URL(destino, origin));
  }

  return NextResponse.redirect(new URL(RUTAS.inicioDeSesion, origin));
}
