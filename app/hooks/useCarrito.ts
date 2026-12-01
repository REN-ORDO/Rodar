"use client";

import { useContext } from "react";
import {
  ContextoDelCarrito,
  type ValorDelContextoDelCarrito,
} from "@/app/components/carrito/ContextoDelCarrito";

/**
 * El carrito de la persona: líneas, contador y acciones (agregar, cambiar
 * cantidad, quitar, vaciar, abrir el panel). Solo en componentes cliente
 * dentro de <ProveedorDelCarrito> (ya montado en app/layout.tsx).
 */
export function useCarrito(): ValorDelContextoDelCarrito {
  const carrito = useContext(ContextoDelCarrito);
  if (!carrito) throw new Error("useCarrito debe usarse dentro de <ProveedorDelCarrito>.");
  return carrito;
}
