"use server";

import { revalidatePath } from "next/cache";
import type { EstadoDeFormulario } from "@/app/components/ui/estadoDeFormulario";
import { llamarFuncionDeAdmin } from "@/lib/datos/operacionesDeAdmin";
import { CAMPOS_DEL_ADMIN } from "@/lib/dominio/camposDeFormulario";
import { esUnoDe } from "@/lib/dominio/estados";
import { esUuid } from "@/lib/dominio/identificadores";
import { leerCampoDeTexto } from "@/lib/dominio/lectorDeFormularios";
import { ESTADO_RESERVA } from "@/lib/dominio/reserva";
import { fallo, ok, type Resultado } from "@/lib/dominio/resultado";
import { RUTAS } from "@/lib/dominio/rutas";
import { aEstadoDeFormulario, estadoDeErrorDeFormulario } from "../resultadoDeAccion";

/** Entregar y recibir: los dos únicos destinos que el administrador puede pedir. */
const ESTADOS_QUE_SE_PUEDEN_PEDIR = [ESTADO_RESERVA.ACTIVA, ESTADO_RESERVA.COMPLETADA] as const;

type EstadoQueSePuedePedir = (typeof ESTADOS_QUE_SE_PUEDEN_PEDIR)[number];

const esEstadoQueSePuedePedir = esUnoDe(ESTADOS_QUE_SE_PUEDEN_PEDIR);

const MENSAJE_DE_EXITO_POR_ESTADO: Record<EstadoQueSePuedePedir, string> = {
  activa: "Entrega registrada: la reserva quedó en curso.",
  completada: "Recepción registrada: la reserva quedó completada y la bicicleta libre.",
};

type CambioDeEstadoDeReserva = { reservaId: string; nuevoEstado: EstadoQueSePuedePedir };

function validarCambioDeEstadoDeReserva(datos: FormData): Resultado<CambioDeEstadoDeReserva> {
  const reservaId = leerCampoDeTexto(datos, CAMPOS_DEL_ADMIN.RESERVA_ID);
  const nuevoEstado = leerCampoDeTexto(datos, CAMPOS_DEL_ADMIN.NUEVO_ESTADO);

  if (!esUuid(reservaId)) return fallo("No se reconoció la reserva. Recarga la página e inténtalo de nuevo.");
  if (!esEstadoQueSePuedePedir(nuevoEstado)) {
    return fallo("Solo se puede entregar o recibir una reserva. Recarga la página.");
  }

  return ok({ reservaId, nuevoEstado });
}

/** Delgada a propósito: valida, pide el cambio a la base (que decide si la transición es válida) y refresca. */
export async function cambiarEstadoDeReserva(
  _estadoAnterior: EstadoDeFormulario,
  datos: FormData,
): Promise<EstadoDeFormulario> {
  const validacion = validarCambioDeEstadoDeReserva(datos);
  if (!validacion.ok) return estadoDeErrorDeFormulario(validacion.mensaje);

  const { reservaId, nuevoEstado } = validacion.valor;
  const resultado = await llamarFuncionDeAdmin("admin_cambiar_estado_de_reserva", {
    p_reserva_id: reservaId,
    p_nuevo_estado: nuevoEstado,
  });

  // El panel (indicadores) y las listas cambian al entregar o recibir.
  if (resultado.fueExitosa) revalidatePath(RUTAS.admin, "layout");

  return aEstadoDeFormulario(resultado, MENSAJE_DE_EXITO_POR_ESTADO[nuevoEstado]);
}
