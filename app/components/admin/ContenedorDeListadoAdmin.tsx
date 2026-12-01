import type { ReactNode } from "react";
import type { ParametrosDeBusqueda } from "@/app/admin/parametrosDeBusqueda";
import { exigirAdministrador } from "@/lib/datos/sesion";
import { describirCantidadDeFilas } from "@/lib/dominio/administracion";
import { CAMPOS_DEL_ADMIN } from "@/lib/dominio/camposDeFormulario";
import { tomarPrimerValor } from "@/lib/dominio/lectorDeFormularios";
import { cargarOMostrarErrorDeAdmin } from "./cargarOMostrarErrorDeAdmin";
import FiltroPorEstado, { type OpcionDeEstado } from "./FiltroPorEstado";

type PropiedadesDeContenedorDeListadoAdmin<Fila, Estado extends string> = {
  parametros: ParametrosDeBusqueda;
  /** Guarda que reconoce el texto de `?estado=` de la dirección; lo desconocido se ignora y se muestra todo. */
  esEstadoConocido: (texto: string | undefined) => texto is Estado;
  opcionesDeEstado: OpcionDeEstado[];
  /** Lee las filas, ya filtradas por estado si hay uno. */
  listarFilas: (estado: Estado | undefined) => Promise<Fila[]>;
  /** Pinta la tabla del listado. */
  renderizarTabla: (filas: Fila[]) => ReactNode;
  rutaSinFiltros: string;
  /** Lo que anuncia el formulario de filtros: "Filtrar las reservas por estado". */
  descripcionDelFiltro: string;
  /** Título del error si la lectura falla: "No pudimos cargar las reservas". */
  tituloDelError: string;
  /** Para el resumen de cantidad: "reserva" / "reservas". */
  nombreEnSingular: string;
  nombreEnPlural: string;
};

/**
 * Contenedor genérico de un listado del panel filtrable por estado (ventas y
 * reservas son idénticos salvo por los datos y la tabla). Comprueba el rol, lee
 * el filtro de la dirección, trae las filas y pinta filtro + resumen + tabla.
 */
export default async function ContenedorDeListadoAdmin<Fila, Estado extends string>({
  parametros,
  esEstadoConocido,
  opcionesDeEstado,
  listarFilas,
  renderizarTabla,
  rutaSinFiltros,
  descripcionDelFiltro,
  tituloDelError,
  nombreEnSingular,
  nombreEnPlural,
}: PropiedadesDeContenedorDeListadoAdmin<Fila, Estado>) {
  // Cada contenedor vuelve a exigir el rol aunque ProteccionDeAdmin ya protege el layout:
  // defensa en profundidad, porque un contenedor puede reutilizarse en otra página
  // y no debe depender de que alguien más haya comprobado el acceso.
  await exigirAdministrador();

  const parametrosDeLaDireccion = await parametros;
  const textoDelEstado = tomarPrimerValor(parametrosDeLaDireccion[CAMPOS_DEL_ADMIN.ESTADO]);
  const estado = esEstadoConocido(textoDelEstado) ? textoDelEstado : undefined;

  const carga = await cargarOMostrarErrorDeAdmin(() => listarFilas(estado), tituloDelError);
  if (!carga.ok) return carga.vistaDeError;
  const filas = carga.valor;

  return (
    <>
      <FiltroPorEstado
        descripcion={descripcionDelFiltro}
        rutaSinFiltros={rutaSinFiltros}
        opciones={opcionesDeEstado}
        estadoSeleccionado={estado ?? ""}
      />
      <p role="status" className="mb-4 text-sm text-asfalto">
        {describirCantidadDeFilas(filas.length, nombreEnSingular, nombreEnPlural)}
      </p>
      {renderizarTabla(filas)}
    </>
  );
}
