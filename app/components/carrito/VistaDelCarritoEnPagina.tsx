"use client";

import Tarjeta from "@/app/components/ui/Tarjeta";
import { redactarMensajeDeCompraRechazada, type ProblemaDelCarritoEnLaCompra } from "@/lib/dominio/carritoErrores";
import AvisoDeProblemaDeCompra from "./AvisoDeProblemaDeCompra";
import VistaDelCarrito from "./VistaDelCarrito";

type PropiedadesDeVistaDelCarritoEnPagina = {
  /** Producto que impidió la compra, cuando el checkout devolvió a la persona aquí. */
  problemaDeCompra?: { problema: ProblemaDelCarritoEnLaCompra; slug: string };
};

/** El carrito en la página /carrito: lista y resumen lado a lado en pantallas anchas. */
export default function VistaDelCarritoEnPagina({ problemaDeCompra }: PropiedadesDeVistaDelCarritoEnPagina) {
  return (
    <VistaDelCarrito>
      {({ listaDeLineas, resumen, carrito }) => (
        <div className="flex flex-col gap-6">
          {problemaDeCompra && (
            <AvisoDeProblemaDeCompra
              mensaje={redactarMensajeDeCompraRechazada(
                problemaDeCompra.problema,
                carrito.productosPorSlug[problemaDeCompra.slug]?.nombre,
              )}
            />
          )}
          <div className="grid items-start gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2">{listaDeLineas}</div>
            <Tarjeta relleno="amplio">{resumen}</Tarjeta>
          </div>
        </div>
      )}
    </VistaDelCarrito>
  );
}
