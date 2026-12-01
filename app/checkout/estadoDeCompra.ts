import type { EstadoDeFormulario } from "@/app/components/ui/estadoDeFormulario";
import type { ProblemaDelCarritoEnLaCompra } from "@/lib/dominio/carritoErrores";
import type { ContactoDeEntrega } from "@/lib/dominio/contactoDeEntrega";

/**
 * Lo que devuelve la Server Action de /checkout. Además de lo común a todo
 * formulario (resultado, mensaje, errores por campo) trae:
 * - pedidoId: cuando la compra se confirmó.
 * - productoConProblema: cuando un producto del carrito impidió la compra y hay
 *   que devolver a la persona al carrito.
 * - valores: lo que escribió, porque React vacía el formulario al terminar la acción
 *   y no queremos que pierda sus datos si hubo un error.
 */
export type EstadoDeCompra = EstadoDeFormulario & {
  pedidoId?: string;
  productoConProblema?: { slug: string; problema: ProblemaDelCarritoEnLaCompra };
  valores?: ContactoDeEntrega;
};

export const ESTADO_INICIAL_DE_COMPRA: EstadoDeCompra = { resultado: "inicial" };

/** Nombres de los campos del formulario de checkout (los lee la acción y los pinta el formulario). */
export const CAMPOS_DEL_CHECKOUT = {
  intentoId: "intento_id",
  lineas: "lineas",
  nombre: "nombre",
  telefono: "telefono",
  direccion: "direccion",
} as const;
