import { ETIQUETA_DE_ESTADO_DE_PEDIDO, type EstadoDePedido } from "@/lib/dominio/pedido";
import EtiquetaDeEstadoPorTabla from "./EtiquetaDeEstadoPorTabla";
import type { Tono } from "./tonos";

const TONO_POR_ESTADO: Record<EstadoDePedido, Tono> = {
  confirmado: "exito",
  cancelado: "error",
};

/** Estado de un pedido con el mismo aspecto en cuenta, detalle y admin. */
export default function EtiquetaDeEstadoDePedido({ estado }: { estado: EstadoDePedido }) {
  return (
    <EtiquetaDeEstadoPorTabla
      estado={estado}
      tonoPorEstado={TONO_POR_ESTADO}
      etiquetaPorEstado={ETIQUETA_DE_ESTADO_DE_PEDIDO}
    />
  );
}
