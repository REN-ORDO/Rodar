"use server";

import { redirect } from "next/navigation";
import { crearClienteDeServidor } from "@/lib/supabase/servidor";
import {
  respuestaDeCamposInvalidos,
  respuestaSiFaltaConfiguracion,
} from "@/app/components/autenticacion/respuestasDeAutenticacion";
import type { EstadoDeFormulario } from "@/app/components/ui/estadoDeFormulario";
import {
  MENSAJE_DE_CORREO_YA_REGISTRADO,
  hayErrores,
  rutaDeDestinoTrasAcceder,
  traducirErrorDeAutenticacion,
  validarRegistro,
} from "@/lib/dominio/autenticacion";
import { CAMPOS_DE_AUTENTICACION } from "@/lib/dominio/camposDeFormulario";
import { leerCampoDeTexto, leerCampoDeTextoExacto } from "@/lib/dominio/lectorDeFormularios";

const MENSAJE_DE_FALLA_INESPERADA = "No pudimos crear tu cuenta. Revisa tu conexión e inténtalo de nuevo.";

type ResultadoDeRegistro =
  | { tipo: "con_sesion" }
  | { tipo: "pendiente_de_confirmar" }
  | { tipo: "error"; mensaje: string };

/** Crea el usuario. El nombre viaja en los metadatos: el trigger de la base lo copia a perfiles. */
async function registrarUsuario(nombre: string, correo: string, contrasena: string): Promise<ResultadoDeRegistro> {
  try {
    const supabase = await crearClienteDeServidor();
    const { data, error } = await supabase.auth.signUp({
      email: correo,
      password: contrasena,
      // "nombre_completo" es la clave que lee el trigger de la base; no depende del name del campo del formulario.
      options: { data: { nombre_completo: nombre } },
    });

    if (error) return { tipo: "error", mensaje: traducirErrorDeAutenticacion(error.message) };

    // Si el correo ya tenía cuenta, Supabase responde "bien" pero sin identidades,
    // para no revelar qué correos existen. Aquí sí avisamos, porque la persona
    // necesita saber que debe iniciar sesión.
    const correoYaRegistrado = data.user?.identities?.length === 0;
    if (correoYaRegistrado) return { tipo: "error", mensaje: MENSAJE_DE_CORREO_YA_REGISTRADO };

    return data.session ? { tipo: "con_sesion" } : { tipo: "pendiente_de_confirmar" };
  } catch {
    return { tipo: "error", mensaje: MENSAJE_DE_FALLA_INESPERADA };
  }
}

/** Valida, crea la cuenta y, si Supabase abre sesión de inmediato, lleva a la ruta pedida. */
export async function registrarse(
  _estadoAnterior: EstadoDeFormulario,
  datos: FormData,
): Promise<EstadoDeFormulario> {
  const nombre = leerCampoDeTexto(datos, CAMPOS_DE_AUTENTICACION.NOMBRE_COMPLETO);
  const correo = leerCampoDeTexto(datos, CAMPOS_DE_AUTENTICACION.CORREO);
  // La contraseña se lee sin recortar: puede llevar espacios a propósito.
  const contrasena = leerCampoDeTextoExacto(datos, CAMPOS_DE_AUTENTICACION.CONTRASENA);
  const siguiente = leerCampoDeTexto(datos, CAMPOS_DE_AUTENTICACION.SIGUIENTE);

  const errores = validarRegistro(nombre, correo, contrasena);
  if (hayErrores(errores)) return respuestaDeCamposInvalidos(errores);

  const faltaConfiguracion = respuestaSiFaltaConfiguracion();
  if (faltaConfiguracion) return faltaConfiguracion;

  const resultado = await registrarUsuario(nombre, correo, contrasena);
  if (resultado.tipo === "error") return { resultado: "error", mensaje: resultado.mensaje };

  if (resultado.tipo === "pendiente_de_confirmar") {
    return {
      resultado: "exito",
      mensaje: `Te enviamos un mensaje a ${correo}. Pulsa el enlace para confirmar tu cuenta y luego inicia sesión.`,
    };
  }

  redirect(rutaDeDestinoTrasAcceder(siguiente));
}
