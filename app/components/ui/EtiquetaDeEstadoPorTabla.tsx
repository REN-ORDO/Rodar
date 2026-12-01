import type { ReactNode } from "react";
import EtiquetaDeEstado from "./EtiquetaDeEstado";
import type { Tono } from "./tonos";

type PropiedadesDeEtiquetaDeEstadoPorTabla<Estado extends string> = {
  estado: Estado;
  /** Color e icono de cada estado: así ninguno se queda sin tono. */
  tonoPorEstado: Record<Estado, Tono>;
  /** Texto que ve la persona para cada estado. */
  etiquetaPorEstado: Record<Estado, ReactNode>;
};

/**
 * Píldora para cualquier estado de dominio (reserva, pedido, unidad...). Cada
 * dominio solo aporta sus dos tablas; EtiquetaDeEstadoDeReserva y compañía son
 * envolturas de una línea sobre esta.
 */
export default function EtiquetaDeEstadoPorTabla<Estado extends string>({
  estado,
  tonoPorEstado,
  etiquetaPorEstado,
}: PropiedadesDeEtiquetaDeEstadoPorTabla<Estado>) {
  return <EtiquetaDeEstado tono={tonoPorEstado[estado]}>{etiquetaPorEstado[estado]}</EtiquetaDeEstado>;
}
