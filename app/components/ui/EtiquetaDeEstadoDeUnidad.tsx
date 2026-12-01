import { ETIQUETA_DE_ESTADO_DE_UNIDAD } from "@/lib/dominio/administracion";
import type { EstadoDeUnidad } from "@/lib/dominio/unidadDeAlquiler";
import EtiquetaDeEstadoPorTabla from "./EtiquetaDeEstadoPorTabla";
import type { Tono } from "./tonos";

const TONO_POR_ESTADO: Record<EstadoDeUnidad, Tono> = {
  disponible: "exito",
  en_mantenimiento: "aviso",
};

/** Estado FÍSICO de una bicicleta de alquiler (¿está en el taller?), distinto del estado de sus reservas. */
export default function EtiquetaDeEstadoDeUnidad({ estado }: { estado: EstadoDeUnidad }) {
  return (
    <EtiquetaDeEstadoPorTabla
      estado={estado}
      tonoPorEstado={TONO_POR_ESTADO}
      etiquetaPorEstado={ETIQUETA_DE_ESTADO_DE_UNIDAD}
    />
  );
}
