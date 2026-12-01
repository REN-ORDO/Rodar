import type { ParametrosDeBusqueda } from "@/app/admin/parametrosDeBusqueda";
import { listarReservasParaAdmin } from "@/lib/datos/admin";
import type { ReservaDeAdmin } from "@/lib/dominio/administracion";
import { ESTADO_RESERVA, ETIQUETA_DE_ESTADO_DE_RESERVA, esEstadoDeReserva, type EstadoDeReserva } from "@/lib/dominio/reserva";
import { RUTAS } from "@/lib/dominio/rutas";
import ContenedorDeListadoAdmin from "./ContenedorDeListadoAdmin";
import type { OpcionDeEstado } from "./FiltroPorEstado";
import TablaDeReservas from "./TablaDeReservas";

const OPCIONES_DE_ESTADO: OpcionDeEstado[] = Object.values(ESTADO_RESERVA).map((estado) => ({
  valor: estado,
  etiqueta: ETIQUETA_DE_ESTADO_DE_RESERVA[estado],
}));

/** /admin/reservas: solo dice qué leer y qué tabla pintar; el resto lo hace ContenedorDeListadoAdmin. */
export default function ContenedorDeReservas({ parametros }: { parametros: ParametrosDeBusqueda }) {
  return (
    <ContenedorDeListadoAdmin<ReservaDeAdmin, EstadoDeReserva>
      parametros={parametros}
      esEstadoConocido={esEstadoDeReserva}
      opcionesDeEstado={OPCIONES_DE_ESTADO}
      listarFilas={listarReservasParaAdmin}
      renderizarTabla={(reservas) => <TablaDeReservas reservas={reservas} />}
      rutaSinFiltros={RUTAS.adminReservas}
      descripcionDelFiltro="Filtrar las reservas por estado"
      tituloDelError="No pudimos cargar las reservas"
      nombreEnSingular="reserva"
      nombreEnPlural="reservas"
    />
  );
}
