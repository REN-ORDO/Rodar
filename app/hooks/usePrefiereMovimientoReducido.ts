"use client";

import { useSyncExternalStore } from "react";

const CONSULTA_DE_MOVIMIENTO_REDUCIDO = "(prefers-reduced-motion: reduce)";

function suscribirse(alCambiar: () => void): () => void {
  const consulta = window.matchMedia(CONSULTA_DE_MOVIMIENTO_REDUCIDO);
  consulta.addEventListener("change", alCambiar);
  return () => consulta.removeEventListener("change", alCambiar);
}

function leerPreferencia(): boolean {
  return window.matchMedia(CONSULTA_DE_MOVIMIENTO_REDUCIDO).matches;
}

/** El servidor no sabe qué prefiere la persona: asume que no, y el navegador corrige al hidratar. */
function leerPreferenciaEnElServidor(): boolean {
  return false;
}

/** ¿La persona pidió menos movimiento en su sistema? Se actualiza si lo cambia mientras usa la página. */
export function usePrefiereMovimientoReducido(): boolean {
  return useSyncExternalStore(suscribirse, leerPreferencia, leerPreferenciaEnElServidor);
}
