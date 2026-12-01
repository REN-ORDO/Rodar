import { esUnoDe } from "./estados";

export const ESTADO_PEDIDO = {
  CONFIRMADO: "confirmado",
  CANCELADO: "cancelado",
} as const;

export type EstadoDePedido = (typeof ESTADO_PEDIDO)[keyof typeof ESTADO_PEDIDO];

export const esEstadoDePedido = esUnoDe(Object.values(ESTADO_PEDIDO));

export const ETIQUETA_DE_ESTADO_DE_PEDIDO: Record<EstadoDePedido, string> = {
  confirmado: "Confirmado",
  cancelado: "Cancelado",
};

export type LineaDePedido = {
  id: string;
  productoId: string;
  cantidad: number;
  /** Precio guardado al confirmar: un cambio de precio posterior no lo altera. */
  precioUnitario: number;
};

export type Pedido = {
  id: string;
  clienteId: string;
  estado: EstadoDePedido;
  total: number;
  /** Instante ISO de creación. */
  creadoEn: string;
  lineas: LineaDePedido[];
};

/**
 * Línea del carrito en el navegador. Solo guarda qué y cuánto: el precio
 * NUNCA viaja desde el cliente, el servidor lo recalcula con la base.
 */
export type LineaDeCarrito = {
  slug: string;
  cantidad: number;
};
