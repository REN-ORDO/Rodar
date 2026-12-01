import BotonEnlace from "@/app/components/ui/BotonEnlace";
import EnlaceDeTexto from "@/app/components/ui/EnlaceDeTexto";
import EstadoVacio from "@/app/components/ui/EstadoVacio";
import EtiquetaDeEstadoDePedido from "@/app/components/ui/EtiquetaDeEstadoDePedido";
import TablaResponsiva, { type ColumnaDeTabla } from "@/app/components/ui/TablaResponsiva";
import { TITULO_DE_SIN_COMPRAS } from "@/lib/dominio/copys";
import { formatearFechaYHora, formatearPrecio } from "@/lib/dominio/formato";
import { identificadorCorto } from "@/lib/dominio/identificadores";
import type { ResumenDePedido } from "@/lib/dominio/pedidoDetallado";
import { RUTAS, rutaDePedido } from "@/lib/dominio/rutas";

const COLUMNAS: ColumnaDeTabla<ResumenDePedido>[] = [
  {
    clave: "pedido",
    titulo: "Pedido",
    celda: (pedido) => (
      <EnlaceDeTexto href={rutaDePedido(pedido.id)}>Pedido {identificadorCorto(pedido.id)}</EnlaceDeTexto>
    ),
  },
  { clave: "fecha", titulo: "Fecha", celda: (pedido) => formatearFechaYHora(pedido.creadoEn) },
  { clave: "total", titulo: "Total", celda: (pedido) => formatearPrecio(pedido.total), alinearALaDerecha: true },
  { clave: "estado", titulo: "Estado", celda: (pedido) => <EtiquetaDeEstadoDePedido estado={pedido.estado} /> },
];

/** Tabla de "Mis pedidos" con estado vacío que invita a comprar. Presentacional. */
export default function ListaDePedidos({ pedidos }: { pedidos: ResumenDePedido[] }) {
  return (
    <TablaResponsiva
      descripcion="Mis pedidos"
      columnas={COLUMNAS}
      filas={pedidos}
      obtenerClave={(pedido) => pedido.id}
      estadoVacio={
        <EstadoVacio
          titulo={TITULO_DE_SIN_COMPRAS}
          descripcion="Cuando compres tu primera bicicleta, tu pedido aparecerá aquí."
        >
          <BotonEnlace href={RUTAS.catalogo}>Ver el catálogo</BotonEnlace>
        </EstadoVacio>
      }
    />
  );
}
