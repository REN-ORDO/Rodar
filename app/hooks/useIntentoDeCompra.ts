import { useState } from "react";
import type { LineaDeCarrito } from "@/lib/dominio/pedido";

type IntentoDeCompra = { firmaDeLasLineas: string; id: string };

/**
 * Identificador de ESTE intento de compra. La base devuelve el mismo pedido
 * para el mismo id, así que un doble clic o un reintento no duplican la compra.
 *
 * Pero un id viejo con un carrito distinto compraría lo equivocado: si alguien
 * termina una compra, agrega otro producto y vuelve atrás hasta el checkout,
 * el id anterior le devolvería el pedido viejo. Por eso el id se renueva cada
 * vez que cambian las líneas del carrito.
 */
export function useIntentoDeCompra(lineas: LineaDeCarrito[]): string {
  const firmaActual = JSON.stringify(lineas);
  const [intento, setIntento] = useState<IntentoDeCompra>(() => ({
    firmaDeLasLineas: firmaActual,
    id: crypto.randomUUID(),
  }));

  if (intento.firmaDeLasLineas === firmaActual) return intento.id;

  // Ajuste durante el render (patrón de React para derivar estado de otro valor):
  // evita pintar un frame con el id viejo.
  const intentoNuevo = { firmaDeLasLineas: firmaActual, id: crypto.randomUUID() };
  setIntento(intentoNuevo);
  return intentoNuevo.id;
}
