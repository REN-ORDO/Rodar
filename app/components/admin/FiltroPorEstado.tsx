import CampoDeSeleccion from "@/app/components/ui/CampoDeSeleccion";
import { CAMPOS_DEL_ADMIN } from "@/lib/dominio/camposDeFormulario";
import FiltrosDeListado from "./FiltrosDeListado";

export type OpcionDeEstado = {
  valor: string;
  etiqueta: string;
};

type PropiedadesDeFiltroPorEstado = {
  descripcion: string;
  rutaSinFiltros: string;
  opciones: OpcionDeEstado[];
  /** Valor elegido ahora; "" significa "todos". */
  estadoSeleccionado: string;
};

/** Filtro de un listado por su estado (pedidos y reservas lo usan igual). */
export default function FiltroPorEstado({
  descripcion,
  rutaSinFiltros,
  opciones,
  estadoSeleccionado,
}: PropiedadesDeFiltroPorEstado) {
  return (
    <FiltrosDeListado descripcion={descripcion} rutaSinFiltros={rutaSinFiltros}>
      <div className="min-w-48 flex-1 sm:max-w-xs">
        <CampoDeSeleccion etiqueta="Estado" name={CAMPOS_DEL_ADMIN.ESTADO} defaultValue={estadoSeleccionado}>
          <option value="">Todos los estados</option>
          {opciones.map((opcion) => (
            <option key={opcion.valor} value={opcion.valor}>
              {opcion.etiqueta}
            </option>
          ))}
        </CampoDeSeleccion>
      </div>
    </FiltrosDeListado>
  );
}
