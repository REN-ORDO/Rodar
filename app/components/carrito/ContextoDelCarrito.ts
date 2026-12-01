"use client";

import { createContext } from "react";
import type { LineaDeCarrito } from "@/lib/dominio/pedido";

export type ValorDelContextoDelCarrito = {
  lineas: LineaDeCarrito[];
  cantidadDeUnidades: number;
  /**
   * false mientras el servidor y la primera pintura del navegador (el carrito
   * está en localStorage, que el servidor no ve). Hasta que sea true no se
   * debe afirmar que el carrito está vacío.
   */
  estaListo: boolean;
  /** Suma unidades; `existencias` pone el tope para no agregar más de lo que hay. */
  agregar: (slug: string, cantidad: number, existencias: number) => void;
  cambiarCantidad: (slug: string, cantidad: number) => void;
  quitar: (slug: string) => void;
  vaciar: () => void;
  panelEstaAbierto: boolean;
  abrirPanel: () => void;
  cerrarPanel: () => void;
};

export const ContextoDelCarrito = createContext<ValorDelContextoDelCarrito | null>(null);
