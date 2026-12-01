"use client";

import FormularioEnLinea from "@/app/components/ui/FormularioEnLinea";
import { CAMPOS_DEL_ADMIN } from "@/lib/dominio/camposDeFormulario";
import { ESTADO_UNIDAD, type EstadoDeUnidad } from "@/lib/dominio/unidadDeAlquiler";
import { cambiarEstadoDeUnidad } from "@/app/admin/inventario/acciones";

type PropiedadesDeControlDeEstadoDeUnidad = {
  unidadId: string;
  etiquetaDeLaUnidad: string;
  estadoActual: EstadoDeUnidad;
};

/** Ofrece el cambio contrario al estado físico actual: al taller o de vuelta al servicio. */
export default function ControlDeEstadoDeUnidad({
  unidadId,
  etiquetaDeLaUnidad,
  estadoActual,
}: PropiedadesDeControlDeEstadoDeUnidad) {
  const estaDisponible = estadoActual === ESTADO_UNIDAD.DISPONIBLE;
  const nuevoEstado = estaDisponible ? ESTADO_UNIDAD.EN_MANTENIMIENTO : ESTADO_UNIDAD.DISPONIBLE;
  const textoDelCambio = estaDisponible ? "Enviar a mantenimiento" : "Marcar disponible";

  return (
    <FormularioEnLinea
      accion={cambiarEstadoDeUnidad}
      textoDeEnvio={textoDelCambio}
      textoDeEnvioEnCurso="Guardando…"
      descripcionDelEnvio={`${textoDelCambio}: ${etiquetaDeLaUnidad}`}
    >
      <input type="hidden" name={CAMPOS_DEL_ADMIN.UNIDAD_ID} value={unidadId} />
      <input type="hidden" name={CAMPOS_DEL_ADMIN.NUEVO_ESTADO} value={nuevoEstado} />
    </FormularioEnLinea>
  );
}
