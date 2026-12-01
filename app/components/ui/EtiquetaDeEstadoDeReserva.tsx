import { ETIQUETA_DE_ESTADO_DE_RESERVA, type EstadoDeReserva } from "@/lib/dominio/reserva";
import EtiquetaDeEstadoPorTabla from "./EtiquetaDeEstadoPorTabla";
import type { Tono } from "./tonos";

const TONO_POR_ESTADO: Record<EstadoDeReserva, Tono> = {
  confirmada: "informacion",
  activa: "exito",
  completada: "neutro",
  cancelada: "error",
};

/** Estado de una reserva con el mismo aspecto en cuenta, detalle y admin. */
export default function EtiquetaDeEstadoDeReserva({ estado }: { estado: EstadoDeReserva }) {
  return (
    <EtiquetaDeEstadoPorTabla
      estado={estado}
      tonoPorEstado={TONO_POR_ESTADO}
      etiquetaPorEstado={ETIQUETA_DE_ESTADO_DE_RESERVA}
    />
  );
}
