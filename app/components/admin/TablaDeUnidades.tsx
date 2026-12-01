import EstadoVacio from "@/app/components/ui/EstadoVacio";
import EtiquetaDeEstadoDeUnidad from "@/app/components/ui/EtiquetaDeEstadoDeUnidad";
import TablaResponsiva, { type ColumnaDeTabla } from "@/app/components/ui/TablaResponsiva";
import type { UnidadDeAdmin } from "@/lib/dominio/administracion";
import ControlDeEstadoDeUnidad from "./ControlDeEstadoDeUnidad";

const COLUMNAS: ColumnaDeTabla<UnidadDeAdmin>[] = [
  {
    clave: "unidad",
    titulo: "Bicicleta",
    celda: (unidad) => unidad.etiqueta,
  },
  {
    clave: "producto",
    titulo: "Modelo",
    celda: (unidad) => unidad.nombreDelProducto,
  },
  {
    clave: "estado",
    titulo: "Estado físico",
    celda: (unidad) => <EtiquetaDeEstadoDeUnidad estado={unidad.estado} />,
  },
  {
    clave: "accion",
    titulo: "Acción",
    celda: (unidad) => (
      <ControlDeEstadoDeUnidad unidadId={unidad.id} etiquetaDeLaUnidad={unidad.etiqueta} estadoActual={unidad.estado} />
    ),
  },
];

/** Bicicletas de alquiler con su estado físico (taller o servicio), aparte de si están reservadas. */
export default function TablaDeUnidades({ unidades }: { unidades: UnidadDeAdmin[] }) {
  return (
    <TablaResponsiva
      descripcion="Bicicletas de alquiler y su estado físico"
      columnas={COLUMNAS}
      filas={unidades}
      obtenerClave={(unidad) => unidad.id}
      estadoVacio={
        <EstadoVacio
          titulo="Ninguna bicicleta de alquiler coincide"
          descripcion="Cambia la búsqueda o quita los filtros para ver todas las unidades."
        />
      }
    />
  );
}
