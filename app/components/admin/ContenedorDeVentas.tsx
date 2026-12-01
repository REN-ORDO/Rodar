import type { ParametrosDeBusqueda } from "@/app/admin/parametrosDeBusqueda";
import { listarPedidosParaAdmin } from "@/lib/datos/admin";
import type { PedidoDeAdmin } from "@/lib/dominio/administracion";
import { ESTADO_PEDIDO, ETIQUETA_DE_ESTADO_DE_PEDIDO, esEstadoDePedido, type EstadoDePedido } from "@/lib/dominio/pedido";
import { RUTAS } from "@/lib/dominio/rutas";
import ContenedorDeListadoAdmin from "./ContenedorDeListadoAdmin";
import type { OpcionDeEstado } from "./FiltroPorEstado";
import TablaDePedidos from "./TablaDePedidos";

const OPCIONES_DE_ESTADO: OpcionDeEstado[] = Object.values(ESTADO_PEDIDO).map((estado) => ({
  valor: estado,
  etiqueta: ETIQUETA_DE_ESTADO_DE_PEDIDO[estado],
}));

/** /admin/ventas: solo dice qué leer y qué tabla pintar; el resto lo hace ContenedorDeListadoAdmin. */
export default function ContenedorDeVentas({ parametros }: { parametros: ParametrosDeBusqueda }) {
  return (
    <ContenedorDeListadoAdmin<PedidoDeAdmin, EstadoDePedido>
      parametros={parametros}
      esEstadoConocido={esEstadoDePedido}
      opcionesDeEstado={OPCIONES_DE_ESTADO}
      listarFilas={listarPedidosParaAdmin}
      renderizarTabla={(pedidos) => <TablaDePedidos pedidos={pedidos} />}
      rutaSinFiltros={RUTAS.adminVentas}
      descripcionDelFiltro="Filtrar las ventas por estado"
      tituloDelError="No pudimos cargar las ventas"
      nombreEnSingular="pedido"
      nombreEnPlural="pedidos"
    />
  );
}
