import type { EstadoDePedido } from "./pedido";

/**
 * Pedido listo para mostrar: cada línea trae el nombre y la foto del producto.
 * `producto` es null si el producto se retiró del catálogo después de la compra
 * (el pedido y su precio guardado se conservan igual).
 */

export type ProductoDeUnaLinea = {
  nombre: string;
  slug: string;
  rutaDeImagen: string | null;
};

export type LineaDePedidoDetallada = {
  id: string;
  producto: ProductoDeUnaLinea | null;
  cantidad: number;
  /** Precio guardado al confirmar el pedido. */
  precioUnitario: number;
};

export type PedidoDetallado = {
  id: string;
  estado: EstadoDePedido;
  total: number;
  /** Instante ISO de creación. */
  creadoEn: string;
  lineas: LineaDePedidoDetallada[];
};

/** Lo mínimo de cada pedido para la lista de "Mis pedidos" (un PedidoDetallado trae de sobra). Pareja de ResumenDeReserva. */
export type ResumenDePedido = Pick<PedidoDetallado, "id" | "creadoEn" | "total" | "estado">;
