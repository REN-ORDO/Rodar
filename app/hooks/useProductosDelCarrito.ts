"use client";

import { useEffect, useState } from "react";
import { leerProductosDelCarrito } from "@/app/carrito/acciones";
import { indexarProductosPorSlug, type ProductosPorSlug } from "@/lib/dominio/carrito";
import type { LineaDeCarrito } from "@/lib/dominio/pedido";

export type EstadoDeLosProductosDelCarrito = "cargando" | "listo" | "error";

type Lectura = {
  /** Productos que se pidieron en esta lectura. */
  slugsPedidos: string[];
  /** Número de reintento con el que se pidió: sirve para ignorar lecturas viejas. */
  numeroDeIntento: number;
  productosPorSlug: ProductosPorSlug;
  huboError: boolean;
};

/**
 * Trae del servidor los datos actuales (nombre, foto, precio, existencias) de
 * los productos del carrito. El carrito solo guarda slug y cantidad; esto es lo
 * que permite mostrar precios sin confiar en el navegador.
 *
 * Solo vuelve a pedir cuando cambia el CONJUNTO de productos (no al cambiar una
 * cantidad), y mientras llega la respuesta mantiene a la vista lo ya conocido.
 */
export function useProductosDelCarrito(lineas: LineaDeCarrito[]) {
  const slugs = lineas.map((linea) => linea.slug);
  const clave = slugs.join(",");
  const [numeroDeIntento, setNumeroDeIntento] = useState(0);
  const [lectura, setLectura] = useState<Lectura | null>(null);

  useEffect(() => {
    if (!clave) return;

    const slugsPedidos = clave.split(",");
    let esLecturaVigente = true;

    leerProductosDelCarrito(slugsPedidos)
      .then((productos) => {
        if (!esLecturaVigente) return;
        setLectura({ slugsPedidos, numeroDeIntento, productosPorSlug: indexarProductosPorSlug(productos), huboError: false });
      })
      .catch(() => {
        if (!esLecturaVigente) return;
        setLectura({ slugsPedidos, numeroDeIntento, productosPorSlug: {}, huboError: true });
      });

    return () => {
      esLecturaVigente = false;
    };
  }, [clave, numeroDeIntento]);

  // Una lectura sirve solo si es del reintento actual y ya trae TODOS los productos del carrito;
  // si no, se muestra "cargando" en vez de datos de un carrito anterior.
  const lecturaCubreElCarritoActual =
    lectura !== null &&
    lectura.numeroDeIntento === numeroDeIntento &&
    slugs.every((slug) => lectura.slugsPedidos.includes(slug));
  const lecturaVigente = lecturaCubreElCarritoActual ? lectura : null;

  return {
    estado: calcularEstado(slugs.length === 0, lecturaVigente),
    productosPorSlug: lecturaVigente?.productosPorSlug ?? {},
    volverAIntentar: () => setNumeroDeIntento((intento) => intento + 1),
  };
}

function calcularEstado(noHayNadaQueLeer: boolean, lecturaVigente: Lectura | null): EstadoDeLosProductosDelCarrito {
  if (noHayNadaQueLeer) return "listo";
  if (lecturaVigente === null) return "cargando";
  return lecturaVigente.huboError ? "error" : "listo";
}
