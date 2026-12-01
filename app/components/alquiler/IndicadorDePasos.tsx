import { Check } from "lucide-react";
import { unirClases } from "@/app/components/ui/unirClases";

type PropiedadesDeIndicadorDePasos = {
  nombresDePasos: string[];
  /** Paso actual, empezando en 1. */
  pasoActual: number;
};

type SituacionDelPaso = "completado" | "actual" | "pendiente";

const CLASES_DEL_NUMERO: Record<SituacionDelPaso, string> = {
  completado: "border-carbon bg-carbon text-tiza",
  actual: "border-lima bg-lima text-carbon",
  pendiente: "border-asfalto bg-transparent text-asfalto",
};

const TEXTO_ACCESIBLE_DE_SITUACION: Record<SituacionDelPaso, string> = {
  completado: " (completado)",
  actual: " (paso actual)",
  pendiente: "",
};

function situacionDelPaso(numeroDelPaso: number, pasoActual: number): SituacionDelPaso {
  if (numeroDelPaso < pasoActual) return "completado";
  if (numeroDelPaso === pasoActual) return "actual";
  return "pendiente";
}

/** Lista numerada de pasos. El avance se ve con número, icono de check y texto, no solo con color. */
export default function IndicadorDePasos({ nombresDePasos, pasoActual }: PropiedadesDeIndicadorDePasos) {
  return (
    <ol aria-label="Pasos de la reserva" className="flex flex-wrap gap-x-6 gap-y-3">
      {nombresDePasos.map((nombre, posicion) => {
        const numeroDelPaso = posicion + 1;
        const situacion = situacionDelPaso(numeroDelPaso, pasoActual);

        return (
          <li
            key={nombre}
            aria-current={situacion === "actual" ? "step" : undefined}
            className="flex items-center gap-2 text-sm font-semibold"
          >
            <span
              aria-hidden="true"
              className={unirClases(
                "grid size-7 place-items-center rounded-full border text-xs font-bold",
                CLASES_DEL_NUMERO[situacion],
              )}
            >
              {situacion === "completado" ? <Check className="size-4" /> : numeroDelPaso}
            </span>
            <span>
              {nombre}
              <span className="sr-only">{TEXTO_ACCESIBLE_DE_SITUACION[situacion]}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
