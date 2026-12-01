import type { ReactNode } from "react";
import Boton from "@/app/components/ui/Boton";
import BotonEnlace from "@/app/components/ui/BotonEnlace";

type PropiedadesDeFiltrosDeListado = {
  /** Describe para qué filtra ("Buscar y filtrar el inventario"). */
  descripcion: string;
  /** Ruta de la lista sin parámetros: "Limpiar" vuelve ahí. */
  rutaSinFiltros: string;
  /** Los campos: <Campo name="busqueda" /> o <CampoDeSeleccion name="estado" />. */
  children: ReactNode;
};

/**
 * Formulario de filtros de un listado. Envía por GET: los filtros quedan en la
 * dirección, así la vista se puede recargar, compartir y volver atrás.
 */
export default function FiltrosDeListado({ descripcion, rutaSinFiltros, children }: PropiedadesDeFiltrosDeListado) {
  return (
    <form role="search" aria-label={descripcion} method="get" className="mb-8 flex flex-wrap items-end gap-3">
      {children}
      <Boton type="submit">Filtrar</Boton>
      <BotonEnlace href={rutaSinFiltros} variante="secundario">
        Limpiar filtros
      </BotonEnlace>
    </form>
  );
}
