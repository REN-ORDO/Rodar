import Cargando from "@/app/components/ui/Cargando";
import Esqueleto from "@/app/components/ui/Esqueleto";
import { crearPosicionesDeEsqueletos } from "@/app/components/ui/esqueletos";

const FILAS_DE_ESQUELETO = crearPosicionesDeEsqueletos(3);

/** Silueta de una lista de filas mientras llegan los datos de una sección. */
export default function CargandoDeSeccion({ etiqueta }: { etiqueta: string }) {
  return (
    <Cargando etiqueta={etiqueta}>
      <div className="flex flex-col gap-3">
        {FILAS_DE_ESQUELETO.map((posicion) => (
          <Esqueleto key={posicion} className="h-14 w-full" />
        ))}
      </div>
    </Cargando>
  );
}
