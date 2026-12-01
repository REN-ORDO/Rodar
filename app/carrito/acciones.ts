"use server";

import { listarProductosPublicados } from "@/lib/datos/productos";
import { MAXIMO_DE_LINEAS_EN_EL_CARRITO } from "@/lib/dominio/carrito";
import type { Producto } from "@/lib/dominio/producto";

/**
 * Lee los productos que están en el carrito para mostrar nombre, foto, precio
 * y existencias actuales. Es información pública del catálogo (no necesita
 * sesión) y el precio que el navegador muestra sale de aquí, nunca del navegador.
 *
 * Solo devuelve productos publicados: un slug que ya no existe simplemente no
 * aparece, y el carrito lo marca como "ya no disponible".
 */
export async function leerProductosDelCarrito(slugs: string[]): Promise<Producto[]> {
  const esListaDeSlugsValida =
    Array.isArray(slugs) &&
    slugs.length <= MAXIMO_DE_LINEAS_EN_EL_CARRITO &&
    slugs.every((slug) => typeof slug === "string");
  if (!esListaDeSlugsValida) return [];

  const productosPublicados = await listarProductosPublicados();
  return productosPublicados.filter((producto) => slugs.includes(producto.slug));
}
