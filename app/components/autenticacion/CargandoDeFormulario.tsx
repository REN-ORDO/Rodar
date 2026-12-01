import Cargando from "@/app/components/ui/Cargando";
import Esqueleto from "@/app/components/ui/Esqueleto";
import { crearPosicionesDeEsqueletos } from "@/app/components/ui/esqueletos";

const CAMPOS_DE_ESQUELETO = crearPosicionesDeEsqueletos(3);

/** Silueta de un formulario de dos o tres campos mientras se comprueba la sesión. */
export default function CargandoDeFormulario() {
  return (
    <Cargando etiqueta="Preparando el formulario…">
      <div className="flex flex-col gap-4">
        {CAMPOS_DE_ESQUELETO.map((posicion) => (
          <Esqueleto key={posicion} className="h-11 w-full" />
        ))}
      </div>
    </Cargando>
  );
}
