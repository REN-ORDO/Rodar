import type { EstadoDeFormulario } from "@/app/components/ui/estadoDeFormulario";
import type { ResultadoDeOperacionDeAdmin } from "@/lib/datos/operacionesDeAdmin";

/** Convierte el resultado de una operación del panel en lo que espera <FormularioEnLinea>. */
export function aEstadoDeFormulario(
  resultado: ResultadoDeOperacionDeAdmin,
  mensajeDeExito: string,
): EstadoDeFormulario {
  if (!resultado.fueExitosa) return estadoDeErrorDeFormulario(resultado.mensajeDeError);
  return { resultado: "exito", mensaje: mensajeDeExito };
}

export function estadoDeErrorDeFormulario(mensaje: string): EstadoDeFormulario {
  return { resultado: "error", mensaje };
}
