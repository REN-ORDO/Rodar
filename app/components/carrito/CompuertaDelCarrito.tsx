"use client";

import type { ReactNode } from "react";
import { useCarrito } from "@/app/hooks/useCarrito";
import { useProductosDelCarrito } from "@/app/hooks/useProductosDelCarrito";
import {
  calcularTotalDelCarrito,
  hayProblemasEnElCarrito,
  type ProductosPorSlug,
} from "@/lib/dominio/carrito";
import type { LineaDeCarrito } from "@/lib/dominio/pedido";
import EsqueletoDelCarrito from "./EsqueletoDelCarrito";

/** Lo que reciben quienes pintan el carrito una vez que ya se puede mostrar. */
export type CarritoListoParaMostrar = {
  lineas: LineaDeCarrito[];
  productosPorSlug: ProductosPorSlug;
  total: number;
  /** Hay líneas agotadas, retiradas o con más unidades de las que existen. */
  hayProblemas: boolean;
};

type PropiedadesDeCompuertaDelCarrito = {
  /** Qué mostrar cuando el carrito no tiene líneas (cada pantalla explica a su manera qué hacer). */
  vistaDeCarritoVacio: ReactNode;
  /** Qué mostrar si no se pudieron consultar los productos; recibe la función para reintentar. */
  vistaDeError: (volverAIntentar: () => void) => ReactNode;
  /** El contenido, solo cuando el carrito está listo. */
  children: (carrito: CarritoListoParaMostrar) => ReactNode;
};

/**
 * Deja pasar al contenido solo cuando hay un carrito que mostrar. Junta las
 * líneas guardadas en el navegador con los datos actuales del servidor y
 * resuelve siempre en el mismo orden:
 *
 *   navegador sin leer → vacío → cargando → error → contenido
 *
 * Lo comparten el carrito (panel y página) y el checkout para que ninguno
 * repita esa secuencia. `hayProblemas` no bloquea: cada pantalla decide cómo
 * mostrarlo (avisos en la línea, botón desactivado...).
 */
export default function CompuertaDelCarrito({
  vistaDeCarritoVacio,
  vistaDeError,
  children,
}: PropiedadesDeCompuertaDelCarrito) {
  const { lineas, estaListo } = useCarrito();
  const { estado, productosPorSlug, volverAIntentar } = useProductosDelCarrito(lineas);

  // Hasta que el navegador lea el carrito no se puede afirmar que está vacío.
  if (!estaListo) return <EsqueletoDelCarrito />;
  if (lineas.length === 0) return vistaDeCarritoVacio;
  if (estado === "cargando") return <EsqueletoDelCarrito />;
  if (estado === "error") return vistaDeError(volverAIntentar);

  return children({
    lineas,
    productosPorSlug,
    total: calcularTotalDelCarrito(lineas, productosPorSlug),
    hayProblemas: hayProblemasEnElCarrito(lineas, productosPorSlug),
  });
}
