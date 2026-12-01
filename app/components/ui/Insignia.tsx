import type { ReactNode } from "react";
import { unirClases } from "./unirClases";

type TonoDeInsignia = "lima" | "carbon" | "concreto";

const CLASES_POR_TONO: Record<TonoDeInsignia, string> = {
  lima: "bg-lima text-carbon",
  carbon: "bg-carbon text-tiza",
  concreto: "bg-concreto text-carbon",
};

type PropiedadesDeInsignia = {
  tono?: TonoDeInsignia;
  children: ReactNode;
};

/** Burbuja corta para contadores o rótulos ("3", "Nuevo"). Para estados usa EtiquetaDeEstado. */
export default function Insignia({ tono = "lima", children }: PropiedadesDeInsignia) {
  return (
    <span
      className={unirClases(
        "inline-flex h-6 min-w-6 items-center justify-center rounded-full px-2 text-xs font-bold",
        CLASES_POR_TONO[tono],
      )}
    >
      {children}
    </span>
  );
}
