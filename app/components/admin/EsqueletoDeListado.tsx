import Cargando from "@/app/components/ui/Cargando";
import Esqueleto from "@/app/components/ui/Esqueleto";
import { crearPosicionesDeEsqueletos } from "@/app/components/ui/esqueletos";

const CANTIDAD_DE_FILAS_DE_ESQUELETO = 4;
const POSICIONES_DE_FILAS = crearPosicionesDeEsqueletos(CANTIDAD_DE_FILAS_DE_ESQUELETO);

type PropiedadesDeEsqueletoDeListado = {
  /** Lo que escuchan los lectores de pantalla: "Cargando las reservas…". */
  etiqueta: string;
};

/** Marcador de un listado del panel mientras llegan los datos. */
export default function EsqueletoDeListado({ etiqueta }: PropiedadesDeEsqueletoDeListado) {
  return (
    <Cargando etiqueta={etiqueta}>
      <div className="flex flex-col gap-3">
        <Esqueleto className="h-objetivo w-full max-w-md" />
        {POSICIONES_DE_FILAS.map((posicion) => (
          <Esqueleto key={posicion} className="h-16 w-full" />
        ))}
      </div>
    </Cargando>
  );
}
