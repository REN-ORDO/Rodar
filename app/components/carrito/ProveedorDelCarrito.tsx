"use client";

import { useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import {
  agregarAlCarrito,
  cambiarCantidadEnElCarrito,
  contarUnidadesDelCarrito,
  quitarDelCarrito,
} from "@/lib/dominio/carrito";
import {
  guardarLineas,
  LINEAS_VACIAS,
  obtenerLineasGuardadas,
  suscribirseAlCarrito,
} from "./almacenDelCarrito";
import { ContextoDelCarrito, type ValorDelContextoDelCarrito } from "./ContextoDelCarrito";
import PanelDelCarrito from "./PanelDelCarrito";

const nadaQueEscuchar = () => () => {};
const lineasEnElServidor = () => LINEAS_VACIAS;

/**
 * Dueño del carrito. Envuelve encabezado, páginas y pie para que todos
 * compartan las mismas líneas y el mismo panel lateral.
 *
 * El servidor no ve localStorage: useSyncExternalStore usa el carrito VACÍO en
 * el servidor y en la hidratación, y pasa al real justo después. Así no hay
 * errores de hidratación; `estaListo` avisa cuándo ya se leyó de verdad.
 */
export default function ProveedorDelCarrito({ children }: { children: ReactNode }) {
  const lineas = useSyncExternalStore(suscribirseAlCarrito, obtenerLineasGuardadas, lineasEnElServidor);
  const estaListo = useSyncExternalStore(nadaQueEscuchar, () => true, () => false);
  const [panelEstaAbierto, setPanelEstaAbierto] = useState(false);

  const valor = useMemo<ValorDelContextoDelCarrito>(
    () => ({
      lineas,
      cantidadDeUnidades: contarUnidadesDelCarrito(lineas),
      estaListo,
      // Cada acción parte de lo guardado AHORA (no de `lineas`), así dos clics seguidos no se pisan.
      agregar: (slug, cantidad, existencias) =>
        guardarLineas(agregarAlCarrito(obtenerLineasGuardadas(), slug, cantidad, existencias)),
      cambiarCantidad: (slug, cantidad) =>
        guardarLineas(cambiarCantidadEnElCarrito(obtenerLineasGuardadas(), slug, cantidad)),
      quitar: (slug) => guardarLineas(quitarDelCarrito(obtenerLineasGuardadas(), slug)),
      vaciar: () => guardarLineas(LINEAS_VACIAS),
      panelEstaAbierto,
      abrirPanel: () => setPanelEstaAbierto(true),
      cerrarPanel: () => setPanelEstaAbierto(false),
    }),
    [lineas, estaListo, panelEstaAbierto],
  );

  return (
    <ContextoDelCarrito value={valor}>
      {children}
      <PanelDelCarrito />
    </ContextoDelCarrito>
  );
}
