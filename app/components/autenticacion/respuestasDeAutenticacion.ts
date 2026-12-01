import { leerConfiguracionDeSupabase } from "@/lib/supabase/configuracion";
import type { EstadoDeFormulario } from "@/app/components/ui/estadoDeFormulario";
import { MENSAJE_SIN_CONFIGURACION, type ErroresPorCampo } from "@/lib/dominio/autenticacion";
import { MENSAJE_DE_REVISAR_CAMPOS } from "@/lib/dominio/copys";

/**
 * Respuestas que las Server Actions de login, registro y cuenta devuelven igual.
 * Viven fuera de los archivos "use server" porque estos solo pueden exportar
 * Server Actions.
 */

/** El mensaje general más el error de cada campo, que el formulario pinta debajo de él. */
export function respuestaDeCamposInvalidos(
  errores: ErroresPorCampo,
  mensaje: string = MENSAJE_DE_REVISAR_CAMPOS,
): EstadoDeFormulario {
  return { resultado: "error", mensaje, errores };
}

/**
 * Sin las variables de Supabase no hay a dónde enviar nada. Devuelve la
 * respuesta de error, o null si el servicio está configurado y se puede seguir.
 */
export function respuestaSiFaltaConfiguracion(): EstadoDeFormulario | null {
  if (leerConfiguracionDeSupabase()) return null;
  return { resultado: "error", mensaje: MENSAJE_SIN_CONFIGURACION };
}
