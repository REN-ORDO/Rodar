"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { construirRutaDelCatalogo, type FiltrosDelCatalogo } from "@/lib/dominio/catalogo";

/**
 * Aplica los filtros del catálogo al instante: pone los filtros en la
 * dirección y el servidor vuelve a filtrar. `estaActualizando` es true mientras
 * llega la lista nueva. Sin scroll al inicio, para no perder el lugar de la
 * persona; la dirección nueva se agrega al historial, así "atrás" deshace el filtro.
 */
export function useAplicarFiltrosDelCatalogo() {
  const router = useRouter();
  const [estaActualizando, iniciarTransicion] = useTransition();

  function aplicarFiltros(filtros: FiltrosDelCatalogo) {
    iniciarTransicion(() => {
      router.push(construirRutaDelCatalogo(filtros), { scroll: false });
    });
  }

  return { aplicarFiltros, estaActualizando };
}
