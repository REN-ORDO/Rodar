"use client";

import { useState, type ReactNode } from "react";
import { SlidersHorizontal } from "lucide-react";
import Boton from "@/app/components/ui/Boton";
import Insignia from "@/app/components/ui/Insignia";
import PanelLateral from "@/app/components/ui/PanelLateral";
import { pluralizarCantidad } from "@/lib/dominio/formato";

type PropiedadesDeBotonDeFiltros = {
  cantidadDeFiltrosActivos: number;
  /** Productos que quedan con los filtros actuales; se ven en el botón de cerrar. */
  cantidadDeProductos: number;
  /** El panel de filtros que se muestra dentro del panel lateral. */
  children: ReactNode;
};

/**
 * Solo móvil: botón "Filtros" que abre el panel lateral. Los filtros se aplican
 * al instante, así que el panel se queda abierto mientras se ajustan y se cierra
 * con "Mostrar N productos".
 */
export default function BotonDeFiltros({ cantidadDeFiltrosActivos, cantidadDeProductos, children }: PropiedadesDeBotonDeFiltros) {
  const [estaAbierto, setEstaAbierto] = useState(false);

  return (
    <>
      <Boton variante="secundario" onClick={() => setEstaAbierto(true)} aria-haspopup="dialog" aria-expanded={estaAbierto}>
        <SlidersHorizontal aria-hidden="true" className="size-4" />
        Filtros
        {cantidadDeFiltrosActivos > 0 && <Insignia tono="lima">{cantidadDeFiltrosActivos}</Insignia>}
      </Boton>

      <PanelLateral abierto={estaAbierto} alCerrar={() => setEstaAbierto(false)} titulo="Filtros" lado="izquierda">
        <div className="flex flex-col gap-6">
          {children}
          <Boton anchoCompleto onClick={() => setEstaAbierto(false)}>
            Mostrar {pluralizarCantidad(cantidadDeProductos, "producto", "productos")}
          </Boton>
        </div>
      </PanelLateral>
    </>
  );
}
