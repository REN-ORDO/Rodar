"use client";

import { ShoppingBag } from "lucide-react";
import Insignia from "@/app/components/ui/Insignia";
import { useCarrito } from "@/app/hooks/useCarrito";

/**
 * Icono del carrito del encabezado: muestra cuántas unidades hay y abre el
 * panel lateral. El contador espera a que el navegador lea el carrito para no
 * mostrar un dato distinto al del servidor durante la hidratación.
 */
export default function BotonDelCarrito() {
  const { cantidadDeUnidades, estaListo, abrirPanel, panelEstaAbierto } = useCarrito();
  const hayUnidades = estaListo && cantidadDeUnidades > 0;
  const textoAccesible = hayUnidades ? `Abrir carrito, ${cantidadDeUnidades} unidades` : "Abrir carrito";

  return (
    <button
      type="button"
      onClick={abrirPanel}
      aria-label={textoAccesible}
      aria-haspopup="dialog"
      aria-expanded={panelEstaAbierto}
      className="relative inline-flex size-objetivo items-center justify-center rounded-control hover:bg-concreto"
    >
      <ShoppingBag aria-hidden="true" className="size-6" />
      {hayUnidades && (
        <span className="absolute -top-1 -right-1">
          <Insignia tono="lima">{cantidadDeUnidades}</Insignia>
        </span>
      )}
    </button>
  );
}
