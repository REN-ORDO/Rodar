import EstadoVacio from "@/app/components/ui/EstadoVacio";
import EtiquetaDeEstadoDePedido from "@/app/components/ui/EtiquetaDeEstadoDePedido";
import TablaResponsiva, { type ColumnaDeTabla } from "@/app/components/ui/TablaResponsiva";
import type { PedidoDeAdmin } from "@/lib/dominio/administracion";
import { formatearFechaYHora, formatearPrecio } from "@/lib/dominio/formato";
import { identificadorCorto } from "@/lib/dominio/identificadores";

const COLUMNAS: ColumnaDeTabla<PedidoDeAdmin>[] = [
  {
    clave: "cliente",
    titulo: "Cliente",
    celda: ({ nombreDelCliente }) => nombreDelCliente,
  },
  {
    clave: "pedido",
    titulo: "Pedido",
    celda: ({ pedido }) => identificadorCorto(pedido.id),
  },
  {
    clave: "fecha",
    titulo: "Fecha",
    celda: ({ pedido }) => formatearFechaYHora(pedido.creadoEn),
  },
  {
    clave: "total",
    titulo: "Total",
    alinearALaDerecha: true,
    celda: ({ pedido }) => formatearPrecio(pedido.total),
  },
  {
    clave: "estado",
    titulo: "Estado",
    celda: ({ pedido }) => <EtiquetaDeEstadoDePedido estado={pedido.estado} />,
  },
];

/** Pedidos de compra, del más reciente al más antiguo. */
export default function TablaDePedidos({ pedidos }: { pedidos: PedidoDeAdmin[] }) {
  return (
    <TablaResponsiva
      descripcion="Pedidos de compra"
      columnas={COLUMNAS}
      filas={pedidos}
      obtenerClave={({ pedido }) => pedido.id}
      estadoVacio={
        <EstadoVacio
          titulo="Todavía no hay pedidos con ese estado"
          descripcion="Cuando alguien confirme una compra aparecerá aquí. Si filtraste por estado, prueba con otro."
        />
      }
    />
  );
}
