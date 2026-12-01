import "server-only";
import { crearClienteDeServidor } from "@/lib/supabase/servidor";
import { esAdministrador } from "@/lib/dominio/perfil";
import { MENSAJE_DE_ERROR_DE_ADMIN_DESCONOCIDO, traducirErrorDeAdmin } from "@/lib/dominio/erroresDeAdmin";
import { obtenerPerfilActual } from "./sesion";

/**
 * Escrituras del panel. Cada Server Action de /admin pasa por aquí:
 *   1. vuelve a comprobar el rol en el servidor (una Server Action es un
 *      endpoint público: no basta con que la página estuviera protegida),
 *   2. llama a la función SQL, que comprueba el rol OTRA vez con es_administrador(),
 *   3. traduce el error de la base a texto para la persona.
 */

export type ResultadoDeOperacionDeAdmin = { fueExitosa: true } | { fueExitosa: false; mensajeDeError: string };

type FuncionDeAdmin =
  | "admin_cambiar_estado_de_reserva"
  | "admin_cambiar_estado_de_unidad"
  | "admin_cambiar_existencias"
  | "admin_cambiar_publicacion"
  | "admin_cambiar_rol";

const MENSAJE_SIN_PERMISO = traducirErrorDeAdmin("sin_permiso");

export async function llamarFuncionDeAdmin(
  funcion: FuncionDeAdmin,
  parametros: Record<string, string | number | boolean>,
): Promise<ResultadoDeOperacionDeAdmin> {
  try {
    const perfil = await obtenerPerfilActual();
    if (!esAdministrador(perfil)) return { fueExitosa: false, mensajeDeError: MENSAJE_SIN_PERMISO };

    const supabase = await crearClienteDeServidor();
    const { error } = await supabase.rpc(funcion, parametros);
    if (error) return { fueExitosa: false, mensajeDeError: traducirErrorDeAdmin(error.message) };

    return { fueExitosa: true };
  } catch {
    // Falta configuración o la red falló (también al leer el perfil, que lanza si la base falla):
    // nunca se muestra el error técnico ni se confunde un corte con "sin permiso".
    return { fueExitosa: false, mensajeDeError: MENSAJE_DE_ERROR_DE_ADMIN_DESCONOCIDO };
  }
}
