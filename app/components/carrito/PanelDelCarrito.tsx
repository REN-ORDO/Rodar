"use client";

import PanelLateral from "@/app/components/ui/PanelLateral";
import { useCarrito } from "@/app/hooks/useCarrito";
import VistaDelCarritoEnPanel from "./VistaDelCarritoEnPanel";

/**
 * Panel lateral del carrito. El contenido solo existe mientras el panel está
 * abierto: así cada apertura consulta los productos al servidor y muestra
 * existencias al día, sin pedir nada en las páginas que nunca lo abren.
 */
export default function PanelDelCarrito() {
  const { panelEstaAbierto, cerrarPanel } = useCarrito();

  return (
    <PanelLateral abierto={panelEstaAbierto} alCerrar={cerrarPanel} titulo="Tu carrito">
      {panelEstaAbierto && <VistaDelCarritoEnPanel alNavegar={cerrarPanel} />}
    </PanelLateral>
  );
}
