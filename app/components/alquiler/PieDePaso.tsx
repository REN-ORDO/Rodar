import Boton from "@/app/components/ui/Boton";

type PropiedadesDePieDePaso = {
  textoDeContinuar: string;
  textoDeContinuarEnCurso?: string;
  /** Mientras es true el botón principal queda ocupado (por ejemplo comprobando disponibilidad). */
  estaOcupado?: boolean;
  /** Si no se da, no se muestra "Volver" (primer paso). */
  alVolver?: () => void;
};

/** Botones al final de un paso: "Volver" (opcional) y el botón principal que envía el <form> del paso. */
export default function PieDePaso({
  textoDeContinuar,
  textoDeContinuarEnCurso,
  estaOcupado = false,
  alVolver,
}: PropiedadesDePieDePaso) {
  return (
    <div className="flex flex-wrap gap-3">
      {alVolver && (
        <Boton variante="secundario" onClick={alVolver} disabled={estaOcupado}>
          Volver
        </Boton>
      )}
      <Boton type="submit" cargando={estaOcupado}>
        {estaOcupado && textoDeContinuarEnCurso ? textoDeContinuarEnCurso : textoDeContinuar}
      </Boton>
    </div>
  );
}
