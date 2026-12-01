"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { respuestaSiFaltaConfiguracion } from "@/app/components/autenticacion/respuestasDeAutenticacion";
import type { EstadoDeFormulario } from "@/app/components/ui/estadoDeFormulario";
import { rutaDeDestinoTrasAcceder } from "@/lib/dominio/autenticacion";
import { CAMPOS_DE_AUTENTICACION } from "@/lib/dominio/camposDeFormulario";
import { leerCampoDeTexto } from "@/lib/dominio/lectorDeFormularios";
import { RUTAS } from "@/lib/dominio/rutas";
import { crearClienteDeServidor } from "@/lib/supabase/servidor";

const MENSAJE_DE_FALLA_CON_GOOGLE = "No pudimos conectar con Google. Inténtalo de nuevo en un momento.";

/** El sitio desde el que se hizo la petición (http://localhost:3000, https://rodar.vercel.app...). */
async function leerOrigenDeLaPeticion(): Promise<string> {
  const cabeceras = await headers();
  const origen = cabeceras.get("origin");
  if (origen) return origen;

  const protocolo = cabeceras.get("x-forwarded-proto") ?? "http";
  return `${protocolo}://${cabeceras.get("host")}`;
}

/**
 * Pide a Supabase la dirección de acceso de Google y manda allí a la persona.
 * Al terminar, Google la devuelve a /auth/callback, que crea la sesión.
 */
export async function iniciarConGoogle(
  _estadoAnterior: EstadoDeFormulario,
  datos: FormData,
): Promise<EstadoDeFormulario> {
  const siguiente = rutaDeDestinoTrasAcceder(leerCampoDeTexto(datos, CAMPOS_DE_AUTENTICACION.SIGUIENTE));

  const faltaConfiguracion = respuestaSiFaltaConfiguracion();
  if (faltaConfiguracion) return faltaConfiguracion;

  // redirect() funciona lanzando una excepción especial: por eso va FUERA del try.
  let direccionDeGoogle: string | null = null;
  try {
    const origen = await leerOrigenDeLaPeticion();
    const supabase = await crearClienteDeServidor();
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${origen}${RUTAS.retornoDeGoogle}?${CAMPOS_DE_AUTENTICACION.SIGUIENTE}=${encodeURIComponent(siguiente)}`,
      },
    });
    if (!error) direccionDeGoogle = data.url;
  } catch {
    direccionDeGoogle = null;
  }

  if (!direccionDeGoogle) return { resultado: "error", mensaje: MENSAJE_DE_FALLA_CON_GOOGLE };
  redirect(direccionDeGoogle);
}
