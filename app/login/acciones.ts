"use server";

import { redirect } from "next/navigation";
import { crearClienteDeServidor } from "@/lib/supabase/servidor";
import {
  respuestaDeCamposInvalidos,
  respuestaSiFaltaConfiguracion,
} from "@/app/components/autenticacion/respuestasDeAutenticacion";
import type { EstadoDeFormulario } from "@/app/components/ui/estadoDeFormulario";
import {
  hayErrores,
  rutaDeDestinoTrasAcceder,
  traducirErrorDeAutenticacion,
  validarInicioDeSesion,
} from "@/lib/dominio/autenticacion";
import { CAMPOS_DE_AUTENTICACION } from "@/lib/dominio/camposDeFormulario";
import { leerCampoDeTexto, leerCampoDeTextoExacto } from "@/lib/dominio/lectorDeFormularios";

const MENSAJE_DE_FALLA_INESPERADA = "No pudimos iniciar sesión. Revisa tu conexión e inténtalo de nuevo.";

/** Valida, entra con Supabase Auth y lleva a la ruta pedida (o a /cuenta). */
export async function iniciarSesion(
  _estadoAnterior: EstadoDeFormulario,
  datos: FormData,
): Promise<EstadoDeFormulario> {
  const correo = leerCampoDeTexto(datos, CAMPOS_DE_AUTENTICACION.CORREO);
  // La contraseña se lee sin recortar: puede llevar espacios a propósito.
  const contrasena = leerCampoDeTextoExacto(datos, CAMPOS_DE_AUTENTICACION.CONTRASENA);
  const siguiente = leerCampoDeTexto(datos, CAMPOS_DE_AUTENTICACION.SIGUIENTE);

  const errores = validarInicioDeSesion(correo, contrasena);
  if (hayErrores(errores)) return respuestaDeCamposInvalidos(errores);

  const faltaConfiguracion = respuestaSiFaltaConfiguracion();
  if (faltaConfiguracion) return faltaConfiguracion;

  // redirect() funciona lanzando una excepción especial: por eso va FUERA del try.
  let mensajeDeError: string | null = null;
  try {
    const supabase = await crearClienteDeServidor();
    const { error } = await supabase.auth.signInWithPassword({ email: correo, password: contrasena });
    if (error) mensajeDeError = traducirErrorDeAutenticacion(error.message);
  } catch {
    mensajeDeError = MENSAJE_DE_FALLA_INESPERADA;
  }

  if (mensajeDeError) return { resultado: "error", mensaje: mensajeDeError };
  redirect(rutaDeDestinoTrasAcceder(siguiente));
}
