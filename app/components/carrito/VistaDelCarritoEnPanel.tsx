"use client";

import VistaDelCarrito from "./VistaDelCarrito";

type PropiedadesDeVistaDelCarritoEnPanel = {
  /** Se avisa al navegar a otra ruta (el panel se cierra). */
  alNavegar: () => void;
};

/** El carrito en el panel lateral: columna angosta con la lista arriba y el resumen debajo. */
export default function VistaDelCarritoEnPanel({ alNavegar }: PropiedadesDeVistaDelCarritoEnPanel) {
  return (
    <VistaDelCarrito alNavegar={alNavegar}>
      {({ listaDeLineas, resumen }) => (
        <div className="flex flex-col gap-6">
          {listaDeLineas}
          {resumen}
        </div>
      )}
    </VistaDelCarrito>
  );
}
