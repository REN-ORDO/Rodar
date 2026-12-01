import Cargando from "@/app/components/ui/Cargando";
import Esqueleto from "@/app/components/ui/Esqueleto";
import { crearPosicionesDeEsqueletos } from "@/app/components/ui/esqueletos";

const CANTIDAD_DE_LINEAS_DE_EJEMPLO = 2;

/** Misma silueta que las líneas del carrito (también sirve para el checkout y el pedido) mientras llegan los datos. */
export default function EsqueletoDelCarrito({ etiqueta = "Cargando tu carrito…" }: { etiqueta?: string }) {
  return (
    <Cargando etiqueta={etiqueta}>
      <div className="flex flex-col gap-6">
        {crearPosicionesDeEsqueletos(CANTIDAD_DE_LINEAS_DE_EJEMPLO).map((posicion) => (
          <div key={posicion} className="flex gap-4">
            <Esqueleto className="aspect-2/1 w-24 shrink-0" />
            <div className="flex flex-1 flex-col gap-3">
              <Esqueleto className="h-6 w-40" />
              <Esqueleto className="h-5 w-24" />
            </div>
          </div>
        ))}
        <Esqueleto className="h-12 w-full" />
      </div>
    </Cargando>
  );
}
