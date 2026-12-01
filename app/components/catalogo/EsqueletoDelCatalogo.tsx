import Cargando from "@/app/components/ui/Cargando";
import Esqueleto from "@/app/components/ui/Esqueleto";
import EsqueletoDeTarjetaDeBicicleta from "@/app/components/ui/EsqueletoDeTarjetaDeBicicleta";
import { crearPosicionesDeEsqueletos } from "@/app/components/ui/esqueletos";

/** Dos filas completas en la rejilla de tres columnas. */
const CANTIDAD_DE_TARJETAS_DE_EJEMPLO = 6;

/** Misma disposición que el catálogo (filtros + rejilla) mientras llegan los datos. */
export default function EsqueletoDelCatalogo() {
  return (
    <Cargando etiqueta="Cargando el catálogo…">
      <div className="grid gap-8 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <Esqueleto className="hidden h-96 lg:block" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {crearPosicionesDeEsqueletos(CANTIDAD_DE_TARJETAS_DE_EJEMPLO).map((posicion) => (
            <EsqueletoDeTarjetaDeBicicleta key={posicion} />
          ))}
        </div>
      </div>
    </Cargando>
  );
}
